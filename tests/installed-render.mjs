import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js"),
      { catalog, acquire } = await import("/src/catalog.js"),
      { originals } = await import("/src/characters.js");
    const entries = await catalog();
    const canvas = document.createElement("canvas"),
      view = stage(canvas, 216, 384, false);
    const sheet = document.createElement("canvas");
    sheet.width = 7 * 144;
    sheet.height = Math.ceil(entries.length / 7) * 256;
    const back = sheet.cloneNode(),
      reverse = back.getContext("2d");
    const ctx = sheet.getContext("2d"),
      stats = [];
    const cast = { Boy: originals[0], Girl: originals[1] };
    for (const [i, item] of entries.entries()) {
      const actor = await acquire(item);
      const s = {
        actor: "Boy",
        who: "Boy",
        roleCast: { Boy: actor },
        place: "Park",
        mood: "Happy",
        lens: "Wide",
        focus: "Performance",
        look: "Clay",
        action: i % 2 ? "Walk" : "Wave",
        crowd: "Off",
        light: "Day",
        start: 0,
        end: 2,
        text: "Hello",
        ...(i === 4
          ? {
              actor: "Both",
              extra: {
                person: actor,
                side: "Right",
                action: "Wave",
                mood: "Happy",
              },
            }
          : {}),
        fox: i < 3 ? ["Survey", "Walk", "Run"][i] : undefined,
      };
      const start = performance.now(),
        draw = await view.load(s, cast);
      const built = performance.now() - start;
      draw(0.5, 0.1);
      const first = canvas.toDataURL();
      draw(0.85, 0.1);
      draw(0.5, 0.1);
      const same = first === canvas.toDataURL();
      ctx.drawImage(canvas, (i % 7) * 144, Math.floor(i / 7) * 256, 144, 256);
      const inspect = await view.load(
        { ...s, roleCast: undefined, fox: undefined, action: "Stand" },
        { ...cast, Boy: actor },
        true,
      );
      inspect(0.5, 0, Math.PI);
      reverse.drawImage(
        canvas,
        (i % 7) * 144,
        Math.floor(i / 7) * 256,
        144,
        256,
      );
      stats.push({
        actor: item.name,
        action: s.action,
        built: Math.round(built),
        same,
      });
    }
    view.close();
    return {
      stats,
      back: back.toDataURL().split(",")[1],
      png: sheet.toDataURL().split(",")[1],
    };
  });
  fs.writeFileSync(
    ".local/actions-catalog.png",
    Buffer.from(result.png, "base64"),
  );
  fs.writeFileSync(
    ".local/back-catalog.png",
    Buffer.from(result.back, "base64"),
  );
  console.table(result.stats);
  assert.ok(result.stats.length >= 5);
  assert.ok(result.stats.every((x) => x.same));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
