import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const live = process.env.FORGE_LIVE_VOICE === "1";
try {
  await page.routeWebSocket(/.*/, () => {});
  if (live)
    page.on("response", (r) => {
      if (r.url().includes("/__forge/"))
        console.log(r.url().split("/").at(-1), r.status());
    });
  await page.goto("http://127.0.0.1:5173/");
  await page.getByText("Create reel", { exact: true }).first().waitFor();
  await page
    .locator(".save")
    .getByText("Saved locally", { exact: false })
    .or(page.getByText("Saved locally", { exact: true }))
    .first()
    .waitFor();
  const original = await page.evaluate(async () => {
    const { store, importFile } = await import("/src/media.js");
    const { empty, textClip, mediaClip } = await import("/src/model.js");
    const { wav } = await import("/src/narration.js");
    const voice = await importFile(
      wav(
        Int16Array.from(
          { length: 6 * 24000 },
          (_, i) => Math.sin(i / 12) * 4000,
        ),
      ),
    );
    const script =
      "[narrator] Here we go.\n[outro]\n[narrator] Available on iOS and Android.";
    const project = {
      ...empty(),
      name: "Voice QA",
      script,
      voice: voice.id,
      assets: [voice],
      anchors: { 0: 0, 1: 2 },
      ending: true,
      clips: [
        mediaClip(voice, 0, 6, "voice"),
        { ...textClip("Here we go.", 0, 2), scriptIndex: 0 },
        { ...textClip("NOW AVAILABLE ON\nIOS + ANDROID", 2, 7), slate: true },
      ],
    };
    await store("script-draft-v1", {
      script,
      voices: [],
      map: { Narrator: "default" },
    });
    await store("project", project);
    return project;
  });
  await page.reload();
  let calls = 0;
  if (!live)
    await page.route("**/__forge/speech", async (route) => {
      const args = JSON.parse(route.request().postData());
      calls++;
      assert.equal(args.lines.length, 1);
      assert.equal(
        args.lines[0].text,
        calls === 4
          ? "tee why pee."
          : calls === 2
            ? "Here we go."
            : "Available on I O S and Android.",
      );
      assert.equal(args.lines[0].voice, 0);
      const pcm = Int16Array.from(
        { length: 48000 },
        (_, i) => Math.sin(i / 16) * 8700,
      );
      await route.fulfill({
        json: { lines: [Buffer.from(pcm.buffer).toString("base64")] },
      });
    });
  await click("Ask AI");
  const rv = page.locator(".rv");
  const button = (name) =>
    rv.getByRole("button", { name, exact: true }).click();
  await page.getByLabel("Frame time").fill("6.5");
  await page
    .getByLabel("Edit request")
    .fill("ios pronunciation not perfect speak all word together");
  await button("Add to chat");
  await rv.locator(".rv-primary").click();
  await rv.getByText("Proposed changes").waitFor({ timeout: 180000 });
  await rv
    .getByText("Reading · Available on I O S and Android.", { exact: true })
    .waitFor();
  assert.equal(await page.getByLabel("Review timeline").inputValue(), "6.5");
  await button("Before");
  await button("After");
  assert.equal(await page.getByLabel("Review timeline").inputValue(), "6.5");
  await button("Hear original");
  await page.waitForTimeout(300);
  await button("Hear retake");
  await page.waitForTimeout(400);
  const saved = () =>
    page.evaluate(async () => (await import("/src/media.js")).store("project"));
  assert.equal((await saved()).voice, original.voice);
  const check = rv.getByRole("checkbox").first();
  await check.uncheck();
  assert.ok(await rv.locator(".rv-primary").isDisabled());
  await check.check();
  await rv.locator(".rv-primary").click();
  await rv.waitFor({ state: "hidden" });
  await page.waitForTimeout(850);
  const next = await saved();
  assert.notEqual(next.voice, original.voice);
  assert.deepEqual(
    next.clips.filter((c) => c.track === "text"),
    original.clips.filter((c) => c.track === "text"),
  );
  assert.deepEqual(next.anchors, original.anchors);
  assert.equal(next.script, original.script);
  const result = await page.evaluate(async (old) => {
    const { store } = await import("/src/media.js");
    const before = new Int16Array(await (await store(old)).arrayBuffer(), 44);
    const after = new Int16Array(
      await (await store((await store("project")).voice)).arrayBuffer(),
      44,
    );
    return [
      after.length,
      after.slice(0, 48000).every((x, i) => x === before[i]),
      after.slice(48000).some((x, i) => x !== before[i + 48000]),
    ];
  }, original.voice);
  assert.deepEqual(result, [6 * 24000, true, true]);
  if (live) {
    const bytes = await page.evaluate(async () => {
      const { store } = await import("/src/media.js");
      const { wav } = await import("/src/narration.js");
      const after = new Int16Array(
        await (await store((await store("project")).voice)).arrayBuffer(),
        44,
      );
      return [...new Uint8Array(await wav(after.slice(48000)).arrayBuffer())];
    });
    await writeFile(".local/ask-ai-ios.wav", Buffer.from(bytes));
  } else assert.equal(calls, 1);
  await page.reload();
  await click("Ask AI");
  assert.equal((await saved()).voice, next.voice);
  const levels = await page.evaluate(async () => {
    // Use the running app's cache, including Vite's HMR version if present.
    const media = performance
      .getEntriesByType("resource")
      .find((r) => new URL(r.name).pathname === "/src/media.js");
    const { store, schedule } = await import(media.name);
    const { applyProposals, makeProposal, parseNote } =
      await import("/src/reviewEdits.js");
    const p = await store("project");
    const n = {
      at: 0.4,
      end: 0.9,
      scope: "This scene only",
      request: "mute voice",
    };
    const target = applyProposals(p, [
      makeProposal(p, n, parseNote(n.request)),
    ]);
    async function measure(start) {
      const ctx = new OfflineAudioContext(1, 48000, 48000);
      schedule(target, ctx, start);
      const pcm = (await ctx.startRendering()).getChannelData(0);
      const peak = (t) =>
        pcm
          .slice(t * 48000, t * 48000 + 900)
          .reduce((p, x) => Math.max(p, Math.abs(x)), 0);
      return [peak(0.1), peak(0.55), peak(0.95)];
    }
    return [await measure(0), await measure(0.5)];
  });
  assert.ok(levels[0][0] > 0.01 && levels[0][1] === 0 && levels[0][2] > 0.01);
  assert.ok(levels[1][0] === 0 && levels[1][1] > 0.01);
  if (!live) {
    await button("Retake voice");
    await rv
      .getByLabel("Change scope")
      .selectOption({ label: "This reel only" });
    await button("Add to chat");
    await rv.locator(".rv-primary").click();
    await rv.getByText("Proposed changes").waitFor();
    assert.equal(
      await rv.getByRole("button", { name: "Hear retake" }).count(),
      2,
    );
    await rv.getByRole("checkbox").last().uncheck();
    await rv.locator(".rv-primary").click();
    await rv.waitFor({ state: "hidden" });
    await page.waitForTimeout(750);
    assert.notEqual((await saved()).voice, next.voice);
    assert.ok(
      await page.evaluate(async (prev) => {
        const { store } = await import("/src/media.js");
        const read = async (id) =>
          new Int16Array(await (await store(id)).arrayBuffer(), 44);
        const a = await read(prev),
          b = await read((await store("project")).voice);
        return (
          a.slice(0, 48000).some((x, i) => x !== b[i]) &&
          a.slice(48000).every((x, i) => x === b[i + 48000])
        );
      }, next.voice),
    );
    await page.keyboard.press("Control+z");
    await page.waitForTimeout(750);
    assert.equal((await saved()).voice, next.voice);

    // Reproduce a TYP slate whose narration starts before its graphic.
    await page.evaluate(async () => {
      const { store, importFile } = await import("/src/media.js");
      const { empty, textClip, mediaClip } = await import("/src/model.js");
      const { wav } = await import("/src/narration.js");
      const voice = await importFile(wav(new Int16Array(35 * 24000)));
      const take = {
        first: 1,
        last: 1,
        start: 28.08,
        end: 30.25,
        who: "Narrator",
        text: "T. Y. P.",
        parts: [{ text: "T Y P.", pause: 0 }],
        voice: "default",
      };
      await store("project", {
        ...empty(),
        name: "TYP retake",
        voice: voice.id,
        assets: [{ ...voice, takes: [take] }],
        clips: [
          mediaClip(voice, 0, 35, "voice"),
          { ...textClip("The pattern answered.", 0, 28.35), scriptIndex: 0 },
          { ...textClip("TYP", 28.35, 35), synthetic: true },
        ],
      });
    });
    await page.reload();
    await click("Ask AI");
    const frame = page.getByLabel("Frame time");
    await frame.fill("");
    await frame.pressSequentially("28.68");
    await page
      .getByLabel("Edit request")
      .fill("Retake this voice line and make proper T Y P");
    await button("Add to chat");
    await rv.locator(".rv-primary").click();
    await rv.getByText("Reading · tee why pee.").waitFor();
    const timeline = page.getByLabel("Review timeline");
    assert.equal(await timeline.inputValue(), "28.68");
    await button("Hear retake");
    await page.waitForFunction(
      () =>
        document.querySelector('[aria-label="Review timeline"]').value ===
          "28.68" && document.querySelector('[aria-label="Play review"]'),
    );
    await rv.locator(".rv-primary").click();
    await rv.waitFor({ state: "hidden" });
    await page.waitForTimeout(750);
    assert.ok((await saved()).assets.some((a) => a.takes?.[0]?.retaken));
  }
  assert.deepEqual(errors, []);
  console.log(
    "Voice retake, preview, selection, unchanged PCM, acceptance and reload passed",
    live ? "(local Turbo)" : "",
  );
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(-720));
  throw e;
} finally {
  await browser.close();
}
