// Start a separate, loopback-only Vite preview after npm run build.
// Do not stop the user's running editor or touch their projects.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { setTimeout as sleep } from "node:timers/promises";
import { existsSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { pack } from "../src/jobPacket.js";
import { empty, textClip } from "../src/model.js";
const port = 4194,
  origin = "http://127.0.0.1:" + port;
const start = () =>
  preview({ preview: { host: "127.0.0.1", port, strictPort: true } });
const root = ".local/renders-preview";
assert.ok(
  !existsSync(root) ||
    !readdirSync(root).some((d) => existsSync(root + "/" + d + "/job.json")),
  "Do not run with existing preview jobs",
);
let server, browser, id;
async function api(path = "", body) {
  const r = await fetch(origin + "/__forge/jobs" + path, {
    method: body ? "POST" : "GET",
    body,
    headers: { "X-ReelForge": "local" },
  });
  if (!r.ok) throw Error(r.status + " " + (await r.text()));
  return r.json();
}
async function wait(until) {
  for (let i = 0; i < 400; i++) {
    const j = await api("/" + id);
    if (j.state === "failed") throw Error(j.note);
    if (until(j)) return j;
    await sleep(180);
  }
  throw Error("Timed out");
}
try {
  server = await start();
  const p = { ...empty(), clips: [textClip("Resume QA", 0, 18)] };
  id = (await api("/export", pack({ p, res: 720, fps: 30, assets: {} }))).id;
  const before = await wait((j) => j.checkpoint != null);
  console.log("Checkpoint saved", before.checkpoint, before.percent);
  assert.equal(before.state, "running");
  await server.close();
  server = null;
  await sleep(1100);
  server = await start();
  const after = await wait((j) => j.state === "complete");
  assert.ok(after.resumed > 0);
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  await page.goto(origin);
  const duration = await page.evaluate(async (id) => {
    const file = await (
      await fetch("/__forge/jobs/" + id + "/output", {
        headers: { "X-ReelForge": "local" },
      })
    ).blob();
    const el = document.createElement("video");
    el.src = URL.createObjectURL(file);
    await new Promise((yes, no) => {
      el.onloadeddata = yes;
      el.onerror = no;
    });
    for (const t of [0.5, 4.1, 16.5]) {
      el.currentTime = t;
      await new Promise((yes, no) => {
        el.onseeked = yes;
        el.onerror = no;
      });
    }
    return el.duration;
  }, id);
  assert.ok(Math.abs(duration - 18) < 0.1);
  console.log(
    "Worker restart passed",
    after.resumed,
    "restored segments, seconds",
    duration,
  );
} finally {
  await browser?.close();
  if (server && id) await api("/" + id + "/remove", "1").catch(() => {});
  await server?.close();
}
