import { page, browser, errors } from "./browser.mjs";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { stageTwoPlates } from "../src/pure2d/stageTwoPlates.js";
const sources = Object.fromEntries(
  Object.entries(stageTwoPlates).map(([id, v]) => [id, v.src]),
);
try {
  await page.goto("http://127.0.0.1:5173/");
  const img = await page.evaluate(async (sources) => {
    const { stage } = await import("/src/clayStage.js");
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const cv = document.createElement("canvas"),
      out = stage(cv, 360, 640, false, true);
    const sheet = document.createElement("canvas");
    sheet.width = 4 * 210;
    sheet.height = 17 * 310 + 36;
    const ctx = sheet.getContext("2d");
    ctx.fillStyle = "#232126";
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Arial";
    ["m2d - 089b479", "Character preview", "Phone call", "Walk"].forEach(
      (label, i) => ctx.fillText(label, i * 210 + 12, 24),
    );
    ctx.translate(0, 36);
    for (const [i, c] of stageTwoCast.entries()) {
      const image = new Image();
      image.src = sources[c.id];
      await image.decode();
      const w = Math.min(204, (306 * image.width) / image.height);
      ctx.drawImage(
        image,
        (204 - w) / 2,
        i * 310,
        w,
        (w * image.height) / image.width,
      );
      for (const [j, action] of ["Stand", "Call", "Walk"].entries()) {
        const draw = await out.load(
          {
            look: "M2D",
            actor: c.role,
            who: c.role,
            place: "Home",
            action,
            light: "Day",
            mood: "Happy",
            crowd: "Off",
            lens: "Wide",
            start: 0,
            end: 2,
            focus: "Performance",
            cardPreview: j === 0,
            words: [],
            text: "",
            marks: false,
            gesture: "Auto",
            mouthCues: [[0, 2, "D"]],
          },
          { Boy: c, Girl: c },
          true,
        );
        draw(0.45, j === 0 ? 0 : 0.65);
        ctx.drawImage(cv, 0, 55, 360, 540, (j + 1) * 210, i * 310, 204, 306);
      }
    }
    out.close();
    return sheet.toDataURL().split(",")[1];
  }, sources);
  writeFileSync(".local/stage-compare.png", Buffer.from(img, "base64"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
