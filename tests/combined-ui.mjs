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
  page.setDefaultTimeout(12000);
  await field("Boy in this scene").selectOption({ label: "AvatarSDK" });
  const open = (text) =>
    page.locator("summary").filter({ hasText: text }).click();
  await open("Boy motion");
  await field("Motion source").selectOption({ label: "Robot · Blocky" });
  await field("Use animation").selectOption("wave");
  await page.getByLabel(/Motion strength/).fill("75");
  await open("Set, lighting");
  await field("Light treatment").selectOption("Moonlight");
  await field("Add prop").selectOption("Bush");
  await page.getByLabel(/Effect pan/).fill("80");
  await page.getByLabel(/Ambience ·/).fill("50");
  await field("Preset name").fill("Custom Park");
  await click("Save preset");
  await page.getByText("Custom Park", { exact: true }).waitFor();
  await click("Apply to this location");
  await click("Done");
  await page.reload();
  await click("Script to Reel");
  await click("Scenes");
  await open("Set, lighting");
  await page.getByText("Custom Park", { exact: true }).waitFor();
  const saved = await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    return (await store("script-draft-v1")).shots.map((s) => [
      s.grade,
      s.decor?.[0]?.kind,
      s.soundPan,
      s.ambienceLevel,
      s.motionByRole?.Boy?.weight ?? 0,
    ]);
  });
  assert.deepEqual(saved, [
    ["Moonlight", "Bush", 0.8, 0.5, 0.75],
    ["Moonlight", "Bush", 0.8, 0.5, 0],
  ]);
  const stereo = await page.evaluate(async () => {
    const { effects } = await import("/src/audioTools.js");
    return Promise.all(
      [-1, 1].map(async (soundPan) => {
        const ctx = new OfflineAudioContext(2, 44100, 44100);
        effects(
          {
            clips: [
              {
                track: "visual",
                asset: "hook",
                isHook: true,
                start: 0,
                end: 1,
              },
            ],
            sceneAsset: "hook",
            mute: {},
            sfx: true,
            sceneSounds: [
              {
                start: 0,
                end: 1,
                sound: "Impact",
                soundPan,
                soundAt: 0.2,
                ambience: "Off",
              },
            ],
          },
          ctx,
          0,
          [],
        );
        const out = await ctx.startRendering();
        return [0, 1].map((i) =>
          out.getChannelData(i).reduce((a, x) => a + x * x, 0),
        );
      }),
    );
  });
  console.log({ saved, stereo });
  assert.ok(
    stereo[0][0] > 0.01 &&
      stereo[0][1] < 1e-6 &&
      stereo[1][0] < 1e-6 &&
      stereo[1][1] > 0.01,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
