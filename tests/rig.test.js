import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Bone, Group } from "three";
import { fingerBindings, importedFingers } from "../src/rig/fingers.js";
import { handPlan, handFrame, gestures, sampleHand } from "../src/rig/hands.js";
import { actingOptions, nuance, cueFor } from "../src/rig/nuance.js";
import { discoverRig, faceDriver } from "../src/rig/facial.js";
import { faceProfile, hairMotion, designFor } from "../src/rig/design.js";
import { parseStory, instructions } from "../src/story.js";
import { joint } from "../src/gait.js";
import { performancePose, speechPose } from "../src/acting.js";
import { addRange, expandShots } from "../src/productionPlan.js";
const shot = {
  start: 3,
  end: 5,
  side: "Girl",
  actor: "Girl",
  who: "Girl",
  text: "Wait",
  action: "Talk",
  mood: "Calm",
};
test("Native visemes isolate vowels, seal consonants and reset on silence or seek", () => {
  const mesh = {
    morphTargetDictionary: {
      viseme_aa: 0, viseme_PP: 1, viseme_U: 2, jawOpen: 3, mouthPucker: 4,
    },
    morphTargetInfluences: [0, 0, 0, 0, 0],
  };
  const s = { ...shot, mouthCues: [
    [3, 3.5, "D"], [3.5, 4, "F"], [4, 4.5, "A"], [4.5, 5, "X"],
  ] };
  const drive = faceDriver([mesh], {}, s);
  function show(t, side = "Girl") {
    drive(t, t / 2, speechPose({ ...s, side }, t, 1), performancePose(s, t, t / 2), 0);
    return [...mesh.morphTargetInfluences];
  }
  const first = show(0.2);
  assert.ok(first[0] > 0 && first[3] > 0 && first[0] + first[3] <= 1);
  const rounded = show(0.7);
  assert.ok(rounded[2] > 0 && rounded[0] === 0 && rounded[4] === 0);
  const closed = show(1.2);
  assert.ok(closed[1] > 0 && closed[3] === 0 && closed[2] === 0);
  assert.deepEqual(show(1.7), [0, 0, 0, 0, 0]);
  assert.deepEqual(show(0.2), first);
  assert.deepEqual(show(0.2, "Boy"), [0, 0, 0, 0, 0]);
});
test("Handcraft retains both hands, each phalanx and wrist across 64 seekable takes", () => {
  assert.equal(gestures.length, 64);
  for (const name of gestures)
    for (const side of [-1, 1]) {
      const frames = [0, 0.25, 0.5, 0.75, 1].map((phase) =>
        sampleHand(name, side, phase),
      );
      assert.ok(
        frames.every((f) => f.length === 22 && f.every(Number.isFinite)),
      );
      assert.ok(
        frames.some((f) => f.some((v, j) => v !== frames[0][j])),
        name,
      );
      assert.deepEqual(frames[1], sampleHand(name, side, 0.25));
    }
  const point = sampleHand("Point", 1, 0.43);
  assert.ok(point[1] + 0.45 < point[4]);
});
test("Phone, cup and steering constraints win over dialogue cues and manual direction", () => {
  const s = { ...shot, action: "Call", gesture: "Wave" };
  assert.equal(handPlan(s, -1).name, "Case");
  assert.equal(handPlan(s, 1).name, "Wave");
  assert.equal(handPlan({ ...s, drink: true }, 1).name, "Cup");
  for (const q of [-1, 1])
    assert.equal(handPlan({ ...s, action: "Drive" }, q).name, "Handle");
  assert.equal(handPlan({ ...shot, offscreen: true }, 1).name, "Rest");
  assert.equal(
    handPlan({ ...shot, words: [{ word: "Wait", at: 3.33 }] }, 1).at,
    3.33,
  );
  assert.notEqual(handPlan({ ...shot, text: "Don't wait" }, 1).name, "Halt");
});
test("Gesture and acting tags stay silent and do not replace the call action", () => {
  const [line] = parseStory(
    "[hook]\n[scene: Girl | Call | Gesture: Point | Acting: wink]\n[girl]\nHello.",
  ).lines;
  assert.equal(line.text, "Hello.");
  assert.equal(instructions(line.direction).action, "Call");
  const s = { ...shot, ...line, action: "Call" };
  assert.equal(handPlan(s, 1).name, "Point");
  assert.equal(cueFor(s, false), "wink");
  assert.equal(cueFor({ ...s, actingCue: "Off" }, false), undefined);
});
test("Every acting cue has visible finite output, including listener and timed wink", () => {
  for (const actingCue of actingOptions) {
    const s = { ...shot, actingCue };
    const at = (t) => nuance(s, t, false, 0);
    const mid = at(0.88);
    assert.ok(Object.values(mid).every(Number.isFinite), actingCue);
    assert.ok(
      [0.3, 0.65, 0.88, 1.24].some((t) =>
        Object.values(at(t)).some((x) => Math.abs(x) > 0.001),
      ),
      actingCue,
    );
    assert.deepEqual(mid, at(0.88));
  }
  assert.equal(cueFor({ ...shot, text: "Yes." }, false), "nod");
  assert.notEqual(cueFor({ ...shot, text: "Yes." }, true), "nod");
});
test("Range edits use local gesture time while the body keeps its original clock", () => {
  const cuts = expandShots([
    addRange(shot, 3.5, 4.5, { gesture: "Two", actingCue: "wink" }),
  ]);
  const mid = { ...cuts[1], ...cuts[1].motionWindow };
  assert.equal(cuts[0].gesture, undefined);
  assert.equal(cuts[2].actingCue, undefined);
  assert.equal(mid.start, 3);
  assert.ok(nuance(mid, 0.94, false, 0).wink > 0.9);
  assert.ok(handFrame(handPlan(mid, 1), mid, 1, 1, 0.5).lift > 0.9);
});
test("A GLB uses its mapped bones, action clips and independent facial shapes", () => {
  const c = discoverRig({
    scene: {
      traverse: (fn) =>
        ["mixamorig:Head", "mixamorig:Hips"].forEach((name) =>
          fn({ isBone: true, name }),
        ),
    },
    animations: [{ name: "Rig|Walking" }],
  });
  assert.equal(c.animations.Walk, "Rig|Walking");
  const mesh = {
    morphTargetDictionary: {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 1,
      jawOpen: 2,
      mouthSmileLeft: 3,
      mouthPucker: 4,
    },
    morphTargetInfluences: [0, 0, 0, 0, 0],
  };
  const s = {
    ...shot,
    mood: "Happy",
    actingCue: "wink",
    mouthCues: [
      [3, 4, "F"],
      [4, 5, "X"],
    ],
  };
  const drive = faceDriver([mesh], c, s);
  function show(t) {
    drive(t, t / 2, speechPose(s, t, 0.9), performancePose(s, t, t / 2), 0);
    return [...mesh.morphTargetInfluences];
  }
  const first = show(0.88);
  assert.ok(
    first[0] > 0.8 &&
      first[1] === 0 &&
      first.slice(2).every((x) => x > 0 && x <= 1),
  );
  assert.equal(show(1.6)[4], 0);
  assert.deepEqual(show(0.88), first);
  assert.equal(speechPose({ ...s, offscreen: true }, 0.5, 1).volume, 0);
});
test("Face channels clamp, jaw sculpt affects lower contour, hair stays seekable", () => {
  const d = designFor({ design: { jaw: 400, height: NaN, expression: -1 } });
  assert.equal(d.jaw, 100);
  assert.equal(d.height, 0);
  assert.equal(d.expression, 25);
  const shape = faceProfile(
    [
      [-0.3, 0.3, 0.4],
      [0.1, 0.45, 0.44],
    ],
    d,
  );
  assert.ok(
    shape[0][1] > 0.32 &&
      Math.abs(shape[1][1] - 0.45) < 1e-6 &&
      Math.abs(shape[0][0] + 0.3) < 1e-6,
  );
  const pose = performancePose(shot, 0.5, 0.25);
  assert.ok(hairMotion(shot, 0.5, pose, { ...d, bounce: 0 }) === 0);
});
test("Two-link IK keeps the bend length with a collinear target and pole", () => {
  const a = new Vector3(),
    b = new Vector3(0, 1, 0);
  const elbow = joint(a, b, b, 0.6);
  assert.ok(
    Math.abs(elbow.distanceTo(a) - 0.6) < 1e-6 &&
      Math.abs(elbow.distanceTo(b) - 0.6) < 1e-6,
  );
});

test("GLB finger layers use local axes and leave baked animation alone", () => {
  const root = new Group();
  const bones = [];
  for (const [index, digit] of [
    "Index",
    "Middle",
    "Ring",
    "Pinky",
    "Thumb",
  ].entries()) {
    let parent = root;
    for (let i = 1; i < 4; i++) {
      const bone = new Bone();
      bone.name = "mixamorigLeftHand" + digit + i;
      bone.position.set(0.04, 0, i === 1 ? (2 - index) * 0.02 : 0);
      parent.add(bone);
      bones.push(bone);
      parent = bone;
    }
  }
  assert.equal(fingerBindings(root).length, 15);
  const draw = importedFingers(
    root,
    { ...shot, gesture: "Point" },
    { tracks: [{ name: bones[3].name + ".quaternion" }] },
  );
  draw(0.84, 0.42);
  const pose = bones[4].quaternion.clone();
  assert.ok(Math.abs(pose.z) > 0.2);
  assert.equal(bones[3].quaternion.w, 1);
  draw(0.02, 0.01);
  draw(0.84, 0.42);
  assert.ok(bones[4].quaternion.equals(pose));
});
test("A cut through a hand signal keeps both motion envelopes", () => {
  const s = addRange(shot, 3.2, 4.8, { gesture: "Two", actingCue: "nod" });
  const cuts = expandShots([addRange(s, 3.5, 4, { lens: "Medium" })]);
  for (const c of cuts.slice(1, -1)) {
    assert.deepEqual(c.gestureWindow, { start: 3.2, end: 4.8 });
    assert.deepEqual(c.actingWindow, c.gestureWindow);
  }
});
