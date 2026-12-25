import { page, browser, errors } from "./browser.mjs";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { stageTwoCast as actors } from "../src/stageTwoCast.js";
const sources = Object.fromEntries(
  actors.map((c) => [
    c.id,
    execFileSync("git", ["show", "5da3e18:public/" + c.card], {
      maxBuffer: 8000000,
    }).toString("utf8")
      // Upstream joey.svg has an unmatched closing group before the face.
      .replace(c.id==="joey" ? /<\/g>(?=<g id="replica-face-pass")/ : /$^/,""),
  ]),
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
    ["m2d - 5da3e18", "Character preview", "Phone call", "Walk"].forEach(
      (label, i) => ctx.fillText(label, i * 210 + 12, 24),
    );
    ctx.translate(0, 36);
    for (const [i, c] of stageTwoCast.entries()) {
      const image = new Image();
      image.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(sources[c.id])));
      await image.decode();
      ctx.drawImage(image, 0, i * 310, 204, 306);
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
