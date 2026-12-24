// Universal Performance Layer tests (pure modules only).
import assert from "node:assert";
import { universalPerformance, handActing, propBusiness, listenerReaction, LOOKS }
  from "../../src/performance/score.js";
import { adaptPerformance } from "../../src/performance/adapters.js";
import { cameraLanguage, editRhythm, sfxCues, colorScript, loopEnding }
  from "../../src/performance/cameraEdit.js";
import { backgroundLife, coarticulate } from "../../src/performance/world.js";
import { universalQA } from "../../src/performance/qa.js";

const shot = (over = {}) => ({ start: 0, end: 2, mood: "Shocked", look: "Clay",
  side: "Boy", who: "Girl", gesture: "point at phone, count", intensity: 0.9,
  score: { stress: 0.6, twist: true },
  words: [{ at: 0.52, word: "what" }], ...over });

// Every look adapts the same score
for (const look of [...LOOKS, "Imported"]) {
  const perf = universalPerformance(shot({ look }), 0.65);
  const adapted = adaptPerformance(perf, look);
  assert.ok(adapted && adapted.kind, look);
}
// Adult damping: politician extremes far below core
const core = universalPerformance(shot(), 0.63);
const adult = universalPerformance(shot(), 0.63, { portrait: "modi" });
assert.ok(adult.face.eyePop < core.face.eyePop * 0.5, "adult damped");
assert.equal(adult.family, "adult");
// New character auto-wires with no registration
assert.ok(universalPerformance(shot({ side: "Zoya" }), 0.5).hands.fingers.length === 5);
// Hand acting + prop business + reaction
assert.equal(handActing(shot({ gesture: "scroll phone" }), 0.5).mode, "scroll");
assert.ok(propBusiness(shot({ gesture: "coffee sip" }), 1.1).steam >= 0);
assert.ok(listenerReaction(shot(), 0.75).jawDrop > 0, "jaw drop after stress");
// Camera / edit / sfx / color / loop
assert.ok(cameraLanguage(shot(), 0.65).zoom > 1, "punch-in");
assert.equal(editRhythm([shot(), shot({ start: 2 })])[0].freezeFrames, 3);
assert.ok(sfxCues(shot()).some((c) => c.type === "pop"));
assert.ok(colorScript(shot({ mood: "Sad" }), 0.5).saturation < 1);
assert.ok(loopEnding([shot(), shot({ start: 2 })]).blendSeconds === 0.4);
// Background life + coarticulation
assert.ok(backgroundLife(shot({ place: "cafe" }), 1).steam > 0);
assert.equal(coarticulate("C", "G", "D").teethBite, 0.85);
// QA gates
assert.equal(universalQA({ speakingLines: [{ mouthMoved: true }] }).pass, true);
assert.equal(universalQA({ speakingLines: [{ mouthMoved: false }] }).pass, false);
assert.equal(universalQA({ extremes: [{ family: "adult", channel: "eyePop", amount: 0.9 }] }).pass, false);
// Opt-out preserved
assert.equal(universalPerformance(shot({ performanceLayer: false }), 0.5), null);
console.log("universal performance: all tests pass");
