import { page, browser, errors } from "./browser.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync(".local", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173/package.json",{timeout:60000});
  await page.exposeFunction("saveRigSample", (id, data) =>
    writeFileSync(".local/rig7-" + id, Buffer.from(data, "base64")),
  );
  page.on("console", (msg) => {
    if (msg.text().startsWith("check:")) console.log(msg.text());
  });
  const report = await page.evaluate(
    async ({ look, quick }) => {
      const { stage } = await import("/src/clayStage.js");
      const { stageTwoCast } = await import("/src/stageTwoCast.js");
      const { movieWriter } = await import("/src/movieWriter.js");
      const cv = document.createElement("canvas"),
        out = stage(cv, 180, 320, false, true);
      const actions = [
        "Walk",
        "Run",
        "Talk",
        "Listen",
        "Call",
        "Drink",
        "Point",
        "Wave",
        "Sit",
        "Dance",
        "Check phone",
        "React",
        "Hug",
        "Turn",
        "Type",
        "Stand",
      ];
      const rows = [],
        faults = [],
        durations = [];
      const canvas = (w, h) => {
        let el = document.createElement("canvas");
        el.width = w;
        el.height = h;
        return el;
      };
      const sheet = canvas(
          actions.length * 125,
          stageTwoCast.length * 196 + 30,
        ),
        g = sheet.getContext("2d");
      g.fillStyle = "#171924";
      g.fillRect(0, 0, sheet.width, sheet.height);
      g.font = "bold 15px Arial";
      g.fillStyle = "#fff";
      actions.forEach((a, i) => g.fillText(a, i * 125 + 5, 20));
      const fps = 12,
        N = quick ? 3 : 12;
      const movie = canvas(720, 1280),
        m = movie.getContext("2d");
      let writer,
        encoder,
        frameNo = 0;
      if (!quick) {
        writer = movieWriter({
          video: { codec: "avc", width: 720, height: 1280, frameRate: fps },
        });
        encoder = new VideoEncoder({
          output: (chunk, meta) => writer.mux.addVideoChunk(chunk, meta),
          error: (e) => {
            throw e;
          },
        });
        encoder.configure({
          codec: "avc1.42001f",
          width: 720,
          height: 1280,
          framerate: fps,
          bitrate: 3600000,
          latencyMode: "realtime",
        });
      }
      for (const [i, c] of stageTwoCast.entries()) {
        const frames = Array.from({ length: N }, () => canvas(720, 1280));
        for (const [j, action] of actions.entries()) {
          const role = c.role,
            samples = [];
          const crowd = "Off",
            mood =
              action === "React"
                ? "Shocked"
                : action === "Listen"
                  ? "Suspicious"
                  : action === "Wave"
                    ? "Happy"
                    : "Calm";
          const draw = await out.load(
            {
              look,
              actor: action === "Hug" ? "Both" : role,
              who: role,
              place: "Home",
              action,
              light: "Day",
              mood,
              crowd,
              lens: "Wide",
              start: 0,
              end: 1,
              focus: "Performance",
              words: [
                { word: "Hello", at: 0 },
                { word: "there", at: 0.52 },
              ],
              text: "Hello there",
              marks: false,
              gesture: "Auto",
              mouthCues: Array.from("ABCDEFGHX", (v, k) => [
                k / 9,
                (k + 1) / 9,
                v,
              ]),
              observeInk: (s, side) => {
                if (side === role) samples.push(s);
              },
            },
            { Boy: c, Girl: c },
            true,
          );
          const poses = new Set();
          for (let f = 0; f < N; f++) {
            let t = (f + 0.2) / N,
              at = performance.now();
            draw(t, 0.77);
            durations.push(performance.now() - at);
            let ctx = frames[f].getContext("2d");
            const x = (j % 4) * 180,
              y = Math.floor(j / 4) * 320;
            ctx.drawImage(cv, x, y);
            ctx.fillStyle = "#161723";
            ctx.fillRect(x, y, 180, 23);
            ctx.fillStyle = "#fff";
            ctx.font = "bold 13px Arial";
            ctx.fillText(action, x + 8, y + 16);
            ctx.fillStyle = "#161723";
            ctx.fillRect(x, y + 296, 180, 24);
            ctx.fillStyle = "#ffc587";
            ctx.fillText(c.name, x + 8, y + 313);
            if (f === Math.floor(N * 0.58)) {
              g.drawImage(cv, 0, 28, 180, 264, j * 125, i * 196 + 30, 123, 178);
              g.fillStyle = "#eee";
              g.font = "12px Arial";
              g.fillText(c.name, j * 125 + 4, i * 196 + 222);
            }
            const v = samples.at(-1),
              arms = v?.joints;
            if (
              arms?.length !== 2 ||
              !arms.every((a) => Object.values(a).every(Number.isFinite))
            )
              faults.push([c.id, action, f, "joints"]);
            else poses.add(JSON.stringify(arms));
            if (action === "Listen" && v?.mouth > 0)
              faults.push([c.id, action, f, "listener"]);
            if (["Call", "Drink"].includes(action) && !v?.propContact?.ok)
              faults.push([c.id, action, f, v?.propContact?.issues]);
          }
          if (poses.size < 2 || samples.length !== N)
            faults.push([c.id, action, "coverage", poses.size, samples.length]);
          rows.push([c.id, action, poses.size]);
        }
        if (encoder)
          for (const el of frames) {
            m.drawImage(el, 0, 0);
            const frame = new VideoFrame(movie, {
              timestamp: Math.round((frameNo * 1e6) / fps),
              duration: Math.round(1e6 / fps),
            });
            encoder.encode(frame, { keyFrame: frameNo++ % fps === 0 });
            frame.close();
            if (encoder.encodeQueueSize > 6) await encoder.flush();
          }
        console.log(
          "check:",
          c.id,
          faults.length,
          JSON.stringify(faults.slice(-1)),
        );
      }
      out.close();
      await window.saveRigSample(
        look + ".jpg",
        sheet.toDataURL("image/jpeg", 0.94).split(",")[1],
      );
      if (encoder) {
        await encoder.flush();
        encoder.close();
        const blob = writer.finish();
        const video = document.createElement("video");
        video.muted = true;
        video.src = URL.createObjectURL(blob);
        await new Promise((ok, no) => {
          video.onloadedmetadata = ok;
          video.onerror = no;
        });
        if (!(video.duration > 16.8 && video.videoWidth === 720))
          throw Error("MP4 validation failed");
        await window.saveRigSample(
          look + ".mp4",
          await new Promise((ok) => {
            const r = new FileReader();
            r.onload = () => ok(r.result.split(",")[1]);
            r.readAsDataURL(blob);
          }),
        );
      }
      durations.sort((a, b) => a - b);
      return {
        rows,
        faults,
        frames: durations.length,
        p50: durations[Math.floor(0.5 * durations.length)],
        p95: durations[Math.floor(0.95 * durations.length)],
      };
    },
    { look: process.env.CAST_LOOK || "M2D", quick: !!process.env.QUICK },
  );
  writeFileSync(
    ".local/rig7-" + (process.env.CAST_LOOK || "M2D") + ".json",
    JSON.stringify(report, null, 2),
  );
  console.log(
    report.rows.length,
    report.frames,
    report.faults.length,
    report.p50,
    report.p95,
  );
  assert.deepEqual(report.faults.slice(0, 5), []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
