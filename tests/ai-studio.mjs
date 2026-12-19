import assert from "node:assert/strict";
import { page, browser, click, errors, upload } from "./browser.mjs";
import { readFile } from "node:fs/promises";
import { readBackup } from "../src/learning.js";

const data = Buffer.from("fixture");
const fixture = {
  id: "abcd",
  duration: 5,
  frames: 150,
  samples: 20,
  vision: 4,
  cuts: [2],
  labels: { type: 2 },
  scenes: [
    {
      at: 1,
      image:
        "data:image/jpeg;base64," +
        (await readFile("public/demo/1519681393784-d120267933ba.jpg")).toString(
          "base64",
        ),
      kind: "type",
      text: "Example",
    },
  ],
  transcript: "Example",
  metrics: {
    align: "left",
    size: 100,
    accent: 0.28,
    hold: 1.6,
    motion: 0.25,
    hookY: 70,
    underline: 0.2,
    camera: "Pan",
    zoom: 0.2,
  },
  audio: {
    present: true,
    bpm: 120,
    pauseCount: 2,
    beatMatch: 0.5,
    accentTimes: [2],
  },
};
const menu = (n) => page.locator(".rs-side button").nth(n).click();
const studio = () =>
  page.evaluate(async () => {
    const m = await import("/src/media.js");
    return m.store("studio-v1");
  });
try {
  await page.route("**/__forge/**", async (route) => {
    const key = route.request().url().split("/").at(-1);
    if (key === "study") {
      assert.deepEqual(route.request().postDataBuffer(), data);
      return route.fulfill({ json: fixture });
    }
    return route.fulfill({
      json:
        key === "references"
          ? []
          : { voice: true, vision: true, director: true },
    });
  });
  await page.goto("http://127.0.0.1:5173");
  await click("AI Studio");
  const picker = page.getByLabel("Active profile");
  for (let i = 0; i < 6; i++) {
    await menu(i);
    assert.equal(await picker.inputValue(), "default");
    await picker.selectOption("new");
    await page.getByLabel("New profile name").fill("Cancelled");
    await click("Cancel");
    assert.equal(await picker.inputValue(), "default");
  }
  await menu(1);
  await upload("Add reference", {
    name: "Moon.mp4",
    mimeType: "video/mp4",
    buffer: data,
  });
  await click("Complete style");
  await click("Typography");
  await page.getByLabel("Reference notes").fill("Focus on the lead");
  await click("New profile");
  await page.getByLabel("Profile name").fill("Moonlight");
  await click("Apply style");
  await click("Remember in profile");
  await page.getByLabel("Creative brief").fill("Minimal");
  await click("My Style");
  await click("This reel only");
  await page.getByLabel("Creative brief").fill("One off");
  await menu(1);
  await page.locator(".rs-reel").first().click();
  await click("Animation");
  await click("Apply style");
  await menu(5);
  await page
    .getByRole("switch", { name: "Learn edits on Save a copy" })
    .click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    click("Export memory"),
  ]);
  const raw = await readFile(await download.path(), "utf8");
  const saved = readBackup(raw);
  assert.equal(saved.profiles[1].learnEdits, false);
  assert.deepEqual(saved.profiles[1].refs.abcd, ["Typography"]);
  assert.equal(saved.profiles[1].brief, "Minimal");
  assert.equal(saved.library[0].note, "");
  assert.equal(saved.profiles[1].notes.abcd, "Focus on the lead");
  await click("Done");
  await page.waitForTimeout(600);
  await page.reload();
  await click("AI Studio");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "One off");
  await menu(5);
  page.once("dialog", (dialog) => dialog.accept());
  await click("Reset profile");
  assert.equal((await studio()).profiles[1].brief, "");
  page.once("dialog", (dialog) => dialog.accept());
  await upload("Import memory", {
    name: "studio.json",
    mimeType: "application/json",
    buffer: Buffer.from(raw),
  });
  await page.getByText("Memory restored").waitFor();
  assert.equal((await studio()).active, saved.active);
  await click("Done");
  await page.locator(".project").click();
  await click("New project");
  await click("AI Studio");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "");
  await click("Remember in profile");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "Minimal");
  await picker.selectOption("default");
  await menu(5);
  assert.equal(
    await page.getByRole("button", { name: "Reset profile" }).isDisabled(),
    true,
  );
  await picker.selectOption("new");
  await page.getByLabel("New profile name").fill("Another profile");
  await click("Create and use");
  assert.equal(
    await picker.locator("option:checked").innerText(),
    "Another profile",
  );
  await menu(1);
  assert.equal(await page.locator(".rs-reel").count(), 0);
  await upload("Add reference", {
    name: "39% risk.mp4",
    mimeType: "video/mp4",
    buffer: data,
  });
  await page.getByText("Use this style").waitFor();
  assert.equal(await page.getByLabel("Reference notes").inputValue(), "");
  await click("Remember in profile");
  await click("Apply style");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "");
  await menu(1);
  await page.locator(".rs-reel").first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await click("Remove from Another profile");
  assert.equal(await page.locator(".rs-reel").count(), 0);
  await click("All references");
  assert.equal(await page.locator(".rs-reel").count(), 1);
  await picker.selectOption(saved.active);
  assert.equal(await page.locator(".rs-reel").count(), 1);
  await page.locator(".rs-reel").first().click();
  assert.equal(
    await page.getByLabel("Reference notes").inputValue(),
    "Focus on the lead",
  );
  await menu(0);
  await picker.selectOption("default");
  await click("Remember in profile");
  await page.getByLabel("Creative brief").fill("Punchline bada");
  assert.equal(
    await picker.locator("option:checked").innerText(),
    "My style 1",
  );
  await click("This reel only");
  assert.equal(await page.getByLabel("Creative brief").inputValue(), "");
  await picker.selectOption("default");
  await menu(1);
  await page.locator(".rs-reel").first().click();
  await click("Apply style");
  assert.equal(
    await picker.locator("option:checked").innerText(),
    "My style 2",
  );
  await menu(2);
  page.once("dialog", (dialog) => dialog.accept("My custom look"));
  await click("Rename");
  assert.equal(
    await picker.locator("option:checked").innerText(),
    "My custom look",
  );
  await picker.selectOption("default");
  for (const width of [1366, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 830 });
    for (let i = 0; i < 6; i++) {
      await menu(i);
      const ok = await page.evaluate(() => {
        const el = document.querySelector(".rs-scroll");
        return el.scrollWidth <= el.clientWidth + 1;
      });
      assert.ok(ok, "Overflow at width " + width + " in tab " + i);
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "AI Studio reference upload, profile, isolation, backup and responsive checks passed",
  );
} finally {
  await browser.close();
}
