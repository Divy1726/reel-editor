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
try {
  await page.goto("http://127.0.0.1:5173");
  await page.locator(".project").click();
  await click("New project");
  await click("Open editor");
  await click("Script");
  await upload("Import Voiceover", tone());
  const tags = page.getByRole("switch", { name: "Process tags" });
  const source =
    "[calm] First [short pause] part. Still here!\n[notification — 11:47 PM]\nSecond.\n[guest, casual] Third.";
  await page.locator(".scriptbox").fill(source);
  assert.equal(await tags.getAttribute("aria-checked"), "true");
  await page.locator(".tag-control summary").click();
  const preview = page.locator(".tag-control details > div");
  assert.doesNotMatch(await preview.innerText(), /\[/);
  assert.equal(await preview.locator(":scope > div").count(), 3);
  assert.match(await preview.innerText(), /First part\. Still here!/);
  await tags.click();
  assert.match(await preview.innerText(), /\[calm\]/);
  await tags.click();
  await click("Auto Sync");
  assert.match(
    await page.locator(".sync-stats").innerText(),
    /2 pauses detected/,
  );
  assert.equal(await page.locator(".sync-list button").count(), 3);
  assert.match(await button("Play cue 2").innerText(), /00:01.00/);
  assert.match(
    await button("Play cue 1").innerText(),
    /First part\. Still here!/,
  );
  await click("Play cue 2");
  await click("Stop cue 2");
  await click("Build synced reel");
  assert.equal(await page.locator(".scriptbox").inputValue(), source);
  assert.match(
    await page.locator(".text .clip").nth(1).getAttribute("title"),
    /• 1 – 2 s/,
  );
  await click("Pause only");
  await page.getByLabel("Text starts at (s)").fill("0.125");
  await click("Auto Sync");
  const sync = page.locator(".sync-dialog");
  const slider = sync.getByLabel("Minimum pause");
  await slider.press("End");
  assert.equal(await button("Build synced reel").isDisabled(), true);
  assert.match(await sync.innerText(), /2 lines need timing/);
  await slider.press("Home");
  await sync.locator(".pause-picker summary").click();
  await sync.locator(".pause-picker button").first().click();
  assert.equal(await button("Build synced reel").isDisabled(), true);
  await sync.locator(".pause-picker button").first().click();
  await click("Build synced reel");
  assert.match(
    await page.locator(".text .clip").first().getAttribute("title"),
    /• 0\.125 – 1 s/,
  );
  assert.equal(await page.locator(".text .clip").count(), 3);
  await page.locator(".start-actions button").last().click();
  await click("Smart timing");
  await click("Tap to sync");
  assert.match(
    await page.locator(".tapline").innerText(),
    /First part\. Still here!/,
  );
  await click("Start voiceover");
  await page.waitForTimeout(350);
  await click("Mark line • Space");
  await page.waitForTimeout(350);
  await click("Mark line • Space");
  await click("Use timestamps");
  assert.equal(await page.locator(".scriptbox").inputValue(), source);
  await click("Build reel");
  assert.equal(await page.locator(".text .clip").count(), 3);
  assert.doesNotMatch(await page.locator(".lane.text").innerText(), /\[/);
  await page.locator(".tag-control summary").click();
  await page
    .locator(".scriptbox")
    .fill("Take the long way home.\nStay here.\nRemember this.");
  await click("Tap to sync");
  await click("Start voiceover");
  await page.waitForTimeout(360);
  await page.keyboard.press("Space");
  await page.waitForTimeout(450);
  await click("Mark line • Space");
  await click("Use timestamps");
  assert.match(await page.locator(".scriptbox").inputValue(), /^\[0\]/);
  await page
    .locator(".scriptbox")
    .fill(
      "[00:00] Take the long way home\n[00:01] Stay here\n[00:02] Remember this",
    );
  await click("Build reel");
  assert.equal(await page.locator(".text .clip").count(), 3);
  await click("Play");
  await page.waitForTimeout(600);
  await click("Pause");
  // Seek inside the intended clip even when rendering is slower than playback.
  await page.locator(".text .clip").first().click();
  await page.keyboard.press("s");
  assert.equal(await page.locator(".text .clip").count(), 4);
  await page.keyboard.press("Control+z");
  assert.equal(await page.locator(".text .clip").count(), 3);
  const movie = await render(1080, 1920);
  await upload("Import Opening hook", movie);
  await page.locator(".numbox input").first().fill("1");
  const afterHook = page.getByRole("switch", { name: "Text after hook" });
  const black = page.getByRole("switch", { name: "Black background" });
  await afterHook.click();
  const coverage = page.getByLabel("Script coverage");
  assert.equal(await coverage.inputValue(), "full");
  await coverage.selectOption("after");
  await page
    .getByLabel("Hook voiceover text")
    .fill("Hook. Still the same line.");
  await page.locator(".scriptbox").fill("First line\nSecond line");
  await click("Build reel");
  assert.equal(await page.locator(".text .clip").count(), 2);
  assert.match(
    await page.locator(".text .clip").first().getAttribute("title"),
    /• 1 –/,
  );
  await afterHook.click();
  await click("Auto Sync");
  assert.equal(await page.locator(".sync-list button").count(), 3);
  assert.match(
    await button("Play cue 1").innerText(),
    /Hook\. Still the same line\./,
  );
  await click("Build synced reel");
  assert.equal(await page.locator(".text .clip").count(), 3);
  await afterHook.click();
  await coverage.selectOption("full");
  await page
    .locator(".scriptbox")
    .fill("[00:00] Intro\n[00:01] Stay here\n[00:02] Remember this");
  await upload(
    "Import background image",
    "public/demo/1500534623283-312aade485b7.jpg",
  );
  await upload("Upload inserts", "public/demo/1519681393784-d120267933ba.jpg");
  await page.locator(".insert select").selectOption("3");
  await click("Auto Sync");
  assert.match(
    await page.locator(".sync-dialog").innerText(),
    /already have timestamps/,
  );
  await click("Build synced reel");
  assert.equal(await page.locator(".visual .clip").count(), 2);
  assert.equal(await page.locator(".text .clip").count(), 2);
  const pixel = () =>
    page
      .locator(".canvasframe canvas")
      .evaluate((canvas) =>
        Array.from(
          canvas.getContext("2d").getImageData(25, 25, 1, 1).data,
        ).slice(0, 3),
      );
  await page.locator(".text .clip").first().click();
  assert.ok((await pixel()).some((n) => n > 10));
  await black.click();
  assert.deepEqual(await pixel(), [0, 0, 0]);
  await page.locator(".text .clip").last().click();
  assert.deepEqual(await pixel(), [0, 0, 0]);
  await black.click();
  assert.ok((await pixel()).some((n) => n > 10));
  await black.click();
  await page.locator(".aspect").click();
  await page.locator(".ratioGrid button").nth(1).click();
  await render(720, 900, 60);
  await page.locator(".project").click();
  await click("Save a copy");
  await page.locator(".dialog .sound").waitFor();
  await click("New project");
  await page.waitForTimeout(500);
  await page.reload();
  await page.locator(".project").click();
  await page.locator(".dialog .sound").click();
  await page.locator(".visual .clip").first().waitFor();
  await page.waitForTimeout(500);
  await page.reload();
  await page.locator(".visual .clip").first().waitFor();
  assert.equal(await page.locator(".text .clip").count(), 2);
  await click("Script");
  assert.equal(await black.getAttribute("aria-checked"), "true");
  assert.equal(await afterHook.getAttribute("aria-checked"), "true");
  await page.locator(".project").click();
  await click("New project");
  await click("Script");
  await upload("Import Opening hook", movie);
  await page.getByLabel("Hook voiceover ends (s)").fill("4.25");
  await page.getByLabel("Hook voiceover text").fill("One. Two.");
  await page.getByLabel("After-hook text").fill("Third. Fourth.");
  await click("Build reel");
  await click("Keep gap empty");
  await click("Fill hook gap");
  await upload(
    "Add image or meme",
    "public/demo/1519681393784-d120267933ba.jpg",
  );
  await page.locator(".hook-gap").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".visual .clip").count(), 2);
  assert.equal(await page.locator(".text .clip").count(), 2);
  assert.match(
    await page.locator(".text .clip").last().getAttribute("title"),
    /Third\. Fourth\. • 4\.25 –/,
  );
  await page.locator(".project").click();
  await click("Load demo");
  await page.locator(".thumb img").first().waitFor();
  assert.equal(errors.length, 0);
  console.log("Editor smoke test passed");
} finally {
  await browser.close();
}
