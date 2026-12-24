import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  for (const name of ["Brunette", "Avaturn"]) {
    await page
      .getByLabel("Girl character", { exact: true })
      .selectOption({ label: name });
    await click("Characters");
    await click("Girl");
    const panel = page
      .locator("details")
      .filter({ has: page.getByText("Body shape · " + name, { exact: true }) })
      .last();
    await panel.locator("summary").first().click();
    await click("Curvy");
    for (const label of ["Seat depth", "Chest"])
      assert.equal(
        await panel.getByLabel(label, { exact: true }).inputValue(),
        "100",
      );
    await click("Natural");
    assert.equal(
      await panel.getByLabel("Chest", { exact: true }).inputValue(),
      "56",
    );
    await click("Create");
    console.log(name, "preset, sliders and reset passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
