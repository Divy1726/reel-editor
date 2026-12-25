import assert from "node:assert";
import { STAGE_TWO_IDENTITY, stageTwoFrame, qaStageTwoFrame } from "../../src/pure2d/stageTwoPerformance.js";
const ids = Object.keys(STAGE_TWO_IDENTITY);
assert.equal(ids.length, 17);
for (const id of ids) {
  const f = stageTwoFrame({ id }, { mood: "shock", start: 0 }, 0.3);
  assert.ok(f && f.identity.cues.length > 10, id);
  assert.ok(qaStageTwoFrame(f).ok, id + " dialogue frame must move");
}
assert.equal(stageTwoFrame({ id: "arlo" }, {}, 0), null);
console.log("stage-two performance: 17/17 wired, dialogue moves");
