import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  await p.goto(process.env.APP_URL || "http://127.0.0.1:5173/");
  const result = await p.evaluate(async () => {
    const { parseStory, shotsFor } = await import("/src/story.js");
    const { makePlan, planShots, directBeat } =
      await import("/src/scenePlan.js");
    const { compileStory, directSequence } =
      await import("/src/directorEngine.js");
    const { scoreShots } = await import("/src/hookScore.js");
    const { expandShots } = await import("/src/productionPlan.js");
    const { renderHook } = await import("/src/hookMovie.js");
    const { originals } = await import("/src/characters.js");
    const script =
      "[hook]\n[scene: Boy | Home | Check phone | Medium | Night | Message: “Turn around.”]\n[narrator]\nThe text read “Turn around.”\n[scene: Boy | Home | React | Close | Shocked]\n[narrator]\nHe froze.\n[/hook]\nEnd.";
    const story = parseStory(script),
      brief = "Solo boy at home. Narrator off camera.";
    const d = {
      look: "Clay",
      quality: 540,
      ratio: "9:16",
      environments: [],
      wardrobe: {},
      script,
      brief,
      vibe: "Dry sarcasm",
    };
    const plan = makePlan(story, brief, {}, d),
      ir = compileStory(d, story, plan);
    const base = planShots(
      shotsFor(story, { starts: [0, 3.5, 5], ends: [3.2, 4.7, 6] }, 5, plan),
      plan,
    ).map((s, i, a) => directBeat(s, {}, a[i - 1], plan));
    d.shots = scoreShots(directSequence(base, ir, plan), ir, {});
    const cuts = expandShots(d.shots);
    const file = await renderHook(
      cuts,
      { Boy: originals[0], Girl: originals[1] },
      null,
      d,
      new AbortController().signal,
      () => {},
    );
    const url = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
    return {
      cuts: cuts.map((s) => [
        s.scoreCut,
        s.start,
        s.end,
        s.actor,
        s.focus,
        s.action,
      ]),
      url,
    };
  });
  console.log(result.cuts);
  const data = Buffer.from(result.url.split(",")[1], "base64");
  await writeFile(".local/hook-act.mp4", data);
  assert.ok(result.cuts.some((c) => c[0] === "Message"));
  assert.ok(result.cuts.some((c) => c[0] === "reaction"));
  assert.ok(result.cuts.every((c) => c[5] === "Check phone"));
  assert.ok(data.length > 20000);
} finally {
  await browser.close();
}
