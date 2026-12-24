import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { fitSkirt } from "../src/rig/fitSkirt.js";

test("Short skirt follows bent knees and returns deterministically on seek", () => {
  const geo = new T.BufferGeometry();
  const verts = [],
    ids = [],
    wt = [];
  for (const [y, z, joint] of [
    [1.13, 0.08, 0],
    [0.96, 0.115, 0],
    [0.56, 0.07, 1],
  ]) {
    for (const x of [-0.12, 0.12]) {
      verts.push(x, y, z);
      ids.push(joint, 0, 0, 0);
      wt.push(1, 0, 0, 0);
    }
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(wt, 4));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(ids, 4));
  const o = new T.SkinnedMesh(geo),
    hip = new T.Bone(),
    knee = new T.Bone();
  knee.name = "knee";
  knee.position.y = 0.56;
  hip.add(knee);
  o.add(hip);
  o.bind(new T.Skeleton([hip, knee]));
  const update = fitSkirt(
    o,
    { bones: { leftLowerLeg: "knee" }, shirtTint: "#331122", trim: "#555555" },
    1.13,
    0.35,
    0,
  );
  function pose(y, z) {
    knee.position.set(0, y, z);
    o.updateMatrixWorld(true);
    update();
    return Array.from(
      o.getObjectByName("Tailored hem").geometry.attributes.position.array,
    );
  }
  const stand = pose(0.56, 0);
  const sit = pose(0.865, 0.455);
  assert.ok(sit.every(Number.isFinite));
  assert.ok(sit.filter((_, i) => i % 3 === 2).some((z) => z > 0.55));
  assert.deepEqual(stand, pose(0.56, 0));
});
