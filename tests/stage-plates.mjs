import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  const sheet = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { stageTwoPlates } = await import("/src/pure2d/stageTwoPlates.js");
    const { fitCard } = await import("/src/rig/cardFit.js");
    const { loadPlate } = await import("/src/rig/plate.js");
    const { drawSheetActor, loadStageSheet } =
      await import("/src/rig/stageSvg.js");
    const canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    const sheet = document.createElement("canvas"),
      out = sheet.getContext("2d");
    sheet.width = 900;
    sheet.height = 1080;
    out.fillStyle = "#ebd9c6";
    out.fillRect(0, 0, 900, 1080);
    if (stageTwoCast.length !== 17) throw Error("Update plate coverage");
    for (const [i, c] of stageTwoCast.entries()) {
      const [plate, art] = await Promise.all([
        loadPlate(c.id),
        loadStageSheet(c),
      ]);
      const meta = stageTwoPlates[c.id];
      if (
        !plate ||
        plate.img.naturalWidth !== meta.w ||
        plate.img.naturalHeight !== meta.h
      )
        throw Error(c.id + " failed decode");
      const live = fitCard(art, plate, true);
      const changed = fitCard(art, plate, false);
      const unit = art.floor / plate.h;
      if (
        !live.ear?.every(Number.isFinite) ||
        live.sheet !== art ||
        !(
          live.eye < live.neck &&
          // Broad shoulders can overlap the jaw on a forward-leaning pose.
          live.eye < live.shoulderY &&
          live.neck < live.hip &&
          live.shoulderY < live.hip &&
          live.hip < art.floor
        ) ||
        Math.abs(live.width / unit - plate.width) > 1e-6 ||
        live.stance * 2 < live.legWidth
      )
        throw Error(c.id + " invalid card geometry");
      for (const key of [
        "stance",
        "hip",
        "eye",
        "neck",
        "width",
        "shoulder",
        "shoulderY",
        "legWidth",
        "armWidth",
      ]) {
        if (!Number.isFinite(live[key]) || live[key] !== changed[key])
          throw Error(c.id + " wardrobe moved " + key);
      }
      if (changed.sleeve || changed.boot)
        throw Error(c.id + " custom wardrobe overridden");
      if (
        c.id === "nobita" &&
        (live.sleeve !== "#ffca21" || live.boot !== "#2378b6")
      )
        throw Error("Missing default yellow polo or blue shoes");
      canvas.width = meta.w;
      canvas.height = meta.h;
      const read = () => ctx.getImageData(0, 0, meta.w, meta.h).data;
      ctx.drawImage(plate.img, 0, 0);
      const original = read();
      function draw(preview, volume) {
        ctx.resetTransform();
        ctx.clearRect(0, 0, meta.w, meta.h);
        ctx.translate(meta.w / 2, meta.h);
        const scale = meta.h / (art.floor * art.scale);
        ctx.scale(scale, scale);
        drawSheetActor(ctx, art, {
          plate,
          originalArt: true,
          preview,
          tilt: 0,
          speaking: !preview,
          speech: { volume },
          mood: "Calm",
        });
        if (!preview) {
          const k = meta.h / plate.h,
            r = plate.r * k * 2;
          out.drawImage(
            canvas,
            (plate.x - 100) * k + meta.w / 2 - r,
            plate.y * k - r,
            2 * r,
            2 * r,
            (i % 3) * 300 + (volume ? 150 : 0),
            Math.floor(i / 3) * 180,
            150,
            150,
          );
          out.fillStyle = "#222";
          out.font = "14px Arial";
          out.fillText(
            c.name,
            (i % 3) * 300 + 10,
            Math.floor(i / 3) * 180 + 168,
          );
        }
        return read();
      }
      const neutral = draw(true, 0);
      if (original.some((x, j) => x !== neutral[j]))
        throw Error(c.id + " neutral plate differs");
      const closed = draw(false, 0),
        open = draw(false, 0.86);
      if (!open.some((x, j) => x !== closed[j]))
        throw Error(c.id + " no lip motion");
    }
    return sheet.toDataURL().split(",")[1];
  });
  writeFileSync(".local/stage-mouths.png", Buffer.from(sheet, "base64"));
  assert.deepEqual(errors, []);
  console.log("17 original-resolution plates match. 17 mouths move.");
} finally {
  await browser.close();
}
