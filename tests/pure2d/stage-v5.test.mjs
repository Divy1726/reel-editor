import assert from "node:assert/strict";
import test from "node:test";
import manifest from "../../src/pure2d/stageTwoRigManifest.json" with { type: "json" };
import matrix from "../../docs/stage-two-rigged-v5/stress-matrix.json" with { type: "json" };
import { stageTwoCast } from "../../src/stageTwoCast.js";
import {
  CLIPS,
  bindStageRig,
  certifyRig,
  evaluateActor,
  solveTwoBone,
  stagePose,
} from "../../src/pure2d/stageTwoEvaluator.js";

test("Every production id has a valid rig and all reference clips evaluate deterministically", () => {
  assert.deepEqual(
    Object.keys(manifest.characters).sort(),
    stageTwoCast.map((c) => c.id).sort(),
  );
  for (const c of stageTwoCast) {
    const spec = manifest.characters[c.id];
    assert.ok(certifyRig(spec).certified, c.id);
    const rig = { ...spec, width: 704, height: 1088 };
    const clips = Object.keys(matrix.pixelDiffVsNeutral[c.id]);
    assert.equal(clips.length, 12);
    for (const clip of new Set([...clips, ...Object.keys(CLIPS)])) {
      assert.ok(Object.hasOwn(CLIPS, clip), clip);
      for (const t of [0, 0.07, 0.18, 0.58, 1.3, 3.25]) {
        const intent = { clip, partnerBack: { x: 350, y: 420 } };
        const a = evaluateActor(rig, intent, t);
        assert.equal(a.clip, clip);
        assert.deepEqual(a, evaluateActor(rig, intent, t));
        assert.ok([a.lean, a.squash, a.envelope].every(Number.isFinite));
        for (const part of [...(a.legs || []), ...(a.armR ? [a.armR] : [])]) {
          assert.ok(
            [
              part.elbow.x,
              part.elbow.y,
              part.end.x,
              part.end.y,
              part.contactError,
            ].every(Number.isFinite),
          );
        }
      }
    }
  }
});

test("Rig binding uses live shoulders, late word stress, viseme and gaze", () => {
  const rig = bindStageRig({
    id: "joey",
    width: 180,
    floor: 800,
    mouth: [330, 200],
    hip: 500,
    eye: 160,
    neck: 235,
    shoulder: 90,
    shoulderY: 280,
  });
  assert.deepEqual(rig.anchors.mouth, [0.55, 0.25]);
  assert.deepEqual(rig.anchors.shoulder_l, [0.35, 0.35]);
  const pose = (t) =>
    stagePose(rig, { start: 10, directorBeat: { stress: 14 } }, t, {
      action: "Talk",
      mood: "Shocked",
      speech: { shape: "F" },
      gain: 1,
      gaze: -0.048,
    });
  assert.equal(pose(0.18).envelope, 0);
  assert.equal(pose(4).envelope, 1.25);
  assert.equal(pose(4).viseme, "F");
  assert.equal(pose(4).gaze, -0.048);
});
test("Malformed rigs and coincident or unreachable targets", () => {
  assert.equal(certifyRig(null).certified, false);
  assert.equal(
    certifyRig({ ...manifest.characters.joey, layers: ["torso"] }).certified,
    false,
  );
  for (const x of [0, 0.2, 1, 4, 10]) {
    const { elbow, end } = solveTwoBone({ x: 0, y: 0 }, { x, y: 0 }, 3, 2);
    assert.ok(
      Math.abs(Math.hypot(elbow.x - end.x, elbow.y - end.y) - 2) < 1e-6,
    );
  }
});
