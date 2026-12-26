import test from "node:test";
import assert from "node:assert/strict";
import {
  emotions,
  planDialogue,
  sampleDialogue,
} from "../../src/performance/dialoguePose.js";
import { gestureTarget } from "../../src/rig/dialogueHands.js";
const shot = {
  action: "Talk",
  start: 5,
  end: 8,
  text: "Seriously?",
  side: "Boy",
  who: "Boy",
};
const c = { id: "joey" };
test("line direction, listener and overrides", () => {
  const p = (s) => planDialogue({ ...shot, ...s }, c);
  assert.equal(p({}).mood, "Disbelief");
  assert.equal(
    p({ direction: "Emotion: Extreme anger | Hands: count 3" }).gesture,
    "count 3",
  );
  assert.equal(p({ direction: "Emotion: Extreme anger" }).mood, "Furious");
  assert.equal(
    p({ passive: true, direction: "Reaction face: Silent judgment" }).mood,
    "Judgment",
  );
  assert.equal(
    p({ passive: true, dialogueMood: "Sad", text: "Sorry" }).mood,
    "Sad",
  );
  assert.equal(p({ action: "Call" }).arms, false);
  assert.equal(
    p({ passive: true, direction: "Hands: point | Listener hands: guard" })
      .gesture,
    "guard",
  );
  assert.equal(p({ direction: "Fingers: Open" }).arms, false);
  assert.equal(p({ beatOverrides: { beat: "Off" } }), null);
  assert.equal(p({ performanceLayer: false }), null);
  assert.equal(p({ words: [{ at: 6.77, word: "never" }] }).peak, 6.77);
  assert.equal(p({ text: "No.", previousText: "Have you?" }).punch, true);
});
test("random-access acting keeps every joint finite and every hand stable", () => {
  for (const id of [
    "joey",
    "rachel",
    "monica",
    "lois",
    "peter",
    "brian",
    "custom",
  ])
    for (const mood of Object.keys(emotions)) {
      const plan = planDialogue(
        { ...shot, direction: "Emotion: " + mood },
        { id },
      );
      assert.equal(plan.mood, mood);
      const peak = sampleDialogue(plan, plan.peak);
      assert.equal(sampleDialogue(plan, plan.peak, 0), null);
      for (let i = 90; i >= 0; i--) {
        const pose = sampleDialogue(plan, 5 + i / 30);
        for (const q of [-1, 1]) {
          const hand = gestureTarget(pose, q, q * 0.25, 0.32, 0.68, {
            x: 0.1,
            y: -0.4,
            scale: { x: 0.9 },
          });
          assert.ok(
            [
              pose.lean,
              pose.tilt,
              pose.stretch,
              hand.x,
              hand.y,
              hand.angle,
              ...hand.curls,
            ].every(Number.isFinite),
          );
        }
      }
      assert.deepEqual(sampleDialogue(plan, plan.peak), peak);
    }
});

import { beatWarnings } from "../../src/performance/lineBeat.js";
test("director labels validate without reading spoken instructions", () => {
  assert.equal(
    beatWarnings("[scene: Both | Hands: count 6 | Reaction face: garbled]")
      .length,
    2,
  );
  assert.equal(
    beatWarnings(
      "[scene: Both | Hands: count 3 | Listener hands: guard | Emotion: sarcasm]\nHands: hello",
    ).length,
    0,
  );
});
