import { Vector3, Quaternion } from "three";
import { handPlan, handFrame } from "./hands.js";
const digits = ["index", "middle", "ring", "pinky", "thumb"];
function identify(name) {
  const key = name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^mixamorig\d*/, "")
    .replace(/^jbip/, "")
    .replace(/little/, "pinky");
  const a = key.match(
    /^(left|right|l|r)(?:hand)?(index|middle|ring|pinky|thumb)0?([123])$/,
  );
  const b = key.match(/^(index|middle|ring|pinky|thumb)0?([123])(l|r)$/);
  if (!a && !b) return;
  const [, side, finger, number] = a || [null, b[3], b[1], b[2]];
  return {
    q: side[0] === "l" ? 1 : -1,
    index: digits.indexOf(finger) * 3 + Number(number) - 1,
  };
}
// Bind flexion axes in each phalanx's own coordinate system from the actual
// knuckle fan. Skip incomplete skeletons with ambiguous local axes.
export function fingerBindings(root) {
  const hands = new Map([
    [1, []],
    [-1, []],
  ]);
  root.updateWorldMatrix(true, true);
  root.traverse((bone) => {
    if (!bone.isBone) return;
    const slot = identify(bone.name);
    if (slot) hands.get(slot.q)[slot.index] = bone;
  });
  const bound = [];
  const pos = (bone) => bone.getWorldPosition(new Vector3());
  for (const [q, bones] of hands) {
    if (!bones[0] || !bones[9] || !bones[3] || !bones[5]) continue;
    const across = pos(bones[0]).sub(pos(bones[9])).normalize();
    const along = pos(bones[5]).sub(pos(bones[3])).normalize();
    const palm = new Vector3().crossVectors(along, across).multiplyScalar(q);
    if (palm.lengthSq() < 0.25) continue;
    palm.normalize();
    bones.forEach((bone, index) => {
      const next = index % 3 < 2 ? bones[index + 1] : null;
      const direction = next
        ? pos(next).sub(pos(bone))
        : pos(bone).sub(pos(bone.parent));
      const bend = direction
        .normalize()
        .cross(index >= 12 ? across.clone().negate() : palm);
      if (bend.lengthSq() < 0.01) return;
      const inv = bone.getWorldQuaternion(new Quaternion()).invert();
      bound.push({
        bone,
        index,
        q,
        base: bone.quaternion.clone(),
        axis: bend.normalize().applyQuaternion(inv),
      });
    });
  }
  return bound;
}
export function importedFingers(root, s, clip) {
  const bindings = fingerBindings(root).filter(
    ({ bone }) =>
      !clip?.tracks.some((track) => track.name === bone.name + ".quaternion"),
  );
  const plans = new Map([
    [-1, handPlan(s, -1)],
    [1, handPlan(s, 1)],
  ]);
  const delta = new Quaternion();
  return (t, u) => {
    if (!bindings.length) return;
    const poses = new Map();
    for (const [q, plan] of plans)
      poses.set(q, handFrame(plan, s, q, t, u).pose);
    for (const { bone, index, q, base, axis } of bindings) {
      const curl = poses.get(q)[index];
      bone.quaternion
        .copy(base)
        .multiply(
          delta.setFromAxisAngle(
            axis,
            Math.max(-0.13, Math.min(1.36, curl)) * (index >= 12 ? 0.45 : 0.88),
          ),
        );
    }
  };
}
