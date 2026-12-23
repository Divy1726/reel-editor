import test from "node:test";
import assert from "node:assert/strict";
import { foxMotion } from "../src/animal.js";
import { discoverRig } from "../src/rig/facial.js";
import { validateLayout } from "../src/rig/layout.js";
import { wear } from "../src/wardrobe.js";
import { renderKey } from "../src/shotRecipe.js";

test("Imported clips choose stable seating and forward leg cycles", () => {
  const scene = {
    traverse: (cb) =>
      ["hips", "head"].forEach((name) => cb({ name, isBone: true })),
  };
  const animations = [
    "Sit_Chair_Down",
    "Sit_Chair_Idle",
    "Sit_Chair_StandUp",
    "Walking_Backwards",
    "Walking_A",
    "Running_Strafe_Right",
    "Running_A",
    "Jump_Land",
    "Jump_Full_Short",
  ].map((name) => ({ name }));
  const motion = discoverRig({ scene, animations }).animations;
  assert.equal(motion.Sit, "Sit_Chair_Idle");
  assert.equal(motion["Take seat"], "Sit_Chair_Down");
  assert.equal(motion["Get up"], "Sit_Chair_StandUp");
  assert.equal(motion.Walk, "Walking_A");
  assert.equal(motion.Run, "Running_A");
  assert.equal(motion.Jump, "Jump_Full_Short");
});
test("Fox uses shot time, can seek and refuses humanoid clips", () => {
  for (const name of ["Run", "Survey", "Walk"]) {
    const first = foxMotion(name, 0.5, 2);
    foxMotion(name, 1, 2);
    assert.deepEqual(first, foxMotion(name, 0.5, 2));
    assert.ok(Number.isFinite(first.time));
  }
  assert.throws(() => foxMotion("Sit", 1, 2), /Fox/);
});
test("Reject out-of-bounds mesh access and cyclical bone chains", () => {
  const v = new DataView(new ArrayBuffer(76));
  v.setUint32(24, 0x004e4942, true);
  const data = {
    buffers: [{ byteLength: 48 }],
    bufferViews: [{ buffer: 0, byteLength: 48 }],
    accessors: [
      { bufferView: 0, type: "VEC3", componentType: 5126, count: 3 },
      {
        bufferView: 0,
        byteOffset: 36,
        type: "SCALAR",
        componentType: 5123,
        count: 3,
      },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
  };
  validateLayout(data, v);
  v.setUint16(64, 3, true);
  assert.throws(() => validateLayout(data, v));
  v.setUint16(64, 2, true);
  assert.throws(() =>
    validateLayout(
      { ...data, nodes: [{ children: [1] }, { children: [0] }] },
      v,
    ),
  );
  assert.throws(() => validateLayout({ ...data, skins: [{ joints: [5] }] }, v));
});
test("Shared actor tint and scene recasts are independent", () => {
  const def = { id: "a", plainShirt: true, model: new ArrayBuffer(1) };
  const left = wear(def, { color: "#123456" }, "Boy"),
    right = wear(def, { color: "#aaabbb" }, "Girl");
  assert.notEqual(left.shirtTint, right.shirtTint);
  assert.equal(def.shirtTint, undefined);
  const key = (roleCast) =>
    renderKey(
      0,
      30,
      [],
      { actor: "Boy", focus: "Performance", roleCast },
      { Boy: def },
      {},
    );
  assert.notEqual(key({ Boy: left }), key({ Boy: right }));
});
