import { page, browser, click, errors } from "../browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { drawnSets } = await import("/src/pure2d/catalog.js");
    const { worldPlate } = await import("/src/pure2d/worldPlate.js");
    const { shotWorld, worldInfo } = await import("/src/worldCatalog.js");
    const { stage } = await import("/src/clayStage.js");
    const { originals } = await import("/src/characters.js");
    const sheet = document.createElement("canvas");
    sheet.width = 864;
    sheet.height = 768;
    const ctx = sheet.getContext("2d"),
      canvas = document.createElement("canvas"),
      out = stage(canvas, 216, 384, false, true);
    const thumbs = {},
      cast = { Boy: originals[0], Girl: originals[1] };
    let i = 0;
    for (const [id, name, place] of drawnSets) {
      if (!worldInfo(place)) throw Error(place);
      const d = { look: "M2D", world: place, drawnSet: id, environments: [] };
      const base = {
        place,
        action: "Talk",
        actor: "Boy",
        who: "Boy",
        light: "Day",
        mood: "Happy",
        lens: "Wide",
        words: [],
        text: "",
        start: 0,
        end: 3,
        crowd: "Off",
        focus: "Performance",
        score: { stress: 0.35 },
      };
      const s = shotWorld(base, d);
      if (
        s.drawnSet !== id ||
        shotWorld(
          { ...base, direction: "Boy | Set: " + id },
          { ...d, world: "Auto", drawnSet: null },
        ).drawnSet !== id
      )
        throw Error(id);
      const layer = worldPlate(s, 216, 384);
      const thumb = document.createElement("canvas");
      thumb.width = 216;
      thumb.height = 384;
      thumb.getContext("2d").drawImage(layer.canvas, 0, 0, 216, 384);
      thumbs[id] = thumb.toDataURL("image/webp", 0.88).split(",")[1];
      if (
        [
          "tea-stall",
          "waterfall",
          "library-aisle",
          "club",
          "palace",
          "metro",
          "farm",
          "rain-street",
        ].includes(id)
      ) {
        const draw = await out.load(
          { ...s, direction: "Motion: doubleTake" },
          cast,
        );
        draw(0.35, 0.51);
        const first = canvas.toDataURL();
        draw(1.22, 0.26);
        draw(0.35, 0.51);
        if (first !== canvas.toDataURL()) throw Error("seek " + id);
        ctx.drawImage(canvas, (i % 4) * 216, Math.floor(i / 4) * 384);
        i++;
      }
    }
    out.close();
    return { thumbs, i, png: sheet.toDataURL().split(",")[1] };
  });
  fs.mkdirSync(".local", { recursive: true });
  fs.writeFileSync(
    ".local/world-samples.png",
    Buffer.from(result.png, "base64"),
  );
  assert.equal(result.i, 8);
  assert.equal(new Set(Object.values(result.thumbs)).size, 68);
  if (process.argv.includes("--generate"))
    fs.mkdirSync("public/worlds/m2d", { recursive: true });
  for (const [id, data] of Object.entries(result.thumbs)) {
    const file = "public/worlds/m2d/" + id + ".webp";
    if (process.argv.includes("--generate"))
      fs.writeFileSync(file, Buffer.from(data, "base64"));
    assert.ok(fs.statSync(file).size > 500);
  }
  await click("Script to Reel");
  await click("Characters");
  await click("M2D");
  await click("World Library");
  await click("M2D");
  assert.equal(await page.locator('img[src^="/worlds/m2d/"]').count(), 68);
  await page.locator('img[src$="/tea-stall.webp"]').first().click();
  assert.equal(
    await page.getByLabel("Illustrated set", { exact: true }).inputValue(),
    "tea-stall",
  );
  assert.deepEqual(errors, []);
  console.log("68 thumbnails and selections, 8 staged seeks, M2D library OK");
} finally {
  await browser.close();
}
