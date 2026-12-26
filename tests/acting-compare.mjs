// Local, randomized reviewer handoff plus native-resolution decoder checks.
import { page, browser, errors } from "./browser.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import assert from "node:assert/strict";
const root = process.env.PROOF_DIR || ".local/audit/";
try {
  await page.goto("http://127.0.0.1:5173/package.json");
  const films = randomInt(2) ? ["before", "after"] : ["after", "before"];
  const reports = [];
  for (const film of films) {
    const mp4 = readFileSync(root + film + ".mp4");
    const result = await page.evaluate(async (encoded) => {
      const v = document.createElement("video");
      document.body.replaceChildren(v);
      v.muted = true;
      const blob = new Blob(
        [Uint8Array.from(atob(encoded), (s) => s.charCodeAt(0))],
        { type: "video/mp4" },
      );
      v.src = URL.createObjectURL(blob);
      await new Promise((ok, fail) => {
        v.onloadeddata = ok;
        v.onerror = fail;
      });
      const cv = document.createElement("canvas");
      cv.width = v.videoWidth;
      cv.height = v.videoHeight;
      const g = cv.getContext("2d", { willReadFrequently: true });
      let face, frame;
      for (const t of [1.2, 5, 9, 12, 14.8, 18.6, 20.5, ... (v.duration>34 ? [24,28,31,34]:[])]) {
        // seeked may fire before the compositor has presented a decoder surface.
        await new Promise((ok, fail) => {
          let token;
          // A paused hardware decoder can present the first seek without a
          // compositor callback. Accept only a decoded, timestamped surface.
          const done = () => {
            clearTimeout(timeout);
            v.cancelVideoFrameCallback(token);
            v.onseeked = null;
            ok();
          };
          v.onseeked = () => {
            if (v.readyState < 2) return;
            const sample = new VideoFrame(v);
            const match = Math.abs(sample.timestamp / 1e6 - t) < 0.035;
            sample.close();
            if (match) done();
          };
          const timeout = setTimeout(() => {
            v.cancelVideoFrameCallback(token);
            fail(Error("No matching decoded frame at " + t));
          }, 12000);
          const present = (_, meta) => {
            if (Math.abs(meta.mediaTime - t) < 0.035) {
              done();
            } else token = v.requestVideoFrameCallback(present);
          };
          token = v.requestVideoFrameCallback(present);
          v.onerror = fail;
          v.currentTime = t;
        });
        const frameAt = new VideoFrame(v);
        g.drawImage(frameAt, 0, 0);
        frameAt.close();
        if (
          !g
            .getImageData(0, 0, cv.width, cv.height)
            .data.some((v, i) => i % 4 !== 3 && v > 120)
        )
          throw Error("Dark frame " + t + " in " + blob.size + " byte file");
        if (t === 14.8) {
          frame = cv.toDataURL().split(",")[1];
          const box = document.createElement("canvas");
          box.width = 620;
          box.height = 640;
          box.getContext("2d").drawImage(cv, -230, -200);
          face = box.toDataURL().split(",")[1];
        }
      }
      const ctx = new OfflineAudioContext(1, 1, 48000);
      const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
      const digest = await crypto.subtle.digest(
        "SHA-256",
        audio.getChannelData(0),
      );
      return {
        face,
        frame,
        w: cv.width,
        h: cv.height,
        audio: Array.from(new Uint8Array(digest)),
      };
    }, mp4.toString("base64"));
    assert.equal(result.w, 1080);
    assert.equal(result.h, 1920);
    for (const key of ["face", "frame"])
      writeFileSync(
        root + film + "-" + key + ".png",
        Buffer.from(result[key], "base64"),
      );
    reports.push(result.audio);
  }
  assert.deepEqual(reports[0], reports[1]);
  assert.deepEqual(errors, []);
  writeFileSync(
    root + "review.html",
    `<!doctype html><meta charset="UTF-8"><title>ReelForge · Performance review</title>
<style>body{background:#151518;color:#eee;font:16px system-ui;text-align:center}video{max-width:90vw;height:70vh}button{margin:8px;background:#F65348;color:#fff;font:bold 16px system-ui;padding:10px 20px;border:0;border-radius:10px}p{color:#ddd}</style>
<h2>Performance review</h2><video id="v" controls src="${films[0]}.mp4"></video>
<div><button onclick="switchTo(0)">A</button><button onclick="switchTo(1)">B</button></div>
<p>Compare the same moment. Score speech, eye contact, reactions and hand contact before revealing the order.</p>
<details><summary>Reveal order</summary>A · ${films[0]} &nbsp; B · ${films[1]}</details>
<script>const files=${JSON.stringify(films)};function switchTo(i){const t=v.currentTime;v.pause();v.src=files[i]+'.mp4';v.currentTime=t}</script>`,
  );
  console.log("Matched decoded PCM and checked paired full-size MP4 frames");
} finally {
  await browser.close();
}
