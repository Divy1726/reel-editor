import { spawn } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

const dir = path.resolve(".local/ai");
const python = path.join(dir, "runtime/python.exe");
function present(file, size) {
  const s = statSync(path.join(dir, file), { throwIfNoEntry: false });
  return !!s && (size ? s.size === size : s.isFile());
}
function status() {
  return {
    voice:
      present("runtime/python.exe") &&
      present("libs/faster_whisper/__init__.py") &&
      present("voice/model.bin", 483546902) &&
      present("voice/tokenizer.json") &&
      present("voice/vocabulary.txt") &&
      present("voice/config.json"),
    director:
      present("director.gguf", 2497280256) &&
      present("node_modules/node-llama-cpp/package.json") &&
      present("node_modules/@node-llama-cpp/win-x64/package.json"),
  };
}
function configure(server) {
  let running;
  server.httpServer?.once("close", () => running?.kill());
  server.middlewares.use("/__forge", async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    function send(code, data) {
      if (res.destroyed || res.writableEnded) return;
      res.statusCode = code;
      res.end(JSON.stringify(data));
    }
    const host = req.headers.host;
    if (
      !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      (req.headers.origin && req.headers.origin !== "http://" + host) ||
      req.headers["x-reelforge"] !== "local" ||
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      )
    )
      return send(403, { error: "Use the local ReelForge address." });
    if (req.url === "/status" && req.method === "GET")
      return send(200, status());
    const refine = req.url === "/align";
    const voice = req.url === "/voice" || refine;
    if (req.method !== "POST" || (!voice && req.url !== "/director"))
      return send(404, {});
    const size = Number(req.headers["content-length"]);
    if (
      !(size > 0 && size <= (voice ? 19260000 : 60000)) ||
      (voice && !refine && size % 2)
    )
      return send(413, {
        error: "Use up to 10 minutes of voice and a shorter script.",
      });
    if (!status()[voice ? "voice" : "director"])
      return send(503, {
        error:
          "Local models incomplete. Run Install Local AI.cmd or switch AI Powered off.",
      });
    const parts = [];
    try {
      for await (const part of req) parts.push(part);
    } catch {
      return;
    }
    if (res.destroyed) return;
    if (running)
      return send(409, {
        error: "Another local job is running. Try again after it finishes.",
      });
    const child = spawn(
      voice ? python : process.execPath,
      voice
        ? ["ai/voice.py", ...(refine ? ["--align"] : [])]
        : ["ai/director.mjs"],
      {
        windowsHide: true,
        env: {
          ...process.env,
          HF_HUB_OFFLINE: "1",
          HF_HUB_DISABLE_TELEMETRY: "1",
          OMP_NUM_THREADS: "4",
        },
      },
    );
    running = child;
    let result = "",
      errors = "";
    const timeout = setTimeout(() => child.kill(), 20 * 60 * 1000);
    res.once("close", () => {
      if (!res.writableEnded) child.kill();
    });
    child.stdin.on("error", () => {});
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      result += chunk;
    });
    child.stderr.on("data", (chunk) => {
      errors = (errors + chunk).slice(-2000);
    });
    child.on("error", () =>
      send(500, {
        error: "Could not start the local runtime. Run Install Local AI.cmd.",
      }),
    );
    child.once("close", (code) => {
      clearTimeout(timeout);
      running = undefined;
      if (res.destroyed) return;
      if (code === 0) {
        try {
          return send(200, JSON.parse(result.trim().split("\n").at(-1)));
        } catch {}
      }
      console.error("Local inference failed", errors);
      send(500, {
        error:
          (voice ? "Whisper" : "Qwen") +
          " could not finish locally. Check the launcher window or switch AI Powered off.",
      });
    });
    child.stdin.end(Buffer.concat(parts));
  });
}
export default defineConfig({
  server: {
    watch: { ignored: ["**/.local/**"] },
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.local/**"],
    },
  },
  plugins: [
    {
      name: "local-reel-director",
      configureServer: configure,
      configurePreviewServer: configure,
    },
  ],
});
