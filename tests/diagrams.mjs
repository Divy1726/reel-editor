import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  await p.routeWebSocket(/.*/, () => {});
  await p.goto("http://127.0.0.1:5173/");
  const data = await p.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js");
    const { resolveShot } = await import("/src/shotRecipe.js");
    const { originals } = await import("/src/characters.js");

    const out = document.createElement("canvas");
    out.width = 720;
    out.height = 214;
    const ctx = out.getContext("2d");
    const lab = document.createElement("canvas");
    const render = stage(lab, 360, 640, false, false);
    try {
      for (let line = 0; line < 3; line++) {
        const shot = {
          start: line * 3,
          end: line * 3 + 3,
          place: "Lab",
          line,
          light: "Day",
          mood: "Calm",
          action: "Point",
          lens: "Medium",
          actor: "Boy",
          who: "Narrator",
          focus: "Performance",
          cameraMove: "Push in",
          crowd: "Off",
          context: {},
        };
        const d = {
          look: "Clay",
          brief:
            "Diagram 1: wave\nDiagram 2: pendulum\nDiagram 3: map | Sense -> Plan -> Act",
          shots: [shot],
        };
        const s = resolveShot(shot, d);
        if (s.lesson.kind !== ["wave", "pendulum", "map"][line])
          throw Error("incorrect diagram");
        const draw = await render.load(s, {
          Boy: originals[0],
          Girl: originals[1],
        });
        for (const [i, t] of [0.3, 2.25].entries()) {
          draw(t);
          ctx.drawImage(lab, (line + 3 * i) * 120, 0, 120, 214);
        }
      }
      return out.toDataURL("image/jpeg").split(",")[1];
    } finally {
      render.close();
    }
  });
  assert.ok(data.length > 4000);
  fs.writeFileSync(".local/diagrams.jpg", Buffer.from(data, "base64"));
  console.log("Three diagram scenes rendered");
} finally {
  await browser.close();
}
