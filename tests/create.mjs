import assert from "node:assert/strict";
import {
  page,
  browser,
  errors,
  button,
  click,
  tone,
  upload,
  render,
} from "./browser.mjs";

// A disposable profile and fixture responses keep CI independent of model downloads.
// Real inference is tested separately against the local runtimes.
try {
  let requests = [];
  const mode = page.getByRole("switch", { name: "AI Powered" });
  const url = "http://127.0.0.1:5173";
  await page.route("**/__forge/**", async (route) => {
    const key = route.request().url().split("/").at(-1);
    if (key !== "status") requests.push(key);
    if (key === "voice") {
      assert.equal(route.request().postDataBuffer().length, 96000);
      return route.fulfill({
        json: {
          language: "en",
          words: ["hello", "think", "twice", "wrong"].map((text, i) => ({
            text,
            start: [0, 1, 1.5, 2][i],
            end: [0.8, 1.4, 1.9, 2.8][i],
            confidence: 0.9,
          })),
        },
      });
    }
    if (key === "director") {
      const input = JSON.parse(route.request().postData());
      assert.deepEqual(
        input.lines.map((l) => l.text),
        ["Hello.", "Think twice.", "WRONG."],
      );
      return route.fulfill({
        json: {
          format: "Game",
          cues: ["setup", "pivot", "verdict"].map((role, i) => ({
            role,
            focus: i === 1 ? 1 : 0,
          })),
          placements: [2],
        },
      });
    }
    await route.fulfill({ json: { voice: true, director: true } });
  });
  await page.goto(url);
  await mode.click();
  assert.equal(await mode.getAttribute("aria-checked"), "false");
  await upload("Choose Voiceover", tone());
  await upload(
    "Choose Opening hook",
    "public/demo/1519681393784-d120267933ba.jpg",
  );
  await page.locator(".quick-extras summary").click();
  await page.getByLabel("Hook ends at (s)").fill("1");
  await page.getByLabel("iOS + Android ending").uncheck();
  await page.locator(".quick-extras summary").click();
  await page
    .locator("#full-script")
    .fill("Hello.\n[deadpan] Think twice.\nWRONG.");
  await click("Generate reel");
  await page.locator(".quick-result").waitFor();
  assert.deepEqual(requests, []);
  await page.waitForTimeout(500);
  await page.reload();
  assert.equal(await mode.getAttribute("aria-checked"), "false");
  await mode.click();
  await upload(
    "Add memes or images",
    "public/demo/1500534623283-312aade485b7.jpg",
  );
  await page.getByLabel("Insert 1 placement").selectOption("");
  await click("Regenerate reel");
  await page.getByText("Game · Local AI", { exact: false }).first().waitFor();
  assert.deepEqual(requests, ["voice", "director"]);
  await page.waitForTimeout(500);
  const p = await page.evaluate(async () =>
    (await import("/src/media.js")).store("project"),
  );
  assert.equal(p.clips.find((c) => c.insert).start, 1);
  assert.equal(
    p.clips.find((c) => c.text === "Think twice.").wordStarts[1],
    0.5,
  );
  assert.ok(p.clips.find((c) => c.text === "WRONG.").stampBox);
  await render(1080, 1920);
  await click("Open editor");
  assert.equal(await page.locator(".text .clip").count(), 3);
  await click("Back to Create");
  assert.equal(await mode.getAttribute("aria-checked"), "true");
  for (const width of [1366, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
  }
  assert.deepEqual(errors, []);
  console.log("Create screen and mode switch passed");
} finally {
  await browser.close();
}
