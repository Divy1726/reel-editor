import { renderQueue } from "./ai/renderQueue.mjs";
import { installStop } from "./ai/shutdown.mjs";
import { createEngine } from "./ai/engine.mjs";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

const dir = path.resolve(".local/ai");

function present(file, size) {
  try {
    const s = statSync(path.join(dir, file), { throwIfNoEntry: false });
    return !!s && s.isFile() && (!size || s.size === size);
  } catch {
    // One unreadable optional package must not disable the other tools.
    return false;
  }
}
function status() {
  return {
    performance: true,
    mouth: present("rhubarb/rhubarb.exe"),
    speech:
      present("../py/cpython-3.12-windows-x86_64-none/python.exe") &&
      present("speech/venv/Lib/site-packages/chatterbox/tts_turbo.py") &&
      present("speech/ready") &&
      present("speech/model/ve.safetensors", 5695784) &&
      present("speech/model/conds.pt", 169454) &&
      present("speech/model/vocab.json", 999186) &&
      present("speech/model/merges.txt", 456318) &&
      present("speech/model/tokenizer_config.json", 3878) &&
      present("speech/model/t3_turbo_v1.safetensors", 1915480052) &&
      present("speech/model/s3gen_meanflow.safetensors", 1064875036),
    visualReasoning:
      present("review/llama-mtmd-cli.exe") &&
      present("review/mmproj.gguf", 844757728) &&
      present("review/vision.gguf", 1929901056),
    vision:
      present("runtime/python.exe") &&
      present("vision/tokenizer.json", 2224119) &&
      present("vision/vision_model_quantized.onnx", 89117001) &&
      present("vision/text_model_quantized.onnx", 64504507) &&
      present("libs/rapidocr_onnxruntime/models/ch_PP-OCRv4_rec_infer.onnx") &&
      present("libs/cv2/__init__.py"),
    voice:
      present("runtime/python.exe") &&
      present("libs/faster_whisper/__init__.py") &&
      present("voice/model.bin", 483546902) &&
      present("voice/tokenizer.json", 2203239) &&
      present("voice/vocabulary.txt", 459861) &&
      present("voice/config.json", 2370),
    director:
      present("director.gguf", 2497280256) &&
      present("node_modules/node-llama-cpp/package.json") &&
      present("node_modules/@node-llama-cpp/win-x64/package.json"),
  };
}
import {personalLibrary} from "./ai/personal.mjs";
function configure(server, kind) {
  personalLibrary(server);
  const engine = createEngine(dir);
  server.httpServer?.once("close", engine.close);
  const renders = renderQueue(server, engine, kind);
  installStop(
    server,
    { close: () => Promise.all([engine.close(), renders.close()]) },
    kind,
  );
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
    if (/^\/jobs(?:\/|$)/.test(req.url)) {
      try {
        return await renders.handle(req, res, send);
      } catch (e) {
        if (!res.headersSent)
          send(500, {
            error:
              e.code === "ENOSPC"
                ? "Not enough disk space"
                : "Background storage unavailable.",
          });
        else res.destroy();
        return;
      }
    }
    if (req.url === "/status" && req.method === "GET")
      return send(200, status());
    if (req.url === "/references" && req.method === "GET") {
      try {
        return send(
          200,
          JSON.parse(
            readFileSync(path.resolve(".local/studio-seed.json"), "utf8"),
          ),
        );
      } catch (e) {
        return e.code === "ENOENT"
          ? send(200, [])
          : send(500, { error: "Cannot read the reference library." });
      }
    }
    const mode = req.headers["x-forge-mode"];
    const controller = new AbortController();
    const signal = controller.signal;
    const cancel = () => controller.abort();
    res.once("close", () => {
      if (!res.writableEnded) cancel();
    });
    req.once("aborted", cancel);
    if (req.url === "/performance" && req.method === "GET") {
      try {
        return send(200, await engine.report(mode));
      } catch {
        return send(503, { error: "Performance counters unavailable." });
      }
    }
    const benchmark = req.url === "/benchmark";
    const audit = req.url === "/audit";
    const picture = req.url === "/visual";
    const mouth = req.url === "/mouth";
    const speech = req.url === "/speech";
    const study = req.url === "/study";
    const refine = req.url === "/align";
    const voice = req.url === "/voice" || refine;
    if (
      req.method !== "POST" ||
      (!benchmark &&
        !mouth &&
        !speech &&
        !voice &&
        !study &&
        !picture &&
        !audit &&
        req.url !== "/director")
    )
      return send(404, {});
    const size = Number(req.headers["content-length"]);
    if (
      !(
        size > 0 &&
        size <=
          (mouth
            ? 28848001
            : speech
              ? 12000000
              : picture
                ? 1500000
                : study || audit
                  ? 536870912
                  : voice
                    ? 19260000
                    : 60000)
      ) ||
      (voice && !refine && size % 2)
    )
      return send(413, {
        error: study
          ? "Choose a video under 512 MB."
          : "Use up to 10 minutes of voice and a shorter script.",
      });
    if (
      !status()[
        mouth
          ? "mouth"
          : speech
            ? "speech"
            : picture
              ? "visualReasoning"
              : study || audit
                ? "vision"
                : voice
                  ? "voice"
                  : "director"
      ]
    )
      return send(503, {
        error:
          "Local models incomplete. Run Install Local AI.cmd or switch AI Powered off.",
      });
    const setting = (key, max) =>
      Math.min(
        max,
        Math.max(1, parseInt(req.headers["x-forge-" + key], 10) || 4),
      );
    const task = req.url.slice(1);
    try {
      let body = req;
      if (!study && !voice && !audit) {
        const chunks = [];
        for await (const part of req) chunks.push(part);
        body = Buffer.concat(chunks);
        if (picture && (body[0] !== 255 || body[1] !== 216))
          return send(400, { error: "Expected JPEG" });
      }
      const result = await engine.queue(task, body, {
        mode,
        threads: setting("threads", 8),
        beam: setting("beam", 6),
        signal,
        prepare:
          task === "voice" &&
          req.headers["x-forge-prepare"] === "director" &&
          status().director,
      });
      send(200, result);
    } catch (e) {
      if (signal.aborted) return;
      if (!req.complete) req.resume();
      send(503, {
        error: speech
          ? "Turbo could not finish. Check the recording and run Install Script to Reel.cmd again."
          : benchmark
            ? e.message
            : "Local " + task + " could not finish. Check AI Studio settings.",
      });
    }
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
      configureServer: (server) => configure(server, "dev"),
      configurePreviewServer: (server) => configure(server, "preview"),
    },
  ],
});
