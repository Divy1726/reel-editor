import { page, browser, errors } from "./browser.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const solo = process.env.HAIR_TEST === "1";
mkdirSync(".local", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173/");
  await page.exposeFunction("saveSix", (ext, data) =>
    writeFileSync(
      (solo ? ".local/rachel-hair." : ".local/sitcom-six.") + ext,
      Buffer.from(data, "base64"),
    ),
  );
  await page.evaluate(
    async ({ quick, solo }) => {
      const { stage } = await import("/src/clayStage.js");
      const { stageTwoCast } = await import("/src/stageTwoCast.js");
      const { movieWriter } = await import("/src/movieWriter.js");
      const canvas = (w, h) =>
        Object.assign(document.createElement("canvas"), {
          width: w,
          height: h,
        });
      const w = 360,
        h = 640,
        cv = canvas(w, h),
        out = stage(cv, w, h, false, true);
      const sheet = canvas(w * 3, h * 2),
        g = sheet.getContext("2d");
      const seconds = solo ? 15 : 3;
      const ids = solo
        ? ["rachel"]
        : ["joey", "rachel", "monica", "peter", "lois", "brian"];
      const fps = 24,
        N = quick ? 1 : fps * seconds;
      const writer = quick
        ? null
        : movieWriter({
            video: { codec: "avc", width: w, height: h, frameRate: fps },
          });
      const enc = quick
        ? null
        : new VideoEncoder({
            output: (chunk, meta) => writer.mux.addVideoChunk(chunk, meta),
            error: (e) => {
              throw e;
            },
          });
      enc?.configure({
        codec: "avc1.42001f",
        width: w,
        height: h,
        framerate: fps,
        bitrate: 2600000,
        latencyMode: "realtime",
      });
      let tick = 0;
      for (const [i, id] of ids.entries()) {
        const c = stageTwoCast.find((c) => c.id === id),
          samples = [];
        const draw = await out.load(
          {
            look: i % 2 ? "M2D" : "Toon",
            actor: c.role,
            who: solo ? "Narrator" : c.role,
            place: i < 3 ? "Cafe" : "Home",
            action: solo ? "Listen" : "Talk",
            light: "Day",
            mood: [
              "Smirk",
              "Happy",
              "Confused",
              "Happy",
              "Suspicious",
              "Deadpan",
            ][i],
            crowd: "Off",
            lens: "Wide",
            start: 0,
            end: seconds,
            focus: "Performance",
            words: [
              { word: "Well", at: 0.25 },
              { word: "then", at: 1.7 },
            ],
            text: "Well then", direction:id==="rachel"?"Hair set: tuck":"",
            marks: false,
            gesture: "Auto",
            mouthCues: Array.from("XBDEAXCFDX", (v, j) => [
              j * 0.3,
              (j + 1) * 0.3,
              v,
            ]),
            observeInk: (s) => samples.push(s),
          },
          { Boy: c, Girl: c },
          true,
        );
        for (let j = 0; j < N; j++) {
          const t = quick ? 1.18 : j / fps;
          draw(t, solo ? 0 : 0.46);
          if (quick || j === 18)
            g.drawImage(cv, (i % 3) * w, Math.floor(i / 3) * h);
          if (enc) {
            const frame = new VideoFrame(cv, {
              timestamp: Math.round((tick++ * 1e6) / fps),
              duration: Math.round(1e6 / fps),
            });
            enc.encode(frame, { keyFrame: j === 0 });
            frame.close();
            if (enc.encodeQueueSize > 6) await enc.flush();
          }
        }
        if (!samples.some((s) => s.signatureItem))
          throw Error(id + " missing signature");
        if (id === "rachel" && !samples.some((s) => s.hairTuck > 0.95))
          throw Error("missing hair tuck");
        if (solo && !quick) {
          const hits = samples.filter(
            (s, i) => s.hairTuck > 0.95 && !(samples[i - 1]?.hairTuck > 0.95),
          );
          if (hits.length !== 1)
            throw Error("Expected one directed hair adjustment, got " + hits.length);
        }
      }
      if (!solo) await window.saveSix("png", sheet.toDataURL().split(",")[1]);
      if (enc) {
        await enc.flush();
        enc.close();
        const file = writer.finish(),
          v = document.createElement("video");
        v.src = URL.createObjectURL(file);
        await new Promise((ok, no) => {
          v.onloadeddata = ok;
          v.onerror = no;
        });
        if (Math.abs(v.duration - ids.length * seconds) > 0.06)
          throw Error("duration");
        for (const time of solo
          ? [0.7, 6.25, 13.5]
          : ids.map((_, i) => i * 3 + 0.75))
          await new Promise((ok, no) => {
            v.onseeked = ok;
            v.onerror = no;
            v.currentTime = time;
          });
        const data = await new Promise((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(r.result.split(",")[1]);
          r.onerror = no;
          r.readAsDataURL(file);
        });
        await window.saveSix("mp4", data);
      }
    },
    { quick: !!process.env.QUICK, solo },
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
