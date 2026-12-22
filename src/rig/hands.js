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
  let phase = clamp(u);
  if (plan.grip) phase = 0.48 + 0.07 * Math.sin(elapsed * 2.8);
  else if (plan.pick) phase = clamp(u * 1.12, 0, 0.62);
  else if (plan.tap || (take.loop && !plan.signal))
    phase = (elapsed / take.seconds + (q > 0 ? 0.39 : 0)) % 1;
  else if (plan.signal && Number.isFinite(plan.at)) {
    const at = clamp(
      (plan.at - s.start + 0.13) / Math.max(0.1, s.end - s.start),
      0.16,
      0.72,
    );
    const peak = clamp(take.peak, 0.18, 0.55);
    phase =
      u < at ? (u / at) * peak : peak + ((u - at) / (1 - at)) * (1 - peak);
  }
  const pose = sampleHand(plan.name, q, phase);

  const lift = plan.signal
    ? Math.sin(Math.PI * clamp(phase * 1.08)) ** 0.65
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
export function clayHand(k, hand, skin, q, s) {
  const plan = handPlan(s, q);
  const digits = [];
  k.ball(hand, skin, 0, 0, 0, 0.099, 0.115, 0.074);
  for (let j = 0; j < 5; j++) {
    const thumb = j === 4,
      joints = [];
    let parent = hand;
    const scale = [0.98, 1.07, 1, 0.79, 0.91][j];
    for (let n = 0; n < 3; n++) {
      const length =
        (thumb ? [0.05, 0.044, 0.04] : [0.071, 0.052, 0.043])[n] * scale;
      const joint = k.group(
        parent,
        ...(n
          ? [0, 0, 0]
          : thumb
            ? [q * 0.039, 0.073, -0.025]
            : [-q * 0.056, 0.077 - j * 0.051, 0.018]),
      );
      const radius = (thumb ? 0.038 : 0.029) * (1 - 0.064 * n);
      k.ball(
        joint,
        skin,
        -q * length * 0.5,
        0,
        0,
        length * 0.5 + radius * 1.02,
        radius,
        radius * 1.13,
      );
      parent = k.group(joint, -q * length, 0, 0);
      joints.push(joint);
    }
    digits.push(joints);
  }
  return (t, u, rest, goal) => {
    const { pose, angle, lift } = handFrame(plan, s, q, t, u);
    if (goal && q > 0 && plan.signal && !s.performance?.lapel) {
      const reach = plan.name === "Point";
      const signal = [
        "Wave",
        "Halt",
        "Two",
        "Quotation",
        "Approve",
        "Beckon",
      ].includes(plan.name);
      const mix = (signal || reach ? 0.94 : 0.28) * lift;
      goal.x += ((reach ? 0.55 : signal ? 0.59 : 0.43) - goal.x) * mix;
      goal.y += ((signal ? 1.61 : 1.36) - goal.y) * mix;
      goal.z += (0.392 - goal.z) * mix;
    }
    const pointing = plan.name === "Point";
    hand.rotation.set(
      plan.grip ? 0 : pose[21] * 0.55,
      pointing ? Math.PI - q * 0.21 : plan.grip ? 0 : q * 0.2 * lift,
      rest * (1 - lift) + (pointing ? -angle : angle),
      "ZYX",
    );
    digits.forEach((joints, j) =>
      joints.forEach((joint, n) => {
        const thumb = j === 4;
        let curl = clamp(pose[j * 3 + n], -0.19, 1.47);
        if (plan.grip && !thumb) curl = n === 0 ? -0.48 : Math.max(0.58, curl);
        if (thumb) curl = clamp(curl, -0.28, 0.79);
        const spread = thumb
          ? n
            ? -0.25
            : plan.name === "Point"
              ? 0.25
              : 0.94 + clamp(pose[19], -0.4, 0.4)
          : n
            ? 0
            : clamp(pose[15 + j], -0.32, 0.32);
        joint.rotation.set(
          0,
          q * (thumb ? -0.4 : plan.grip ? -1 : 1) * curl,
          -q * spread,
        );
      }),
    );
  };
}
export function inkHand(ctx, oval, line, skin, dark, plan, s, q, t, u, x, y) {
  const { pose, angle, lift } = handFrame(plan, s, q, t, u);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(plan.grip ? 0 : -angle + q * 0.36 * (1 - lift));
  if (plan.name === "Point") ctx.scale(-1, 1);
  // A connected silhouette and tapered interior creases stay readable at reel size.
  for (const outline of [true, false]) {
    const color = outline ? dark : skin;
    for (let j = 0; j < 4; j++) {
      const curl = clamp(
        (pose[j * 3] + pose[j * 3 + 1] + pose[j * 3 + 2]) / 2.6,
      );
      const len = plan.grip
        ? 0.104
        : (0.184 - 0.097 * curl) * [1, 1.07, 0.96, 0.81][j];
      const h = j * 0.044 - 0.065;
      line(
        color,
        outline ? 0.069 : 0.045,
        -q * 0.028,
        h,
        -q * len,
        h - len * pose[15 + j],
      );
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
