import { Matrix4, Quaternion, Vector3 } from "three";
import { reach } from "./reach.js";

const pos = (b) => b.getWorldPosition(new Vector3());
function basis(x, y) {
  const z = x.clone().cross(y).normalize();
  x.normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x, z.clone().cross(x), z),
  );
}
function orient(b, q) {
  b.quaternion.copy(
    b.parent.getWorldQuaternion(new Quaternion()).invert().multiply(q),
  );
}
// Calibrate the wrist from the knuckle fan, independent of bone roll.
// All distances below are in the normalized 2.65-unit actor space.
export function phoneGrip(root, phone, arm, bones, call) {
  if (
    !phone ||
    !arm?.every(Boolean) ||
    arm.length !== 3 ||
    Array.from({ length: 12 }, (_, i) => bones[i]).some((b) => !b)
  )
    return;
  const [upper, lower, wrist] = arm;
  const knuckles = () => pos(bones[3]).lerp(pos(bones[6]), 0.5);
  const along = knuckles().sub(pos(wrist)),
    across = pos(bones[0]).sub(pos(bones[9]));
  if (
    along.length() < 0.02 ||
    across.length() < 0.015 ||
    along.clone().cross(across).length() < 0.0001
  )
    return;
  root.userData.phoneContact = {
    phone,
    call,
    thumb: bones[14],
    pads: [bones[2], bones[5], bones[8], bones[11]],
  };
  const bind = basis(along, across)
    .invert()
    .multiply(wrist.getWorldQuaternion(new Quaternion()));
  const local = wrist.worldToLocal(knuckles());
  const target = call
    ? basis(new Vector3(0.31, 0.95, 0.12), new Vector3(-0.98, 0.31, 0))
    : basis(new Vector3(0.7, 0.61, 0.49), new Vector3(-0.65, 0.76, 0));
  const rest = arm.map((b) => b.quaternion.clone());
  const ends = bones.map((b, i) =>
    b && i % 3 === 2
      ? b.worldToLocal(pos(b).multiplyScalar(2).sub(pos(b.parent)))
      : null,
  );
  return (t) => {
    arm.forEach((b, i) => b.quaternion.copy(rest[i]));
    const rotation = phone.getWorldQuaternion(new Quaternion());
    const world = rotation.clone().multiply(target).multiply(bind);
    const point = (x, y, z) =>
      new Vector3(x, y, z).applyQuaternion(rotation).add(pos(phone));
    const goal = point(
      call ? -0.016 : -0.077,
      call ? -0.058 : -0.038,
      call ? 0.035 : 0.036,
    ).sub(
      local
        .clone()
        .multiply(wrist.getWorldScale(new Vector3()))
        .applyQuaternion(world),
    );
    reach(
      upper,
      lower,
      wrist,
      goal,
      new Vector3(-0.39, -1, call ? 0.36 : -0.24).applyQuaternion(
        root.getWorldQuaternion(new Quaternion()),
      ),
    );
    orient(wrist, world);
    for (let i = 0; i < 15; i++) {
      const b = bones[i];
      if (!b) continue;
      const j = i % 3,
        k = Math.floor(i / 3);
      const tip =
        j === 2
          ? b.localToWorld(ends[i].clone())
          : bones[i + 1] && pos(bones[i + 1]);
      if (!tip) continue;
      const current = pos(b);
      const rel = current
        .clone()
        .sub(pos(phone))
        .applyQuaternion(rotation.clone().invert());
      const depth = (j === 0 ? 0.031 : 0.025) - rel.z;
      const curl = !call && j === 2 && rel.x > 0.036;
      const direction =
        k === 4
          ? point(
              -0.046 + j * 0.021,
              -0.008 + 0.014 * Math.sin(t * 3),
              -0.035,
            ).sub(current)
          : new Vector3(
              call ? 0.014 + (k - 1) * 0.003 : 0.054,
              call ? 0.055 : 0.01 - k * 0.006 + (1 - j) * 0.012,
              curl ? -0.033 : Math.max(-0.028, Math.min(0.023, depth * 1.17)),
            ).applyQuaternion(rotation);
      const turn = new Quaternion().setFromUnitVectors(
        tip.sub(current).normalize(),
        direction.normalize(),
      );
      orient(b, turn.multiply(b.getWorldQuaternion(new Quaternion())));
    }
  };
}
