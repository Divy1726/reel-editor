import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  await page.waitForSelector("#full-script");
  const metrics = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      return [
        ...document.querySelectorAll("header .rf-enter, .playerbar .rv-open"),
      ].map((el) => {
        const cs = getComputedStyle(el);
        return [
          el.innerText,
          cs.backgroundColor,
          cs.whiteSpace,
          cs.borderTopWidth,
          cs.padding,
          el.offsetHeight,
        ];
      });
    });
  const cold = await metrics();
  await click("AI Studio");
  await page.locator(".rs-side button").nth(5).click();
  await page.getByText("Local models", { exact: true }).waitFor();
  const card = page
    .locator(".rs-card")
    .filter({ has: page.getByText("Local models", { exact: true }) });
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  assert.equal(await card.locator(".rf-model").count(), 6);
  console.log((await card.innerText()).slice(0, 620));
  await card.screenshot({ path: ".local/model-card.png" });
  await click("Done");
  assert.deepEqual(await metrics(), cold);
  for (const mode of ["Create", "Editor"]) {
    if (mode === "Editor") await click("Open editor");
    for (const width of [1280, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(120);
      const issues = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "header, .playerbar, .creator, .timelinebar, .transport",
          ),
        ]
          .filter((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2)
          .map((e) => [e.className, e.clientWidth, e.scrollWidth]),
      );
      assert.deepEqual(
        issues,
        [],
        mode + " " + width + " " + JSON.stringify(issues),
      );
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
