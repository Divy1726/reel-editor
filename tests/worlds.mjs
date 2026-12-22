import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 180));
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const label = (name) => page.getByLabel(name, { exact: true });
  await page.routeWebSocket(/.*/, () => {});
  await page.goto("http://127.0.0.1:5173/");
  await button("Script to Reel").click();
  await button("World Library").click();
  const grid = page.locator(".wl-grid button");
  await grid.first().waitFor();
  assert.ok((await grid.count()) >= 108);
  await label("Search locations").fill("disco");
  assert.equal(await grid.count(), 1);
  await button("Nightclub").click();
  await label("Crowd").selectOption("Party");
  await label("Weather").selectOption("Fog");
  await label("Lighting").selectOption("Night");
  await button("Clear search").click();
  await page.waitForTimeout(1250);
  if (process.argv.includes("--capture"))
    await page.screenshot({ path: ".local/World-Library.jpg", quality: 94 });
  await page.locator(".wl-trial summary").click();
  await label("Preview cast").selectOption("Girl");
  await label("Preview action").selectOption("Selfie");
  assert.equal(
    await label("Scene tag").inputValue(),
    "[scene: Girl | Nightclub | Selfie | Wide | Night | Party crowd | Fog]",
  );
  await label("Preview action").selectOption("Couple dance");
  assert.ok(await label("Preview cast").isDisabled());
  assert.match(await label("Scene tag").inputValue(), /Both/);
  await button("Hear set").click();
  await button("Stop playback").click();
  await button("Use in Create").click();
  assert.match(await page.locator(".wl-link").innerText(), /Nightclub/);
  await button("Done").click();
  await button("Script to Reel").click();
  await button("World Library").click();
  assert.equal(await label("Crowd").inputValue(), "Party");
  assert.equal(await label("Weather").inputValue(), "Fog");
  assert.equal(await button("Nightclub").getAttribute("aria-pressed"), "true");
  await page
    .locator('input[accept=".glb"]')
    .setInputFiles("public/worlds/hotel.glb");
  await page.getByLabel(/Backdrop scale/).waitFor({ timeout: 12000 });
  await page.waitForTimeout(650);
  page.once("dialog", (x) => x.accept());
  await button("Remove backdrop").click();
  await button("Auto").waitFor();
  assert.equal(await button("Auto").getAttribute("aria-pressed"), "true");
  const metrics = await page.evaluate(async () => {
    const { effects } = await import("/src/audioTools.js");
    const { choices } = await import("/src/story.js");
    async function play(events, t = 0, mute = false) {
      const ctx = new OfflineAudioContext(1, 48000, 24000),
        sources = [];
      effects(
        {
          mute: {},
          sfx: true,
          sceneAsset: "a",
          clips: [
            {
              asset: "a",
              isHook: true,
              fxMuted: mute,
              start: 0,
              end: 2,
              track: "visual",
            },
          ],
          sceneSounds: events,
        },
        ctx,
        t,
        sources,
      );
      const samples = (await ctx.startRendering()).getChannelData(0);
      return {
        count: sources.length,
        silent: samples.every((x) => x === 0),
        valid: samples.every(Number.isFinite),
      };
    }
    const beach = [{ start: 0, end: 2, place: "Beach", sound: "None" }];
    const all = choices.sound.slice(17).map((sound, i) => ({
      start: i * 0.12,
      end: (i + 1) * 0.12,
      sound,
      place: "Nightclub",
      weather: "Rain",
    }));
    return [
      await play(beach, 0.4),
      await play(beach, 0.4, true),
      await play(all),
      await play([{ ...beach[0], ambience: "Off" }]),
    ];
  });
  assert.deepEqual(
    metrics.map((x) => x.silent),
    [false, true, false, true],
  );
  assert.ok(metrics.every((x) => x.valid));
  assert.ok(metrics[2].count >= 12);
  assert.deepEqual(errors, []);
  console.log(
    "World Library, local import, preview, recall, ambience, effects, trim and mute passed",
    metrics,
  );
} finally {
  await b.close();
}
