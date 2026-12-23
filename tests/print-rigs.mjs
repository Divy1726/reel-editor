import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 360));
  });
  const result = await page.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js"),
      { originals, guestCast } = await import("/src/characters.js"),
      { catalog, acquire } = await import("/src/catalog.js"),
      { dressShot } = await import("/src/wardrobe.js"),
      { presets } = await import("/src/bodyShape.js");
    const files = await catalog();
    const canvas = document.createElement("canvas"),
      screen = document.createElement("canvas"),
      check = document.createElement("canvas");
    screen.width = 1200;
    screen.height = 720;
    check.width = 200;
    check.height = 360;
    const ctx = screen.getContext("2d"),
      c = check.getContext("2d", { willReadFrequently: true }),
      view = stage(canvas, 360, 640, false, true);
    const selected = [
      "Clay Girl",
      "Nia",
      "Mira",
      "Avaturn",
      "Brunette",
      "VRoid",
    ];
    const counts = {};
    for (const source of [...originals, ...guestCast, ...files]) {
      const person = source.file ? await acquire(source) : source;
      const idx = selected.indexOf(person.name),
        role = idx >= 0 ? "Girl" : "Boy",
        cast = { Boy: person, Girl: person };
      const shot = {
        actor: role,
        who: role,
        place: "Park",
        light: "Day",
        crowd: "Off",
        start: 0,
        end: 2,
        action: "Stand",
        mood: "Happy",
        look: "Clay",
        lens: "Wide",
        focus: "Performance",
        wardrobe: { [role]: { style: "original" } },
      };
      let last;
      for (const shape of [
        presets.Original,
        idx >= 0 ? undefined : presets.Defined,
      ]) {
        const d = {
          shots: [shot],
          cast,
          prints: {
            [role + ":" + person.id]:
              shape === presets.Original
                ? undefined
                : { text: "NOVA", side: "Both", color: "#ff3939" },
          },
        };
        const draw = await view.load(dressShot(shot, d), cast, true);
        for (const [i, angle] of [0, Math.PI].entries()) {
          draw(0.3, 0, angle);
          c.drawImage(canvas, 0, 0, 200, 360);
          if (i === 0) {
            const bytes = c.getImageData(0, 0, 200, 360).data;
            if (last)
              counts[person.name] = bytes.reduce(
                (n, v, j) => n + Number(Math.abs(last[j] - v) > 12),
                0,
              );
            last = bytes;
          }
          if (idx >= 0) ctx.drawImage(check, idx * 200, i * 360);
        }
      }
    }
    view.close();
    return { counts, png: screen.toDataURL().split(",")[1] };
  });
  fs.writeFileSync(".local/all-print.png", Buffer.from(result.png, "base64"));
  console.log(result.counts);
  assert.ok(Object.values(result.counts).every((x) => x > 25));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
