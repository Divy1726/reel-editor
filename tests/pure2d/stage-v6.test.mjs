import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateActor,
  stagePose,
} from "../../src/pure2d/stageTwoEvaluator.js";
import source from "../../src/pure2d/stageTwoRigManifest.json" with { type: "json" };
import upstream from "../../docs/stage-two-rigged-v6/manifest.json" with { type: "json" };
import matrix from "../../docs/stage-two-rigged-v6/stress-matrix.json" with { type: "json" };

test("V6 manifest and 17 reference rows match the production roster", () => {
  assert.equal(source.schema, 6);
  assert.deepEqual(source, upstream);
  assert.equal(Object.keys(source.characters).length, 17);
  for (const [id, spec] of Object.entries(source.characters)) {
    assert.equal(Object.keys(matrix.pixelDiffVsNeutral[id]).length, 12);
    const rig = { ...spec, width: 600, height: 860 };
    const hug = evaluateActor(
      rig,
      { clip: "hug", partnerBack: { x: 345, y: 360 } },
      0.5,
    );
    assert.deepEqual(hug.occlusion, {
      armL: "behindPartner",
      armR: "overPartnerBack",
    });
    for (const arm of [hug.armL, hug.armR])
      assert.ok(Number.isFinite(arm.contactError));
    assert.equal(evaluateActor(rig, { clip: "sit" }, 0.2).seatY, 688);
    assert.equal(
      evaluateActor(rig, { clip: "sit", seatY: 594 }, 0.2).seatY,
      594,
    );
  }
});
test("Turns seek deterministically and do not interpret dialogue as direction", () => {
  const rig = { ...source.characters.joey, width: 600, height: 860 };
  for (const [view, end] of [
    ["front", 0],
    ["three-quarter", 0.25],
    ["side", 0.5],
    ["back", 1],
    ["unavailable", 0.5],
  ]) {
    const at = (t) =>
      stagePose(
        rig,
        {
          start: 3,
          end: 5,
          direction: "Turn | View: " + view,
          text: "View: back",
        },
        t,
        { action: "Turn", gain: 1, speech: { shape: "X" } },
      );
    assert.equal(at(1).yaw, end);
    assert.equal(at(0).yaw, 0);
    assert.equal(at(0.45).yaw, end * 0.5);
    assert.deepEqual(at(1), at(1));
  }
});
