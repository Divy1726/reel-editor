import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1460, height: 940 } });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.routeWebSocket(/.*/, () => {});
  await p.goto("http://127.0.0.1:5173/");
  await p.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const { planKey } = await import("/src/scenePlan.js");
    const d = {
      script: "[hook]\n[boy] Hi.\n[girl] Hello.\n[/hook]\n[narrator] The end.",
      brief:
        "Boy at a Beach Party in a holiday shirt, smiling with sunglasses on his head. Girl at Home in a red dress.",
      look: "Ink",
      shots: [
        {
          actor: "Boy",
          action: "Call",
          place: "Beach Party",
          who: "Boy",
          start: 0,
          end: 1,
          drink: true,
          light: "Night",
          mood: "Happy",
          text: "Hi.",
          focus: "Performance",
          lens: "Wide",
          crowd: "Party",
          hidden: true,
        },
        {
          actor: "Girl",
          action: "Sit",
          place: "Home",
          who: "Girl",
          start: 1,
          end: 2,
          motherOnly: true,
          family: true,
          text: "Hello.",
          light: "Warm",
          lens: "Wide",
          focus: "Performance",
          mood: "Happy",
        },
      ],
    };
    d.analysis = {
      key: planKey(d),
      plan: {
        lead: "Boy",
        location: "Beach Party",
        contact: "Hidden",
        other: "Home",
        remote: true,
      },
    };
    await store("script-draft-v1", d);
  });
  const shell = p.locator(".sr-shell"),
    click = (name) => p.getByRole("button", { name, exact: true }).click(),
    label = (name) => shell.getByLabel(name, { exact: true });
  await click("Script to Reel");
  await shell.locator(".sr-wardrobe summary").click();
  await shell.locator(".sr-wardrobe").scrollIntoViewIfNeeded();
  assert.equal(await label("Boy outfit").inputValue(), "Auto");
  assert.match(
    await shell.locator(".sr-outfit small").first().innerText(),
    /Tropical shirt/,
  );
  await label("Girl wardrobe").click();
  assert.match(
    await shell.locator(".sr-outfit small").last().innerText(),
    /Evening dress/,
  );
  await label("Boy wardrobe").click();
  await label("Boy outfit").selectOption("formal");
  await label("Boy trim color").fill("#8815e0");
  await label("Girl wardrobe").click();
  await label("Girl outfit").selectOption("varsity");
  await label("Girl sunglasses").selectOption("On");
  await click("Scenes");
  await shell.locator(".sr-wardrobe summary").click();
  await label("Boy shot outfit").selectOption("tropical");
  await label("Boy shot sunglasses").selectOption("Off");
  await click("Lock");
  assert(await label("Boy shot outfit").isDisabled());
  await click("Characters");
  await shell.locator(".sr-wardrobe").scrollIntoViewIfNeeded();
  assert.equal(await label("Girl outfit").inputValue(), "varsity");
  await label("Girl outfit").selectOption("snow");
  await click("Done");
  const old = await p.evaluate(
    async () => await (await import("/src/media.js")).store("script-draft-v1"),
  );
  assert.equal(old.wardrobe.Boy.style, "formal");
  assert.equal(old.wardrobe.Boy.accent, "#8815e0");
  assert.equal(old.wardrobe.Girl.style, "snow");
  assert.equal(old.shots[0].wardrobe.Boy.style, "tropical");
  assert.equal(old.shots[0].lockedOutfits.Boy.style, "tropical");
  assert.equal(old.shots[0].lockedOutfits.Boy.sunglasses, false);
  await click("Script to Reel");
  await click("Scenes");
  await shell.locator(".sr-wardrobe summary").click();
  assert.equal(await label("Boy shot outfit").inputValue(), "tropical");
  assert(await label("Boy shot outfit").isDisabled());
  await click("Unlock");
  await label("Boy shot outfit").selectOption("Inherit");
  assert.equal(await shell.getByRole("alert").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Wardrobe controls, lock and persistence passed");
  await click("Done");
  // Decode a real hook MP4. Only the shot tint changes between otherwise
  // identical takes, so a missing export override cannot pass on a static prop.
  const colors = await p.evaluate(async () => {
    const { renderHook } = await import("/src/hookMovie.js");
    const { originals } = await import("/src/characters.js");
    const base = {
      actor: "Boy",
      who: "Boy",
      action: "Stand",
      place: "Home",
      mood: "Happy",
      light: "Day",
      lens: "Medium",
      focus: "Performance",
    };
    const shots = [
      { ...base, start: 0, end: 0.2 },
      {
        ...base,
        start: 0.2,
        end: 0.4,
        wardrobe: { Boy: { style: "plain", color: "#00ee00" } },
      },
    ];
    const d = {
      wardrobe: { Boy: { style: "plain", color: "#ee0000" } },
      ratio: "9:16",
      quality: 180,
      look: "Ink",
    };
    const file = await renderHook(
      shots,
      { Boy: originals[0], Girl: originals[1] },
      new Int16Array(9600),
      d,
      new AbortController().signal,
      () => {},
    );
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    try {
      const ready = new Promise((r, reject) => {
        video.onloadedmetadata = r;
        video.onerror = reject;
      });
      video.src = url;
      await ready;
      const canvas = document.createElement("canvas");
      canvas.width = 180;
      canvas.height = 320;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const counts = [];
      for (const time of [0.1, 0.3]) {
        await new Promise((r, reject) => {
          video.onseeked = r;
          video.onerror = reject;
          video.currentTime = time;
        });
        ctx.drawImage(video, 0, 0);
        const a = ctx.getImageData(20, 100, 140, 170).data;
        let count = 0;
        for (let i = 0; i < a.length; i += 4) {
          if (a[i] > 165 && a[i + 1] < 50 && a[i + 2] < 50) count++;
          if (a[i + 1] > 165 && a[i] < 50 && a[i + 2] < 50) count--;
        }
        counts.push(count);
      }
      return counts;
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  console.log("Exported color deltas", colors);
  assert.ok(colors[0] > 300 && colors[1] < -300);
} finally {
  await b.close();
}
