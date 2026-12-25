import { inCar } from "./vehicle.js";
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
  if (inCar(a)) return 1;
  if (a === "Enter car" || a === "Exit car")
    return ease((a === "Enter car" ? u : 1 - u) * 1.41 - 0.26);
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
  if (
    [
      "Walk",
      "Run",
      "Dance",
      "Stand",
      "Clap",
      "Cheer",
      "Reach",
      "Jump",
      "Lie down",
      "Hug",
      "Couple dance",
      "Pick up",
      "Crouch",
      "Hold hands",
      "Swim",
      "Sprint",
      "DJ",
      "Open door",
      "Close door",
    ].includes(a)
  )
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
export function pedal(side, t) {
  const phase = t * 5.8 + (side > 0 ? Math.PI : 0);
  return {
    lift: 0.209 + 0.131 * Math.sin(phase),
    z: 0.122 - 0.131 * Math.cos(phase),
    angle: 0,
    arm: 0,
  };
}
// The camera and both rigs must sample the same stride phase. Keep the
// real-time speech clock independent from changes in movement cadence.
export function strideTime(shot, t) {
  const rate = Math.min(1.5, Math.max(0.55, Number(shot.cadence) || 1));
  if (shot.action === "Walk" && shot.performance?.kind === "stop") {
    // Stop at double support, easing the last fraction of the step.
    const offset = shot.strideOffset || 0;
    const end = Math.max(
      0.535,
      Math.round((offset + (shot.end - shot.start) * 0.61 * rate) / 0.535) *
        0.535,
    );
    const time = offset + t * rate;
    const d = Math.max(0, Math.min(1, (time - end + 0.15) / 0.3));
    return time < end - 0.15 ? time : end - 0.15 * (1 - d) ** 2;
  }
  return (shot.strideOffset || 0) + t * rate;
}
export function gait(action, t, seat = 0, u = 0.5) {
  const sprint = action === "Sprint",
    run = action === "Run" || sprint,
    moving = run || action === "Walk";
  const stride = sprint ? 1.917 : run ? 1.74 : 1.01,
    period = sprint ? 0.538 : run ? 0.68 : 1.07,
    duty = run ? 0.375 : 0.608;
  const phase = t / period,
    cycle = TAU * phase;
  const bob = run
    ? 0.865 - 0.071 * Math.cos(2 * cycle - duty * TAU)
    : 0.915 - 0.024 * Math.sin(2 * cycle + 0.45);
  const sample = moving ? sampleMotion(action, (phase + 0.5) % 1) : null;
  const height =
    action === "Crouch"
      ? 0.535 + 0.017 * Math.sin(t * 4)
      : action === "Pick up"
        ? 0.941 - 0.408 * Math.sin(u * Math.PI)
        : action === "Jump"
          ? 0.941 -
            0.136 *
              (Math.exp(-(((u - 0.115) * 17) ** 2)) +
                Math.exp(-(((u - 0.84) * 17) ** 2)))
          : moving
            ? bob * 0.72 +
              (run ? 0.854 + (sample[0] - 0.855) * 0.61 : sample[0]) * 0.28
            : 0.941 - 0.3 * seat;
  return {
    moving,
    phase,
    run,
    sample,
    travel: moving ? phase * stride : 0,
    height,
    shift: moving ? -0.034 * Math.sin(cycle) : 0,
    twist: moving
      ? Math.cos(cycle - 0.34) * (run ? 0.28 : 0.148) + sample[2] * 0.48
      : 0,
    foot(side) {
      if (action === "Ride") return pedal(side, t);
      const p = (phase + (side > 0 ? 0.5 : 0)) % 1;
      const swing = p >= duty;
      const f = (p - duty) / (1 - duty);
      const arc = swing ? Math.sin(Math.PI * f) : 0;
      const z = swing
        ? stride * duty * (ease(f) - 0.5) -
          (run ? 0.157 : 0.035) * Math.sin(TAU * f)
        : stride * (duty / 2 - p);
      // Ease toe-off and heel strike without moving the planted contact.
      const angle = swing
        ? arc * ((run ? 1.24 : 0.55) - f * (run ? 1.48 : 0.95))
        : 0;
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
  // A straight reach can line up exactly with the elbow pole. Pick a
  // stable perpendicular axis so the elbow doesn't collapse into the arm.
  if (normal.lengthSq() < 1e-8) {
    if (dir.lengthSq() < 1e-9) normal.set(0, 1, 0);
    else
      normal
        .crossVectors(
          dir,
          Math.abs(dir.y) < 0.9 * dir.length()
            ? new Vector3(0, 1, 0)
            : new Vector3(1, 0, 0),
        )
        .normalize();
  }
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
