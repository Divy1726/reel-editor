import {
  InstancedMesh,
  SphereGeometry,
  DynamicDrawUsage,
  Object3D,
  Quaternion,
  Vector3,
  Euler,
} from "three";
import bank, { samples } from "./handBank.js";
import { phonePose } from "../worldActions.js";
export const gestures = Object.keys(bank);
const cache = new Map();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const width = 22;
export function sampleHand(name, q, u) {
  const take = bank[name];
  if (!cache.has(name))
    cache.set(
      name,
      Uint8Array.from(atob(take.data), (c) => c.charCodeAt(0)),
    );
  const bytes = cache.get(name),
    f = clamp(u) * (samples - 1),
    i = Math.min(samples - 2, Math.floor(f)),
    j = ((q > 0 ? 0 : samples) + i) * width;
  const pose = new Float32Array(width);
  for (let k = 0; k < width; k++)
    pose[k] =
      (bytes[j + k] - 128 + (f - i) * (bytes[j + k + width] - bytes[j + k])) /
      64;
  return pose;
}
const actions = {
  Clap: "Fan",
  Cheer: "Wave",
  Jump: "Stretch",
  Dance: "Ripple",
  Shrug: "Easy",
  Argue: "Articulate",
  Cry: "Cover",
  Hug: "Gather",
  DJ: "Drum",
  Laugh: "Chill",
  Swim: "Stretch",
  "Fold arms": "Chill",
  Run: "Resolve",
  Sprint: "Resolve",
  Walk: "Chill",
  Read: "Case",
  "Hold hands": "TakeHold",
};
const reactions = {
  Nervous: "Fidget",
  Confused: "Hesitate",
  Shocked: "Flinch",
  Embarrassed: "Hesitate",
  Angry: "Resolve",
  Sad: "Fatigue",
  Happy: "Easy",
  Suspicious: "Hesitate",
  Smirk: "Chill",
  Laughing: "Fan",
};
const cues = [
  [/\b(wait|stop|hold on|enough)\b/i, "Halt"],
  [/\b(look|there|that one|right here)\b/i, "Point"],
  [/\b(hello|hey|bye|goodbye)\b/i, "Wave"],
  [/\b(two|twice|peace)\b/i, "Two"],
  [/\b(yes|perfect|great|deal)\b/i, "Approve"],
  [/\b(so.called|quote|allegedly)\b/i, "Quotation"],
  [/\b(come here|closer)\b/i, "Beckon"],
  [/\b(seriously|why|how|what)\b/i, "Articulate"],
];
export function handPlan(s, q, ink = false) {
  const a = s.action,
    primary = ink ? q > 0 : q < 0;
  const grip = (name) => ({ name, grip: true });
  if (["Drive", "Idle car", "Parked car", "Ride"].includes(a))
    return grip("Handle");
  if (a === "Type") return { name: "Drum", tap: true };
  const call =
    a === "Call" ||
    (s.hidden && !s.context?.callEnded && ["Turn", "Freeze"].includes(a));
  if (q < 0) {
    if (call) return grip("Case");
    if (phonePose(a)) return grip(a === "Check phone" ? "ThumbSlide" : "Case");
    if (["Drink", "Toast", "Freeze"].includes(a)) return grip("Cup");
    if (a === "Pick up") return { name: "Pinch", pick: true };
    if (a === "Reach") return { name: "TakeHold" };
    if (["Enter car", "Exit car", "Open door", "Close door"].includes(a))
      return grip("Handle");
  }
  if (q > 0 && ((s.drink && call) || (call && a === "Freeze")))
    return grip("Cup");
  if (primary && ["Wave", "Point"].includes(a))
    return { name: a, signal: true };
  if (a === "Selfie" && q > 0) return { name: "Two", signal: true };
  if (Object.hasOwn(actions, a)) return { name: actions[a] };
  if (q > 0 && ["Stand", "Talk", "React", "Listen", "Call"].includes(a)) {
    if (s.passive) return { name: "Rest" };
    if (Object.hasOwn(bank, s.gesture))
      return { name: s.gesture, signal: true };
    const direction = [s.note, s.direction, s.timing?.notes]
      .filter(Boolean)
      .join(" | ");
    const requested = direction
      .match(/\b(?:gesture|free hand)\s*:\s*([a-z ]+)/i)?.[1]
      ?.replaceAll(" ", "")
      .toLowerCase();
    const override = gestures.find((key) => key.toLowerCase() === requested);
    if (override) return { name: override, signal: true };
    if (s.performance?.held || s.holdReaction) return { name: "Rest" };
    if (!s.offscreen && s.who !== "Narrator" && (!s.who || s.who === s.side)) {
      const line = s.text || s.words?.map((w) => w.word).join(" ") || "";
      for (const [pattern, name] of cues)
        if (
          pattern.test(line) &&
          !/\b(?:never|don't|do not|no)\s*$/i.test(
            line.slice(0, line.search(pattern)),
          )
        ) {
          const word = s.words?.find((w) => pattern.test(w.word));
          return { name, signal: true, at: word?.at };
        }
      if (s.expression === "Sarcastic")
        return { name: "Quotation", signal: true };
      if (a === "Talk" || a === "Call")
        return { name: reactions[s.mood] || "Articulate", signal: true };
    }
    return { name: reactions[s.mood] || "Rest" };
  }
  return { name: "Rest" };
}
export function handFrame(plan, s, q, t, u) {
  const take = bank[plan.name],
    elapsed = t + (s.start || 0);
  if (s.gestureWindow && plan.signal)
    u = clamp(
      (elapsed - s.gestureWindow.start) /
        Math.max(0.001, s.gestureWindow.end - s.gestureWindow.start),
    );
  const accent =
    (!s.gestureWindow ? s.directorBeat?.linePeak : undefined) ?? plan.at ??
    (!s.gestureWindow && !s.gesture && !s.locked && !s.edited
      ? s.directorBeat?.stress
      : undefined);
  let phase = clamp(u);
  if (plan.grip) phase = 0.48 + 0.07 * Math.sin(elapsed * 2.8);
  else if (plan.pick) phase = clamp(u * 1.12, 0, 0.62);
  else if (plan.tap || (take.loop && !plan.signal))
    phase = (elapsed / take.seconds + (q > 0 ? 0.39 : 0)) % 1;
  else if (plan.signal && Number.isFinite(accent)) {
    const directed = !s.gestureWindow && Number.isFinite(s.directorBeat?.linePeak);
    const at = directed ? clamp((accent-s.start)/Math.max(.001,s.end-s.start),.001,.999) : clamp(
      (accent - s.start + (plan.at == null ? 0 : 0.13)) / Math.max(0.1, s.end - s.start),
      0.16,
      0.72,
    );
    const peak = directed ? .5/1.04 : clamp(take.peak, 0.18, 0.55);
    phase =
      u < at ? (u / at) * peak : peak + ((u - at) / (1 - at)) * (1 - peak);
  }
  const pose = sampleHand(plan.name, q, phase);

  const lift = plan.signal
    ? Math.sin(Math.PI * clamp(phase * 1.04)) ** 1.65
    : 0;
  const upright = [
    "Wave",
    "Halt",
    "Two",
    "Quotation",
    "Fan",
    "Approve",
    "Countdown",
  ].includes(plan.name);
  return {
    pose,
    lift,
    angle: plan.grip
      ? 0
      : pose[20] * 0.85 -
        q * (upright ? 1.54 : plan.name === "Point" ? 0.16 : 0.56) * lift,
  };
}
// The back of the hand is +Z and the fingers extend along +Y.
// Mirror the knuckles, never the flexion axis. Use the same grip frame as the prop.
export function phoneContact(goal, phone) {
  return goal
    .set(-0.022, -0.086, 0.089)
    .applyQuaternion(phone.quaternion)
    .add(phone.position);
}
export function clayHand(k, hand, skin, q, s) {
  const plan = handPlan(s, q),
    phone = plan.grip && ["Case", "ThumbSlide"].includes(plan.name);
  const palm = k.ball(hand, skin, 0, 0, 0, 0.106, 0.105, phone ? 0.061 : 0.067);
  const digits = new InstancedMesh(
    new SphereGeometry(1, 12, 9),
    palm.material,
    15,
  );
  digits.name = "Phalanges";
  digits.castShadow = digits.receiveShadow = palm.castShadow;
  digits.instanceMatrix.setUsage(DynamicDrawUsage);
  digits.frustumCulled = false;
  hand.add(digits);
  const axis = new Vector3(0, 1, 0),
    dir = new Vector3(),
    from = new Vector3(),
    bone = new Object3D();
  function segment(i, len, r) {
    bone.position.copy(from).addScaledVector(dir, len * 0.5);
    bone.scale.set(r, len * 0.5 + r * 0.8, r);
    bone.quaternion.setFromUnitVectors(axis, dir);
    bone.updateMatrix();
    digits.setMatrixAt(i, bone.matrix);
    from.addScaledVector(dir, len);
  }
  const point = plan.name === "Point";
  const signal = [
    "Wave",
    "Halt",
    "Two",
    "Quotation",
    "Approve",
    "Beckon",
    "Countdown",
    "Fan",
  ].includes(plan.name);
  const mount = new Quaternion(),
    tilt = new Euler(0, 0, 0, "ZXY");
  let pose, lift;
  function prepare(t, u, goal) {
    ({ pose, lift } = handFrame(plan, s, q, t, u));
    if (goal && q > 0 && plan.signal && !s.performance?.lapel) {
      const mix = (signal || point ? 0.94 : 0.28) * lift;
      goal.x += ((point ? 0.55 : signal ? 0.59 : 0.43) - goal.x) * mix;
      goal.y += ((signal ? 1.61 : 1.36) - goal.y) * mix;
      goal.z += (0.392 - goal.z) * mix;
    }
  }
  function fit(goal, elbow, held) {
    if (phone && held) hand.quaternion.copy(held.quaternion);
    else if (plan.name === "Cup" && held) {
      hand.quaternion
        .copy(held.quaternion)
        .multiply(mount.setFromEuler(tilt.set(0, q * 1.37, 0, "YXZ")));
    } else if (plan.tap) hand.rotation.set(1.32, Math.PI, -q * 0.15, "XYZ");
    else if (plan.grip) hand.rotation.set(0, q * 0.42, -q * 0.13);
    else {
      dir.subVectors(goal, elbow).normalize();
      // Keep a stable anatomical side through foreshortening. An Euler blend
      // around that side cannot take the opposite 180 degree quaternion arc.
      const azimuth = plan.signal
        ? q * Math.atan2(Math.max(0.55, -q * dir.x), dir.y + 0.26)
        : Math.atan2(-dir.x - q * 0.08, dir.y);
      const pitch = clamp(dir.z, -0.52, 0.57) + pose[21] * 0.16;
      const mix = plan.signal ? (q < 0 && (point || signal) ? 1 : lift) : 0;
      const yaw = point || signal ? q * Math.PI : q * 1.22;
      const roll = point
        ? -q * 1.48
        : signal
          ? -q * 0.11 + pose[20] * 0.58
          : q * 0.36;
      hand.rotation.set(
        pitch * (1 - mix) + mix * 0.09,
        q * 0.92 * dir.y * (1 - mix) + yaw * mix,
        (azimuth + pose[20] * 0.32) * (1 - mix) + roll * mix,
        "ZXY",
      );
    }
    for (let j = 0; j < 5; j++) {
      const thumb = j === 4;
      if (phone) {
        // Wrap the long edges, clear of the .052-thick case and the camera bump.
        from.set(
          thumb ? -0.06 : 0.043,
          thumb ? 0.018 : 0.076 - j * 0.049,
          -0.017,
        );
        for (let n = 0; n < 3; n++) {
          const a = thumb ? [0.12, 0.64, 1.48][n] : [0.16, 0.62, 1.53][n];
          dir
            .set(
              (thumb ? -1 : 1) * Math.cos(a),
              thumb
                ? 0.38 + (plan.name === "ThumbSlide" ? pose[12] * 0.27 : 0)
                : 0.08 - j * 0.045,
              -Math.sin(a),
            )
            .normalize();
          const len = thumb
            ? [0.054, 0.039, 0.044][n]
            : [0.083, 0.048, 0.062][n];
          segment(j * 3 + n, len, thumb ? 0.032 : 0.026 - n * 0.001);
        }
        continue;
      }
      if (thumb) from.set(q * 0.063, -0.025, -0.016);
      else from.set(q * (0.072 - j * 0.048), 0.067 - (j === 3 ? 0.018 : 0), 0);
      let flex = 0;
      const spread = thumb
        ? q * (0.91 - clamp(pose[19], -0.16, 0.24))
        : q * ((1.45 - j) * 0.071 + clamp(pose[15 + j], -0.14, 0.14) * 0.26);
      for (let n = 0; n < 3; n++) {
        let bend = clamp(pose[3 * j + n], 0, 1.33);
        if (plan.grip) bend = thumb ? 0.41 : [0.48, 1.18, 0.82][n];
        else if (thumb) bend = clamp(bend, 0.11, 0.55);
        else if (point)
          bend = j === 0 ? 0.023 : Math.max(bend, [0.7, 1.15, 0.7][n]);
        else if (plan.name === "Wave" || plan.name === "Halt") bend *= 0.17;
        flex += bend;
        const fan = thumb ? spread * (1 - n * 0.57) : spread;
        dir.set(
          Math.sin(fan) * Math.cos(flex),
          Math.cos(fan) * Math.cos(flex),
          -Math.sin(flex),
        );
        segment(
          j * 3 + n,
          thumb
            ? [0.05, 0.046, 0.039][n]
            : [0.064, 0.046, 0.037][n] * [0.97, 1.06, 0.97, 0.78][j],
          (thumb ? 0.035 : 0.026) * (1 - 0.065 * n),
        );
      }
    }
    digits.instanceMatrix.needsUpdate = true;
  }
  return { prepare, fit };
}
export function inkHand(ctx, oval, line, skin, dark, plan, s, q, t, u, x, y, performance, curlDelta=0) {
  const { pose, angle, lift } = handFrame(plan, s, q, t, u);
  ctx.save();
  ctx.translate(x, y);
  const phone = plan.grip && ["Case", "ThumbSlide"].includes(plan.name);
  ctx.rotate(
    phone
      ? phonePose(s.action)
        ? -0.12
        : 0.18
      : plan.grip
        ? 0
        : -angle + q * 0.36 * (1 - lift),
  );
  if (plan.name === "Point") ctx.scale(-1, 1);
  // A connected silhouette and tapered interior creases stay readable at reel size.
  for (const outline of [true, false]) {
    const color = outline ? dark : skin;
    for (let j = 0; j < 4; j++) {
      const curl = clamp(
        curlDelta*(.78+j*.09)+(performance && performance.mode!=="open" && !plan.grip && plan.name!=="Point" ? performance.fingers[j+1] : (pose[j * 3] + pose[j * 3 + 1] + pose[j * 3 + 2]) / 2.6),
      );
      const len = phone
        ? 0.124 - j * 0.004
        : plan.grip
          ? 0.104
          : (0.184 - 0.097 * curl) * [1, 1.07, 0.96, 0.81][j];
      const h = j * 0.044 - 0.065;
      // Bend at both knuckles. Keep locked grips pinned, and lead the
      // gesture with the index while the little finger trails.
      const bend = phone || plan.grip ? 0 : curl * (.016 + j*.003);
      const spread = len*(phone ? .035 : pose[15+j]);
      const tip = h-spread;
      line(color,outline?.069:.045,-q*.028,h,
        -q*len*.62,h-spread*.43-bend,
        -q*len*.88,tip-bend*.58,
        -q*len,tip+bend*.32);
    }
    line(
      color,
      outline ? 0.089 : 0.065,
      q * 0.023,
      -0.034,
      q * (0.09 - 0.04 * pose[12]),
      -0.122,
    );
    oval(0, 0, 0.096, 0.098, color, outline ? 0.022 : 0);
  }
  ctx.restore();
}
