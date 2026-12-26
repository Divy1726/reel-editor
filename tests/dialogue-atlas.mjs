import { browser, page, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync(".local/acting", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173/package.json");
  const movie = process.argv.includes("--motion");
  const stats = await page.evaluate(async (movie) => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { emotions, sampleDialogue, planDialogue } =
      await import("/src/performance/dialoguePose.js");
    const { loadPlate } = await import("/src/rig/plate.js");
    const { loadStageSheet, drawSheetHead } =
      await import("/src/rig/stageSvg.js");
    const { inkActor } = await import("/src/inkActor.js");
    const { workshop } = await import("/src/workshop.js");
    const { makeCutout } = await import("/src/rig/cutout.js");
    const motion = await import("/src/rig/m2d/performance.js");
    const k = Object.assign(workshop("M2D"), { motion, makeCutout });
    const canvas = (width, height) =>
      Object.assign(document.createElement("canvas"), { width, height });
    const ids = ["joey", "rachel", "monica", "peter", "lois", "brian"];
    if (movie) {
      const { movieWriter } = await import("/src/movieWriter.js");
      const width = 1080,
        height = 1080,
        fps = 24;
      const cv = canvas(width, height),
        ctx = cv.getContext("2d");
      const proof = canvas(540, 6 * 540),
        pg = proof.getContext("2d");
      const mux = movieWriter({
        video: { codec: "avc", width, height, frameRate: fps },
      });
      const encoder = new VideoEncoder({
        output: (c, m) => mux.mux.addVideoChunk(c, m),
        error: (e) => {
          throw e;
        },
      });
      encoder.configure({
        codec: "avc1.4d4028",
        width,
        height,
        bitrate: 7500000,
        framerate: fps,
      });
      let tick = 0;
      for (const [row, [action, mood, hands]] of [
        ["Talk", "Confused", "question"],
        ["Talk", "Furious", "stop"],
        ["React", "Disbelief", "think"],
        ["Talk", "Happy", "count 3"],
        ["Call", "Suspicious", "rest"],
        ["Walk", "Happy", "rest"],
      ].entries()) {
        const cast = await Promise.all(
          ids.map(async (id) => {
            const root = k.group({ add() {} });
            const side = ["joey", "peter", "brian"].includes(id)
              ? "Boy"
              : "Girl";
            const shot = {
              side,
              who: side,
              actor: side,
              start: 0,
              end: 2,
              action,
              mood,
              text: "",
              look: "M2D",
              direction:
                "Hands: " +
                hands +
                " | Emotion: " +
                mood +
                " | Peak: 50% | Hair set: Off | Signature prop: Off",
              observeInk(v) {
                if (action === "Call" && !v.propContact?.ok)
                  throw Error("Call grip " + id);
              },
              marks: false,
            };
            const draw = await inkActor(
              k,
              root,
              stageTwoCast.find((c) => c.id === id),
              shot,
              false,
            );
            return { root, draw };
          }),
        );
        for (let i = 0; i < 48; i++) {
          ctx.fillStyle = "#f6e9d7";
          ctx.fillRect(0, 0, width, height);
          for (const [j, { root, draw }] of cast.entries()) {
            draw(i / fps, i / 48, 0);
            const x = (j % 3) * 360,
              y = Math.floor(j / 3) * 540;
            ctx.drawImage(root.children[0].material.map.image, x, y, 360, 512);
            ctx.font = "bold 18px sans-serif";
            ctx.fillStyle = "#49281a";
            ctx.fillText(
              ids[j] + "  /  " + mood + "  /  " + (row > 3 ? action : hands),
              x + 20,
              y + 524,
            );
          }
          if (i === 26) pg.drawImage(cv, 0, row * 540, 540, 540);
          const frame = new VideoFrame(cv, {
            timestamp: Math.round((tick * 1e6) / fps),
            duration: Math.round(1e6 / fps),
          });
          encoder.encode(frame, { keyFrame: i === 0 });
          frame.close();
          tick++;
          if (encoder.encodeQueueSize > 6) await encoder.flush();
        }
        for (const { root } of cast)
          root.traverse((o) => {
            o.material?.map?.dispose();
            o.material?.dispose();
            o.geometry?.dispose();
          });
      }
      await encoder.flush();
      encoder.close();
      const url = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.readAsDataURL(mux.finish());
      });
      return { url, proof: proof.toDataURL() };
    }
    const moods = Object.keys(emotions);
    const faces = canvas(6 * 192, moods.length * 189),
      g = faces.getContext("2d");
    const poses = canvas(6 * 188, 8 * 297),
      h = poses.getContext("2d");
    for (const ctx of [g, h]) {
      ctx.fillStyle = "#efe2cf";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.fillStyle = "#221c24";
      ctx.font = "bold 15px Arial";
    }
    let count = 0;
    for (const [j, id] of ids.entries()) {
      const c = stageTwoCast.find((c) => c.id === id),
        plate = await loadPlate(id),
        art = await loadStageSheet(c);
      const side = ["joey", "peter", "brian"].includes(id) ? "Boy" : "Girl";
      for (const [i, mood] of moods.entries()) {
        const shot = {
          actor: side,
          side,
          who: side,
          start: 0,
          end: 2,
          action: "Talk",
          text: "Well.",
          mood,
          look: "M2D",
          direction:
            "Emotion: " +
            mood +
            " | Signature prop: Off | Hair set: Off | Peak: 50%",
        };
        const intent = sampleDialogue(planDialogue(shot, c, { peak: 1 }), 1);
        g.save();
        g.translate(j * 192 + 96, i * 189 + 79);
        g.scale(135, 135);
        drawSheetHead(g, art, {
          plate,
          speaking: false,
          speech: { volume: 0 },
          mood,
          blink: 0,
          acting: { lids: [0, 0] },
          gaze: 0,
          yaw: 0,
          expression: { gain: 1 },
          intent,
          t: 1,
        });
        g.restore();
        g.fillText(mood, j * 192 + 8, i * 189 + 183);
      }
      for (const [i, hand] of [
        "question",
        "count 3",
        "stop",
        "heart",
        "shrug",
        "point",
        "think",
        "celebrate",
      ].entries()) {
        const root = k.group({ add() {} });
        const shot = {
          actor: side,
          side,
          who: side,
          start: 0,
          end: 2,
          action: "Talk",
          text: "Well.",
          mood: [
            "Confused",
            "Happy",
            "Angry",
            "Sad",
            "Disbelief",
            "Furious",
            "Suspicious",
            "Laugh",
          ][i],
          look: "M2D",
          direction:
            "Hands: " +
            hand +
            " | Signature prop: Off | Hair set: Off | Peak: 50%",
          marks: false,
          observeInk: (r) => {
            if (r.intent?.gesture === hand) count++;
          },
        };
        const draw = await inkActor(k, root, c, shot, false);
        draw(1.06, 0.53, 0);
        const img = root.children[0].material.map.image;
        h.drawImage(img, j * 188, i * 297, 188, 277);
        h.fillText(hand, j * 188 + 8, i * 297 + 291);
        root.traverse((o) => {
          o.material?.map?.dispose();
          o.material?.dispose();
          o.geometry?.dispose();
        });
      }
    }
    return { faces: faces.toDataURL(), poses: poses.toDataURL(), count };
  }, movie);
  if (movie) {
    writeFileSync(
      ".local/acting/motion.mp4",
      Buffer.from(stats.url.split(",")[1], "base64"),
    );
    writeFileSync(
      ".local/acting/motion.png",
      Buffer.from(stats.proof.split(",")[1], "base64"),
    );
    assert.deepEqual(errors, []);
  } else {
    for (const k of ["faces", "poses"])
      writeFileSync(
        ".local/acting/" + k + ".png",
        Buffer.from(stats[k].split(",")[1], "base64"),
      );
    console.log("sampled gestures", stats.count);
    assert.equal(stats.count, 48);
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}
