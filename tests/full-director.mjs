// Run against the local dev server. Disposable profile and generated test assets.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e);
});
page.setDefaultTimeout(60000);
await page.routeWebSocket(/.*/, () => {});
const rv = page.locator(".rv");
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const saved = () =>
  page.evaluate(async () => (await import("/src/media.js")).store("project"));
try {
  await page.addInitScript(() => {
    const encode = VideoEncoder.prototype.encode;
    window.encoded = [];
    VideoEncoder.prototype.encode = function (frame, opts) {
      window.encoded.push(frame.timestamp);
      return encode.call(this, frame, opts);
    };
  });
  await page.goto("http://127.0.0.1:5173/");
  await page.getByText("Create reel", { exact: true }).first().waitFor();
  await page.evaluate(async () => {
    const { compileReel } = await import("/src/compileReel.js");
    const { originals } = await import("/src/characters.js");
    const { store } = await import("/src/media.js");
    const { parseStory } = await import("/src/story.js");
    const { mediaClip, textClip } = await import("/src/model.js");
    const script =
      "[hook]\n[boy] What time is it?\n[girl] It's late.\n[/hook]\n[narrator] Go home.";
    const shot = {
      place: "Home",
      action: "Stand",
      actor: "Boy",
      light: "Warm",
      lens: "Medium",
      mood: "Happy",
      who: "Boy",
      start: 0,
      end: 1,
      focus: "Performance",
      crowd: "Off",
      line: 0,
      text: "What time is it?",
    };
    const shots = [
      shot,
      {
        ...shot,
        start: 1,
        end: 2,
        line: 1,
        actor: "Girl",
        who: "Girl",
        text: "It's late.",
      },
    ];
    const d = {
      mode: "Auto",
      brief: "Both at home.",
      ratio: "9:16",
      quality: 216,
      look: "Clay",
      marks: true,
      shots,
      script,
    };
    const pcm = Int16Array.from({ length: 57600 }, (_, i) =>
      Math.round(3400 * Math.sin(i / 10)),
    );
    const result = {
      story: parseStory(script),
      recording: {
        pcm,
        starts: [0, 1, 2],
        takes: [
          {
            first: 0,
            last: 0,
            who: "Boy",
            voice: "default",
            text: "What time is it?",
            parts: [{ text: "What time is it?", original: "What time is it?" }],
            start: 0,
            end: 1,
            delivery: { style: "Happy" },
          },
        ],
      },
      duration: 2,
      analysis: { plan: {} },
    };
    const cast = { Boy: originals[0], Girl: originals[1] };
    const { publish } = await compileReel({
      draft: d,
      result,
      cast,
      studio: { settings: {} },
      signal: new AbortController().signal,
      progress: () => {},
      build: async (p) => {
        const [hook, voice] = p.assets;
        p.clips = [
          { ...mediaClip(hook, 0, 2), isHook: true, hookBoundary: 2 },
          mediaClip(voice, 0, 2.4, "voice"),
          textClip("Go home.", 2, 2.4),
        ];
        return () => store("project", p);
      },
    });
    await publish();
    await store("script-draft-v1", { script: "Unrelated draft" });
  });
  await page.reload();
  await click("Ask AI");
  const original = await saved();
  assert.ok(original.assets[0].directorKey);
  await click("Full Reel Director");
  await rv.getByText(/Shot 1 · Boy/).waitFor();
  await rv.getByText("Acting & movement", { exact: true }).click();
  await rv.getByLabel("Director Expression").selectOption("Nervous");
  await rv.getByLabel("Director Action").selectOption("Call");
  await rv.getByLabel("Frame time").fill("0.4");
  await rv.getByLabel("Range end").fill("1.3");
  await rv.getByLabel("Edit request").fill("Camera slowly zoom in");
  if (process.argv.includes("--screens"))
    await page.screenshot({ path: ".local/director-ui.jpg" });
  await click("Add to chat");
  await rv
    .getByLabel("Edit request")
    .fill("0.5-0.8 sec Dress: Boy, Outfit: hoodie, Outfit color: red");
  await click("Add to chat");
  await rv.locator(".rv-primary").click();
  await rv.getByText("Proposed changes").waitFor();
  if (!(await rv.getByText(/27 frames rendered/).count()))
    throw Error(await rv.innerText());
  const stamps = await page.evaluate(() => window.encoded);
  assert.deepEqual(
    stamps,
    Array.from({ length: 27 }, (_, i) => Math.round((i * 1e6) / 30)),
  );
  assert.deepEqual(await saved(), original);
  await click("Before");
  await click("After");
  await click("Play edit");
  await page.waitForTimeout(1350);
  await rv.locator(".rv-primary").click();
  await rv.waitFor({ state: "hidden" });
  await page.waitForTimeout(700);
  const next = await saved();
  assert.equal(next.clips[0].renders.length, 1);
  assert.equal(next.clips[0].renders[0].changes.length, 2);
  assert.deepEqual(next.clips.slice(1), original.clips.slice(1));
  assert.equal(next.voice, original.voice);
  assert.equal(next.hook, original.hook);
  await page.keyboard.press("Control+z");
  await page.waitForTimeout(700);
  assert.deepEqual(await saved(), original);
  await page.keyboard.press("Control+Shift+z");
  await page.waitForTimeout(700);
  assert.deepEqual(await saved(), next);
  await page.reload();
  await click("Ask AI");
  const result = await page.evaluate(async () => {
    const resource = (name) =>
      performance
        .getEntriesByType("resource")
        .find((r) => new URL(r.name).pathname === "/src/" + name + ".js").name;
    const { store, videoAt, prepare, cache } = await import(resource("media"));
    const { draw, renderMP4 } = await import(resource("render"));
    const p = await store("project");
    await Promise.all(p.assets.map((a) => prepare(a)));
    const orig = {
      ...p,
      clips: p.clips.map((c) => ({ ...c, renders: undefined })),
    };
    const canvas = document.createElement("canvas");
    canvas.width = 216;
    canvas.height = 384;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const stills = [];
    async function hash(project, i) {
      const t = i / 30;
      await videoAt(project, t, false, true);
      draw(canvas, project, t);
      if (
        context
          .getImageData(0, 0, 216, 384)
          .data.every((val, k) => k % 4 === 3 || val < 16)
      )
        throw Error("Blank frame " + i + " " + [...cache.keys()]);
      if (i === 19) stills.push(canvas.toDataURL("image/jpeg", 0.93));
      const data = context.getImageData(0, 0, 216, 384).data;
      return [
        ...new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
      ].join("-");
    }
    const diff = [];
    for (let i = 0; i < 60; i++)
      if ((await hash(orig, i)) !== (await hash(p, i))) diff.push(i);
    const exportFile = await renderMP4(
      p,
      216,
      30,
      () => {},
      new AbortController().signal,
    );
    return { diff, stills, size: exportFile.size };
  });
  if (process.argv.includes("--screens"))
    for (const [i, url] of result.stills.entries())
      await writeFile(
        ".local/director-" + i + ".jpg",
        Buffer.from(url.split(",")[1], "base64"),
      );
  assert.deepEqual(
    result.diff,
    Array.from({ length: 27 }, (_, i) => 12 + i),
  );
  assert.ok(result.size > 10000);
  async function runNote(note, outcome, frames) {
    await page.evaluate(() => (window.encoded = []));
    await rv.getByLabel("Edit request").fill("0.6–0.8s " + note);
    await click("Add to chat");
    await rv.locator(".rv-primary").click();
    await rv.getByText("Proposed changes").waitFor();
    if (!(await rv.getByText(outcome).count()))
      throw Error(await rv.innerText());
    assert.equal(await page.evaluate(() => window.encoded.length), frames);
    await rv.locator(".rv-primary").click();
    await rv.waitFor({ state: "hidden" });
    await page.waitForTimeout(700);
  }
  await runNote("add a palm tree on the left and wink", /6 frames rendered/, 6);
  const twice = await saved();
  assert.equal(twice.clips[0].renders[1].changes[0].fields.prop, "Palm tree");
  await click("Ask AI");
  await runNote("restore original shot", /6 frames restored/, 0);
  const reset = await saved();
  assert.equal(reset.clips[0].renders[2].restore, true);
  assert.equal(reset.clips[0].renders[0].id, next.clips[0].renders[0].id);
  assert.deepEqual(reset.clips.slice(1), original.clips.slice(1));
  let calls = 0,
    suggestions = 0;
  const live = process.argv.includes("--live");
  if (live) page.setDefaultTimeout(240000);
  await page.route("**/__forge/speech", async (route) => {
    if (live) {
      calls++;
      return route.continue();
    }
    calls++;
    const pcm = Int16Array.from(
      { length: 22000 },
      (_, i) => 6000 * Math.sin(i / 9),
    );
    await route.fulfill({
      json: { lines: [Buffer.from(pcm.buffer).toString("base64")] },
    });
  });
  await page.route("**/__forge/director", async (route) => {
    suggestions++;
    if (live) return route.continue();
    await route.fulfill({
      json: { shots: [{ mood: "Happy", lens: "Wide", actor: "Girl" }] },
    });
  });
  await click("Ask AI");
  await click("Full Reel Director");
  await rv.getByLabel("Edit request").fill("0-1s nervous");
  await rv.getByLabel(/Retake speaker/).check();
  await rv.getByLabel(/Ask Qwen/).check();
  await click("Add to chat");
  await rv.locator(".rv-primary").click();
  await rv.getByText("Proposed changes").waitFor();
  if (!(await rv.getByText(/30 frames rendered/).count()))
    throw Error(await rv.innerText());
  assert.equal(calls, 1);
  assert.equal(suggestions, 1);
  assert.equal(await rv.getByRole("checkbox").count(), 1);
  await rv.locator(".rv-primary").click();
  await rv.waitFor({ state: "hidden" });
  await page.waitForTimeout(700);
  const linked = await saved();
  assert.notEqual(linked.voice, original.voice);
  assert.equal(
    linked.assets.find((a) => a.id === linked.voice).takes[0].delivery.style,
    "Nervous",
  );
  const fields = linked.clips[0].renders.at(-1).changes[0].fields;
  assert.equal(fields.mood, "Nervous");
  assert.equal(fields.actor, undefined);
  if (!live)
    assert.deepEqual(fields, {
      mood: "Nervous",
      lens: "Wide",
    });
  const compare = await page.evaluate(
    async (ids) => {
      const { store } = await import("/src/media.js");
      const original = new Uint8Array(
        await (await store(ids[0])).arrayBuffer(),
      );
      const next = new Uint8Array(await (await store(ids[1])).arrayBuffer());
      return [
        original.length === next.length,
        original.slice(44, 48044).some((v, i) => v !== next[i + 44]),
        original.slice(48044).every((v, i) => v === next[i + 48044]),
      ];
    },
    [original.voice, linked.voice],
  );
  assert.deepEqual(compare, [true, true, true]);
  console.log(
    live ? "Live local Qwen and Turbo" : "Mocked Qwen and Turbo",
    "linked voice and expression passed. Unselected PCM unchanged.",
  );
  await click("Ask AI");
  await rv
    .getByLabel("Edit request")
    .fill('2.1-2.3s Set caption to "Get home."');
  await click("Add to chat");
  await rv.locator(".rv-primary").click();
  await rv.getByText("Proposed changes").waitFor();
  await rv.locator(".rv-primary").click();
  await rv.waitFor({ state: "hidden" });
  await page.waitForTimeout(700);
  const captionEdit = await saved();
  assert.equal(captionEdit.clips[2].text, linked.clips[2].text);
  assert.equal(captionEdit.clips[2].reviewStyles[0].set.text, "Get home.");
  assert.equal(captionEdit.voice, linked.voice);
  assert.deepEqual(captionEdit.clips[0], linked.clips[0]);
  if (!live) {
    await click("Ask AI");
    await rv.getByLabel("Edit request").fill("0-1s Retake voice");
    await rv.getByLabel(/Refresh mouth movement/).check();
    await click("Add to chat");
    await rv.locator(".rv-primary").click();
    await rv.getByText("Proposed changes").waitFor();
    if (!(await rv.getByText(/30 frames rendered/).count()))
      throw Error(await rv.innerText());
    await rv.locator(".rv-primary").click();
    await rv.waitFor({ state: "hidden" });
    await page.waitForTimeout(700);
    const synced = await saved();
    assert.notEqual(synced.voice, captionEdit.voice);
    const patch = synced.clips[0].renders.at(-1);
    assert.deepEqual([patch.first, patch.last], [0, 30]);
    assert.equal(calls, 2);
    console.log("Standalone voice retake with scoped mouth refresh passed.");
  }
  assert.deepEqual(errors, []);
  console.log(
    "Director accepted, persisted, undo/redo and MP4 export passed. Exactly 27 frames encoded and changed. Remaining 33 identical.",
  );
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(-1000));
  throw e;
} finally {
  await browser.close();
}
