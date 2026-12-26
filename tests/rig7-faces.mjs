import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/package.json", { timeout: 60000 });
  const result = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { drawSheetHead, loadStageSheet } =
      await import("/src/rig/stageSvg.js");
    const { loadPlate, plateOffset } = await import("/src/rig/plate.js");
    const { speechPose } = await import("/src/acting.js");
    const cv = document.createElement("canvas"),
      ctx = cv.getContext("2d", { willReadFrequently: true });
    cv.width = cv.height = 180;
    const sheet = document.createElement("canvas"),
      g = sheet.getContext("2d");
    sheet.width = 9 * 145;
    sheet.height = 17 * 155 + 28;
    const vis = sheet.cloneNode(),
      v = vis.getContext("2d");
    const cues = Array.from("XABCDEFGH"),
      moods = [
        "Calm",
        "Happy",
        "Sad",
        "Angry",
        "Shocked",
        "Suspicious",
        "Confused",
        "Smirk",
        "Worried",
      ];
    for (const [pen, labels] of [
      [g, moods],
      [v, cues],
    ]) {
      pen.fillStyle = "#222534";
      pen.fillRect(0, 0, sheet.width, sheet.height);
      pen.fillStyle = "#ffe5bf";
      pen.font = "bold 15px Arial";
      labels.forEach((name, k) => pen.fillText(name, 145 * k + 6, 18));
    }
    const faults = [];
    for (const [i, c] of stageTwoCast.entries()) {
      const [art, plate] = await Promise.all([
        loadStageSheet(c),
        loadPlate(c.id),
      ]);
      function draw(
        mood,
        speech,
        speaking,
        gaze = 0,
        blink = 0,
        lids = [0, 0],
      ) {
        ctx.resetTransform();
        ctx.fillStyle = "#f7dfb8";
        ctx.fillRect(0, 0, 180, 180);
        ctx.translate(90, 78);
        ctx.scale(125, 125);
        drawSheetHead(ctx, art, {
          plate,
          speaking,
          speech,
          mood,
          blink,
          acting: { lids },
          gaze,
          yaw: 0,
          expression: { gain: 1 },
        });
        return cv.toDataURL();
      }
      const neutral = draw("Calm", { volume: 0 }, false);
      const raw = ctx.getImageData(0, 0, 180, 180).data;
      if (!["johnny-bravo", "popeye", "mitzi"].includes(c.id)) {
        const base = ctx.getImageData(0, 0, 180, 180).data;
        function delta(lids) {
          draw("Calm", { volume: 0 }, false, 0, 0, lids);
          const v = ctx.getImageData(0, 0, 180, 180).data;
          return v.map((x, k) => Math.abs(x - base[k]));
        }
        const a = delta([1, 0]),
          b = delta([0, 1]);
        if (
          !a.some((v) => v > 30) ||
          !b.some((v) => v > 30) ||
          a.some((v, k) => v > 30 && b[k] > 30)
        )
          faults.push([c.id, "lid isolation"]);
      }
      const faces = new Set(),
        mouths = new Set();
      const Y = 28 + 155 * i;
      for (const [j, shape] of cues.entries()) {
        const x = j * 145;
        const rendered = draw(moods[j], { volume: 0 }, false);
        if (j === 1 && rendered === neutral) faults.push([c.id, "happy matches calm"]);
        faces.add(rendered);
        g.drawImage(cv, x, Y, 143, 134);
        const speech = speechPose(
          { look: "M2D", mouthCues: [[0, 1, shape]], start: 0, end: 1 },
          0.5,
          0.88,
        );
        draw("Calm", speech, true);
        const r = (plate.r * 125 * 0.92) / plate.width;
        const cx = 90 + ((plate.x - plate.cx) * 125 * 0.92) / plate.width;
        const cy =
          78 + ((plate.y + plateOffset(plate, art)) * 125 * 0.92) / plate.width;
        v.drawImage(
          cv,
          cx - r * 1.4,
          cy - r * 1.2,
          r * 2.8,
          r * 2.4,
          x,
          Y,
          143,
          134,
        );
        mouths.add(Array.from(v.getImageData(x, Y, 143, 134).data).join(","));
        for (const pen of [g, v]) pen.fillText(c.name, x + 6, Y + 149);
      }
      if (faces.size < 8 || mouths.size < 9)
        faults.push([c.id, faces.size, mouths.size]);
      if (draw("Calm", { volume: 0 }, false) !== neutral) {
        const pix = ctx.getImageData(0, 0, 180, 180).data;
        let diff = 0,
          max = 0,
          loc;
        for (let k = 0; k < pix.length; k++) {
          let delta = Math.abs(pix[k] - raw[k]);
          if (delta > max) {
            max = delta;
            loc = [Math.floor(k / 4) % 180, Math.floor(k / 720)];
          }
          if (delta) diff++;
        }
        faults.push([c.id, "seek", diff, max, loc]);
      }
      if (
        c.id !== "johnny-bravo" &&
        (draw("Calm", { volume: 0 }, false, 0.6) === neutral ||
          draw("Calm", { volume: 0 }, false, 0, 1) === neutral)
      )
        faults.push([c.id, "eyes"]);
    }
    return {
      faults,
      moods: sheet.toDataURL().split(",")[1],
      visemes: vis.toDataURL().split(",")[1],
    };
  });
  for (const k of ["moods", "visemes"])
    writeFileSync(
      ".local/rig7-" + k + ".png",
      Buffer.from(result[k], "base64"),
    );
  assert.deepEqual(errors, []);
  assert.deepEqual(result.faults, []);
} finally {
  await browser.close();
}
