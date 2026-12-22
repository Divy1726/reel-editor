import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  let seen = [];
  await page.route("**/__forge/**", (route) => {
    const k = route.request().url().split("/").at(-1);
    if (k === "performance")
      seen.push(route.request().headers()["x-forge-mode"]);
    return route.fulfill({
      json:
        k === "references"
          ? []
          : k === "performance"
            ? {
                cpu: 40,
                ram: 32768,
                available: 20720,
                gpu: {
                  name: "Test adapter",
                  temp: 52,
                  free: 2800,
                  total: 4096,
                  load: 32,
                },
                active: [],
                next: [],
                history: [],
                ac: true,
                index: "0",
                installed: true,
                benchmark: { cpu: 2200, gpu: 1000, useGPU: true },
              }
            : { voice: true, director: true, vision: true, performance: true },
    });
  });
  await page.goto("http://127.0.0.1:5173/");
  const open = async () => {
    await click("AI Studio");
    await page.locator(".rs-side button").nth(5).click();
    await page.locator(".rf-meters").waitFor();
  };
  await open();
  const picker = page.getByLabel("Processing mode");
  assert.equal(await picker.inputValue(), "auto");
  const panel = page.locator(".rf-perf");
  assert.match(await panel.innerText(), /Test adapter/);
  await picker.selectOption("cpu");
  await panel.getByRole("button", { name: "Retest" }).evaluate((el) => {
    if (!el.disabled) throw Error("CPU-only benchmark should be disabled");
  });
  await page.reload();
  await open();
  assert.equal(await picker.inputValue(), "cpu");
  assert.equal(seen.at(-1), "cpu");
  for (const k of ["gpu", "max", "auto"]) await picker.selectOption(k);
  await page.setViewportSize({ width: 390, height: 820 });
  assert.equal(
    await panel.evaluate((e) => e.scrollWidth > e.clientWidth + 1),
    false,
  );
  assert.deepEqual(errors, []);
  console.log("Performance settings, telemetry and persistence passed");
} finally {
  await browser.close();
}
