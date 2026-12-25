import { page, browser, errors } from "./browser.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
try {
  const data = await page.evaluate(
    async (base64) => {
      const video = document.createElement("video");
      const raw = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0));
      video.src = URL.createObjectURL(new Blob([raw], { type: "video/mp4" }));
      await new Promise((ok, no) => {
        video.onloadedmetadata = ok;
        video.onerror = no;
      });
      const c = document.createElement("canvas");
      c.width = 720;
      c.height = 1280;
      const g = c.getContext("2d", { willReadFrequently: true });
      const read = async (t) => {
        await new Promise((ok, no) => {
          video.onseeked = ok;
          video.onerror = no;
          video.currentTime = t;
        });
        g.drawImage(video, 0, 0);
        return Array.from(
          { length: 16 },
          (_, j) =>
            g.getImageData(
              (j % 4) * 180 + 28,
              Math.floor(j / 4) * 320 + 47,
              124,
              225,
            ).data,
        );
      };
      let min = Infinity,
        checks = 0;
      const faults = [];
      for (let i = 0; i < 17; i++) {
        const a = await read(i + 0.12),
          b = await read(i + 0.79);
        for (let j = 0; j < 16; j++) {
          let count = 0;
          for (let p = 0; p < a[j].length; p += 4)
            if (
              Math.abs(a[j][p] - b[j][p]) +
                Math.abs(a[j][p + 1] - b[j][p + 1]) +
                Math.abs(a[j][p + 2] - b[j][p + 2]) >
              95
            )
              count++;
          min = Math.min(min, count);
          checks++;
          if (count < 25) faults.push([i, j, count]);
        }
      }
      return { checks, min, faults, duration: video.duration };
    },
    readFileSync(".local/rig7-M2D.mp4", "base64"),
  );
  console.log(data);
  assert.deepEqual(data.faults, []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
