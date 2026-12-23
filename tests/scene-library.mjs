import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const shot = {
      actor: "Boy",
      who: "Narrator",
      mood: "Calm",
      place: "Park",
      action: "Stand",
      lens: "Wide",
      light: "Day",
      start: 0,
      end: 2,
      text: "Look over here.",
      focus: "Performance",
    };
    await store("script-draft-v1", {
      look: "Clay",
      cast: { Boy: "boy", Girl: "girl" },
      shots: [shot, { ...shot, start: 2, end: 4 }],
    });
  });
  await click("Script to Reel");
  await click("Scenes");
  const field = (n) => page.getByLabel(n, { exact: true });
  await field("Boy in this scene").selectOption({ label: "Knight" });
  await field("Supporting character").selectOption({ label: "Brunette" });
  await field("Supporting action").selectOption("Wave");
  await field("Supporting mood").selectOption("Sarcastic");
  await field("Fox animation").selectOption("Survey");
  await page.waitForTimeout(1500);
  await page
    .locator(".sr-view canvas")
    .screenshot({ path: ".local/group-preview.png" });
  assert.equal(await page.locator(".sr-view [role=alert]").count(), 0);
  await click("Done");
  await page.reload();
  await click("Script to Reel");
  await click("Scenes");
  assert.equal(await field("Fox animation").inputValue(), "Survey");
  const saved = await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const d = await store("script-draft-v1");
    return [
      d.cast.Boy,
      d.shots[0].roleCast.Boy.name,
      d.shots[0].extra.person.name,
      d.shots[0].extra.action,
      !!d.shots[1].extra,
      !!d.shots[1].roleCast,
    ];
  });
  assert.deepEqual(saved, ["boy", "Knight", "Brunette", "Wave", false, false]);
  assert.deepEqual(errors, []);
  console.log(saved);
} finally {
  await browser.close();
}
