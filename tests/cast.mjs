import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { originals, characterFile } from "../src/characters.js";
const panel = page.locator(".sr-shell");
const label = (name) => panel.getByLabel(name, { exact: true });
const settle = () => panel.getByRole("status").waitFor({ state: "hidden" });
const sample = async (name, seconds) => {
  const wav = await page.evaluate(async (seconds) => {
    const { wav } = await import("/src/narration.js");
    const pcm = Int16Array.from(
      { length: 24000 * seconds },
      (_, i) => Math.sin(i * 0.04) * 12000,
    );
    const file = wav(pcm);
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.readAsDataURL(file);
    });
  }, seconds);
  await label("Upload recording").setInputFiles({
    name,
    mimeType: "audio/wav",
    buffer: Buffer.from(wav, "base64"),
  });
  await settle();
};
try {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Voices");
  await label("I have permission to use this voice.").check();
  await sample("short.wav", 1);
  assert.match(await panel.getByRole("alert").innerText(), /6–30/);
  await sample("studio.wav", 7);
  assert.equal(await label("Profile name").inputValue(), "studio");
  await label("Profile name").fill("Test voice");
  const key = await label("Voice profile").inputValue();
  await click("Set as narrator");
  await click("Characters");
  const text = await characterFile({
    ...originals[0],
    name: "Extra",
    jacket: "#301178",
  }).text();
  await label("Import character").setInputFiles({
    name: "extra.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await settle();
  assert.equal(await label("Character name").inputValue(), "Extra");
  await label("Default voice").selectOption(key);
  await click("Cast as boy");
  await click("Done");
  await page.reload();
  await click("Script to Reel");
  await label("Full script").waitFor();
  await page.waitForFunction(
    () => !document.querySelector(".sr-form fieldset")?.disabled,
  );
  assert.equal(await label("Boy voice").inputValue(), key);
  assert.equal(await label("Narrator voice").inputValue(), key);
  assert.equal(
    await label("Boy character").locator("option:checked").innerText(),
    "Extra",
  );
  await click("Characters");
  await label("Character").selectOption({ label: "Extra" });
  await click("Delete");
  await click("Voices");
  await label("Voice profile").selectOption(key);
  await click("Delete");
  await click("Create");
  assert.equal(await label("Boy voice").inputValue(), "default");
  assert.equal(await label("Boy character").inputValue(), "boy");
  assert.equal(await label("Narrator voice").inputValue(), "default");
  assert.deepEqual(errors, []);
  console.log(
    "Voice and character library, validation, assignment and persistence passed",
  );
} finally {
  await browser.close();
}
