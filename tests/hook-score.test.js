import test from "node:test";
import assert from "node:assert/strict";
import {
  planBeats,
  scoreShots,
  conflictStart,
  timedLines,
  shapeDynamics,
} from "../src/hookScore.js";
import { parseStory, instructions } from "../src/story.js";
import { expandShots, addRange } from "../src/productionPlan.js";
import { speechPose } from "../src/acting.js";
import { sceneReview } from "../src/sceneReview.js";
import { combineReports } from "../src/shotRecipe.js";
const shot = {
  start: 0,
  end: 3,
  line: 0,
  actor: "Boy",
  who: "Boy",
  action: "Talk",
  place: "Home",
  lens: "Medium",
  focus: "Performance",
  words: [{ word: "Book", at: 0.1 }],
  speechEnd: 2.3,
  sound: "Buzz",
  soundAt: 0.7,
};
const score = (b, s = shot) => scoreShots([s], { beats: [b] }, {})[0];
test("Exact screen copy does not direct the actor, expose another location or affect cards", () => {
  const story = parseStory(
    "[hook]\n[scene: Boy | Home | Check phone | Message: “Turn around. CAFE at 9?”]\n[boy]\nRead this.\nHere.\n[/hook]\nTurn around.\n[outro]\nLive location.",
  );
  const beats = planBeats(story, {}, {});
  assert.equal(beats[0].message, "Turn around. CAFE at 9?");
  assert.equal(instructions(story.lines[0].direction).action, "Check phone");
  assert.equal(beats[1].message, undefined);
  assert.deepEqual(beats.slice(2), [null, null]);
  assert.deepEqual(planBeats(story, {}, { mode: "Upload" }), []);
  assert.deepEqual(planBeats(story, {}, { classicDirection: true }), []);
});
test("Use the take for stress, preserve generated speech speed and protect manual pauses", () => {
  const pcm = new Int16Array(72000);
  pcm.fill(13200, 25200, 25600);
  const [s] = scoreShots(
    [{ ...shot, directorBeat: { stress: 1 } }],
    { beats: [{}, { twist: true }] },
    { pcm },
  );
  assert.ok(s.score.stress > 1.02 && s.score.stress < 1.08);
  assert.equal(s.quietFrom, 2.3);
  const a = [{ pieces: [{ pause: 0 }] }, { pieces: [{ pause: 0 }] }],
    b = [{}, { twist: true }];
  assert.equal(timedLines(a, b, 0.12)[1].lead, 0.4);
  a[0].pieces[0].pause = 0.95;
  assert.deepEqual(timedLines(a, b, 0.12), a);
  pcm.fill(10000);
  shapeDynamics({ pcm, starts: [0, 1, 2], ends: [1, 2, 3] }, [...b, null]);
  assert.ok(pcm[2000] < 10000 && pcm[26000] > 10000);
  assert.equal(pcm[51000], 10000);
});
test("Calendar removal is optional and keeps dialogue tags", () => {
  const t =
    "[hook]\n[narrator]\nFriday.\n9:30 in the evening.\nHe lied again.\n[/hook]\nEnd.";
  assert.equal(
    conflictStart(t).script,
    "[hook]\n[narrator]\nHe lied again.\n[/hook]\nEnd.",
  );
  assert.equal(conflictStart("Friday.\n[/hook]\nEnd."), null);
});
test("Silent narrator, listener and consonant closures are protected", () => {
  const story = parseStory("[hook]\n[narrator]\nLook here.\n[/hook]\nEnd.");
  assert.equal(
    planBeats(story, {}, { onCameraNarrator: true })[0].presenter,
    true,
  );
  assert.equal(
    planBeats(
      story,
      {},
      { onCameraNarrator: true, brief: "Boy does not speak." },
    )[0].presenter,
    false,
  );
  const s = score(
    {},
    {
      ...shot,
      mouthCues: [
        [0, 0.22, "A"],
        [0.22, 2, "X"],
      ],
    },
  );
  assert.equal(speechPose(s, 0.15, 0.9).volume, 0);
  assert.equal(speechPose(s, 0.5, 0.9).shape, "F");
  assert.equal(speechPose({ ...s, offscreen: true }, 0.5, 0.9).volume, 0);
  assert.equal(speechPose(s, 0.5, 0).volume, 0);
  const [metrics] = combineReports([s], [s], [{ voiced: 15, opened: 1 }]);
  assert.ok(
    sceneReview([{ ...s, metrics }])[0].some((w) => /closed mouth/.test(w)),
  );
});
test("Proof, return and local edits preserve the absolute audio cue and gesture window", () => {
  const s = score({ evidence: "Message", message: "Hello!", twist: true });
  for (const row of [s, addRange(s, 0.05, 0.21, { lens: "Wide" })]) {
    const cuts = expandShots([row]);
    assert.ok(cuts.some((c) => c.focus === "Message"));
    assert.equal(cuts.at(-1).lens, "Close");
    assert.equal(cuts.at(-1).end, 3);
    const audible = cuts.filter((c) => c.sound === "Buzz");
    assert.equal(audible.length, 1);
    const c = audible[0];
    assert.ok(Math.abs(c.start + c.soundAt * (c.end - c.start) - 2.1) < 1e-6);
    assert.deepEqual(expandShots(cuts), cuts);
  }
});
test("Long takes get coverage, locked scenes and explicit no cuts hold", () => {
  assert.ok(expandShots([score({}, { ...shot, end: 15 })]).length >= 4);
  for (const k of ["locked", "call", "discussion", "edited", "silentReveal"])
    assert.equal(
      score({ twist: true }, { ...shot, [k]: true }).score,
      undefined,
    );
  assert.equal(expandShots([score({ twist: true, still: true })]).length, 1);
});
test("Continuity check catches costume changes between local shots", () => {
  const first = score({}, { ...shot, costumes: { Boy: { style: "coat" } } });
  const second = {
    ...first,
    line: 1,
    start: 3,
    end: 5,
    costumes: { Boy: { style: "tee" } },
  };
  assert.ok(sceneReview([first, second])[1].some((x) => x.includes("outfit")));
});
test("Continuous frames across fractional shot boundaries", () => {
  for (let n = 1; n <= 900; n++) {
    const start = 1.013,
      end = start + n / 30;
    const cuts = expandShots([
      score(
        { twist: true, evidence: n % 2 ? "Map" : null },
        { ...shot, start, end },
      ),
    ]);
    assert.equal(cuts[0].start, start);
    assert.equal(cuts.at(-1).end, end);
    cuts.forEach((c, i) => {
      if (i) assert.equal(c.start, cuts[i - 1].end);
      assert.ok(Math.ceil(c.end * 30) > Math.ceil(c.start * 30));
    });
  }
});
