import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// Clicks distributed over a minute expose codec padding inserted during
// intermediate flushes. A short export, or just comparing durations, misses it.
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  await p.goto("http://127.0.0.1:5173/");
  const offsets = await p.evaluate(async () => {
    const { renderMP4 } = await import("/src/render.js");
    const { empty } = await import("/src/model.js");
    const media = performance
      .getEntriesByType("resource")
      .find((r) => r.name.includes("/src/media.js"));
    const { cache, audio } = await import(media?.name || "/src/media.js");
    const clicks = [1, 14, 32, 47, 59];
    const buffer = audio.createBuffer(1, 60 * 48000, 48000);
    const wave = buffer.getChannelData(0);
    for (const t of clicks)
      for (let i = 0; i < 1920; i++)
        wave[t * 48000 + i] = 0.7 * Math.sin(i * 0.13);
    cache.set("clicks", { buffer });
    const clip = {
      asset: "clicks",
      track: "voice",
      start: 0,
      end: 60,
      volume: 1,
    };
    const project = {
      ...empty(),
      sfx: true,
      autoSfx: true,
      ratio: "1:1",
      master: false,
      bar: false,
      clips: [clip],
    };
    const blob = await renderMP4(
      project,
      144,
      2,
      () => {},
      new AbortController().signal,
    );
    const decoded = await audio.decodeAudioData(await blob.arrayBuffer());
    const samples = decoded.getChannelData(0);
    return clicks.map((t) => {
      const from = (t - 0.25) * decoded.sampleRate;
      const n = samples
        .subarray(from, from + decoded.sampleRate * 0.5)
        .findIndex((x) => Math.abs(x) > 0.2);
      return n < 0 ? Infinity : 1000 * (n / decoded.sampleRate - 0.25);
    });
  });
  console.log("Audio clock offsets (ms)", offsets);
  assert(offsets.every((ms) => Math.abs(ms) < 35));
  assert(Math.max(...offsets) - Math.min(...offsets) < 3);
} finally {
  await browser.close();
}
