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
  const result = await p.evaluate(async () => {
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
    const item = await importFile(
      wav(
        Int16Array.from(
          { length: 12000 },
          (_, i) => Math.sin(i * 0.114) * 15000,
        ),
      ),
    );
    const missing = {
      ...empty(),
      voice: item.id,
      assets: [item],
      clips: [
        { ...mediaClip(item, 0, 0.5, "voice"), asset: "unavailable-voice" },
        textClip("Missing audio", 0, 0.5),
      ],
    };
    try {
      await renderMP4(missing, 720, 30, () => {}, new AbortController().signal);
      throw Error("Export silently dropped an unavailable voice");
    } catch (e) {
      if (!e.message.includes("Narration could not be decoded")) throw e;
    }
    let success = 0,
      fail = [],
      maxDrift = 0,
      stopped = 0;
    for (const ratio of Object.keys(ratios))
      for (const [size, fps] of [
        [720, 30],
        [1080, 30],
        [720, 60],
      ]) {
        const project = {
          ...empty(),
          ratio,
          voice: item.id,
          assets: [item],
          clips: [
            mediaClip(item, 0, 0.5, "voice"),
            textClip("STRESS / 01", 0, 0.5),
          ],
        };
        const abort = new AbortController();
        if (fps === 60)
          try {
            await renderMP4(
              project,
              size,
              fps,
              () => abort.abort(),
              abort.signal,
            );
            fail.push("ignored cancellation");
          } catch (e) {
            if (e.name === "AbortError") stopped++;
            else fail.push(e.message);
          }
        const start = performance.now();
        let url;
        try {
          const video = document.createElement("video");
          const blob = await renderMP4(
            project,
            size,
            fps,
            () => {},
            new AbortController().signal,
          );
          url = URL.createObjectURL(blob);
          await new Promise((ok, bad) => {
            video.onloadeddata = ok;
            video.onerror = () => bad(Error("decode failed"));
            video.src = url;
          });
          const audio = await new OfflineAudioContext(
            1,
            24000,
            48000,
          ).decodeAudioData(await blob.arrayBuffer());
          const [w, h] = dimensions(ratio, size);
          const diff = Math.abs(audio.duration - video.duration);
          if (
            w !== video.videoWidth ||
            h !== video.videoHeight ||
            diff > 0.06 ||
            Math.abs(video.duration - 0.5) > 0.04 ||
            !audio.getChannelData(0).some((x) => Math.abs(x) > 0.1)
          )
            throw Error(
              "bad output " +
                JSON.stringify([
                  w,
                  h,
                  video.videoWidth,
                  video.videoHeight,
                  audio.duration,
                  video.duration,
                ]),
            );
          maxDrift = Math.max(maxDrift, diff);
          success++;
          console.log(
            "export " +
              ratio +
              " " +
              size +
              "p " +
              fps +
              " fps " +
              Math.round(performance.now() - start) +
              "ms",
          );
        } catch (e) {
          fail.push([ratio, size, fps, e.message]);
        } finally {
          if (url) URL.revokeObjectURL(url);
        }
      }
    return { success, stopped, maxDrift, fail };
  });
  console.log(result, errors);
  assert.deepEqual(errors, []);
  assert.deepEqual(result.fail, []);
  assert.equal(result.success, 21);
  assert.equal(result.stopped, 7);
} finally {
  await b.close();
}
