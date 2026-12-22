import {
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
  statSync,
  unlinkSync,
} from "node:fs";
import { pipeline } from "node:stream/promises";
import { resolve, join } from "node:path";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { setTimeout as sleep } from "node:timers/promises";

const valid = /^[a-f0-9-]{36}$/;
const terminal = ["complete", "failed", "cancelled"];
export function renderPolicy(hw, mode) {
  const g = hw?.gpu;
  if (mode === "cpu") return "CPU";
  if (
    !g ||
    g.temp >= 82 ||
    g.free < 750 ||
    hw.available < 2700 ||
    hw.ac === false ||
    g.load >= 93
  )
    return "Conservative";
  return "Accelerated";
}

function windowsHelper(action) {
  if (process.platform !== "win32") return;
  const proc = spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-File",
      resolve("ai/renderPower.ps1"),
      action,
    ],
    { windowsHide: true, stdio: ["pipe", "pipe", "ignore"] },
  );
  proc.on("error", () => {});
  proc.stdin.on("error", () => {});
  return proc;
}
export function renderQueue(server, engine, kind) {
  const root = resolve(".local", "renders-" + kind);
  mkdirSync(root, { recursive: true });
  const jobs = new Map();
  const token = randomUUID();
  let active,
    stopped = false,
    instance,
    guard,
    awake = false;
  const path = (job, name) => join(root, job.id, name);
  function save(j) {
    writeFileSync(path(j, "job.tmp"), JSON.stringify(j));
    renameSync(path(j, "job.tmp"), path(j, "job.json"));
  }
  function clean(j, all = false) {
    for (const name of readdirSync(join(root, j.id))) {
      if (
        /^(input|chunk-\d+|.*\.part)$/.test(name) ||
        (all && ["output", "reports", "job.json", "job.tmp"].includes(name))
      ) {
        try {
          unlinkSync(path(j, name));
        } catch {}
      }
    }
  }
  for (const id of readdirSync(root).filter((id) => valid.test(id))) {
    try {
      const job = JSON.parse(readFileSync(join(root, id, "job.json"), "utf8"));
      if (job.id !== id) continue;
      if (job.state === "running") {
        job.state = "queued";
        job.note = "Resuming after restart";
      }
      jobs.set(id, job);
    } catch {}
  }
  async function execute(j) {
    delete j.notification;
    j.resumed = 0;
    const origin = "http://127.0.0.1:" + server.httpServer.address().port;
    j.state = "running";
    j.note = "Checking graphics";
    save(j);
    engine.reserveRender?.(true);
    guard = windowsHelper("guard");
    guard?.stdout.on("data", (data) => {
      if (active === j && String(data).includes("awake")) awake = true;
    });
    const hw = await engine.report().catch(() => null);
    if (stopped || j.state !== "running") return;
    j.policy = renderPolicy(hw, j.mode);
    const args = [
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "--autoplay-policy=no-user-gesture-required",
    ];
    if (j.policy === "Accelerated") args.push("--force-high-performance-gpu");
    if (j.policy === "CPU") args.push("--disable-accelerated-video-encode");
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
      args,
    });
    instance = browser;
    if (stopped || j.state !== "running") return;
    const page = await browser.newPage({ serviceWorkers: "block" });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      return url.origin === origin || ["blob:", "data:"].includes(url.protocol)
        ? route.continue()
        : route.abort();
    });
    await page.routeWebSocket(/.*/, () => {});
    await page.exposeFunction("reportRender", (percent, note, renderer) => {
      if (active !== j || j.state !== "running") return;
      j.percent = percent;
      j.note = note;
      if (renderer) j.renderer = renderer;
    });
    await page.goto(origin + "/?render-worker=1", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => typeof window.runRender === "function");
    await page.evaluate((job) => window.runRender(job), { ...j, token });
    if (!existsSync(path(j, "output"))) throw Error("Output missing");
  }
  async function pump() {
    if (stopped || active || !server.httpServer?.listening) return;
    const j = [...jobs.values()]
      .sort((a, b) => a.created - b.created)
      .find((x) => x.state === "queued");
    if (!j) return;
    active = j;
    try {
      await execute(j);
      if (!stopped && j.state === "running") {
        j.state = "complete";
        j.note = "Ready";
        j.percent = 100;
        j.finished = Date.now();
      }
    } catch (e) {
      if (!stopped && j.state === "running") {
        j.state = "failed";
        j.note = String(e.message)
          .split("\n")[0]
          .replace(/^page.evaluate: Error: /, "")
          .slice(0, 220);
      }
    } finally {
      guard?.stdin.end();
      guard = null;
      awake = false;
      engine.reserveRender?.(false);
      if (!stopped) {
        try {
          save(j);
        } catch (err) {
          console.error("Cannot save render status", err.code);
        }
        if (j.state === "complete" || j.state === "cancelled") clean(j);
        if (j.state !== "cancelled") {
          const helper = windowsHelper(
            j.state === "failed" ? "failed" : j.type,
          );
          const update = (status) => {
            if (!jobs.has(j.id) || stopped || !terminal.includes(j.state))
              return;
            j.notification = status;
            try {
              save(j);
            } catch {}
          };
          helper?.stdout.on("data", (chunk) => {
            if (String(chunk).includes("submitted")) update("submitted");
          });
          helper?.on("close", (code) => {
            if (code) update("unavailable");
          });
        }
      }
      await instance?.close().catch(() => {});
      instance = null;
      active = null;
      if (!stopped) setImmediate(pump);
    }
  }
  server.httpServer?.once("listening", pump);
  function close() {
    stopped = true;
    guard?.stdin.end();
    if (active?.state === "running") {
      active.state = "queued";
      save(active);
    }
    return instance?.close();
  }
  server.httpServer?.once("close", close);
  async function handle(req, res, send) {
    const [, , id, op] = req.url.split("/");
    if (!["POST", "GET"].includes(req.method))
      return send(405, { error: "Unsupported request" });
    const post = req.method === "POST";
    if (req.url === "/jobs" && !post)
      return send(200, {
        jobs: [...jobs.values()].sort((a, b) => b.created - a.created),
        awake,
      });
    if (post && ["export", "hook"].includes(id) && !op) {
      const length = Number(req.headers["content-length"]);
      if (!length || length > 2 ** 31)
        return send(413, { error: "Background snapshots must be under 2 GB." });
      if (
        [...jobs.values()].filter((j) => !terminal.includes(j.state)).length >=
        10
      )
        return send(409, { error: "Queue full" });
      const name = decodeURIComponent(
        req.headers["x-render-name"] || "Reel",
      ).slice(0, 100);
      const mode = req.headers["x-forge-mode"];
      const job = {
        id: randomUUID(),
        type: id,
        name,
        mode,
        created: Date.now(),
        state: "queued",
        percent: 0,
        note: "Queued",
        key: id === "hook" ? req.headers["x-render-key"] : undefined,
      };
      mkdirSync(join(root, job.id));
      try {
        await pipeline(
          req,
          createWriteStream(path(job, "input"), { flags: "wx" }),
        );
      } catch (e) {
        clean(job, true);
        throw e;
      }
      try {
        save(job);
      } catch (err) {
        clean(job, true);
        throw err;
      }
      jobs.set(job.id, job);
      send(200, job);
      setImmediate(pump);
      return;
    }
    const j = jobs.get(id);
    if (!j) return send(404, { error: "Render not found" });
    if (!post && !op) return send(200, j);
    if (!post && op === "reports" && j.state === "complete")
      return send(200, JSON.parse(readFileSync(path(j, "reports"), "utf8")));
    if (post && op === "cancel" && !terminal.includes(j.state)) {
      j.state = "cancelled";
      j.note = "Cancelled";
      save(j);
      if (active === j) await instance?.close();
      else clean(j);
      return send(200, j);
    }
    if (post && op === "retry" && j.state === "failed" && active !== j) {
      j.state = "queued";
      j.note = "Retrying";
      save(j);
      setImmediate(pump);
      return send(200, j);
    }
    if (post && op === "remove" && terminal.includes(j.state) && active !== j) {
      clean(j, true);
      jobs.delete(id);
      return send(200, { ok: true });
    }
    if (!["output", "input", "reports"].includes(op) && !/^chunk-\d+$/.test(op))
      return send(400, { error: "Unknown operation" });
    const file = path(j, op);
    if (!post && op === "output" && j.state === "complete") {
      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Length", statSync(file).size);
      return pipeline(createReadStream(file), res);
    }
    if (
      active !== j ||
      j.state !== "running" ||
      req.headers["x-render-token"] !== token
    )
      return send(403, { error: "Worker only" });
    if (post && op !== "input") {
      await pipeline(req, createWriteStream(file + ".part"));
      if (active !== j || j.state !== "running")
        return send(409, { error: "Stopped" });
      renameSync(file + ".part", file);
      if (op.startsWith("chunk-")) j.checkpoint = Number(op.slice(6));
      save(j);
      return send(200, { ok: true });
    }
    if (!post && existsSync(file)) {
      if (op.startsWith("chunk-")) j.resumed++;
      res.setHeader("Content-Type", "application/octet-stream");
      return pipeline(createReadStream(file), res);
    }
    return send(204, {});
  }
  return { handle, close };
}
