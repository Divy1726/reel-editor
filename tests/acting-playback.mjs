import { browser, page, errors } from "./browser.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import os from "node:os";
import assert from "node:assert/strict";
const root = ".local/acting/";
const samples = [];
let busy = false;
const timer = setInterval(() => {
  if (busy) return;
  busy = true;
  execFile(
    "nvidia-smi",
    ["--query-gpu=memory.used", "--format=csv,noheader,nounits"],
    { windowsHide: true },
    (e, v) => {
      busy = false;
      samples.push([
        Math.round((os.totalmem() - os.freemem()) / 1048576),
        e ? null : parseInt(v),
      ]);
    },
  );
}, 1500);
try {
  await page.goto("http://127.0.0.1:5173/package.json");
  for (const file of ["motion", "cinema/after"]) {
    const stats = await page.evaluate(
      async ({ src, motion }) => {
        const v = document.createElement("video");
        document.body.replaceChildren(v);
        v.src = URL.createObjectURL(
          new Blob([Uint8Array.from(atob(src), (c) => c.charCodeAt(0))], {
            type: "video/mp4",
          }),
        );
        v.muted = true;
        const cv = document.createElement("canvas");
        cv.width = 900;
        cv.height = 4 * 250;
        const g = cv.getContext("2d");
        let n = 0;
        const times = motion ? [0.8, 4.8, 6.8, 8.8] : [3.1, 13.1, 21.2, 28.2];
        const begin = performance.now();
        const ended = new Promise((resolve, reject) => {
          v.onended = resolve;
          v.onerror = reject;
        });
        function frame(t, { mediaTime }) {
          if (
            n < 20 &&
            mediaTime >= times[Math.floor(n / 5)] + (n % 5) * 0.113
          ) {
            const w = v.videoWidth,
              h = v.videoHeight;
            if (motion)
              g.drawImage(
                v,
                (Math.floor(n / 5) % 3) * 360,
                0,
                360,
                500,
                (n % 5) * 180,
                Math.floor(n / 5) * 250,
                180,
                250,
              );
            else
              g.drawImage(
                v,
                0,
                h * 0.1,
                w,
                1500,
                (n % 5) * 180,
                Math.floor(n / 5) * 250,
                180,
                250,
              );
            n++;
          }
          if (n < 20) v.requestVideoFrameCallback(frame);
        }
        v.requestVideoFrameCallback(frame);
        await v.play();
        await ended;
        const { totalVideoFrames: frames, droppedVideoFrames: drops } =
          v.getVideoPlaybackQuality();
        return {
          n,
          frames,
          drops,
          duration: v.duration,
          elapsed: (performance.now() - begin) / 1000,
          strip: cv.toDataURL(),
        };
      },
      {
        src: readFileSync(root + file + ".mp4", "base64"),
        motion: file === "motion",
      },
    );
    const { strip, ...result } = stats;
    writeFileSync(
      root + file + "-strip.png",
      Buffer.from(strip.split(",")[1], "base64"),
    );
    console.log(file, result);
    assert.equal(stats.n, 20);
  }
  assert.deepEqual(errors, []);
} finally {
  clearInterval(timer);
  writeFileSync(root + "playback-memory.json", JSON.stringify(samples));
  await browser.close();
}
