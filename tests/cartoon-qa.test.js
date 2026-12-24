import test from "node:test";
import assert from "node:assert/strict";
import { speechPose } from "../src/acting.js";
import { cartoonBeat } from "../src/rig/cartoon.js";
import { flatCast } from "../src/characterLooks.js";
import { originals, guestCast } from "../src/characters.js";
import { politicalCast, suitFor, tailoring } from "../src/politicalCast.js";
import { trackDrawing } from "../src/rig/drawingQA.js";
import { shotWorld } from "../src/worldCatalog.js";
import { existsSync } from "node:fs";

test("Cartoon cast, portraits, costumes, and card previews agree", () => {
  const all = [...originals, ...guestCast, ...politicalCast];
  assert.equal(all.length, 23);
  for (const c of all) {
    assert.ok(flatCast("Toon", c));
    assert.equal(flatCast("Ink", c), !c.portrait);
    for (const style of ["Facet", "Toon"])
      assert.ok(existsSync("public/cast/" + style + "/" + c.id + ".webp"));
    if (c.portrait) {
      assert.equal(new Set(c.looks).size, 6);
      for (const signature of c.looks) {
        assert.ok(tailoring[signature]);
        assert.equal(suitFor(c, { signature }).signature, signature);
      }
    }
  }
});
test("Cartoon leads cues on the take clock, with a closed listener and silence", () => {
  const s = shotWorld(
    {
      start: 5,
      end: 6,
      who: "Girl",
      side: "Girl",
      mouthCues: [
        [5, 5.5, "X"],
        [5.5, 5.8, "D"],
        [5.8, 6, "A"],
      ],
    },
    { look: "Toon", lipLeadMs: 50 },
  );
  assert.equal(speechPose(s, 0.44, 1).volume, 0);
  assert.ok(speechPose(s, 0.49, 1).volume > 0);
  assert.equal(speechPose(s, 0.8, 1).volume, 0);
  assert.equal(speechPose({ ...s, side: "Boy" }, 0.6, 1).volume, 0);
  assert.equal(speechPose(s, 0.6, 0).volume, 0);
});
test("Stressed gesture is deterministic and within two frames at 30 fps", () => {
  for (let i = 0; i < 30; i++) {
    const stress = 11 + i * 0.001;
    const s = { start: 10, score: { stress } };
    const frames = Array.from({ length: 60 }, (_, f) => cartoonBeat(s, f / 30));
    const peak = frames.reduce((a, b) => (a.hand >= b.hand ? a : b));
    assert.ok(Math.abs(peak.delta) < 0.067);
    assert.deepEqual(frames[8], cartoonBeat(s, 8 / 30));
  }
});
test("Review flags frozen drawings, bad eyelines and delayed gestures", () => {
  const report = {};
  const observe = trackDrawing(report, {
    score: { stress: 1 },
    mood: "Sad",
    gazeTarget: "Partner",
  });
  for (let frame = 0; frame < 150; frame++)
    observe({
      t: frame / 30,
      angle: 0,
      gaze: -1,
      mouth: 0,
      hand: frame >= 36 ? 1 : 0,
      delta: frame / 30 - 1,
      mood: "Happy",
    });
  assert.equal(report.drawingIssues.length, 4);
});
