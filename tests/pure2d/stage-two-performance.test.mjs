import assert from "node:assert";
import {
  STAGE_TWO_IDENTITY,
  stageTwoFrame,
  qaStageTwoFrame,
} from "../../src/pure2d/stageTwoPerformance.js";
import { beatPhase } from "../../src/pure2d/stageTwoPerformance.js";
import { stageTwoCast } from "../../src/stageTwoCast.js";
import { pure2dFrame } from "../../src/pure2d/index.js";
const ids = Object.keys(STAGE_TWO_IDENTITY);
assert.equal(ids.length, 17);
const shot = {
  start: 12,
  end: 14,
  action: "Talk",
  mood: "Shocked",
  words: [{ at: 12.1 }, { at: 12.3 }],
  score: { stress: 12.7 },
};
assert.equal(beatPhase(shot, 0.2).snap, 0);
assert.ok(beatPhase(shot, 0.77).snap > 0.9);
const fallback = { ...shot, score: null };
assert.ok(
  beatPhase(fallback, 0.2699).snap > 0.9 &&
    beatPhase(fallback, 0.2701).snap > 0.9,
);
assert.equal(stageTwoFrame({ id: "constructor" }), null);
for (const c of stageTwoCast) {
  assert.equal(c.performance, STAGE_TWO_IDENTITY[c.id]);
  const sample = (t) => pure2dFrame(shot, t, { character: c }).stageTwo;
  const peak = sample(0.77);
  assert.equal(peak.id, c.id);
  assert.ok(
    peak.arms.swing > 0 &&
      peak.head.pop > 0 &&
      peak.face.eyePop > peak.identity.eyes,
  );
  assert.ok(sample(0.65).sheet.scaleX > 1 && peak.sheet.scaleX < 1);
  assert.deepEqual(peak, sample(0.77));
}
for (const id of ids) {
  const f = stageTwoFrame({ id }, { mood: "shock", start: 0 }, 0.3);
  assert.ok(f && f.identity.cues.length > 10, id);
  assert.ok(qaStageTwoFrame(f).ok, id + " dialogue frame must move");
}
assert.equal(stageTwoFrame({ id: "arlo" }, {}, 0), null);
console.log("stage-two performance: 17/17 wired, dialogue moves");
