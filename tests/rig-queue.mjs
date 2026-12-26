// Disposable local queue + Chrome profile. Never opens a user's project store.
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { resolve, join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { renderQueue } from "../ai/renderQueue.mjs";
import { createEngine } from "../ai/engine.mjs";
const dir = process.env.PROOF_DIR || ".local/skinQA/gpu/cinema";
const movie = readFileSync(join(dir, "after.mp4"));
const engine = createEngine(resolve(".local/ai"));
let queue, browser;
const server = await createServer({
  configFile: false,
  cacheDir: ".local/skinQA/queueVite",
  server: {
    host: "127.0.0.1",
    port: 5192,
    strictPort: true,
    hmr: false,
    watch: null,
  },
  optimizeDeps: { entries: ["index.html"] },
  plugins: [
    {
      name: "isolated-queue",
      configureServer(vite) {
        queue = renderQueue(vite, engine, "qa-" + randomUUID());
        vite.middlewares.use("/__forge", async (req, res) => {
          const send = (code, data) => {
            res.statusCode = code;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          };
          if (
            req.headers.host !== "127.0.0.1:5192" ||
            req.headers["x-reelforge"] !== "local" ||
            (req.headers.origin &&
              req.headers.origin !== "http://127.0.0.1:5192") ||
            !req.url.startsWith("/jobs")
          )
            return send(403, {});
          try {
            await queue.handle(req, res, send);
          } catch (e) {
            send(500, { error: e.message });
          }
        });
      },
    },
  ],
});
try {
  await server.listen();
  const origin = "http://127.0.0.1:5192";
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  await page.goto(origin + "/package.json");
  const original = await page.evaluate(async (encoded) => {
    const { importFile, store } = await import("/src/media.js");
    const { empty, mediaClip } = await import("/src/model.js");
    const { wav } = await import("/src/narration.js");
    const { rate } = await import("/src/voiceSample.js");
    const file = new File(
      [Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))],
      "acting.mp4",
      { type: "video/mp4" },
    );
    const audio = await new AudioContext({ sampleRate: rate }).decodeAudioData(
      await file.arrayBuffer(),
    );
    const voice = await importFile(
      wav(
        Int16Array.from(audio.getChannelData(0), (v) =>
          Math.round(Math.min(1, Math.max(-1, v)) * 32767),
        ),
      ),
    );
    const clip = await importFile(file);
    const d = Math.min(clip.duration, voice.duration);
    const project = {
      ...empty(),
      ratio: "9:16",
      voice: voice.id,
      assets: [clip, voice],
      clips: [mediaClip(clip, 0, d), mediaClip(voice, 0, d, "voice")],
    };
    await store("qa-project", project);
    return JSON.stringify(project);
  }, movie.toString("base64"));
  await page.reload();
  const job = await page.evaluate(async (original) => {
    const { store } = await import("/src/media.js");
    const { pack } = await import("/src/jobPacket.js");
    const p = await store("qa-project");
    if (JSON.stringify(p) !== original) throw Error("saved project changed");
    const assets = {};
    for (const a of p.assets) assets[a.id] = await store(a.id);
    const r = await fetch("/__forge/jobs/export", {
      method: "POST",
      headers: { "X-ReelForge": "local", "X-Render-Name": "2D QA" },
      body: pack({ p, assets, res: 1080, fps: 30 }),
    });
    if (!r.ok) throw Error(await r.text());
    return r.json();
  }, original);
  await browser.close();
  const get = (op = "") =>
    fetch(origin + "/__forge/jobs/" + job.id + op, {
      headers: { "X-ReelForge": "local" },
    });
  let result;
  for (let i = 0; i < 480; i++) {
    await wait(1000);
    result = await (await get()).json();
    if (i % 15 === 0) console.log(result.state, result.percent, result.note);
    if (["complete", "failed", "cancelled"].includes(result.state)) break;
  }
  console.log(result.state, result.renderer, result.note);
  assert.equal(result.state, "complete");
  const out = Buffer.from(await (await get("/output")).arrayBuffer());
  assert.ok(out.length > 100000);
  writeFileSync(join(dir, "queued.mp4"), out);
  browser = await chromium.launch({ channel: "chrome" });
  const check = await (
    await browser.newPage()
  ).evaluate(async (b) => {
    const bytes = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
    const sound = await new AudioContext().decodeAudioData(
      bytes.buffer.slice(0),
    );
    const v = document.createElement("video");
    v.muted = true;
    v.src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    await v.play();
    await new Promise((resolve, reject) => {
      v.onended = resolve;
      v.onerror = reject;
    });
    return {
      frames: v.getVideoPlaybackQuality().totalVideoFrames,
      w: v.videoWidth,
      h: v.videoHeight,
      d: v.duration,
      a: sound.duration,
      peak: sound
        .getChannelData(0)
        .reduce((m, v) => Math.max(m, Math.abs(v)), 0),
    };
  }, out.toString("base64"));
  console.log(check);
  assert.ok(
    check.w === 1080 &&
      check.h === 1920 &&
      check.peak > 0.05 &&
      Math.abs(check.d - check.a) < 0.1 &&
      check.frames === Math.ceil(JSON.parse(original).clips[0].end * 30 - 1e-7),
  );
} finally {
  await browser?.close();
  await queue?.close();
  await engine.close();
  await server.close();
}
