import test from "node:test";
import { expandShots } from "../src/productionPlan.js";
test("framing inside an edited walk does not restart its clock", () => {
  const cuts = expandShots([
    {
      start: 1,
      end: 5,
      action: "Talk",
      regions: [
        { from: 0.25, to: 0.75, fields: { action: "Walk" } },
        { from: 0.5, to: 0.6, fields: { lens: "Track" } },
      ],
    },
  ]);
  for (const c of cuts.slice(1, 4))
    assert.deepEqual(c.motionWindow, { start: 2, end: 4 });
  assert.equal(cuts[2].lens, "Track");
});
import assert from "node:assert/strict";
import {
  speechPose,
  checkSequence,
  refreshPerformance,
} from "../src/acting.js";
import { sceneReview } from "../src/sceneReview.js";
const shot = {
  start: 0,
  end: 1,
  actor: "Boy",
  who: "Boy",
  place: "Home",
  action: "Talk",
  speechEnd: 0.7,
  words: [{ at: 0.2, word: "yes" }],
  mouthCues: [
    [0, 0.5, "D"],
    [0.5, 1, "X"],
  ],
};
test("pre-roll and silence beat stale mouth shapes", () => {
  assert.equal(speechPose(shot, 0.06, 0.75).volume, 0);
  assert.equal(speechPose(shot, 0.36, 0).volume, 0);
  assert.ok(speechPose(shot, 0.36, 0.9).volume > 0.8);
});
test("only a replaced interval follows its new audio", () => {
  const cut = { ...shot, firstFrame: 0, lastFrame: 30 };
  refreshPerformance(cut, [[0.51, 0.85]]);
  assert.equal(speechPose(cut, 0.8, 0.7).volume, 0.7);
  assert.equal(speechPose(cut, 0.9, 0.7).volume, 0);
  assert.equal(speechPose({ ...cut, side: "Girl" }, 0.8, 0.7).volume, 0);
  assert.equal(speechPose(cut, 0.3, 1).shape, "D");
});
test("legacy shots lacking context remain safe and review catches gaps and repetition", () => {
  assert.doesNotThrow(() => checkSequence([{ ...shot, actor: "Both" }]));
  const plan = Array.from({ length: 4 }, (_, i) => ({
    ...shot,
    line: i,
    start: i,
    end: i + 1,
    speechEnd: i + 0.8,
  }));
  assert.match(sceneReview(plan)[3].join(), /Repeated/);
  assert.match(
    sceneReview([shot, { ...shot, start: 1.1, end: 1.11 }])[1].join(),
    /Gap/,
  );
  assert.match(
    sceneReview([
      { ...shot, hidden: true, context: { lead: "Girl" } },
    ])[0].join(),
    /early reveal/,
  );
});
