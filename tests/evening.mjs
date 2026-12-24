import { page as p, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
const label = (name) => p.getByLabel(name, { exact: true });
try {
  await p.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await p.locator(".sr-shell .sr-wardrobe summary").click();
  const view = p.locator(".sr-shell .sr-view");
  for (const person of ["Brunette", "Avaturn"]) {
    await label("Girl character").selectOption(
      { label: person },
      { timeout: 8000 },
    );
    await p.getByText("Girl · " + person, { exact: true }).waitFor();
    const outfit = label("Girl outfit"),
      bottom = label("Girl bottom");
    assert.equal(await outfit.locator("optgroup option").count(), 8);
    for (const [name, l] of [
      ["emerald", "Short skirt"],
      ["scarlet", "¾ skirt"],
      ["pearl", "Shorts"],
      ["lagoon", "Swim briefs"],
      ["coral", "¾ leggings"],
      ["onyx", "Shorts"],
      ["noir", "Short skirt"],
      ["orchid", "¾ skirt"],
    ]) {
      await outfit.selectOption("coast-" + name);
      await bottom.selectOption({ label: l });
      await p.waitForTimeout(1450);
      assert.equal(await bottom.inputValue(), l);
      await view.screenshot({
        path: ".local/fit-" + person + "-" + name + ".jpg",
      });
      console.log(name, l);
    }
    await outfit.selectOption("dress");
    assert.equal(await bottom.count(), 0);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
