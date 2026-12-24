import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js");
    const { originals } = await import("/src/characters.js");
    const { politicalCast, suitFor } = await import("/src/politicalCast.js");
    const view = document.createElement("canvas"),
      out = stage(view, 270, 480, false, true);
    const sheet = document.createElement("canvas");
    sheet.width = 810;
    sheet.height = 960;
    const ctx = sheet.getContext("2d");
    const base = {
      look: "Toon",
      actor: "Boy",
      who: "Boy",
      start: 0,
      end: 4,
      mood: "Happy",
      action: "Talk",
      focus: "Performance",
      crowd: "Off",
      lens: "Wide",
      light: "Day",
      words: [],
      text: "",
    };
    const cast = { Boy: originals[0], Girl: originals[1] };
    for (const [i, place] of [
      "Cafe",
      "Home",
      "Beach",
      "Nightclub",
      "Library",
      "Office",
    ].entries()) {
      const shot = {
        ...base,
        place,
        actor: i % 2 ? "Girl" : "Boy",
        who: i % 2 ? "Girl" : "Boy",
        action: ["Point", "Check phone", "Walk", "Dance", "Read", "Type"][i],
      };
      const draw = await out.load(shot, cast);
      draw(0.35, 0.51);
      const first = view.toDataURL();
      draw(3.51, 0.51);
      if (first === view.toDataURL()) throw Error("Static shot " + place);
      draw(0.35, 0.51);
      if (first !== view.toDataURL()) throw Error("Seek mismatch " + place);
      ctx.drawImage(view, (i % 3) * 270, Math.floor(i / 3) * 480);
    }
    let count = 0;
    const dupes = [];
    for (const c of politicalCast) {
      const ids = new Set();
      for (const signature of c.looks) {
        const draw = await out.load(
          { ...base, place: "Office", action: "Stand" },
          { ...cast, Boy: suitFor(c, { signature }) },
          true,
        );
        draw(0.33, 0.22);
        count++;
        const data = view.toDataURL();
        if (ids.has(data)) dupes.push(signature);
        ids.add(data);
      }
    }
    out.close();
    return { image: sheet.toDataURL().split(",")[1], count, dupes };
  });
  fs.writeFileSync(".local/sets.png", Buffer.from(result.image, "base64"));
  console.log(result.count, result.dupes);
  assert.deepEqual(errors, []);
  assert.equal(result.count, 102);
  assert.deepEqual(result.dupes, []);
} finally {
  await browser.close();
}
