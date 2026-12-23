import { Vector3, Quaternion } from "three";
const p = (n) => n.getWorldPosition(new Vector3());
function aim(node, child, goal) {
  const at = p(node),
    parent = node.parent.getWorldQuaternion(new Quaternion());
  const world = new Quaternion().setFromUnitVectors(
    p(child).sub(at).normalize(),
    goal.clone().sub(at).normalize(),
  );
  node.quaternion.premultiply(
    parent.clone().invert().multiply(world).multiply(parent),
  );
}
export function reach(upper, lower, hand, goal, pole) {
  const base = p(upper),
    elbow = p(lower),
    axis = goal.clone().sub(base);
  const a = base.distanceTo(elbow),
    b = elbow.distanceTo(p(hand));
  if (Math.min(a, b, axis.length()) < 1e-5) return;
  const d = Math.min(a + b, Math.max(Math.abs(a - b) + 1e-6, axis.length()));
  axis.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  aim(
    upper,
    lower,
    base
      .addScaledVector(axis, along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along))),
  );
  aim(lower, hand, goal);
}
