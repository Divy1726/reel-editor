import test from "node:test";
import { checkAvatarBudget } from "../src/rig/avatarBudget.js";
test("VRM texture checks reject excessive decoded size before loading", () => {
  const view = new DataView(new ArrayBuffer(52));
  view.setUint32(24, 0x004e4942, true);
  view.setUint32(28, 0x89504e47);
  view.setUint32(40, 0x49484452);
  const spec = {
    images: [{ bufferView: 0 }],
    bufferViews: [{ buffer: 0, byteLength: 24 }],
  };
  view.setUint32(44, 2048);
  view.setUint32(48, 2048);
  checkAvatarBudget(spec, view);
  view.setUint32(48, 8192);
  assert.throws(() => checkAvatarBudget(spec, view), /4096/);
  view.setUint32(48, 4096);
  assert.throws(
    () =>
      checkAvatarBudget(
        { ...spec, images: Array(3).fill({ bufferView: 0 }) },
        view,
      ),
    /combined/,
  );
});
import assert from "node:assert/strict";
import { Group, Vector3, Matrix4, Mesh, MeshBasicMaterial } from "three";
import { phoneContact, clayHand, gestures } from "../src/rig/hands.js";
import { parseStory, instructions } from "../src/story.js";
import { performancePose, speechPose } from "../src/acting.js";
import { renderKey, combineReports, shotManifest } from "../src/shotRecipe.js";
import { direction, cameraPath } from "../src/direction.js";
import { addRange, expandShots } from "../src/productionPlan.js";
const k = { ball: () => new Mesh(undefined, new MeshBasicMaterial()) };
test("silent timed notes direct the shot without treating spoken lines as instructions", () => {
  const s = {
    text: "Look at the camera",
    timing: {
      notes:
        "No push in. Slow arc left, looks down at his phone. Understated acting.",
    },
  };
  assert.deepEqual(direction(s), {
    cameraMove: "Arc left",
    gazeTarget: "Phone",
    energy: "Subtle",
  });
  assert.equal(
    direction({ ...s, direction: "Move: Steady" }).cameraMove,
    "Steady",
  );
  assert.equal(
    direction({ text: "He looks into the camera." }).gazeTarget,
    "Auto",
  );
  assert.equal(
    direction({ note: "Do not look at her. Never push in." }).cameraMove,
    "Auto",
  );
});
const shot = {
  start: 0,
  end: 3,
  actor: "Boy",
  who: "Girl",
  side: "Boy",
  place: "Cafe",
  action: "Call",
  mood: "Nervous",
  focus: "Performance",
  text: "Hello",
  offscreen: true,
};
function centers(hand) {
  const digits = hand.getObjectByName("Phalanges");
  assert.equal(digits.count, 15);
  return Array.from({ length: digits.count }, (_, i) => {
    const matrix = new Matrix4();
    digits.getMatrixAt(i, matrix);
    return new Vector3().setFromMatrixPosition(matrix);
  });
}
test("rotating phones retain a fitted grip, including the opposite thumb", () => {
  for (const action of ["Call", "Check phone", "Selfie", "Hide phone"]) {
    const hand = new Group(),
      phone = new Group(),
      controller = clayHand(k, hand, "", -1, { ...shot, action });
    for (const yaw of [-2, -0.3, 0.4, -1.5]) {
      phone.position.set(0.4, 2, 0.7);
      phone.rotation.set(0.2, yaw, -0.4);
      phoneContact(hand.position, phone);
      controller.prepare(1, 0.33, null);
      controller.fit(hand.position, new Vector3(), phone);
      const samples = centers(hand).map((v) =>
        phone.worldToLocal(hand.localToWorld(v)),
      );
      for (let i = 0; i < 4; i++) {
        assert.ok(samples[i * 3].z > 0.052);
        assert.ok(samples[i * 3 + 2].x > 0.14);
        assert.ok(samples[i * 3 + 2].z < 0.018);
        if (i) assert.ok(samples[i * 3].y < samples[i * 3 - 3].y);
      }
      assert.ok(samples[14].x < -0.13);
    }
  }
});
test("hand flexion points into the palm on both sides and survives reverse seeks", () => {
  for (const q of [-1, 1]) {
    const hand = new Group(),
      goal = new Vector3(q * 0.37, 1.2, 0.5);
    const controller = clayHand(k, hand, "", q, { ...shot, action: "Drive" });
    for (const t of [0.7, 2, 0.1]) {
      controller.prepare(t, t / 3, goal);
      controller.fit(goal, new Vector3());
      const v = centers(hand);
      for (let i = 0; i < 12; i += 3) {
        assert.ok(v[i + 2].z < v[i + 1].z && v[i + 1].z < v[i].z);
      }
      assert.ok(q * v[12].x > 0);
    }
  }
  for (const gesture of gestures) {
    const hand = new Group(),
      controller = clayHand(k, hand, "", 1, { ...shot, gesture });
    function frame(t) {
      const goal = new Vector3(0.3, 1, 0.5);
      controller.prepare(t, t / 3, goal);
      controller.fit(goal, new Vector3(0.46, 0.74, 0.25));
      return [...hand.quaternion, ...centers(hand).flatMap((v) => v.toArray())];
    }
    const a = frame(0.75);
    frame(2.5);
    assert.ok(a.every(Number.isFinite));
    assert.deepEqual(frame(0.75), a);
  }
});
test("scene controls do not replace cast, change dialogue or move a listener's lips", () => {
  const line = parseStory(
    "[hook]\n[scene: Boy | Cafe | Call | Close | Gaze: Partner | Move: Arc right | Energy: Subtle]\n[girl]\nStill there?\n[/hook]",
  ).lines[0];
  const opts = direction(line);
  assert.equal(line.text, "Still there?");
  assert.deepEqual(opts, {
    cameraMove: "Arc right",
    gazeTarget: "Partner",
    energy: "Subtle",
  });
  assert.equal(instructions(line.direction).action, "Call");
  const scene = { ...shot, ...opts };
  assert.equal(speechPose(scene, 0.5, 1).volume, 0);
  assert.ok(performancePose(scene, 0.5, 0.2).gaze > 0);
  assert.ok(cameraPath(scene, 0).yaw < cameraPath(scene, 3).yaw);
  assert.equal(
    direction({ ...line, cameraMove: "Steady" }).cameraMove,
    "Steady",
  );
});
test("cache changes for avatar, body, custom world, quality or clip, independent of prior metrics", () => {
  const model = new ArrayBuffer(8);
  const key = (s = {}, c = { model }, w = 720) =>
    renderKey(0, 30, [0, 0.5], { ...shot, ...s }, { Boy: c }, { width: w });
  assert.equal(key(), key({ metrics: { frames: 30 } }));
  for (const other of [
    key({}, { model: new ArrayBuffer(8) }),
    key({}, { model, style: "bun" }),
    key({ customWorld: { mesh: model } }),
    key({}, undefined, 1080),
  ])
    assert.notEqual(key(), other);
  assert.notEqual(
    key({ insert: { file: new Blob() } }),
    key({ insert: { file: new Blob() } }),
  );
});
test("cuts keep local media time, camera windows and worst contact metrics, while plan omits assets", () => {
  const a = addRange(shot, 0.5, 2.5, {
    insert: { file: new File(["private"], "shot.mp4") },
    cameraMove: "Arc left",
  });
  const b = addRange(a, 1, 2, { energy: "Subtle" });
  const cuts = expandShots([b]);
  assert.equal(cuts[3].insertOffset, 1.5);
  assert.deepEqual(cuts[2].cameraWindow, { start: 0.5, end: 2.5 });
  const [r] = combineReports([b], cuts, [
    { frames: 4 },
    { frames: 5, slip: 0.02 },
    null,
    { frames: 10, external: 10 },
    { frames: 2, reframed: 2, grip: 0.1 },
  ]);
  assert.deepEqual(r, {
    frames: 21,
    external: 10,
    slip: 0.02,
    reframed: 2,
    grip: 0.1,
    spike: 0,
  });
  const plan = shotManifest(
    { look: "Clay", wardrobe: {}, environments: [] },
    { Boy: { id: "Boy", model: new ArrayBuffer(12) } },
    [b],
  );
  assert.equal(plan.shots[0].cuts[3].source.offset, 1.5);
  assert.ok(!JSON.stringify(plan).includes("private"));
});
