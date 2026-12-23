import assert from "node:assert/strict";
import { page, browser, errors, click, upload, tone } from "./browser.mjs";
try {
  let requests = [];
  await page.route("**/__forge/**", async (route) => {
    const key = route.request().url().split("/").at(-1);
    if (key === "jobs" && route.request().method() === "GET")
      return route.fulfill({ json: { jobs: [] } });
    if (key === "references") return route.fulfill({ json: [] });
    if (key === "status")
      return route.fulfill({ json: { director: true, voice: false } });
    assert.equal(key, "director");
    const input = route.request().postDataJSON();
    requests.push(input);
    if (input.task === "review") {
      assert.equal(input.boards.length, 5);
      return route.fulfill({
        json: { best: 0, picks: input.lines.map(() => 1) },
      });
    }
    assert.equal(input.maximum, true);
    return route.fulfill({
      json: {
        format: "Game",
        cues: input.lines.map(() => ({
          role: "setup",
          focus: -1,
          scene: "build",
        })),
        placements: [],
      },
    });
  });
  await page.goto("http://127.0.0.1:5173/");
  await click("Text + SFX");
  await click("Try a sample script");
  await click("AI Studio");
  await page.getByRole("switch", { name: "Maximum Quality" }).click();
  await click("Done");
  await page.getByText(/Maximum Quality · 5 cuts/).waitFor();
  await page.locator(".quick-extras summary").click();
  await page.getByLabel("iOS + Android ending").uncheck();
  await page.locator(".quick-extras summary").click();
  const options = page.locator(".quick-extras summary");
  await options.click();
  const master = page.getByLabel("Automatic visual effects");
  assert.ok(await master.isChecked());
  const customize = page.getByRole("button", { name: /Customize/ });
  await customize.click();
  await click("Disable all");
  assert.equal(await page.locator(".visual-grid input:checked").count(), 0);
  await click("Enable all");
  for (const label of [
    "Glitch",
    "White background",
    "Red background",
    "Wrong stamp",
    "Map pins",
  ])
    await page.getByLabel(label, { exact: true }).uncheck();
  await master.uncheck();
  assert.equal(await customize.count(), 0);
  await master.check();
  assert.equal(await page.locator(".visual-grid input:checked").count(), 16);
  await options.click();

  await click("Generate reel");
  await page.locator(".quick-result").waitFor();
  assert.equal(requests.length, 2);
  assert.equal(requests[0].lines.length, 13);
  await page.waitForTimeout(850);
  const checks = await page.evaluate(async () => {
    const { store, schedule } = await import("/src/media.js");
    const { draw } = await import("/src/render.js");
    const { scenes } = await import("/src/motion.js");
    const p = await store("project");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const measures = [];
    const rate = p.clips.find((c) => c.scene === "rate");
    const pixels = () => {
      const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let red = 0,
        white = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 150 && d[i + 1] < 75) red++;
        if (d[i] > 200 && d[i + 1] > 200) white++;
      }
      return { red, white };
    };
    for (const [ratio, w, h] of [
      ["9:16", 180, 320],
      ["1:1", 240, 240],
      ["16:9", 320, 180],
      ["4:5", 192, 240],
    ]) {
      canvas.width = w;
      canvas.height = h;
      p.ratio = ratio;
      for (const scene of Object.keys(scenes)) {
        draw(
          canvas,
          {
            ...p,
            clips: p.clips.map((c) => (c === rate ? { ...c, scene } : c)),
          },
          rate.end - 0.09,
        );
        const { red, white } = pixels();
        if (red + white < 5) throw Error(scene + " is blank on " + ratio);
      }
      draw(canvas, p, rate.start + 0.2);
      const before = pixels();
      draw(canvas, p, rate.end - 0.1);
      measures.push([before, pixels()]);
    }
    const peak = async (sfx) => {
      const ctx = new OfflineAudioContext(1, 48000 * 6, 48000);
      schedule({ ...p, sfx }, ctx);
      const data = (await ctx.startRendering()).getChannelData(0);
      return data.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    };
    return {
      measures,
      loud: await peak(true),
      off: await peak(false),
      scenes: p.clips.map((c) => c.scene),
      count: p.run.choices.length,
      answerBoxes: p.run.choices.every((cut) =>
        cut.clips.some((c) => c.text === "Wrong!" && c.stampBox && !c.scene),
      ),
      excluded: p.run.choices.some((cut) =>
        cut.clips.some((c) =>
          ["glitch", "paper", "red", "stamp"].includes(c.scene),
        ),
      ),
    };
  });
  assert.equal(checks.count, 5);
  assert.ok(checks.loud > 0.01 && checks.off === 0);
  assert.ok(checks.scenes.includes("strike"));
  assert.equal(checks.excluded, false);
  assert.equal(checks.answerBoxes, true);
  for (const [before, after] of checks.measures) {
    assert.ok(before.white > before.red);
    assert.ok(after.red > after.white);
  }
  await click("AI Studio");
  await page.locator(".rs-side button").nth(4).click();
  await page.getByText(/Qwen reviewed/).waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Use this cut" }).count(),
    4,
  );
  await click("Done");
  await page.getByRole("switch", { name: "AI Powered" }).click();
  await click("Voiceover");
  await upload("Choose Voiceover", tone());
  await page.locator("#full-script").fill("Take a breath.\nThink twice.");
  await page.locator(".quick-extras summary").click();
  await page.getByLabel("Background music").uncheck();
  assert.equal(await page.getByLabel("Effects volume").inputValue(), "55");
  assert.ok(await page.getByLabel("Sound effects").isChecked());
  await page.locator(".quick-extras summary").click();
  await click("Regenerate reel");
  await page.locator(".quick-result").getByText("Pause sync").waitFor();
  await page.waitForTimeout(900);
  const ratio = await page.evaluate(async () => {
    const { store, schedule } = await import("/src/media.js");
    const p = await store("project");
    if (
      !p.clips.some((c) => c.track === "voice") ||
      p.clips.some((c) => c.track === "music" || c.scene)
    )
      throw Error("Expected plain narration");
    const { prepare } = await import("/src/media.js");
    await prepare(p.assets.find((a) => a.id === p.voice));
    const mix = async (sfx, sfxVolume) => {
      const ctx = new OfflineAudioContext(1, 48000 * 3, 48000);
      schedule({ ...p, sfx, sfxVolume }, ctx);
      return (await ctx.startRendering()).getChannelData(0);
    };
    const dry = await mix(false, 100),
      wet = await mix(true, 55),
      full = await mix(true, 100);
    if (!dry.some((v) => Math.abs(v) > 0.001)) throw Error("Missing narration");
    let a = 0,
      b = 0;
    for (let i = 0; i < dry.length; i++) {
      a += (dry[i] - wet[i]) ** 2;
      b += (dry[i] - full[i]) ** 2;
    }
    return Math.sqrt(a / b);
  });
  assert.ok(Math.abs(ratio - 0.55) < 0.001);
  assert.deepEqual(errors, []);
  console.log(
    "Motion scenes, quality review, audio isolation and ratios passed",
  );
} finally {
  await browser.close();
}
