// Run against npm run dev with local Chrome. Uses a disposable browser profile.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true,
  args: process.env.RIG_GPU === "accelerated" ? ["--force-high-performance-gpu"] : [] });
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
async function render(width, height, fps = 30, seconds = 3) {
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
    Math.abs(decoded.duration - seconds) < 0.05 &&
      Math.abs(decoded.audio - seconds) < 0.05 &&
      decoded.level > 0.02,
  );
  return { name: "hook.mp4", mimeType: "video/mp4", buffer: bytes };
}
export { page, browser, errors, button, click, tone, upload, render };
