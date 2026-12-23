import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const lib = await import("/src/personal.js"),
      { readCharacter } = await import("/src/characters.js");
    const files = await lib.personalFiles(),
      avatars = {};
    for (const n of files.filter((n) => n.endsWith(".glb"))) {
      try {
        const x = await readCharacter(await lib.localFile(n));
        avatars[n] = [x.bones.head, x.bones.hips];
      } catch (e) {
        avatars[n] = e.message;
      }
    }
    const shots = Object.keys(lib.defaults).map((sound) => ({ sound }));
    const samples = await lib.previewCues(shots);
    const { schedule, cache } = await import("/src/media.js");
    const project = {
      clips: [
        { track: "visual", asset: "hook", isHook: true, start: 0, end: 1 },
      ],
      sceneAsset: "hook",
      mute: {},
      sfx: true,
      sceneSounds: [
        {
          start: 0,
          end: 1,
          sound: "Impact",
          sampleId: "frozen",
          soundAt: 0.2,
          ambience: "Off",
        },
      ],
    };
    const mix = async () => {
      const ctx = new OfflineAudioContext(1, 48000, 48000);
      schedule(project, ctx);
      return (await ctx.startRendering()).getChannelData(0);
    };
    const synth = await mix();
    cache.set("frozen", { buffer: samples.get("Impact") });
    const before = await mix();
    await lib.savePreferences({ enabled: false, picks: {} });
    const after = await mix();
    const off = (await lib.previewCues(shots)).size;
    await lib.savePreferences({ enabled: true, picks: {} });
    return {
      avatars,
      count: files.length,
      defaults: [...samples.keys()],
      off,
      changed: before.some((v, i) => v !== synth[i]),
      unchanged: before.every((v, i) => v === after[i]),
      peak: Math.max(...before),
    };
  });
  console.log(result);
  if (result.count) {
    assert.equal(result.defaults.length, 13);
    for (const rig of Object.values(result.avatars))
      assert.ok(Array.isArray(rig), String(rig));
    assert.ok(
      result.changed && result.unchanged && result.peak > 0 && result.off === 0,
    );
    await click("Script to Reel");
    await click("Settings");
    await page.locator(".personal-sounds summary").click();
    await page.getByLabel("Search installed sounds").fill("error_001");
    await click("Preview sample");
    await click("Assign to Impact");
    await page.getByText(/Assigned .*error_001/).waitFor();
    await page.reload();
    await click("Script to Reel");
    await click("Settings");
    await page.locator(".personal-sounds summary").click();
    await page.getByText(/Assigned .*error_001/).waitFor();
    await click("Characters");
    page.setDefaultTimeout(45000);
    for (const [role, name] of [
      ["Boy", "AvatarSDK"],
      ["Girl", "Brunette"],
      ["Girl", "Princess · Blocky"],
      ["Boy", "Robot · Blocky"],
    ]) {
      await click(role);
      const grid = page.getByRole("group", {
        name: role + " installed characters",
      });
      const tile = grid.getByRole("button", { name, exact: true });
      await tile.locator("img").waitFor();
      await tile.click();
      await page
        .locator(".sr-preview strong")
        .getByText(name, { exact: true })
        .or(page.locator(".sr-preview strong").filter({ hasText: name }))
        .first()
        .waitFor();
      await page.waitForTimeout(1400);
      await page
        .locator(".sr-view canvas")
        .screenshot({ path: ".local/preview-" + name + ".png" });
      assert.equal(await tile.getAttribute("aria-pressed"), "true");
      if (name === "AvatarSDK") {
        await click("Close-up");
        await page.waitForTimeout(900);
        await page
          .locator(".sr-view canvas")
          .screenshot({ path: ".local/portrait-avatar.png" });
        await click("Full body");
      }
      console.log(role, name);
    }
    await click("Create");
    assert.equal(
      await page
        .getByLabel("Boy character", { exact: true })
        .locator("option:checked")
        .textContent(),
      "Robot · Blocky",
    );
    assert.equal(
      await page
        .getByLabel("Girl character", { exact: true })
        .locator("option:checked")
        .textContent(),
      "Princess · Blocky",
    );
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}
