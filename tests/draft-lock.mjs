import { browser } from "./browser.mjs";
const context = await browser.newContext();
const page = await context.newPage();
const errors = [];
context.on("weberror", (e) => errors.push(e.error().message));
const click = (name) => page.getByRole("button", { name, exact: true }).click();
import assert from "node:assert/strict";
try {
  const url = "http://127.0.0.1:5173/";
  await page.goto(url);
  await click("Script to Reel");
  const studio = (p) => p.locator(".sr-shell");
  const brief = (p) => studio(p).locator("textarea").first();
  await brief(page).fill("First version.");
  const other = await page.context().newPage();
  await other.goto(url);
  const open = () =>
    other.getByRole("button", { name: "Script to Reel", exact: true }).click();
  const waiting = studio(other).getByText(/Draft open in another tab/);
  await open();
  await waiting.waitFor();
  assert.equal(await brief(other).count(), 0);
  await studio(other)
    .getByRole("button", { name: "Close", exact: true })
    .click();
  await open();
  await waiting.waitFor();
  await brief(page).fill("Newest draft in first tab.");
  await click("Done");
  await brief(other).waitFor();
  assert.equal(await brief(other).inputValue(), "Newest draft in first tab.");
  await other.close();
  await click("Script to Reel");
  await brief(page).waitFor();
  assert.equal(await brief(page).inputValue(), "Newest draft in first tab.");
  assert.deepEqual(errors, []);
  console.log(
    "Two-tab draft lock, cancellation, fresh handover and tab close passed.",
  );
} finally {
  await browser.close();
}
