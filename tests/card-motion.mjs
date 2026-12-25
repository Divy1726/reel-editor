// Higher-resolution motion review for the four reported silhouettes.
import { page, browser, errors } from "./browser.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync(".local", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173");
  const result = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { inkActor } = await import("/src/inkActor.js");
    const { workshop } = await import("/src/workshop.js");
    const { makeCutout } = await import("/src/rig/cutout.js");
    const { movieWriter } = await import("/src/movieWriter.js");
    const motion = await import("/src/rig/m2d/performance.js");
    const k = Object.assign(workshop("Toon"), { makeCutout, motion });
    const actors = ["nobita", "shinchan", "johnny-bravo", "mean-man"].map(
      (id) => stageTwoCast.find((c) => c.id === id),
    );
    const width = 1280,
      height = 720,
      frameRate = 24;
    const screen = document.createElement("canvas");
    screen.width = width;
    screen.height = height;
    const ctx = screen.getContext("2d");
    const writer = movieWriter({
      video: { codec: "avc", width, height, frameRate },
    });
    const enc = new VideoEncoder({
      output: (chunk, meta) => writer.mux.addVideoChunk(chunk, meta),
      error: (e) => {
        throw e;
      },
    });
    enc.configure({
      codec: "avc1.42001f",
      width,
      height,
      framerate: frameRate,
      bitrate: 4200000,
      latencyMode: "realtime",
    });
    let i = 0;
    const actions = [
      "Card",
      "Stand",
      "Walk",
      "Run",
      "Wave",
      "Check phone",
      "Call",
      "Sit",
      "Listen",
      "Point",
    ];
    for (const label of actions) {
      const action = label === "Card" ? "Stand" : label;
      const views = await Promise.all(
        actors.map(async (c) => {
          const root = k.group({ add() {} });
          const draw = await inkActor(
            k,
            root,
            c,
            {
              actor: c.role,
              side: c.role,
              who: "Narrator",
              look: "Toon",
              action,
              start: 0,
              end: 2,
              place: "Home",
              mood: label === "Listen" ? "Suspicious" : "Calm",
              cardPreview: label === "Card",
              marks: false,
            },
            action === "Sit",
          );
          return { root, draw, cv: root.children[0].material.map.image };
        }),
      );
      for (let j = 0; j < 48; j++) {
        ctx.fillStyle = "#202127";
        ctx.fillRect(0, 0, width, height);
        ctx.textAlign = "left";
        ctx.fillStyle = "#f7ebd2";
        ctx.font = "bold 31px Arial";
        ctx.fillText("ReelForge   /   2D", 30, 54);
        ctx.textAlign = "right";
        ctx.fillStyle = "#febc74";
        ctx.fillText(label, 1250, 54);
        for (const [idx, v] of views.entries()) {
          const x = idx * 320;
          ctx.fillStyle = idx % 2 ? "#e5d7c0" : "#f1e3cc";
          ctx.fillRect(x, 90, 320, 546);
          v.draw(j / frameRate, j / 48, 0);
          ctx.drawImage(v.cv, x, 117, 320, 495);
          ctx.textAlign = "center";
          ctx.fillStyle = "#fff";
          ctx.font = "bold 23px Arial";
          ctx.fillText(actors[idx].name, x + 160, 687);
        }
        const frame = new VideoFrame(screen, {
          timestamp: Math.round((1e6 * i++) / frameRate),
          duration: Math.round(1e6 / frameRate),
        });
        enc.encode(frame, { keyFrame: !j });
        frame.close();
        if (enc.encodeQueueSize > 6) await enc.flush();
      }
      for (const v of views) {
        v.root.traverse((o) => {
          o.material?.map?.dispose();
          o.material?.dispose();
          o.geometry?.dispose();
        });
        v.cv.width = 0;
      }
    }
    await enc.flush();
    enc.close();
    const file = writer.finish();
    const v = document.createElement("video");
    v.src = URL.createObjectURL(file);
    await new Promise((ok, no) => {
      v.onloadedmetadata = ok;
      v.onerror = no;
    });
    if (Math.abs(v.duration - actions.length * 2) > 0.05)
      throw Error("duration mismatch");
    for (const time of actions.map((_, i) => 2 * i + 1)) {
      await new Promise((ok, no) => {
        v.onseeked = ok;
        v.onerror = no;
        v.currentTime = time;
      });
      ctx.drawImage(v, 0, 0);
    }
    return new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result.split(",")[1]);
      r.onerror = no;
      r.readAsDataURL(file);
    });
  });
  assert.deepEqual(errors, []);
  writeFileSync(".local/card-motion.mp4", Buffer.from(result, "base64"));
} finally {
  await browser.close();
}
