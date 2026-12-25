import test from "node:test";
import assert from "node:assert/strict";
import {
  stageTwoRigs,
  rigPose,
  motionAt,
  bindMotion,
} from "../../src/pure2d/stageTwoRig.js";
import { stageTwoCast } from "../../src/stageTwoCast.js";
import { landmarks } from "../../src/rig/plate.js";
for (const { id } of stageTwoCast)
  test(id + " Rig7 has finite, repeatable poses and calibrated anchors", () => {
    const rig = stageTwoRigs[id];
    assert(landmarks[id][6]);
    assert.equal(rig.clips.length, 13);
    const arm = bindMotion({ id, hip: 570, shoulderY: 330, scale: 0.003 }, {});
    assert(Math.abs(arm.upperArm + arm.forearm - arm.reach) < 1e-8);
    for (const clip of rig.clips) {
      const at = (t) =>
        rigPose(id, clip, t, { viseme: "A", expression: "sad" });
      const pose = at(0.39);
      for (let f = 0; f < 60; f++) {
        const p = at(f / 30);
        assert.equal(p.viseme, "A");
        for (const key of ["arm_l", "arm_r", "leg_l", "leg_r"])
          assert(p[key].every(Number.isFinite));
        if (clip === "drink" || clip === "phone") assert(p.contact_err < 0.001);
      }
      assert.deepEqual(pose, at(0.39));
    }
    const silent = motionAt(
      id,
      "Listen",
      null,
      { t: 0.5, speaking: false },
      3.3,
      0,
    );
    assert.equal(silent.name, "idle");
    assert(silent.lift(1).every((x) => x === 0));
  });
