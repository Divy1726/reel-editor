import { page, browser, errors } from "../browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js");
    const { originals } = await import("/src/characters.js");
    const { M2D_SETS, M2D_SET_VARIANTS } =
      await import("/src/rig/m2d/style.js");
    const { loadPlate } = await import("/src/rig/m2d/plates.js");
    const { performanceTrack } = await import("/src/rig/m2d/performance.js");
    const { cartoonBeat } = await import("/src/rig/cartoon.js");
    const canvas = document.createElement("canvas"),
      out = stage(canvas, 216, 384, false, true);
    const sheet = document.createElement("canvas");
    sheet.width = 864;
    sheet.height = 768;
    const ctx = sheet.getContext("2d");
    const base = {
      actor: "Boy",
      who: "Boy",
      start: 0,
      end: 3,
      mood: "Happy",
      action: "Talk",
      focus: "Performance",
      crowd: "Off",
      lens: "Wide",
      light: "Day",
      words: [],
      text: "",
      score: { stress: 0.35 },
      look: "M2D",
      marks: true,
    };
    const cast = { Boy: originals[0], Girl: originals[1] };
    const backgrounds = new Set(),
      variants = new Set();
    for (const [i, set] of M2D_SETS.entries()) {
      const place = set[0].toUpperCase() + set.slice(1);
      for (const light of M2D_SET_VARIANTS) {
        const plate = await loadPlate({ place, light }, 108, 192);
        variants.add(plate.toDataURL());
      }
      const draw = await out.load({ ...base, place }, cast);
      draw(0.35, 0.51);
      const first = canvas.toDataURL();
      backgrounds.add(first);
      draw(1.22, 0.26);
      draw(0.35, 0.51);
      if (first !== canvas.toDataURL()) throw Error("Seek mismatch " + set);
      ctx.drawImage(canvas, (i % 4) * 216, Math.floor(i / 4) * 384);
    }
    const track = performanceTrack(
      cast.Boy,
      {
        ...base,
        mouthCues: [
          [0, 0.3, "D"],
          [0.3, 0.6, "A"],
        ],
      },
      false,
    );
    const active = track.speak(0.12, 0.8, {
      shape: "D",
      volume: 0.42,
      round: 0,
    });
    if (!Number.isFinite(active.volume) || active.volume === 0.42)
      throw Error("Inactive mouth");
    for (const gesture of [
      "point",
      "thumbs",
      "facepalm",
      "recoil",
      "arms up",
      "shrug",
      "crossed arms",
    ]) {
      const s = { ...base, gesture };
      const motion = performanceTrack(cast.Boy, s, false);
      const p = motion.sample(0.35, cartoonBeat(s, 0.35));
      if (!Number.isFinite(p.m2d.headTilt + p.m2d.handR.y))
        throw Error(gesture);
    }
    out.close();
    return {
      count: backgrounds.size,
      variants: variants.size,
      png: sheet.toDataURL().split(",")[1],
    };
  });
  fs.writeFileSync(".local/m2d-sets.png", Buffer.from(result.png, "base64"));
  assert.equal(result.count, 8);
  assert.equal(result.variants, 24);
  assert.deepEqual(errors, []);
  console.log(
    "8 sets, 24 plates, deterministic seeks, mouth and gesture checks passed",
  );
} finally {
  await browser.close();
}
