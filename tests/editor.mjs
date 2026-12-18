// Run against npm run dev with local Chrome. Uses a disposable browser profile.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
const errors = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e);
});
page.setDefaultTimeout(12000);
const button = (name) => page.getByRole("button", { name, exact: true });
const click = (name) => button(name).click();
function tone() {
  const seconds = 3,
    rate = 48000,
    count = seconds * rate,
    b = Buffer.alloc(44 + 2 * count);
  b.write("RIFF");
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(2 * count, 40);
  for (let i = 0; i < count; i++)
    b.writeInt16LE(
      i % rate < rate * 0.8
        ? Math.round(8000 * Math.sin((i * Math.PI) / 80))
        : 0,
      44 + 2 * i,
    );
  return { name: "test-tone.wav", mimeType: "audio/wav", buffer: b };
}
async function upload(name, file) {
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    click(name),
  ]);
  await chooser.setFiles(file);
  await page.locator(".loading").waitFor({ state: "hidden" });
}
async function render(width, height, fps = 30) {
  await click("Export");
  if (fps === 60) {
    await page.getByLabel("Resolution").selectOption("720");
    await page.getByLabel("Frame rate").selectOption("60");
  }
  const [dl] = await Promise.all([
    page.waitForEvent("download", { timeout: 90000 }),
    click("Export MP4"),
  ]);
  const bytes = await (
    await import("node:fs/promises")
  ).readFile(await dl.path());
  const decoded = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const audio = await new AudioContext().decodeAudioData(
      bytes.buffer.slice(),
    );
    const video = document.createElement("video");
    video.src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = reject;
    });
    return {
      width: video.videoWidth,
      height: video.videoHeight,
      duration: video.duration,
      audio: audio.duration,
      level: Math.max(...audio.getChannelData(0).slice(5000, 10000)),
    };
  }, bytes.toString("base64"));
  console.log(decoded);
  assert.equal(decoded.width, width);
  assert.equal(decoded.height, height);
  assert.ok(
    Math.abs(decoded.duration - 3) < 0.05 &&
      Math.abs(decoded.audio - 3) < 0.05 &&
      decoded.level > 0.02,
  );
  return { name: "hook.mp4", mimeType: "video/mp4", buffer: bytes };
}
try {
  await page.goto("http://127.0.0.1:5173");
  await page.locator(".project").click();
  await click("New project");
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
  const toggle = page.getByRole("switch", { name: "Simple mode" });
  await toggle.click();
  await page.locator("#simple-script").waitFor();
  assert.equal(await page.locator(".timeline,nav,.right").count(), 0);
  assert.doesNotMatch(await page.locator(".workspace").innerText(), /hook/i);
  assert.equal(await button("Export").isDisabled(), true);
  await upload("Add voiceover", tone());
  const quickText = "Hello. Still here!\nSecond line\nThird line.";
  await page.locator("#simple-script").fill(quickText);
  await upload(
    "Add images or memes",
    "public/demo/1519681393784-d120267933ba.jpg",
  );
  await click("Build reel");
  await click("Next cue");
  assert.match(await page.locator(".time strong").innerText(), /00:01\.00/);
  await render(1080, 1920);
  await toggle.click();
  await page.locator(".text .clip").first().waitFor();
  assert.equal(await page.locator(".visual .clip").count(), 2);
  assert.equal(
    await page.getByLabel("Hook voiceover ends (s)").inputValue(),
    "4.25",
  );
  await toggle.click();
  await page.locator("#simple-script").waitFor();
  await page.reload();
  await page.locator("#simple-script").waitFor();
  assert.equal(await page.locator("#simple-script").inputValue(), quickText);
  assert.equal(await button("Export").isEnabled(), true);
  await page.setViewportSize({ width: 375, height: 800 });
  await click("Preview reel");
  await click("Edit script");
  await click("Remove voiceover");
  assert.equal(await button("Export").isDisabled(), true);
  await click("Build reel");
  await page.locator(".player canvas").waitFor();
  await toggle.click();
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.locator(".text .clip").first().waitFor();
  await page.locator(".project").click();
  await click("Load demo");
  await page.locator(".thumb img").first().waitFor();
  assert.equal(errors.length, 0);
  console.log("Editor smoke test passed");
} finally {
  await browser.close();
}
