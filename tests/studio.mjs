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

  const sw = (name) => page.getByRole("switch", { name, exact: true });
  await page.getByLabel("Reel style").selectOption("TYP Signature");
  await upload(
    "Import Opening hook",
    "public/demo/1519681393784-d120267933ba.jpg",
  );
  await page.getByLabel("Hook voiceover ends (s)").fill("1");
  await page
    .getByLabel("Hook voiceover text")
    .fill("Hello there. On one line.");
  await page.locator(".scriptbox").fill("But relationship\nLANDMINES");
  await upload("Upload inserts", "public/demo/1500534623283-312aade485b7.jpg");
  await click("Auto Sync");
  await click("Auto-tune pauses");
  await click("Build synced reel");
  const clips = page.locator(".text .clip");
  assert.equal(await clips.count(), 3);
  assert.match(
    await page.locator(".visual .clip").last().getAttribute("title"),
    /• 1 –/,
  );
  await clips.first().click();
  await page
    .locator(".right summary")
    .filter({ hasText: "Band & stroke" })
    .click();
  assert.equal(
    await page.locator(".right").getByLabel("Caption background").inputValue(),
    "Frosted",
  );
  await page
    .locator(".right")
    .getByLabel("Caption background")
    .selectOption("Accent");
  await page
    .locator(".right")
    .getByLabel("Caption background")
    .selectOption("Frosted");
  await sw("Move on canvas").click();
  const frame = page.locator(".grab-frame");
  const bounds = await frame.boundingBox(),
    screen = await page.locator(".canvasframe").boundingBox();
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    screen.x + screen.width / 2,
    screen.y + screen.height / 2,
    { steps: 5 },
  );
  await page.locator(".snap.top").waitFor();
  await page.locator(".snap.left").waitFor();
  if (process.env.SHOTS) await page.screenshot({ path: ".local/band.png" });
  await page.mouse.up();
  await sw("Move on canvas").click();
  await clips.nth(1).click();
  await sw("Move only selected line").click();
  await sw("Move on canvas").click();
  await frame.waitFor();
  await sw("Move on canvas").click();
  await click("Underline words");
  await page.locator(".word-bank button").first().click();
  assert.equal(
    await sw("Animated underline").getAttribute("aria-checked"),
    "true",
  );
  await sw("Animated underline").click();
  await sw("Animated underline").click();
  await page
    .locator(".right")
    .getByLabel("Progress bar position")
    .selectOption("bottom");
  await clips.last().click();
  await click("Scenes");
  await page.locator(".scene.live").waitFor();
  await page.getByLabel("Fix start seconds").fill("2.1");
  await click("Fix this line");
  assert.match(await clips.last().getAttribute("title"), /2.1 –/);
  await click("Audio");
  await click("Use bundled music");
  await render(1080, 1920);
  await click("Script");
  await page.locator(".kit summary").first().click();
  await upload("Upload logo", "public/demo/1519681393784-d120267933ba.jpg");
  await sw("iOS + Android ending").click();
  await page
    .locator(".scriptbox")
    .fill(
      "[phone notification — 11:47 PM]\n[boy] Hello there!\n[logo] Here we go.",
    );
  await click("Build reel");
  assert.equal(await clips.count(), 4);
  assert.match(await clips.last().innerText(), /ANDROID/i);
  await clips.last().click();
  await page.waitForTimeout(150);
  const red = await page.locator(".canvasframe canvas").evaluate((el) => {
    const a = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] > 140 && a[i + 1] < 40) n++;
    return n;
  });
  if (process.env.SHOTS) await page.screenshot({ path: ".local/slate.png" });
  assert.ok(red > 1000);
  await page.getByLabel("Ending element").selectOption("ios");
  await sw("Move on canvas").click();
  await page.locator(".grab-frame").waitFor();
  await sw("Move on canvas").click();
  await click("Use this ending on rebuild");
  await render(1080, 1920, 30, 6.4);
  await page.locator(".kit summary").last().click();
  await page.getByPlaceholder("Template name").fill("Test template");
  await click("Save settings");
  await button("Test template").waitFor();
  await page.waitForTimeout(420);
  await page.reload();
  await click("Script");
  assert.equal(
    await page.getByLabel("Reel style").inputValue(),
    "TYP Signature",
  );
  assert.equal(await clips.count(), 4);
  assert.equal(errors.length, 0);
  console.log("Studio interactions passed");
} finally {
  await browser.close();
}
