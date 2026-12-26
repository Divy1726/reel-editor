import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/package.json");
  const rows = await page.evaluate(async () => {
    const { storyboard } = await import("/src/narration.js");
    const { parseStory, shotsFor } = await import("/src/story.js");
    const { makePlan, planShots } = await import("/src/scenePlan.js");
    const { expandShots, addRange } = await import("/src/productionPlan.js");
    const { readBeat } = await import("/src/performance/lineBeat.js");
    const script =
      "[hook]\n[scene: Both | Cafe | Talk | Medium | Smirk | Eyes: Wink left | Listener: Stunned hold]\n[boy]\nWhere did you go?\n[scene: Girl | Cafe | Talk | Medium | Move: Reaction push]\n[girl]\nAbsolutely nowhere.\n[/hook]\n[narrator]\nThe end.";
    const story = parseStory(script);
    const plan = makePlan(story);
    const recording = {
      starts: [0, 2, 4],
      ends: [1.8, 3.8, 5],
      duration: 5,
      transcript: script,
      pcm: Int16Array.from(
        { length: 120000 },
        (_, i) => 12000 * Math.sin(i * (i < 48000 ? 0.04 : 0.06)),
      ),
    };
    const shots = planShots(shotsFor(story, recording, 4, plan), plan).map(
      (s) => ({ ...s, locked: true }),
    );
    const d = {
      look: "Ink",
      mode: "Tags",
      script,
      brief: "",
      shots,
      mouthReady: false,
    };
    const result = await storyboard(
      d,
      { story, recording, analysis: { plan } },
      {},
      new AbortController().signal,
      () => {},
    );
    const first = JSON.parse(JSON.stringify(result.shots[0]));
    first.locked = false;
    const regions = expandShots([
      addRange(first, 0.4, 0.9, { beatOverrides: { eyes: "Blink" } }),
    ]);
    return [
      result.shots.map((s) => [s.who, s.take?.source, s.take?.center]),
      regions.map((s) => readBeat(s).eyes),
    ];
  });
  console.log(rows);
  assert.deepEqual(
    rows[0].map((r) => r.slice(0, 2)),
    [
      ["Boy", "pcm-v1"],
      ["Girl", "pcm-v1"],
    ],
  );
  assert(rows[0][1][2] > rows[0][0][2]);
  assert.deepEqual(rows[1], ["Wink left", "Blink", "Wink left"]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
