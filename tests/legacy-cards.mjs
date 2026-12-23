import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await page
    .getByLabel("Full script", { exact: true })
    .fill("Checking the character library.");
  await click("Done");
  await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const key = "script-draft-v1";
    const d = await store(key);
    const people = ["avatarsdk", "avatarsdk", "brunette", "brunette"].map(
      (name, i) => ({
        id: "old-" + i,
        name,
        roles: [i === 3 ? "Girl" : "Boy"],
        model: new ArrayBuffer(4),
      }),
    );
    await store(key, { ...d, people });
  });
  await page.reload();
  await click("Script to Reel");
  await click("Characters");
  for (const role of ["Boy", "Girl"]) {
    await click(role);
    const grid = page.getByRole("group", {
      name: role + " characters",
      exact: true,
    });
    assert.equal(await grid.locator(".sr-custom-face").count(), 0);
    assert.equal(await grid.locator(".cast-tile").count(), 3);
    assert.equal(await grid.locator("img").count(), 3);
    assert.equal(
      await page
        .getByLabel("Imported character", { exact: true })
        .locator("option:not([disabled])")
        .count(),
      role === "Boy" ? 3 : 1,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Four legacy cards hidden. All six built-in portraits and four import IDs retained.",
  );
} finally {
  await browser.close();
}
