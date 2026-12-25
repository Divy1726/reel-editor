import { page, browser, errors } from "./browser.mjs";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const sheet = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { dressShot, wear } = await import("/src/wardrobe.js");
    const { loadStageSheet, drawSheetActor } =
      await import("/src/rig/stageSvg.js");
    const canvas = document.createElement("canvas");
    canvas.width = 210;
    canvas.height = 315;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const grid = document.createElement("canvas");
    grid.width = 1260;
    grid.height = 315 * 6;
    const g = grid.getContext("2d");
    g.fillStyle = "#f3e8d3";
    g.fillRect(0, 0, grid.width, grid.height);
    for (const [i, c] of stageTwoCast.entries()) {
      const role = c.role;
      let reference;
      for (const style of ["original", "formal"]) {
        const d = {
          cast: { [role]: c.id },
          wardrobe: {
            [role]: { style: "hoodie" },
            [role + ":" + c.id]: {
              style: style === "original" ? "Auto" : style,
            },
          },
        };
        const look = dressShot({ actor: role, place: "Beach" }, d, []).costumes[
          role
        ];
        if (look.style !== style) throw Error("Outfit leak: " + c.id);
        const actor = wear(c, look, role);
        const art = await loadStageSheet(actor);
        ctx.setTransform(105, 0, 0, 105, 105, 305);
        ctx.clearRect(-1, -3, 2, 4);
        drawSheetActor(ctx, art, {
          t: 0,
          tilt: 0,
          speech: { volume: 0 },
          blink: 0,
          beat: { energy: 0, build: 0 },
          speaking: false,
          mood: "Happy",
        });
        const pixels = ctx.getImageData(0, 0, 210, 315).data;
        if (reference) {
          let changed = 0,
            lost = 0;
          for (let j = 0; j < pixels.length; j += 4) {
            if (
              Math.max(
                ...[0, 1, 2].map((k) =>
                  Math.abs(reference[j + k] - pixels[j + k]),
                ),
              ) > 25
            )
              changed++;
            if (Math.abs(reference[j + 3] - pixels[j + 3]) > 64) lost++;
          }
          if (changed < 180 || lost > 50)
            throw Error(
              c.id + " changed=" + changed + " silhouette difference=" + lost,
            );
        }
        g.drawImage(
          canvas,
          ((i % 3) * 2 + (reference ? 1 : 0)) * 210,
          Math.floor(i / 3) * 315,
        );
        reference = pixels;
      }
    }
    return grid.toDataURL().split(",")[1];
  });
  writeFileSync(".local/stage-fittings.png", Buffer.from(sheet, "base64"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
