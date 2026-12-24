import { browser, page, errors } from "../browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  fs.mkdirSync(".local", { recursive: true });
  for (const look of ["M2D", "Toon", "Ink"]) {
    const png = await page.evaluate(async (look) => {
      const { originals } = await import("/src/characters.js");
      const { politicalCast } = await import("/src/politicalCast.js");
      const { stage } = await import("/src/clayStage.js");
      const canvas = document.createElement("canvas"),
        out = stage(canvas, 216, 384, false, true);
      const sheet = document.createElement("canvas");
      sheet.width = 7 * 160;
      sheet.height = 5 * 234;
      const ctx = sheet.getContext("2d");
      const actions = [
        "Point",
        "Arms crossed",
        "Talk",
        "Stand",
        "Walk",
        "Sit",
        "Call",
      ];
      for (const [row, c] of [
        ...originals.slice(0, 2),
        ...politicalCast.filter((x) =>
          ["modi", "kim", "macron"].includes(x.portrait),
        ),
      ].entries()) {
        const actor = row === 1 ? "Girl" : "Boy";
        for (const [col, action] of actions.entries()) {
          const s = {
            look,
            actor,
            who: actor,
            place: "Cafe",
            lens: "Wide",
            focus: "Performance",
            action,
            light: "Day",
            mood: "Calm",
            crowd: "Off",
            start: 0,
            end: 2,
            words: [],
            text: "",
            direction: [
              "point",
              "arms crossed",
              "hands on head",
              "shrug",
              "walk",
              "sit",
              "phone call",
            ][col],
          };
          const draw = await out.load(s, { Boy: c, Girl: c }, true);
          draw(0.68, 0.4);
          const frame = canvas.toDataURL();
          draw(1.25, 0);
          draw(0.68, 0.4);
          if (canvas.toDataURL() !== frame)
            throw Error([look, c.id, action].join(" "));
          ctx.drawImage(
            canvas,
            0,
            45,
            216,
            316,
            col * 160,
            row * 234,
            160,
            234,
          );
        }
      }
      out.close();
      return sheet.toDataURL().split(",")[1];
    }, look);
    fs.writeFileSync(
      ".local/body-" + look + ".png",
      Buffer.from(png, "base64"),
    );
    console.log(look, "35 staged poses and replay checks passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
