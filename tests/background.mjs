import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
const origin = process.env.FORGE_URL || "http://127.0.0.1:5173";
async function api(path = "", body) {
  const r = await fetch(origin + "/__forge/jobs" + path, {
    headers: { "X-ReelForge": "local" },
    method: body ? "POST" : "GET",
    body,
  });
  assert.ok(r.ok, await (r.ok ? "" : r.text()));
  return path.endsWith("output") ? r.arrayBuffer() : r.json();
}
const browser = await chromium.launch({ channel: "chrome" });
const ids = [];
try {
  const p = await browser.newPage();
  p.on("pageerror", console.error);
  await p.goto(origin);
  await p.getByText("Create reel", { exact: true }).first().waitFor();
  const prefix = "Queue QA " + Date.now();
  await p.evaluate(async (name) => {
    const { empty, textClip, mediaClip } = await import("/src/model.js");
    const { store, importFile } = await import("/src/media.js");
    const { wav } = await import("/src/narration.js");
    const voice = await importFile(
      wav(
        Int16Array.from(
          { length: 24000 * 6 },
          (_, i) => 3200 * Math.sin(i / 14),
        ),
      ),
    );
    const project = {
      ...empty(),
      name,
      script: "Queue test",
      voice: voice.id,
      assets: [voice],
      clips: [mediaClip(voice, 0, 6, "voice"), textClip("Queue test", 0, 6)],
    };
    await store("project", project);
  }, prefix);
  await p.reload();
  await p.getByRole("button", { name: "Export", exact: true }).first().click();
  await p.getByRole("button", { name: "Export in background" }).click();
  await p.getByRole("dialog", { name: "Background renders" }).waitFor();
  const first = (await api()).jobs.find((j) => j.name === prefix);
  ids.push(first.id);
  const more = await p.evaluate(async () => {
    const { enqueueExport } = await import("/src/renderClient.js");
    const { store } = await import("/src/media.js");
    const project = await store("project");
    const a = await enqueueExport(project, 720, 30);
    const b = await enqueueExport(project, 720, 30);
    return [a.id, b.id];
  });
  ids.push(...more);
  assert.equal((await api("/" + more[1] + "/cancel", "1")).state, "cancelled");
  if (process.argv.includes("--freeze")) {
    const cdp = await p.context().newCDPSession(p);
    await p.evaluate(() => {
      window.beats = 0;
      setInterval(() => window.beats++, 40);
    });
    await cdp.send("Debugger.enable");
    const paused = new Promise((resolve) =>
      cdp.once("Debugger.paused", resolve),
    );
    await cdp.send("Debugger.pause");
    await paused;
    const ticks = async () =>
      (
        await cdp.send("Runtime.evaluate", {
          expression: "window.beats",
          returnByValue: true,
        })
      ).result.value;
    const baseline = await ticks();
    console.log("Editor frozen. Testing independent workers.");
    const job = await api("/" + ids[0]);
    assert.ok(["queued", "running"].includes(job.state));
    for (let i = 0; i < 180; i++) {
      if ((await api("/" + ids[0])).state === "complete") break;
      await sleep(500);
    }
    assert.equal((await api("/" + ids[0])).state, "complete");
    assert.equal(await ticks(), baseline);
    await cdp.send("Debugger.resume");
    console.log("First export completed while page timers were frozen.");
  }
  await p.close();
  console.log("Editor closed, testing independent workers.");
  let awake = false;
  for (const id of ids.slice(0, 2)) {
    let j;
    for (let i = 0; i < 200; i++) {
      const data = await api();
      awake ||= data.awake;
      j = data.jobs.find((x) => x.id === id);
      if (["complete", "failed", "cancelled"].includes(j.state)) break;
      await sleep(550);
    }
    console.log(j, awake);
    assert.equal(j.state, "complete");
    const data = await api("/" + id + "/output");
    assert.ok(data.byteLength > 20000);
    const check = await browser.newPage();
    await check.goto(origin);
    const result = await check.evaluate(async (id) => {
      const v = document.createElement("video");
      v.src = URL.createObjectURL(
        await (
          await fetch("/__forge/jobs/" + id + "/output", {
            headers: { "X-ReelForge": "local" },
          })
        ).blob(),
      );
      await new Promise((res, rej) => {
        v.onloadeddata = res;
        v.onerror = rej;
      });
      return [v.duration, v.videoWidth, v.videoHeight];
    }, id);
    console.log("Verified MP4", result);
    assert.ok(Math.abs(result[0] - 6) < 0.12);
    await check.close();
  }
  if (process.platform === "win32") {
    assert.ok(awake, "No power guard confirmed");
    for (let i = 0; i < 30; i++) {
      if ((await api("/" + ids[1])).notification) break;
      await sleep(400);
    }
    assert.equal((await api("/" + ids[1])).notification, "submitted");
    assert.equal((await api()).awake, false);
    console.log("Windows alert submitted and automatic sleep guard released.");
  }
} finally {
  await browser.close();
  for (const id of ids) {
    const job = await api("/" + id);
    if (["failed", "complete", "cancelled"].includes(job.state))
      await api("/" + id + "/remove", "1").catch(() => {});
  }
}
