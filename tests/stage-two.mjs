import { page, browser, click, errors } from "./browser.mjs";
import { stageTwoForRole } from "../src/stageTwoCast.js";
import assert from "node:assert/strict";

try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Characters");
  for (const role of ["Boy", "Girl"]) {
    await click(role);
    const grid = page.getByRole("group", {name: role + " characters"});
    const cards = grid.locator("img.stage-card");
    await cards.first().waitFor();
    assert.equal(await cards.count(), stageTwoForRole(role).length);
    await cards.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
    const actor = stageTwoForRole(role)[0];
    await click(actor.name);
    await page.getByRole("button", {name:actor.name, exact:true}).and(page.locator("[aria-pressed=true]")).waitFor();
  }
  await click("Create");
  assert.equal(await page.getByLabel("Visual style", {exact:true}).inputValue(), "M2D");
  for (const role of ["Boy","Girl"]) {
    const picker = page.getByLabel(role + " character",{exact:true});
    assert.equal(await picker.inputValue(), stageTwoForRole(role)[0].id);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
