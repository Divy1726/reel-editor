import { page, browser, click, errors } from "./browser.mjs";
import { politicalCast } from "../src/politicalCast.js";
import assert from "node:assert/strict";

const field = (name) => page.getByLabel(name, { exact: true });
try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await field("Boy character").waitFor();
  for (const role of ["Boy", "Girl"]) {
    const ids = await field(role + " character")
      .locator("option")
      .evaluateAll((options) => options.map((o) => o.value));
    for (const c of politicalCast)
      assert.equal(ids.includes(c.id), role === "Boy", c.name);
  }
  await page.locator(".sr-shell .sr-wardrobe summary").click();
  for (const [role, name] of [
    ["Boy", "AvatarSDK"],
    ["Girl", "Avaturn"],
  ]) {
    const actor = field(role + " character");
    await actor.selectOption({ label: name });
    const title = page.getByText(role + " · " + name, { exact: true });
    await title.waitFor();
    const id = await actor.inputValue();
    for (const style of ["formal", "hoodie", "dress"]) {
      await field(role + " outfit").selectOption(style);
      await field(role + " clothing color").fill("#235081");
      assert.equal(
        await field(role + " wardrobe").getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(await actor.inputValue(), id);
      assert.ok(await title.isVisible());
    }
  }
  await click("Boy wardrobe");
  assert.equal(await field("Boy outfit").inputValue(), "dress");
  await click("Characters");
  await click("Girl");
  assert.equal(await page.locator(".sr-portraits .sr-choice").count(), 0);
  await click("Boy");
  assert.equal(
    await page.locator(".sr-portraits .sr-choice").count(),
    politicalCast.length,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
