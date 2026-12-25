import { page, browser, click, errors } from "./browser.mjs";
import { stageTwoForRole } from "../src/stageTwoCast.js";
import assert from "node:assert/strict";

try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Characters");
  for (const role of ["Boy", "Girl"]) {
    await click(role);
    const grid = page.getByRole("group", { name: role + " characters" });
    const cards = grid.locator("img.stage-card");
    await cards.first().waitFor();
    assert.equal(await cards.count(), stageTwoForRole(role).length);
    await cards.evaluateAll((nodes) =>
      Promise.all(nodes.map((img) => img.decode())),
    );
    const actor = stageTwoForRole(role)[0];
    await click(actor.name);
    await page
      .getByRole("button", { name: actor.name, exact: true })
      .and(page.locator("[aria-pressed=true]"))
      .waitFor();
  }
  await click("Create");
  assert.equal(
    await page.getByLabel("Visual style", { exact: true }).inputValue(),
    "M2D",
  );
  for (const role of ["Boy", "Girl"]) {
    const picker = page.getByLabel(role + " character", { exact: true });
    assert.equal(await picker.inputValue(), stageTwoForRole(role)[0].id);
  }
  const ids = ["Boy", "Girl"].flatMap((role) =>
    stageTwoForRole(role).map((c) => c.id),
  );
  assert.equal(new Set(ids).size, 17);
  await page.evaluate(async (ids) => {
    const { loadStageSheet, drawSheetActor } =
      await import("/src/rig/stageSvg.js");
    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 450;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(150, 0, 0, 150, 150, 440);
    for (const id of ids) {
      const art = await loadStageSheet({ id, stageTwo: true });
      function render(volume, tilt = 0, speaking = true) {
        ctx.clearRect(-1, -3, 2, 4);
        drawSheetActor(ctx, art, {
          t: 0,
          beat: { energy: 1, build: 1 },
          speech: { volume },
          blink: 0,
          mood: "Calm",
          tilt,
          speaking,
        });
        return canvas.toDataURL();
      }
      const rest = render(0, 0, false),
        open = render(0.9);
      if (
        !art.drawings.some((p) => p.kind === "h") ||
        open === render(0) ||
        open === render(0.9, 0.1) ||
        open !== render(0.9) ||
        rest !== render(0.9, 0, false)
      )
        throw Error("Actor motion failed for " + id);
    }
  }, ids);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
