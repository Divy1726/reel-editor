// Exercise the recorded-audio path with the local speech fixtures from fixture.ps1 -Acting.
import { page, browser, errors } from "./browser.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const dir = ".local/refine/";
mkdirSync(dir, { recursive: true });
const { createServer } = await import("vite");
const server = await createServer({
  configFile: false,
  cacheDir: "node_modules/.vite-portrait",
  optimizeDeps: {
    include: ["mediabunny", "mp4-muxer", "three", "react", "lucide-react"],
  },
  server: { host: "127.0.0.1", port: 5194, watch: null },
});
try {
  await server.listen();
  // Use the actual local speech worker without starting a second render queue.
  const { mouthJob } = await import("../ai/mouth.mjs");
  const { execFileSync } = await import("node:child_process");
  const { resolve } = await import("node:path");
  await page.route("**/__forge/mouth", async (route) => {
    const job = mouthJob(
      resolve(".local/ai"),
      route.request().postDataBuffer(),
      4,
    );
    try {
      execFileSync(job.command, job.args, { windowsHide: true, stdio: "pipe" });
      await route.fulfill({ json: job.parse() });
    } finally {
      job.clean();
    }
  });
  await page.goto(server.resolvedUrls.local[0] + "package.json");
  page.on("console", (m) => {
    if (m.type() === "warning" || m.text().startsWith("portrait:"))
      console.log(m.text());
  });
  const lines = [0, 1, 2, 3].map((i) => ({
    wav: readFileSync(".local/acting/" + i + ".wav", "base64"),
    text: readFileSync(".local/acting/" + i + ".txt", "utf8").trim(),
  }));
  const result = await page.evaluate(async (lines) => {
    const { parseStory, shotsFor } = await import("/src/story.js"),
      { storyboard } = await import("/src/narration.js"),
      { planShots, directBeat, makePlan } = await import("/src/scenePlan.js"),
      { compileReel } = await import("/src/compileReel.js"),
      { stageTwoCast } = await import("/src/stageTwoCast.js"),
      { freshStudio } = await import("/src/learning.js"),
      { renderMP4 } = await import("/src/render.js"),
      { cache, prepare } = await import("/src/media.js"),
      { starter, autoBuild } = await import("/src/director.js"),
      { layout } = await import("/src/typography.js"),
      { audioLevels } = await import("/src/audioTools.js"),
      { presetFields } = await import("/src/Studio.jsx");
    const signal = new AbortController().signal,
      studio = freshStudio(),
      ac = new AudioContext({ sampleRate: 24000 });
    const blocks = [],
      starts = [],
      ends = [];
    let total = 0;
    for (const line of lines) {
      const v = await ac.decodeAudioData(
        Uint8Array.from(atob(line.wav), (c) => c.charCodeAt(0)).buffer,
      );
      starts.push(total / 24000);
      total += v.length;
      ends.push(total / 24000);
      total += 6000;
      blocks.push(v.getChannelData(0));
    }
    const pcm = new Int16Array(total);
    blocks.forEach((v, i) =>
      pcm.set(
        Int16Array.from(v, (x) => x * 32767),
        Math.round(starts[i] * 24000),
      ),
    );
    const script = [
      "[hook]",
      "[scene: Boy | Cafe | Talk | Close | Day | Happy | Signature prop: Off]",
      "[boy, happy]",
      lines[0].text,
      "[scene: Both | Cafe | Talk | Medium | Day | Confused | Hair set: brush | Signature prop: Off]",
      "[girl, confused]",
      lines[1].text,
      "[scene: Boy | Cafe | Talk | Close | Day | Nervous | Signature prop: Off]",
      "[boy, nervous]",
      lines[2].text,
      "[/hook]",
      "[girl, sarcastic]",
      lines[3].text,
    ].join("\n");
    const story = parseStory(script),
      plan = makePlan(story),
      recording = {
        pcm,
        starts,
        ends,
        duration: total / 24000,
        transcript: { language: "en", words: [] },
      };
    const shots = [];
    for (const s of planShots(
      shotsFor(story, recording, starts[3], plan),
      plan,
    ))
      shots.push({ ...directBeat(s, {}, shots.at(-1), plan), locked: true });
    const draft = {
      look: "M2D",
      mode: "Tags",
      script,
      shots,
      brief: "",
      mouthReady: true,
      quality: 1080,
      ratio: "9:16",
      bed: false,
      sfx: false,
      captions: true,
      ending: false,
      profile: studio.active,
    };
    const data = { story, recording, analysis: { plan } },
      progress = (m) => {
        if (typeof m === "string") console.log("portrait:", m);
      };
    const board = await storyboard(
      draft,
      data,
      studio.settings,
      signal,
      progress,
    );
    draft.shots = board.shots;
    if (!board.shots.some((s) => s.mouthCues?.length))
      throw Error("Missing Rhubarb data");
    const cast = {
      Boy: stageTwoCast.find((x) => x.id === "brian"),
      Girl: stageTwoCast.find((x) => x.id === "rachel"),
    };
    const then = performance.now();
    const built = await compileReel({
      draft,
      result: { ...data, ...board },
      studio,
      cast,
      signal,
      progress,
      build: async (input) => {
        const p = starter(input, presetFields("TYP Signature"));
        await Promise.all(p.assets.map((a) => prepare(a)));
        const voice = cache.get(p.voice);
        return autoBuild(
          p,
          voice.buffer,
          audioLevels(voice, p),
          false,
          progress,
          signal,
          studio,
          layout,
        );
      },
    });
    const project = built.publish;
    const blob = await renderMP4(project, 1080, 30, () => {}, signal);
    const elapsed = (performance.now() - then) / 1000;
    const decoded = await ac.decodeAudioData(await blob.arrayBuffer());
    const energy =
      decoded.getChannelData(0).reduce((a, b) => a + b * b, 0) / decoded.length;
    const dataUrl = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.readAsDataURL(blob);
    });
    return {
      dataUrl,
      elapsed,
      energy,
      shots: board.shots.map((s) => [s.actor, s.mouthCues?.length]),
      clips: project.clips.length,
      script,
    };
  }, lines);
  const { dataUrl, ...stats } = result;
  console.log(stats);
  writeFileSync(
    dir + "timeline.mp4",
    Buffer.from(dataUrl.split(",")[1], "base64"),
  );
  writeFileSync(dir + "timeline.json", JSON.stringify(stats, null, 2));

  assert.ok(stats.clips > 0 && stats.energy > 0.00001);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
