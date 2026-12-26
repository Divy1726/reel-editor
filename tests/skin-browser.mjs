import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/package.json", { timeout: 60000 });
  const widths = await page.evaluate(async () => {
    const PIXI = await import("/node_modules/pixi.js/dist/pixi.mjs");
    const { loadCharacter } = await import("/src/rig/m2d/rig.js");
    const { createPixiCharacter } =
      await import("/src/rig/m2d/pixi-adapter.js");
    const app = new PIXI.Application();
    await app.init({
      width: 100,
      height: 100,
      backgroundAlpha: 0,
      preference: "webgl",
      autoStart: false,
    });
    const spec = loadCharacter({
      id: "patch",
      name: "Sleeve",
      rig: {
        parts: [
          {
            id: "arm",
            pivot: { x: 5, y: 5 },
            offset: { x: 15, y: 15 },
            mesh: {
              xy: [10, 10, 50, 10, 50, 50, 10, 50],
              uv: [0, 0, 1, 0, 1, 1, 0, 1],
              triangles: [0, 1, 2, 0, 2, 3],
              weights: [
                [["arm", 1]],
                [["wrist", 1]],
                [["wrist", 1]],
                [["arm", 1]],
              ],
            },
          },
          { id: "wrist", parent: "arm", offset: { x: 40, y: 20 } },
        ],
      },
    });
    const view = createPixiCharacter(PIXI, spec, {
      textures: { arm: PIXI.Texture.WHITE },
    });
    app.stage.addChild(view.container);
    const widths = [0, 22, 0].map((x) => {
      view.applyState({ parts: { arm: {}, wrist: { local: { x } } } });
      app.render();
      const { pixels } = app.renderer.extract.pixels({
        target: view.container,
        frame: new PIXI.Rectangle(0, 0, 100, 100),
      });
      let width = 0;
      for (let j = 0; j < 100; j++)
        if (pixels[(30 * 100 + j) * 4 + 3] > 180) width++;
      return width;
    });
    view.destroy();
    app.destroy();
    return widths;
  });
  console.log(widths);
  assert.deepEqual(widths, [40, 62, 40]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
