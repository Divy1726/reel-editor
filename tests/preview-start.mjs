import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.setViewportSize({ width: 1536, height: 730 });
  await page.route("**/__forge/jobs", (r) =>
    r.fulfill({
      json: {
        jobs: [
          {
            id: "a",
            name: "Fourteen months of silence. Then his ex texted.",
            type: "export",
            percent: 100,
            state: "complete",
            note: "Ready",
            policy: "Accelerated",
            renderer:
              "ANGLE (NVIDIA, NVIDIA GeForce GTX 1050 Ti (0x00001C8C) Direct3D11 vs_5_0 ps_5_0, D3D11)",
          },
        ],
      },
    }),
  );
  await page.goto("http://127.0.0.1:5173/");
  await click("Render queue");
  const card = page.locator(".job-card");
  await card.getByText("NVIDIA GeForce GTX 1050 Ti", { exact: true }).waitFor();
  assert.ok(await card.evaluate((e) => e.scrollWidth === e.clientWidth));
  await card.screenshot({ path: ".local/queue-after.png" });
  await page.keyboard.press("Escape");
  await card.waitFor({ state: "hidden" });
  await click("Script to Reel");
  await click("World Library");
  const search = page.getByLabel("Search locations");
  await search.fill("beach");
  assert.ok(
    await search.evaluate(
      (e) =>
        getComputedStyle(e).borderTopWidth === "0px" &&
        Math.abs(
          e.getBoundingClientRect().top -
            e.parentElement.getBoundingClientRect().top,
        ) <= 1,
    ),
  );
  await page
    .locator(".wl-search")
    .screenshot({ path: ".local/search-after.png" });
  await click("Clear search");
  assert.equal(await search.inputValue(), "");
  await click("Done");
  await page.evaluate(async () => {
    const { movieWriter, videoSettings } = await import("/src/movieWriter.js");
    const { importFile, store } = await import("/src/media.js");
    const { empty, mediaClip } = await import("/src/model.js");
    const { mux, finish } = movieWriter({
      video: { codec: "avc", width: 128, height: 128 },
    });
    const encoder = new VideoEncoder({
      output: (chunk, meta) => mux.addVideoChunk(chunk, meta),
      error: (e) => {
        throw e;
      },
    });
    encoder.configure(
      await videoSettings({
        width: 128,
        height: 128,
        framerate: 30,
        bitrate: 250000,
      }),
    );
    const canvas = new OffscreenCanvas(128, 128),
      ctx = canvas.getContext("2d");
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i < 45 ? "red" : "blue";
      ctx.fillRect(0, 0, 128, 128);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((i * 1e6) / 30),
        duration: 33333,
      });
      encoder.encode(frame, { keyFrame: i % 30 === 0 });
      frame.close();
    }
    await encoder.flush();
    encoder.close();
    const asset = await importFile(
      new File([finish()], "test.mp4", { type: "video/mp4" }),
    );
    await store("project", {
      ...empty(),
      name: "Playback test",
      assets: [asset],
      clips: [mediaClip(asset, 0, 3)],
    });
  });
  await page.reload();
  await page.waitForSelector(".player canvas");
  await page.evaluate(async () => {
    const { cache, waitFor } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => new URL(r.name).pathname === "/src/media.js").name
    );
    const video = [...cache.values()].find(
      (m) => m.el instanceof HTMLVideoElement,
    ).el;
    video.currentTime = 2.7;
    await waitFor(video, "seeked");
    window.probe = { video, starts: [], frames: [] };
    const play = video.play.bind(video);
    video.play = () => {
      window.probe.starts.push([video.currentTime, video.seeking]);
      return play();
    };
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (el, ...args) {
      if (el === video)
        window.probe.frames.push([video.currentTime, video.seeking]);
      return draw.call(this, el, ...args);
    };
  });
  await click("Play");
  await page.waitForFunction(() => window.probe.frames.length >= 3);
  await click("Pause");
  const [start, frame] = await page.evaluate(() => [
    window.probe.starts[0],
    window.probe.frames[0],
  ]);
  console.log({ start, frame });
  for (const [pos, seeking] of [start, frame]) assert.ok(pos < 0.5 && !seeking);
  await click("Play");
  await click("Pause");
  await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => window.probe.video.paused));
  await click("Loop");
  await click("Play");
  await page.waitForFunction(() =>
    window.probe.starts.slice(2).some(([t, seeking]) => t < 0.05 && !seeking),
  );
  await click("Pause");
  await click("Loop");
  await click("Open editor");
  await click("Play");
  await page.waitForFunction(() => window.probe.video.currentTime > 2.5);
  await page.getByRole("button", { name: "Play", exact: true }).waitFor();
  await click("Play");
  await page.waitForFunction(
    () => window.probe.video.currentTime < 0.5 && !window.probe.video.paused,
  );
  await click("Pause");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
