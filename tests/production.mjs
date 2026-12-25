import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(35000);
await p.routeWebSocket(/.*/, () => {});
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const panel = p.locator(".sr-shell");
const label = (name) => panel.getByLabel(name, { exact: true });
const unexpected = [];
const submitted = new Set();
p.on("pageerror", (e) => {
  console.log(e);
  unexpected.push(e);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 230));
});
p.on("response", (res) => {
  if (res.url().endsWith("/__forge/jobs/hook") && res.ok())
    res
      .json()
      .then((j) => submitted.add(j.id))
      .catch(() => {});
  if (res.url().includes("/__forge/"))
    console.log(res.url().split("/").pop(), res.status());
});
const batches = [],
  briefReads = [],
  stages = [];
const silentBrief =
  "A quiet mystery. Setting: Office. Midnight. A paper crane is a secret visual clue.";
let shotCount = 0,
  transcriptions = 0;
const script =
  "[hook]\n[scene: Boy | Reaction | Wide]\n[boy, nervous] I checked my phone.\n[girl] Where are you?\n[/hook]\n[narrator] The map knows.";
try {
  await p.route("**/__forge/**", async (route) => {
    if (route.request().url().includes("/__forge/jobs"))
      return route.continue();
    const name = route.request().url().split("/").pop();
    stages.push(name);
    const send = (json) => route.fulfill({ json });
    if (name === "references") return send([]);
    if (name === "status")
      return send({ speech: true, voice: true, director: true });
    if (name === "speech") {
      const { lines } = JSON.parse(route.request().postData());
      batches.push(lines.map((l) => l.text));
      return send({
        lines: lines.map((_, k) => {
          const bytes = Buffer.alloc(48000);
          for (let i = 0; i < 21000; i++)
            bytes.writeInt16LE(Math.round(2200 * Math.sin(i * 0.1)), i * 2);
          return bytes.toString("base64");
        }),
      });
    }
    if (name === "voice") transcriptions++;
    if (name === "voice")
      return send({
        language: "en",
        words: [
          "I checked my phone.",
          "Where are you?",
          "The map knows.",
        ].flatMap((line, i) =>
          line.split(" ").map((text, j) => ({
            text,
            start: i * 1.13 + j * 0.206,
            end: i * 1.13 + j * 0.206 + 0.19,
            confidence: 0.98,
          })),
        ),
      });
    if (name === "director") {
      const data = JSON.parse(route.request().postData());
      if (data.task === "brief") {
        briefReads.push(data.brief);
        assert.equal(data.lines.length, 3);
        assert.ok(!JSON.stringify(data.lines).includes("paper crane"));
        return send({
          plan: {
            synopsis:
              "The boy checks his phone and the map reveals his secret.",
            lead: "Boy",
            contact: "Phone",
            location: "Office",
            tone: "Tense",
            pace: "Slow",
            light: "Night",
          },
        });
      }
      if (data.task === "shots") {
        assert.ok(data.brief.includes("paper crane"));
        assert.equal(data.plan.location, "Office");
        shotCount++;
        if (shotCount === 1) return send({ shots: [] });
        await new Promise((resolve) => setTimeout(resolve, 800));
        return send({
          shots: data.lines.map(() => ({
            place: "Cafe",
            actor: "Boy",
            mood: "Nervous",
            action: "Phone",
            lens: "Medium",
            light: "Night",
          })),
        });
      }
      return send({
        format: "Story",
        cues: data.lines.map((_, i) => ({
          focus: 0,
          role: i === 2 ? "punch" : "setup",
        })),
        placements: [],
      });
    }
    if (name === "align") return send({ words: [] });
    return send({});
  });
  // Capture writes without touching the user's clipboard.
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copiedReview = text;
        },
      },
    }),
  );
  await p.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await label("Full script").fill(script);
  {
    await label("Creative brief").fill(silentBrief);
    await label("Visual style").selectOption("Ink");
    await label("Boy character").selectOption("arlo");
    await label("Girl character").selectOption("nia");
    await label("Comic reactions").uncheck();
  }
  await click("Settings");
  await label("3D hook resolution").selectOption("720");
  await click("Create");
  const review = p.getByRole("dialog", { name: "Reel production" });
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const approve = btn("Approve & generate");
  const screen = async (name) =>
    process.argv.includes("--screens") &&
    p.screenshot({ path: ".local/review-" + name + ".jpg", quality: 78 });
  const ready = async () => btn("Open timeline").waitFor({ timeout: 90000 });
  await click("Generate complete reel");
  await review.getByText("Director’s summary").waitFor();
  await screen("summary");
  await click("Copy story review");
  await p.getByRole("button", { name: "Copied", exact: true }).waitFor();
  const copied = await p.evaluate(() => window.copiedReview);
  assert.match(copied, /the map reveals his secret/);
  assert.match(copied, /Pace · Slow/);
  assert.match(copied, /Closing line/);
  assert.match(copied, /Script breakdown · 3 lines/);
  assert.match(copied, /Where are you\?/);
  assert.doesNotMatch(copied, /Update summary|Correct the direction|Fine-tune/);
  await p.setViewportSize({ width: 390, height: 844 });
  assert(await review.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await p.setViewportSize({ width: 1440, height: 900 });
  assert.equal(await review.getByText(/the map reveals his secret/).count(), 1);
  await review.getByText("Fine-tune the plan").click();
  await review.getByLabel("Pace", { exact: true }).selectOption("Quick");
  assert.equal(batches.length, 0);
  assert.equal(shotCount, 0);
  await p
    .getByLabel("Direction correction")
    .fill("Make it playful. Lead: Boy.");
  assert(await approve.isDisabled());
  await click("Update summary");
  await review.getByText("Director’s summary").waitFor();
  assert.equal(briefReads.length, 2);
  assert.equal(await review.locator(".pr-facts").getByText("Quick").count(), 1);
  assert(briefReads.at(-1).includes("Make it playful"));
  await click("Copy story review");
  assert.match(await p.evaluate(() => window.copiedReview), /Pace · Quick/);
  assert.equal(batches.length, 0);
  assert.equal(transcriptions, 0);
  await approve.click();
  await btn("Retry").waitFor();
  assert.match(await review.getByRole("alert").innerText(), /Incomplete shots/);
  const timed = transcriptions;
  await click("Retry");
  await btn("Select shot 1").waitFor();
  assert.equal(transcriptions, timed);
  assert.equal(batches.length, 1);
  const voice = review.locator(".pr-steps button").nth(1);
  const animation = review.locator(".pr-steps button").nth(2);
  await voice.click();
  await btn("Approve voice").waitFor();
  await click("Play take");
  await click("Flag take 1");
  await screen("voice");
  await click("Approve voice");
  await animation.click();
  await btn("Select shot 1").waitFor();
  await click("Play range");
  await ready();
  console.log("Ready", batches, shotCount);
  await screen("animation");
  await p.getByLabel("Seek shot").fill("0.25");
  await click("Set from here");
  await p.getByLabel("Seek shot").fill("0.75");
  await click("Set to here");
  await p.getByLabel("Acting cue", { exact: true }).selectOption("tilt");
  await p.getByLabel("Action", { exact: true }).selectOption("Walk");
  await p.getByLabel("Stride speed").fill("1.25");
  await p.getByLabel("Camera move", { exact: true }).selectOption("Arc left");
  await p.getByLabel("Eye line", { exact: true }).selectOption("Away");
  await p
    .getByLabel("Acting intensity", { exact: true })
    .selectOption("Subtle");
  await click("Apply range");
  await ready();
  assert.equal(batches.length, 1);
  await review.getByText("Local clip · optional").click();
  await review
    .locator('input[aria-label="Choose local clip"]')
    .evaluate(async (el) => {
      const { renderHook } = await import("/src/hookMovie.js");
      const { originals } = await import("/src/characters.js");
      const s = {
        start: 0,
        end: 0.55,
        action: "Wave",
        actor: "Girl",
        who: "Narrator",
        mood: "Happy",
        place: "Home",
        lens: "Medium",
        light: "Warm",
        focus: "Performance",
      };
      const file = await renderHook(
        [s],
        { Boy: originals[0], Girl: originals[1] },
        null,
        { look: "Clay", quality: 360, ratio: "9:16" },
        new AbortController().signal,
        () => {},
      );
      const dt = new DataTransfer();
      dt.items.add(file);
      el.files = dt.files;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
  await btn("Restore animation").waitFor();
  await review.locator("video").first().waitFor();
  await click("Apply range");
  await ready();
  await p.waitForFunction(async () => {
    const { store } = await import("/src/media.js");
    return (await store("script-draft-v1")).shots[0]?.metrics?.external === 15;
  });
  await click("Undo range edit");
  await ready();
  await click("Approve animation");
  await voice.click();
  assert.equal(await btn("Flag take 1").getAttribute("aria-pressed"), "true");
  await click("Select take 2");
  await p.getByLabel("Spoken pronunciation 1").fill("Where are you!");
  await click("Regenerate take");
  await ready();
  assert.equal(batches.length, 2);
  assert.deepEqual(batches.at(-1), ["Where are you!"]);
  assert.equal(briefReads.length, 2);
  await click("Open timeline");
  await review.waitFor({ state: "hidden" });
  await p.waitForTimeout(800);
  const saved = await p.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const project = await store("project");
    const draft = await store("script-draft-v1");
    const url = URL.createObjectURL(await store(project.hook));
    const el = document.createElement("video");
    const frames = [];
    try {
      el.muted = true;
      await new Promise((resolve, reject) => {
        el.onloadeddata = resolve;
        el.onerror = () => reject(Error("Invalid edited opening"));
        el.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 96;
      const ctx = canvas.getContext("2d");
      // Seek before, inside and after the region, then across the next cut.
      for (const second of [0.1, 0.5, 0.95, 1.7]) {
        await new Promise((resolve, reject) => {
          el.onseeked = resolve;
          el.onerror = () => reject(Error("Undecodable edit at " + second));
          el.currentTime = second;
        });
        // Chrome can fire seeked before a newly created video has handed
        // its first frame to the compositor. A decoded H.264 frame is opaque,
        // including a genuinely black one. Never skip a black video frame.
        const deadline = performance.now() + 3000;
        do {
          ctx.clearRect(0, 0, 64, 96);
          ctx.drawImage(el, 0, 0, 64, 96);
          if (ctx.getImageData(0, 0, 1, 1).data[3]) break;
          if (performance.now() > deadline)
            throw Error("No decoded frame at " + second);
          await new Promise(requestAnimationFrame);
        } while (true);
        frames.push(new Set(ctx.getImageData(0, 0, 64, 96).data).size);
      }
    } finally {
      URL.revokeObjectURL(url);
    }
    return {
      frames,
      sounds: project.sceneSounds?.map((s) => [s.start, s.end, s.action]),
      text: project.clips.filter((c) => c.track === "text").map((c) => c.text),
      regions: draft.shots[0]?.regions,
    };
  });
  console.log(saved, batches, unexpected);
  assert(saved.frames.every((n) => n > 20));
  assert.equal(saved.text[1], "Where are you?");
  assert.equal(saved.sounds[1][2], "Walk");
  assert.equal(saved.sounds[1][0], 0.25);
  assert.equal(saved.sounds[1][1], 0.75);
  assert.equal(saved.regions[0].fields.cadence, 1.25);
  assert.equal(saved.regions[0].fields.actingCue, "tilt");
  assert.equal(saved.regions[0].fields.cameraMove, "Arc left");
  assert.equal(saved.regions[0].fields.gazeTarget, "Away");
  assert.equal(saved.regions[0].fields.energy, "Subtle");
  assert.equal(saved.regions.length, 1);
  await click("Script to Reel");
  await click("Generate complete reel");
  await review.getByText("Director’s summary").waitFor();
  await click("Back");
  assert.equal(batches.length, 2);
  // Hold batch two of an 80-line production. Batch one must be playable,
  // and cancelling must leave the completed editor cut in place.
  const lines = Array.from(
    { length: 80 },
    (_, i) => "[boy] Check take " + (i + 1) + ".",
  );
  await label("Full script").fill(
    ["[hook]", ...lines.slice(0, 7), "[/hook]", ...lines.slice(7)].join("\n"),
  );
  await p.route("**/__forge/director", (route) =>
    route.fulfill({
      json: { plan: { lead: "Boy", location: "Office", tone: "Tense" } },
    }),
  );
  let count = 0,
    release;
  const gate = new Promise((resolve) => (release = resolve));
  await p.route("**/__forge/speech", async (route) => {
    if (++count === 2) await gate;
    if (count === 2) return route.abort().catch(() => {});
    await route.fallback();
  });
  await click("Generate complete reel");
  await review.getByText("Director’s summary").waitFor();
  await approve.click();
  await btn("Select take 6").waitFor();
  await click("Play take");
  await click("Stop generation");
  release();
  await review
    .getByText(/Generation stopped/)
    .first()
    .waitFor();
  await click("Back");
  const preserved = await p.evaluate(async () => {
    const { store } = await import("/src/media.js");
    return (await store("project")).clips
      .filter((c) => c.track === "text")
      .map((c) => c.text);
  });
  assert.deepEqual(preserved, saved.text);
  assert.equal(count, 2);
  assert.deepEqual(unexpected, []);
  console.log(
    "Story gate, active review, timed motion correction and isolated voice retake passed.",
  );
} catch (e) {
  console.log((await p.locator("body").innerText()).slice(-1300));
  if (process.argv.includes("--screens"))
    await p.screenshot({ path: ".local/review-error.jpg" });
  throw e;
} finally {
  for (const id of submitted)
    await p.request
      .post("http://127.0.0.1:5173/__forge/jobs/" + id + "/remove", {
        headers: { "X-ReelForge": "local" },
      })
      .catch(() => {});
  await b.close();
}
