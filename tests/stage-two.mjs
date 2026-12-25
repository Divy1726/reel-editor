import { page, browser, click, errors } from "./browser.mjs";
import { stageTwoForRole } from "../src/stageTwoCast.js";
import assert from "node:assert/strict";

try {
  // Observe the real preview path, including wardrobe resolution and the
  // synthetic preview audio. A head on the generic body must fail here.
  await page.route("**/src/rig/stageSvg.js*", async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({
      response,
      body: source.replace(
        "export function drawSheetActor(",
        `export function drawSheetActor(ctx, art, frame) {
         drawActor(ctx, art, frame);
         window.lastCard = {id:art.id, speaking:frame.speaking, preview:frame.preview, signature:frame.originalArt};
       }
       function drawActor(`,
      ),
    });
  });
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
  for (const mode of ["2D", "M2D"]) {
    await click(mode);
    for (const role of ["Boy", "Girl"]) {
      await click(role);
      const outfit = page.getByLabel(role + " outfit", { exact: true });
      await click(role === "Boy" ? "Clay Boy" : "Clay Girl");
      await outfit.selectOption("hoodie");
      const actors = stageTwoForRole(role);
      for (const actor of actors) {
        await click(actor.name);
        await page.waitForFunction(
          (id) => window.lastCard?.id === id && !window.lastCard.speaking,
          actor.id,
        );
        assert.equal(await outfit.inputValue(), "Auto", actor.name);
        if (process.env.CARD_PREVIEWS) {
          await page
            .locator(".sr-view canvas")
            .first()
            .screenshot({ path: ".local/" + mode + "-" + actor.id + ".png" });
        }
      }
      await outfit.selectOption("formal");
      await click(actors[0].name);
      assert.equal(await outfit.inputValue(), "Auto");
      await click(actors.at(-1).name);
      assert.equal(await outfit.inputValue(), "formal");
      await outfit.selectOption("Auto");
      await click(actors[0].name);
    }
  }
  await click("Create");
  assert.equal(
    await page.getByLabel("Visual style", { exact: true }).inputValue(),
    "M2D",
  );
  for (const role of ["Boy", "Girl"]) {
    const picker = page.getByLabel(role + " character", { exact: true });
    assert.equal(await picker.inputValue(), stageTwoForRole(role)[0].id);
    // Trigger a new audition from Create. The previous tab's last painted
    // canvas must not satisfy this check.
    for (const actor of [...stageTwoForRole(role)].reverse()) {
      await page.evaluate(() => { window.lastCard = null; });
      await picker.selectOption(actor.id);
      await page.waitForFunction(
        (id) => window.lastCard?.id === id && window.lastCard.preview &&
          window.lastCard.signature && !window.lastCard.speaking,
        actor.id,
        {timeout: 10000},
      );
      if (process.env.CARD_PREVIEWS && actor.id === "nobita")
        await page.locator(".sr-view canvas").first()
          .screenshot({path: ".local/create-nobita.png"});
    }
  }
  const ids = ["Boy", "Girl"].flatMap((role) =>
    stageTwoForRole(role).map((c) => c.id),
  );
  assert.equal(new Set(ids).size, 17);
  await page.evaluate(async (ids) => {
    const { loadStageSheet, drawSheetActor } =
      await import("/src/rig/stageSvg.js");
    const { stageTwoFrame } =
      await import("/src/pure2d/stageTwoPerformance.js");
    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 450;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(150, 0, 0, 150, 150, 440);
    for (const id of ids) {
      const art = await loadStageSheet({ id, stageTwo: true });
      function render(volume, tilt = 0, speaking = true, performance = null, gaze = 0) {
        ctx.clearRect(-1, -3, 2, 4);
        drawSheetActor(ctx, art, {
          performance, gaze,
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
      const peak = stageTwoFrame({ id }, { mood: "Shocked" }, 0.35);
      if (render(0.9, 0, true, peak) === open || open !== render(0.9))
        throw Error("Stage performance missing or not repeatable for " + id);
      if (
        !art.drawings.some((p) => p.kind === "h") ||
        open === render(0) ||
        render(.9,0,true,null,-.048) === render(.9,0,true,null,.051) ||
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
