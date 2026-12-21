import { ease } from "./gait.js";

// Continuous poses at absolute voice time. A, X are closed. F, E are rounded.
// The word-clock estimate remains available on systems without Rhubarb.
const shapes = {
  A: [0, 0],
  B: [0.19, 0],
  C: [0.59, 0],
  D: [1, 0],
  E: [0.58, 0.8],
  F: [0.23, 1],
  G: [0.12, 0],
  H: [0.42, 0.09],
  X: [0, 0],
};
export function speechPose(s, t, level) {
  const at = (s.start || 0) + t;
  if (
    s.who === "Narrator" ||
    (s.side && s.who && s.side !== s.who) ||
    at >= (s.speechEnd ?? Infinity)
  )
    return { volume: 0, round: 0, accent: 0, shape: "X" };
  const words = s.words || [],
    i = words.findLastIndex((w) => w.at <= at + 0.028),
    word = words[i];
  const span = (words[i + 1]?.at ?? s.speechEnd ?? s.end) - word?.at;
  const phase = word
    ? Math.min(1, Math.max(0, (at - word.at) / Math.max(0.06, span)))
    : 0;
  const accent = word
    ? Math.exp(-(((at - word.at - 0.096) / 0.115) ** 2)) *
      (word.word.length > 4 ? 1 : 0.46)
    : level * 0.42;
  const cues = s.mouthCues || [],
    j = cues.findIndex(([a, b]) => at >= a && at < b);
  if (j < 0 || !shapes[cues[j][2]])
    return {
      accent,
      round: word && /o|u|wh/i.test(word.word) ? Math.sin(phase * Math.PI) : 0,
      volume: level * (word && /^[pbm]/i.test(word.word) ? ease(phase * 6) : 1),
    };
  const [start, , shape] = cues[j],
    target = shapes[shape],
    from = shapes[cues[j - 1]?.[2]] || target;
  const f = ease((at - start + 0.009) / 0.036);
  const [open, round] = target.map((v, i) => from[i] + (v - from[i]) * f);
  return { shape, accent, volume: open * (0.78 + level * 0.22), round };
}

export function turnClock(s) {
  const span = s.end - s.start;
  // Reserve the pause after the last spoken word, up to the next cut.
  const stop = Math.min((s.speechEnd ?? s.end) - s.start + 0.18, span * 0.63);
  const travel = Math.min(span * 0.36, s.pace === "Quick" ? 0.36 : 0.62);
  return { stop, travel };
}
export function performancePose(s, t, u) {
  const side = s.side === "Girl" ? -1 : 1;
  const time = (s.start || 0) + t;
  const { stop, travel } = turnClock(s);
  const progress = (offset) =>
    s.action === "Turn"
      ? ease((t - stop - offset * travel) / Math.max(0.04, travel * 0.68))
      : 0;
  const glance = progress(-0.1),
    head = progress(0.02),
    torso = progress(0.27);
  const stunned = ["Shocked", "Confused", "Nervous", "Embarrassed"].includes(
    s.mood,
  );
  const listen =
    s.offscreen || s.who === "Narrator" || (s.who && s.side !== s.who);
  const trigger = Math.max(0, (s.words?.at(-1)?.at ?? s.start) - s.start);
  const surprise = ease((t - Math.min(trigger, 0.4) + 0.045) / 0.19);
  const dart =
    (ease((u - 0.21) * 18) - ease((u - 0.52) * 12)) * (stunned ? 0.32 : 0.11);
  const emotion = s.pace === "Quick" ? 1.22 : s.pace === "Slow" ? 0.77 : 1;
  const drift = 0.033 * Math.sin(time * 4.17) + 0.026 * Math.sin(time * 1.831);
  return {
    torso: side * torso * 0.87,
    head: side * head * 0.93,
    gaze: side * (glance * 0.46 - dart + drift),
    lower:
      s.action === "Freeze"
        ? 0.24 * (1 - ease((u - 0.56) * 9))
        : stunned
          ? 0.11 * dart
          : 0,
    nod:
      listen && !stunned
        ? 0.056 * Math.sin(Math.PI * ease((t - 0.13) * emotion * 2.8))
        : 0,
    hit: stunned ? surprise * (1 - ease((u - 0.74) * 4)) : 0,
    blink:
      Math.exp(-(((t - stop - 0.17) / 0.042) ** 2)) *
      (s.action === "Turn" ? 1 : 0),
    gesture: 0.5 - 0.5 * Math.cos(Math.PI * 2 * ease((u - 0.045) * 1.17)),
  };
}

// Small production checks, in shot time. A single manual lock wins over edits.
export function checkSequence(shots) {
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i],
      previous = shots[i - 1],
      issues = [];
    if (!(s.end > s.start) || Math.abs((previous?.end || 0) - s.start) > 0.0001)
      throw Error("Timing gap at shot " + (i + 1) + ". Rebuild the opening.");
    const fix = (condition, fields, msg) => {
      if (!condition) return;
      issues.push(
        (s.locked || s.edited || s.directed ? "Check " : "Adjusted ") + msg,
      );
      if (!s.locked && !s.edited && !s.directed) Object.assign(s, fields);
    };
    fix(
      s.actor === "Both" && s.context.remote && !s.reveal,
      { actor: s.context.actor },
      "remote cast",
    );
    fix(
      s.hidden && s.actor !== s.context.lead,
      { actor: s.context.lead, lens: "Reaction" },
      "early reveal",
    );
    fix(
      s.lens === "Reveal" && s.end - s.start < 0.55,
      { lens: "Close" },
      "short reveal",
    );
    fix(
      ["Take seat", "Get up", "Walk", "Run"].includes(s.action) &&
        !["Wide", "Track"].includes(s.lens),
      { lens: "Track" },
      "body framing",
    );
    fix(
      s.lens === "Pan" && s.end - s.start < 0.85,
      { lens: "Medium" },
      "fast pan",
    );
    if (s.end - s.start < 0.23) issues.push("Very short shot");
    if (s.revealPending)
      issues.push(
        "Move the hook end past the reveal to show the other character.",
      );
    s.offscreen =
      s.who !== "Narrator" && s.actor !== s.who && s.actor !== "Both";
    s.checks = issues;
  }
  return shots;
}
