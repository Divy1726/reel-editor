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
  let requests = [],
    classic = false;
  const mode = page.getByRole("switch", { name: "AI Powered" });
  const url = "http://127.0.0.1:5173";
  await page.route("**/__forge/**", async (route) => {
    const key = route.request().url().split("/").at(-1);
    if (key === "references") return route.fulfill({ json: [] });
    if (key === "jobs" && route.request().method() === "GET")
      return route.fulfill({ json: { jobs: [] } });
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
      if (classic) {
        assert.equal("direction" in input, false);
        assert.equal("temperature" in input, false);
        assert.equal(route.request().headers()["x-forge-beam"], "4");
      } else assert.match(input.direction, /No underline/);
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
  const profile = page.getByLabel("AI profile", { exact: true });
  assert.equal(await profile.inputValue(), "default");
  await profile.selectOption("typ");
  await click("AI Studio");
  assert.equal(await page.getByLabel("Active profile").inputValue(), "typ");
  await page.getByLabel("Active profile").selectOption("default");
  await page.keyboard.press("Escape");
  assert.equal(await profile.inputValue(), "default");
  await mode.click();
  assert.equal(await profile.count(), 0);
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
  await click("AI Studio");
  const picker = page.getByLabel("Active profile");
  assert.equal(await picker.inputValue(), "default");
  await page.getByLabel("Creative brief").pressSequentially("No underline");
  assert.equal(
    await picker.locator("option:checked").innerText(),
    "My style 1",
  );
  assert.equal(await picker.locator("option").count(), 4);
  const style = await picker.inputValue();
  await picker.selectOption("default");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "");
  await picker.selectOption(style);
  assert.equal(
    await page.getByLabel("Creative brief").inputValue(),
    "No underline",
  );
  await click("Balanced");
  await click("Done");
  assert.equal(await profile.inputValue(), style);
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
  assert.equal(p.run.choices.length, 3);
  assert.equal(p.clips.find((c) => c.text === "Think twice.").underline, false);
  await click("AI Studio");
  await click("Cut review");
  await page.getByRole("button", { name: "Use this cut" }).first().click();
  await render(1080, 1920);
  await click("Open editor");
  assert.equal(await page.locator(".text .clip").count(), 3);
  await page.locator(".text .clip").nth(1).click();
  await page.getByLabel("Font size", { exact: true }).fill("67");
  await page.locator(".project").click();
  await click("Save a copy");
  await page.locator(".saved-row").waitFor();
  await page.keyboard.press("Escape");
  await click("AI Studio");
  await click("Learning history");
  await page
    .getByText(/size .*→ 67/)
    .first()
    .waitFor();
  await click("Done");
  await click("Back to Create");
  await click("Regenerate reel");
  await page.waitForFunction(async () => {
    const m = await import("/src/media.js");
    const p = await m.store("project");
    return (
      p.run.selected === 0 &&
      p.clips.find((c) => c.text === "Think twice.")?.size === 67
    );
  });
  await click("AI Studio");
  await click("Learning history");
  await click("Undo learning");
  assert.equal(
    await page.getByRole("button", { name: "Undo learning" }).count(),
    0,
  );
  await click("Done");
  assert.equal(await mode.getAttribute("aria-checked"), "true");
  await profile.selectOption("default");
  assert.equal(
    await page.locator(".result-profile").textContent(),
    "Used My style 1",
  );
  classic = true;
  await click("Regenerate reel");
  await page.waitForFunction(async () => {
    const project = await (await import("/src/media.js")).store("project");
    return !project.run && project.generated?.includes("Local AI");
  });
  assert.equal(requests.at(-1), "director");
  assert.equal(
    await page.locator(".result-profile").textContent(),
    "Used Default",
  );
  await page.reload();
  await click("AI Studio");
  assert.equal(await picker.inputValue(), "default");
  await click("Done");
  await profile.selectOption("new");
  const name = "A long name for a custom reel style";
  await page.getByLabel("New profile name").fill(name);
  await click("Create and use");
  await click("Done");
  assert.equal(await profile.locator("option:checked").innerText(), name);
  for (const width of [1366, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
  }
  assert.deepEqual(errors, []);
  console.log("Create screen and mode switch passed");
} finally {
  await browser.close();
}
