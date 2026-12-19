import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";

try {
  await page.goto("http://127.0.0.1:5173");
  await page.locator("canvas").first().waitFor();
  const cases = await page.evaluate(async () => {
    const { title } = await import("/src/typography.js");
    const { renderMP4 } = await import("/src/render.js");
    const { empty, textClip } = await import("/src/model.js");
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const p = { ...empty(), preset: "TYP Signature" };
    const c = textClip("Pull the lever,", 0, 0.6, {
      hookText: true,
      anim: "Phrases",
      font: "Inter Variable",
      upper: false,
      highlight: false,
      y: 76.5,
      x: 7,
      size: 53,
      outline: 7,
      align: "center",
      band: "Solid",
      bandColor: "#0044cc",
      bandOpacity: 100,
    });
    // Find the first and last rows of the actual painted band and white text.
    function measure(name, source, w, h) {
      const pixels = source.getImageData(0, 0, w, h).data;
      let top = h,
        bottom = -1,
        first = h,
        last = -1;
      for (let y = 0; y < h; y++) {
        const b = 4 * (y * w + Math.floor(w / 2)) + 2;
        if (
          name === "Frosted"
            ? pixels[b] < 218
            : pixels[b] > (name === "Gradient" ? 28 : 105)
        ) {
          top = Math.min(y, top);
          bottom = y;
        }
        for (let i = 4 * y * w; i < 4 * (y + 1) * w; i += 4) {
          if (pixels[i] > 165 && pixels[i + 1] > 165 && pixels[i + 2] > 165) {
            first = Math.min(first, y);
            last = y;
            break;
          }
        }
      }
      return {
        name,
        above: first - top,
        below: bottom - last,
        visible: first <= last && top < bottom,
      };
    }
    const results = [];
    function draw(name, props = {}, t = 0.3) {
      ctx.fillStyle = name === "Frosted" ? "blue" : "black";
      ctx.fillRect(0, 0, 1080, 1920);
      title(ctx, p, { ...c, ...props }, 1080, 1920, t);
      results.push(measure(name, ctx, 1080, 1920));
    }
    draw("Pull the lever,");
    draw("Frosted", { band: "Frosted" });
    draw("Gradient", { band: "Gradient", bandOpacity: 100 });
    draw("Capitals", { text: "FIVE PEOPLE", bandFull: false, bandHeight: 13 });
    draw("Descenders", {
      text: "going quickly",
      font: "Oswald",
      size: 72,
      bandHeight: 5,
    });
    draw("Two lines", {
      text: "A train is headed\ntoward five people",
      size: 69,
      phraseWords: 10,
    });
    draw("Top edge", { y: 0, bandHeight: 15 });
    draw("Bottom edge", { y: 100, bandHeight: 15 });
    draw(
      "Phrase change",
      { text: "First two words gap again", phraseWords: 3 },
      0.5,
    );
    draw("Accent", { band: "Accent", bandFull: false, accent: "#0044cc" });
    {
      const file = await renderMP4(
        { ...p, clips: [c] },
        720,
        30,
        () => {},
        new AbortController().signal,
      );
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      await new Promise((ok, bad) => {
        video.onloadeddata = ok;
        video.onerror = bad;
      });
      await new Promise((ok, bad) => {
        video.onseeked = ok;
        video.onerror = bad;
        video.currentTime = 0.3;
      });
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      results.push(measure("Decoded MP4", ctx, canvas.width, canvas.height));
      URL.revokeObjectURL(video.src);
    }
    return results;
  });
  console.table(cases);
  for (const x of cases) {
    assert.ok(
      x.visible && x.above > 0 && Math.abs(x.above - x.below) <= 3,
      JSON.stringify(x),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
