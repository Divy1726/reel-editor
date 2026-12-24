import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { originals, characterFile } from "../src/characters.js";
import {politicalCast} from "../src/politicalCast.js";
const portraits=politicalCast.map(c=>c.name);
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
  if(seconds>=6 && seconds<=60) await click("Save voice");
  else await panel.getByRole("alert").waitFor();
  await settle();
};
const options = async (name) => label(name).locator("option").allTextContents();
const choices = () =>
  panel
    .locator(".sr-choice")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("aria-label")),
    );
const details = (name) =>
  panel.locator("summary").filter({ hasText: name }).click();
const allow = () => label("I have permission to use this voice.").check();
try {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("http://127.0.0.1:5173/");
  const lockedShot = {
    actor: "Boy",
    action: "Sit",
    place: "Home",
    mood: "Calm",
    lens: "Medium",
    light: "Night",
    who: "Narrator",
    start: 0,
    end: 0.86,
    locked: true,
  };
  await page.evaluate(async (shot) => {
    const { store } = await import("/src/media.js");
    await store("script-draft-v1", {
      look: "Ink",
      cast: { Boy: "arlo", Girl: "girl" },
      shots: [shot],
    });
  }, lockedShot);
  await click("Script to Reel");
  // Check the actual rendered poses. A title change alone must not pass if
  // the old actor is still displayed or the chair cuts across both shins.
  const expectSeated = async (jacket) => {
    await page.waitForFunction((color) => {
      const src = document.querySelector(".sr-view canvas");
      if (!src) return false;
      const canvas = document.createElement("canvas");
      canvas.width = 180;
      canvas.height = 320;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(src, 0, 0, 180, 320);
      const pixels = ctx.getImageData(0, 0, 180, 320).data;
      const match = (i, r, g, b) =>
        Math.abs(pixels[i] - r) < 10 &&
        Math.abs(pixels[i + 1] - g) < 10 &&
        Math.abs(pixels[i + 2] - b) < 10;
      let jacketPixels = 0;
      for (let y = 152; y < 223; y++) {
        for (let x = 32; x < 148; x++)
          if (match((y * 180 + x) * 4, ...color)) jacketPixels++;
      }
      if (jacketPixels < 250) return false;
      for (let y = 237; y < 276; y++) {
        let legs = 0;
        for (let x = 35; x < 145; x++) {
          const i = (y * 180 + x) * 4;
          if (match(i, 52, 52, 83) || match(i, 67, 70, 101)) legs++;
        }
        if (legs < 14) return false;
      }
      return true;
    }, jacket);
  };
  await expectSeated([49, 81, 172]);
  await label("Girl character").selectOption("mira");
  await expectSeated([131, 42, 58]);
  assert.equal(
    await panel.locator(".sr-preview strong").innerText(),
    "Girl · Mira",
  );
  await click("Back to shot");
  await expectSeated([49, 81, 172]);
  await click("Characters");
  await click("Nia");
  await click("Create");
  await expectSeated([172, 37, 76]);
  await click("Done");
  const savedShot = await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    return (await store("script-draft-v1")).shots[0];
  });
  assert.deepEqual(savedShot, lockedShot);
  console.log(
    "Seated Ink frames, role preview, and locked shot restoration passed",
  );
  await click("Script to Reel");
  await click("Add voice");
  await allow();
  await sample("short.wav", 1);
  assert.match(
    await panel.getByRole("alert").innerText(),
    /6 seconds and 1 minute/,
  );
  await allow();
  await sample("over.wav", 61);
  assert.match(
    await panel.getByRole("alert").innerText(),
    /6 seconds and 1 minute/,
  );
  await allow();
  await sample("studio.wav", 60);
  await details("Edit voice");
  assert.equal(await label("Profile name").inputValue(), "studio");
  await label("Profile name").fill("Studio A");
  await click("Girl");
  assert.deepEqual(await choices(), ["Turbo original"]);
  await click("New voice");
  await allow();
  await sample("Another.wav", 7);
  assert.deepEqual(await choices(), ["Turbo original", "Another"]);
  await click("Play sample");
  await click("Stop playback");
  const share = (name) =>
    panel.getByRole("button", { name: "Share " + name + " with Narrator", exact: true });
  await share("Another").click();
  await click("Narrator");
  assert.deepEqual(await choices(), ["Turbo original", "Another"]);
  await click("Another");
  await click("Girl");
  await share("Another").click();
  await click("Narrator");
  assert.deepEqual(await choices(), ["Turbo original"]);
  await click("Boy");
  await details("Edit voice");
  await share("Studio A").click();
  assert(await panel.getByRole("checkbox", { name: "Narrator" }).isChecked());
  await share("Studio A").click();
  assert(!(await panel.getByRole("checkbox", { name: "Narrator" }).isChecked()));
  await panel.getByRole("checkbox", { name: "Narrator" }).check();
  await click("Save roles");
  await click("Narrator");
  await click("Studio A");
  await click("Characters");
  const installed = (
    await (
      await page.request.get("http://127.0.0.1:5173/personal-library/@cast")
    ).json()
  ).filter(x=>x.file!=="brunette-t.glb").map((x) => x.name);
  await details("Global Political Characters");
  assert.deepEqual(await choices(), ["Clay Boy", "Arlo", "Kian", ...installed, ...portraits]);
  await click("Girl");
  assert.deepEqual(await choices(), ["Clay Girl", "Nia", "Mira", ...installed]);
  await click("Mira");
  assert.deepEqual(await options("Default voice"), [
    "Use Girl voice",
    "Turbo original",
    "Another",
  ]);
  await click("Boy");
  await click("New character");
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
  await details("Character options");
  assert.equal(await label("Character name").inputValue(), "Extra");
  assert.deepEqual(await options("Default voice"), [
    "Use Boy voice",
    "Turbo original",
    "Studio A",
  ]);
  await label("Default voice").selectOption({ label: "Studio A" });
  const key = await label("Default voice").inputValue();
  await click("Done");
  await page.reload();
  await click("Script to Reel");
  await label("Full script").waitFor();
  await page.waitForFunction(
    () => !document.querySelector(".sr-form fieldset")?.disabled,
  );
  assert.equal(await label("Boy voice").inputValue(), key);
  assert.equal(await label("Narrator voice").inputValue(), key);
  assert.deepEqual(await options("Boy voice"), ["Turbo original", "Studio A"]);
  assert.deepEqual(await options("Girl voice"), ["Turbo original", "Another"]);
  assert.deepEqual(await options("Girl character"), [
    "Clay Girl",
    "Nia",
    "Mira",
    ...installed.filter(name=>["Brunette","Avaturn","VRoid","Princess · Blocky"].includes(name)),
  ]);
  assert.equal(await label("Girl character").inputValue(), "mira");
  assert.equal(
    await label("Boy character").locator("option:checked").innerText(),
    "Extra",
  );
  await label("Boy character").selectOption("arlo");
  await label("Boy voice").selectOption("default");
  await label("Boy character").selectOption({ label: "Extra" });
  assert.equal(await label("Boy voice").inputValue(), key);
  await click("Characters");
  await details("Character options");
  await click("Delete");
  await click("Voices");
  await details("Edit voice");
  await click("Delete");
  await click("Create");
  assert.equal(await label("Boy voice").inputValue(), "default");
  assert.equal(await label("Boy character").inputValue(), "boy");
  assert.equal(await label("Narrator voice").inputValue(), "default");
  assert.equal(
    await label("Girl voice").locator("option:checked").innerText(),
    "Another",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Role filters, voice and character import, sharing, links, deletion and persistence passed",
  );
} finally {
  await browser.close();
}
