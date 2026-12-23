import { Vector3, Quaternion, AnimationMixer, LoopOnce } from "three";
import { discoverRig } from "./facial.js";
import { strideTime } from "../gait.js";

// Joint directions in the source actor frame, independent of rest axes,
// character scale and bone lengths. Root translation stays on the scene clock.
const segments = ["left", "right"].flatMap((side) =>
  [
    ["UpperArm", "LowerArm"],
    ["LowerArm", "Hand"],
    ["UpperLeg", "LowerLeg"],
    ["LowerLeg", "Foot"],
  ].map((pair) => pair.map((n) => side + n)),
);
const position = (n) => n.getWorldPosition(new Vector3());
export function bakeMotion(asset, name, signal) {
  const clip = asset.animations.find((a) => a.name === name);
  if (!clip || !(clip.duration > 0 && clip.duration <= 20))
    throw Error("Choose a motion under 20 seconds.");
  const { bones } = discoverRig(asset);
  const nodes = segments.map((pair) =>
    pair.map((n) => asset.scene.getObjectByName(bones[n])),
  );
  if (nodes.flat().some((n) => !n?.isBone))
    throw Error("Choose a humanoid with both arms and legs.");
  const frames = Math.ceil(clip.duration * 30) + 1;
  const samples = new Float32Array(frames * segments.length * 3);
  const mixer = new AnimationMixer(asset.scene);
  const action = mixer.clipAction(clip);
  action.clampWhenFinished = true;
  action.setLoop(LoopOnce, 1);
  action.play();
  try {
    for (let i = 0; i < frames; i++) {
      signal?.throwIfAborted();
      mixer.setTime((i * clip.duration) / (frames - 1));
      asset.scene.updateMatrixWorld(true);
      for (const [j, [parent, child]] of nodes.entries()) {
        const v = position(child).sub(position(parent));
        if (!Number.isFinite(v.lengthSq()) || v.lengthSq() < 1e-10)
          throw Error("Invalid motion skeleton.");
        v.normalize().toArray(samples, (i * segments.length + j) * 3);
      }
    }
    return { version: 1, name, frames, duration: clip.duration, samples };
  } finally {
    mixer.stopAllAction();
    mixer.uncacheRoot(asset.scene);
  }
}
export function motionFor(s) {
  const clip = s.motionByRole?.[s.side];
  return clip &&
    clip.weight !== 0 &&
    clip.action === s.action &&
    !s.passive &&
    !s.insert
    ? clip
    : null;
}
export function transferDriver(s, node, root) {
  const clip = motionFor(s);
  if (!clip) return null;
  const pairs = segments.map((pair) => pair.map(node));
  if (pairs.flat().some((b) => !b)) return null;
  const { frames, duration, samples } = clip;
  if (
    clip.version !== 1 ||
    samples?.length !== frames * 24 ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    frames < 2
  )
    return null;
  const base = pairs.map(([joint]) => joint.quaternion.clone());
  const walking = ["Walk", "Run", "Sprint"].includes(s.action);
  return (t, u) => {
    const time = walking ? strideTime(s, t) : t;
    const phase = clip.loop
      ? (time % duration) / duration
      : Math.min(1, Math.max(0, u));
    const f = phase * (frames - 1),
      i = Math.min(frames - 2, Math.floor(f));
    const orient = root.getWorldQuaternion(new Quaternion());
    for (const [j, [joint, child]] of pairs.entries()) {
      if (clip.upperOnly && j % 4 >= 2) continue;
      const at = i * 24 + j * 3;
      const goal = new Vector3()
        .fromArray(samples, at)
        .lerp(new Vector3().fromArray(samples, at + 24), f - i)
        .normalize()
        .applyQuaternion(orient);
      const from = joint.quaternion.clone();
      joint.quaternion.copy(base[j]);
      const current = position(child).sub(position(joint)).normalize();
      const world = new Quaternion().setFromUnitVectors(current, goal);
      const parent = joint.parent.getWorldQuaternion(new Quaternion());
      const change = parent.clone().invert().multiply(world).multiply(parent);
      joint.quaternion
        .premultiply(change)
        .slerp(from, 1 - Math.min(1, Math.max(0, clip.weight ?? 1)));
    }
  };
}
