import { tracks } from "./motionTracks.js";
import { Vector3 } from "three";
export const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
// KinemIQ tracks supply weight transfer and wrist timing. The foot clock
// stays analytic so a different leg length never changes planted contacts.
export function sampleMotion(action, phase) {
  const rows = tracks[action];
  if (!rows) return null;
  const index = Math.min(1, Math.max(0, phase)) * (rows.length - 1);
  const i = Math.floor(index),
    w = index - i;
  return rows[i].map((v, j) => (v + ((rows[i + 1]?.[j] ?? v) - v) * w) / 1000);
}
export function seated(s, u = 0.5) {
  const a = s.action;
  if (a === "Take seat" || a === "Get up") {
    const track = tracks[a],
      first = track[0][0],
      last = track.at(-1)[0];
    const progress = Math.max(
      0,
      Math.min(1, (sampleMotion(a, u)[0] * 1000 - first) / (last - first)),
    );
    const transfer = 0.68 * progress + 0.32 * ease((u - 0.09) / 0.79);
    return a === "Take seat" ? transfer : 1 - transfer;
  }
  if (["Walk", "Run", "Dance", "Stand", "Open door", "Close door"].includes(a))
    return 0;
  if (["Sit", "Drive", "Ride", "Drink", "Type", "Read"].includes(a)) return 1;
  if (s.context?.posture) return Number(s.context.posture === "Sit");
  return Number(
    ["Cafe", "Library", "Restaurant", "Office", "Classroom"].includes(s.place),
  );
}
// The body retreats this far onto the chair while the shoes stay put.
export const seatedReach = 0.39;
const TAU = Math.PI * 2;
// World travel and the foot trajectory share a single phase. In stance a foot
// retreats exactly as far in local Z as the pelvis advances in world space.
export function gait(action, t, seat = 0) {
  const run = action === "Run",
    moving = run || action === "Walk";
  const stride = run ? 1.74 : 1.01,
    period = run ? 0.68 : 1.07,
    duty = run ? 0.375 : 0.608;
  const phase = t / period,
    cycle = TAU * phase;
  const bob = run
    ? 0.865 - 0.071 * Math.cos(2 * cycle - duty * TAU)
    : 0.915 - 0.024 * Math.sin(2 * cycle + 0.45);
  const sample = moving ? sampleMotion(action, (phase + 0.5) % 1) : null;
  const height = moving
    ? bob * 0.72 + (run ? 0.854 + (sample[0] - 0.855) * 0.61 : sample[0]) * 0.28
    : 0.941 - 0.3 * seat;
  return {
    moving,
    run,
    sample,
    travel: moving ? phase * stride : 0,
    height,
    shift: moving ? -0.034 * Math.sin(cycle) : 0,
    twist: moving
      ? Math.cos(cycle - 0.34) * (run ? 0.28 : 0.148) + sample[2] * 0.48
      : 0,
    foot(side) {
      const p = (phase + (side > 0 ? 0.5 : 0)) % 1;
      const swing = p >= duty;
      const f = (p - duty) / (1 - duty);
      const arc = swing ? Math.sin(Math.PI * f) : 0;
      const z = swing
        ? stride * duty * (ease(f) - 0.5) -
          (run ? 0.157 : 0.035) * Math.sin(TAU * f)
        : stride * (duty / 2 - p);
      const angle = swing ? arc * ((run ? 1.24 : 0.55) - f * 0.95) : 0;
      return {
        lift: moving
          ? arc * (run ? 0.373 : 0.116) + Math.abs(Math.sin(angle)) * 0.13
          : 0,
        z: moving ? z : seat * seatedReach + 0.034 * side,
        angle: moving ? angle : 0,
        arm: moving ? -Math.cos(TAU * p + 0.028) : 0,
      };
    },
  };
}
// Analytic two-link solve with an explicit knee or elbow bend direction.
export function joint(a, b, pole, length) {
  const dir = b.clone().sub(a);
  const mid = a.clone().lerp(b, 0.5);
  const normal = pole
    .clone()
    .addScaledVector(dir, -pole.dot(dir) / Math.max(0.0001, dir.lengthSq()))
    .normalize();
  return mid.addScaledVector(
    normal,
    Math.sqrt(Math.max(0.00001, length * length - dir.lengthSq() / 4)),
  );
}
export function leg(g, q) {
  const p = g.foot(q);
  const hip = new Vector3(q * 0.147 + g.shift, g.height, 0);
  const ankle = new Vector3(q * 0.159, 0.093 + p.lift, p.z);
  const knee = joint(hip, ankle, new Vector3(q * 0.085, 0, 1), 0.446);
  return { hip, ankle, knee, angle: p.angle };
}
