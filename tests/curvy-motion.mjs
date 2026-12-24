// Run with the dev server and local avatar library active.
import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  page.on("console", (m) => {
    if (m.text().startsWith("Shot ")) console.log(m.text());
  });
  const data = await page.evaluate(async () => {
    const { catalog, acquire } = await import("/src/catalog.js"),
      { stage } = await import("/src/clayStage.js"),
      { contours } = await import("/src/bodyShape.js"),
      { movieWriter, videoSettings } = await import("/src/movieWriter.js");
    const files = await catalog(),
      grid = document.createElement("canvas"),
      g = grid.getContext("2d");
    const width = (grid.width = 810),
      height = (grid.height = 800),
      framerate = 24;
    const writer = movieWriter({
      video: { codec: "avc", width, height, frameRate: framerate },
    });
    let failure;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => writer.mux.addVideoChunk(chunk, meta),
      error: (e) => {
        failure = e;
      },
    });
    encoder.configure(
      await videoSettings({ width, height, framerate, bitrate: 5200000 }),
    );
    const views = [];
    for (const name of ["Brunette", "Avaturn"]) {
      const cast = { Girl: await acquire(files.find((f) => f.name === name)) };
      const canvas = document.createElement("canvas");
      views.push({
        cast,
        canvas,
        name,
        v: stage(canvas, 405, 720, false, true),
      });
    }
    let frame = 0;
    for (const [action, id, bottom, title] of [
      ["Walk", "emerald", "Short skirt", "Emerald sweetheart"],
      ["Run", "coral", "¾ leggings", "Coral"],
      ["Sit", "scarlet", "¾ skirt", "Scarlet satin wrap"],
      ["Dance", "orchid", "Short skirt", "Orchid velvet"],
      ["Dance", "onyx", "Shorts", "Onyx bikini"],
    ]) {
      console.log("Shot " + action);
      const s = {
        start: 0,
        end: 3,
        actor: "Girl",
        place: "Beach",
        light: "Day",
        cameraMove: "Steady",
        lens: "Wide",
        action,
        who: "Narrator",
        mood: "Happy",
        words: [],
        text: "",
        crowd: "Off",
        gazeTarget: "Camera",
        costumes: {
          Girl: {
            style: "coast-" + id,
            bottom,
            print: { text: "NOVA", side: "Both", size: 120 },
            bodyShape: contours,
          },
        },
      };
      for (const a of views) a.paint = await a.v.load(s, a.cast);
      for (let i = 0; i < 3 * framerate; i++, frame++) {
        g.fillStyle = "#131419";
        g.fillRect(0, 0, width, height);
        for (const [j, a] of views.entries()) {
          a.paint(i / framerate, 0);
          g.drawImage(a.canvas, j * 405, 48, 405, 720);
          g.fillStyle = "#fff";
          g.font = "bold 21px Arial";
          g.fillText(a.name, 20 + j * 405, 31);
          g.fillStyle = "#ff8069";
          g.font = "bold 15px Arial";
          g.fillText("CURVY   /   " + action.toUpperCase(), 244 + j * 405, 30);
        }
        g.fillStyle = "#dadbe3";
        g.font = "16px Arial";
        g.fillText(title + "   /   " + bottom, 20, 790);
        g.fillRect(0, 798, (810 * (frame + 1)) / 360, 2);
        if (failure) throw failure;
        const vf = new VideoFrame(grid, {
          timestamp: Math.round((frame * 1e6) / framerate),
          duration: Math.round(1e6 / framerate),
        });
        encoder.encode(vf, { keyFrame: i === 0 });
        vf.close();
        if (encoder.encodeQueueSize > 6) await encoder.flush();
      }
    }
    await encoder.flush();
    encoder.close();
    for (const a of views) a.v.close();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(writer.finish());
    });
  });
  assert.deepEqual(errors, []);
  fs.mkdirSync(".local", { recursive: true });
  fs.writeFileSync(
    ".local/Curvy-physics.mp4",
    Buffer.from(data.split(",")[1], "base64"),
  );
} finally {
  await browser.close();
}
