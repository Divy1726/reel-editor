import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.routeWebSocket(/.*/, () => {});
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.text().startsWith("export ")) console.log(m.text());
  });
  await p.goto("http://127.0.0.1:5173/");
  await p.waitForSelector("#full-script");
  const result = await p.evaluate(async (quick) => {
    const { empty, ratios, dimensions, textClip, mediaClip } =
      await import("/src/model.js");
    const renderer = performance
      .getEntriesByType("resource")
      .find((r) => new URL(r.name).pathname === "/src/render.js");
    const { renderMP4 } = await import(renderer.name);
    const { wav } = await import("/src/narration.js");
    // Import the page's actual media cache even after Vite hot reload.
    const media = performance
      .getEntriesByType("resource")
      .find((r) => new URL(r.name).pathname === "/src/media.js");
    const { importFile } = await import(media.name);
    const { effects } = await import("/src/audioTools.js");
    const { accents } = await import("/src/accents.js");
    const result = [];
    for (const seconds of quick ? [] : [15, 30, 60]) {
      const voice = await importFile(
        wav(
          Int16Array.from({ length: 24000 * seconds }, (_, i) =>
            Math.round(4200 * Math.sin(i * 0.043)),
          ),
        ),
      );
      const clips = [
        mediaClip(voice, 0, seconds, "voice"),
        ...Array.from({ length: seconds }, (_, i) =>
          textClip("Check " + (i + 1), i, i + 1),
        ),
      ];
      const project = {
        ...empty(),
        ratio: "9:16",
        voice: voice.id,
        assets: [voice],
        clips,
        sfx: true,
        autoSfx: true,
        sfxVolume: 50,
      };
      const start = performance.now(),
        blob = await renderMP4(
          project,
          720,
          30,
          () => {},
          new AbortController().signal,
        );
      const video = document.createElement("video"),
        url = URL.createObjectURL(blob);
      try {
        await new Promise((ok, bad) => {
          video.onloadeddata = ok;
          video.onerror = () => bad(Error("Invalid MP4"));
          video.src = url;
        });
        await new Promise((ok, bad) => {
          video.onseeked = ok;
          video.onerror = () => bad(Error("Invalid tail"));
          video.currentTime = seconds - 0.2;
        });
        const a = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(
          await blob.arrayBuffer(),
        );
        if (
          Math.abs(a.duration - seconds) > 0.06 ||
          Math.abs(video.duration - seconds) > 0.05 ||
          !a
            .getChannelData(0)
            .slice(-9000)
            .some((v) => Math.abs(v) > 0.05)
        )
          throw Error("Invalid duration or silent tail");
        result.push({
          seconds,
          bytes: blob.size,
          ms: Math.round(performance.now() - start),
          audio: a.duration,
          video: video.duration,
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    for (const sound of accents) {
      const render = async (clips, level = 1) => {
        const ctx = new OfflineAudioContext(1, 48000, 48000);
        effects(
          {
            mute: {},
            sfx: true,
            sceneAsset: "hook",
            clips: clips.map((c) => ({
              ...c,
              asset: "hook",
              isHook: true,
              track: "visual",
            })),
            sceneSounds: [
              {
                sound,
                soundLevel: level,
                soundAt: 0.4,
                start: 0,
                end: 1,
                ambience: "Off",
              },
            ],
          },
          ctx,
          0,
          [],
        );
        return (await ctx.startRendering()).getChannelData(0);
      };
      const full = await render([{ start: 0, end: 1 }]),
        split = await render([
          { start: 0, end: 0.54 },
          { start: 0.54, end: 1, offset: 0.54 },
        ]);
      if (
        !full.some((x) => Math.abs(x) > 0.005) ||
        full.slice(0, 19000).some(Boolean) ||
        (await render([{ start: 0, end: 1 }], 0)).some(Boolean) ||
        split.some((x, i) => Math.abs(x - full[i]) > 0.02)
      )
        throw Error("Invalid accent " + sound);
    }
    return result;
  }, process.argv.includes("--audio"));
  console.log(result, errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
