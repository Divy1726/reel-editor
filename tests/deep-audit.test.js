import test from "node:test";
import assert from "node:assert/strict";
import { Group, Bone, PerspectiveCamera, Vector3 } from "three";
import { renderKey } from "../src/shotRecipe.js";
import {
  firstFrame,
  styledClip,
  trimReview,
  videoSource,
} from "../src/patchFrames.js";
import { checkSequence } from "../src/acting.js";
test("Track across two cuts keeps the action clock and the same world-space center", () => {
  const a = {
    action: "Walk",
    actor: "Boy",
    place: "Hallway",
    lens: "Track",
    start: 0,
    end: 1,
  };
  const [b, c, d] = checkSequence([
    a,
    { ...a, start: 1, end: 3 },
    { ...a, place: "Office", start: 3, end: 4 },
  ]);
  assert.ok(b.travelCenter > 0);
  assert.equal(c.travelCenter, b.travelCenter);
  assert.equal(c.strideOffset, 1);
  assert.equal(d.travelCenter, undefined);
});
import { direction } from "../src/direction.js";
import { plan, canOverlap } from "../ai/policy.mjs";
import { frameGuard } from "../src/frameCheck.js";
import { addRange, expandShots } from "../src/productionPlan.js";
import { subtitleFile } from "../src/model.js";
import { lessonFor } from "../src/lesson.js";
test("Silent diagrams respect individual spoken lines", () => {
  const brief = "Diagram: wave\nDiagram 2: map | Input -> Output";
  assert.equal(lessonFor(brief, 0).kind, "wave");
  assert.deepEqual(lessonFor(brief, 1).labels, ["Input", "Output"]);
  assert.equal(lessonFor("He waves at the map", 0), undefined);
});
import { choices, instructions } from "../src/story.js";
import { accents, accentBuffer } from "../src/accents.js";
import { bindBody } from "../src/rig/bindBody.js";
test("Reveal keys include the foreground partner and solo keys ignore it", () => {
  const key = (lens, Girl) =>
    renderKey(
      1,
      4,
      [],
      { actor: "Boy", lens, focus: "Performance" },
      { Boy: "boy", Girl },
      {},
    );
  assert.notEqual(key("Reveal", "a"), key("Reveal", "b"));
  assert.equal(key("Wide", "a"), key("Wide", "b"));
});
test("Nested mood change preserves the run interval", () => {
  const shot = addRange(
    addRange({ start: 0, end: 4, action: "Walk" }, 1, 3, { action: "Run" }),
    2,
    2.5,
    { mood: "Happy" },
  );
  const cuts = expandShots([shot]).filter((c) => c.action === "Run");
  assert.equal(cuts.length, 3);
  for (const c of cuts) assert.deepEqual(c.motionWindow, { start: 1, end: 3 });
});
test("Camera fixes invalid depth on both sides of the frustum", () => {
  for (const z of [1, -0.01, -100, 0, -4]) {
    const camera = new PerspectiveCamera(45, 0.56, 0.05, 50),
      root = new Group(),
      head = new Group();
    root.add(head);
    head.position.z = z;
    root.userData.faceAnchor = head;
    const guard = frameGuard();
    guard.check(camera, [{ root }], 0, false);
    const v = head.getWorldPosition(new Vector3()).project(camera);
    assert.ok(Math.abs(v.z) < 1);
    assert.equal(guard.measurements.reframed, z === -4 ? 0 : 1);
  }
});
test("Explicit moves win, Auto consults the shot note", () => {
  for (const [cameraMove, expected] of [
    ["Auto", "Push in"],
    ["Steady", "Steady"],
  ])
    assert.equal(
      direction({ note: "Camera push in", cameraMove }).cameraMove,
      expected,
    );
});
test("SRT, trim, split, audio ranges and source frames share the edit time", () => {
  const c = {
    id: "c",
    track: "text",
    start: 1,
    end: 5,
    text: "Original",
    reviewStyles: [{ from: 2, to: 3, set: { text: "Corrected" }, clear: [] }],
    reviewLevels: [{ from: 1.5, to: 3, factor: 0 }],
    renders: [{ id: "r", first: 60, last: 90 }],
  };
  const right = { ...trimReview(c, 3, 5), offset: 2, id: "r" };
  const left = trimReview(c, 1, 3);
  assert.equal(styledClip(right, 3.5).text, "Corrected");
  assert.equal(videoSource(right, 3.5).id, "r");
  assert.deepEqual(right.reviewLevels, [{ from: 0, to: 1, factor: 0 }]);
  assert.deepEqual(left.reviewLevels, [{ from: 1.5, to: 2, factor: 0 }]);
  for (const clips of [[c], [left, right]])
    assert.match(subtitleFile({ clips }), /03,000 --> 00:00:04,000\nCorrected/);
  for (const rate of [30, 60])
    assert.equal(firstFrame(0.100000000000001, rate), rate / 10);
});
test("Unknown GPU readings block offload and overlap", () => {
  const hw = {
    available: 18000,
    ac: true,
    cpu: 20,
    cores: 8,
    index: 0,
    installed: true,
  };
  for (const missing of ["temp", "load", "free"])
    for (const value of [null, undefined, NaN]) {
      const sample = {
        ...hw,
        gpu: { free: 3000, temp: 52, load: 10, [missing]: value },
      };
      assert.equal(plan(sample, "auto", "director", 4).layers, 0);
      assert.equal(canOverlap(sample, "max"), false);
    }
});
test("Every new SFX tag produces a distinct bounded repeatable wave", () => {
  const seen = new Set();
  for (const name of accents) {
    assert.equal(instructions("SFX: " + name).sound, name);
    const a = accentBuffer(name, 24000);
    assert.deepEqual(a, accentBuffer(name, 24000));
    assert.ok(a.every((x) => Math.abs(x) < 0.16));
    assert.ok(a.some((x) => Math.abs(x) > 0.03));
    seen.add(a.reduce((x, y) => x + y * y, 0));
  }
  assert.equal(seen.size, accents.length);
});
test("Mapped GLB chains remain finite and seekable across every action", () => {
  for (const action of choices.action) {
    const root = new Group(),
      model = new Group();
    root.add(model);
    function bone(parent, name, x, y) {
      const node = new Bone();
      node.name = name;
      node.position.set(x, y, 0);
      parent.add(node);
      return node;
    }
    const hips = bone(model, "Hips", 0, 1.2);
    bone(hips, "Head", 0, 1);
    for (const side of ["Left", "Right"]) {
      const q = side === "Left" ? 1 : -1;
      const a = bone(hips, side + "Arm", q * 0.25, 0.68),
        b = bone(a, side + "ForeArm", q * 0.45, 0);
      bone(b, side + "Hand", q * 0.4, 0);
      const leg = bone(hips, side + "UpLeg", q * 0.17, 0),
        shin = bone(leg, side + "Leg", 0, -0.55);
      bone(shin, side + "Foot", 0, -0.55);
    }
    const pose = bindBody(
      {
        phone: (r) => {
          const o = new Group();
          r.add(o);
          return o;
        },
      },
      model,
      root,
      { bones: {} },
      { action, start: 0, end: 2, actor: "Boy", mood: "Calm" },
    );
    assert.equal(root.userData.feet.length, 2);
    const sample = (t) => {
      pose(t, t / 2, true);
      root.updateMatrixWorld(true);
      let all = [];
      root.traverse((n) => all.push(...n.matrixWorld.elements));
      assert.ok(all.every(Number.isFinite), action);
      return all;
    };
    const before = sample(0.61);
    sample(1.2);
    assert.deepEqual(sample(0.61), before, action);
  }
});
