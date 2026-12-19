import assert from "node:assert/strict";
import { page, browser, click, errors, button } from "./browser.mjs";

try {
  await page.goto("http://127.0.0.1:5173");
  const projects = () => page.locator(".project").click();
  const name = page.locator(".dialog .search");
  await projects();
  await name.fill("First");
  await click("Save a copy");
  await page.locator(".saved-row").waitFor();
  await name.fill("Second");
  await click("Save a copy");
  await button("Delete saved copy of Second").waitFor();
  await click("Delete saved copy of First");
  await click("Cancel");
  assert.equal(await page.locator(".sound").count(), 2);
  await click("Delete saved copy of First");
  await click("Delete copy");
  await page.locator(".delete-check").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".saved-row").count(), 1);
  await page.waitForTimeout(500);
  await page.reload();
  await projects();
  assert.equal(await name.inputValue(), "Second");
  assert.equal(await page.locator(".saved-row").count(), 1);
  await click("Delete saved copy of Second");
  await click("Delete copy");
  await page.locator(".saved-row").waitFor({ state: "hidden" });
  await page.reload();
  await projects();
  assert.equal(await page.locator(".saved-row").count(), 0);
  assert.equal(await name.inputValue(), "Second");
  assert.deepEqual(errors, []);
  console.log("Saved copy delete, cancel and persistence passed");
} finally {
  await browser.close();
}
