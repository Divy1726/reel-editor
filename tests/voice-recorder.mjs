// Run with a local audio/video fixture (at least 10 seconds). No OS devices or sharing permissions needed.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 980 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(12000);
const button = (name) => page.getByRole("button", { name, exact: true });
const click = (name) => button(name).click();
const consent = () =>
  page.getByLabel("I have permission to use this voice.").check();
const wait = async (re) => page.getByText(re).first().waitFor();
try {
  await page.goto(process.env.VOICE_URL || "http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Add voice");
  assert(await button("Record Chrome tab").isDisabled());
  await consent();
  await page.evaluate(() => {
    document.body.append(
      Object.assign(document.createElement("input"), {
        type: "file",
        id: "fixture",
        hidden: true,
      }),
    );
  });
  await page.locator("#fixture").setInputFiles(process.argv[2]);
  await page.evaluate(async () => {
    const source = new Audio(
      URL.createObjectURL(document.querySelector("#fixture").files[0]),
    );
    source.loop = true;
    window.fixture = source;
    window.tracks = [];
    window.mode = "deny";
    const capture = async (tab) => {
      if (mode === "deny")
        throw new DOMException("Cancelled", "NotAllowedError");
      await source.play();
      const audio = source.captureStream().getAudioTracks()[0];
      const video = document
        .createElement("canvas")
        .captureStream(1)
        .getVideoTracks()[0];
      video.getSettings = () => ({
        displaySurface: mode === "window" ? "window" : "browser",
      });
      const selected = tab
        ? mode === "silent"
          ? [video]
          : [video, audio]
        : [audio];
      window.tracks.push(...selected);
      return new MediaStream(selected);
    };
    navigator.mediaDevices.getUserMedia = () => capture(false);
    navigator.mediaDevices.getDisplayMedia = () => capture(true);
  });
  for (const [mode, expected] of [
    ["deny", /Sharing cancelled/],
    ["silent", /No tab audio/],
    ["window", /Choose a Chrome tab instead/],
  ]) {
    await page.evaluate((v) => (window.mode = v), mode);
    await click("Record Chrome tab");
    await wait(expected);
    assert(
      await page.evaluate(() => tracks.every((t) => t.readyState === "ended")),
    );
  }
  await page.evaluate(() => (window.mode = "ok"));
  await click("Record microphone");
  await click("Stop recording");
  await wait(/Recording too short/);
  await click("Record Chrome tab");
  await wait(/^Recording tab$/);
  await page.waitForTimeout(7200);
  await click("Stop recording");
  await button("Save voice").waitFor();
  assert(
    await page.evaluate(() => tracks.every((t) => t.readyState === "ended")),
  );
  assert(
    await button("Save voice").isEnabled(),
    await page.locator(".vr").innerText(),
  );
  await page.getByLabel("Reduce noise").check();
  await page.getByLabel("Trim start").fill("18000");
  await click("Reset trim");
  await click("Trim silence");
  await page.locator(".vr audio").evaluate((audio) => audio.play());
  await page.waitForTimeout(250);
  assert(
    await page.locator(".vr audio").evaluate((audio) => audio.currentTime > 0),
  );
  await page.getByPlaceholder("Use recording name").fill("Tab fixture");
  await page.screenshot({ path: ".local/vr-check.jpg" });
  await click("Save voice");
  await button("Tab fixture").waitFor();
  await page.locator("summary").filter({ hasText: "Edit voice" }).click();
  await consent();
  await click("Record microphone");
  await wait(/^Recording microphone$/);
  if (process.env.LONG) {
    await button("Save replacement").waitFor({ timeout: 68000 });
    await click("Reset trim");
    await wait(/60\.00s \/ 60s/);
  } else {
    await page.waitForTimeout(7000);
    await page.evaluate(() => tracks.at(-1).dispatchEvent(new Event("ended")));
  }
  await click("Save replacement");
  await button("Record microphone").waitFor();
  assert(
    await page.evaluate(() => tracks.every((t) => t.readyState === "ended")),
  );
  await consent();
  await click("Record microphone");
  await wait(/^Recording microphone$/);
  await page.locator("summary").filter({ hasText: "Edit voice" }).click();
  await page.waitForFunction(() =>
    tracks.every((t) => t.readyState === "ended"),
  );
  await page.waitForTimeout(1200);
  await page.reload();
  await click("Script to Reel");
  await click("Voices");
  await button("Tab fixture").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Capture sources, cancellation, filters, preview, profile save, replacement and reload passed",
  );
} catch (e) {
  console.log((await page.locator("body").innerText()).slice(-800), errors);
  throw e;
} finally {
  await browser.close();
}
