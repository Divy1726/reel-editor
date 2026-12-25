export function express(s, pose, t) {
  const b = s.directorBeat;
  if (
    !b ||
    s.locked ||
    s.edited ||
    s.regions?.length ||
    s.actingWindow ||
    s.action === "Freeze" ||
    s.holdReaction ||
    s.performance?.held ||
    ![
      "Talk",
      "React",
      "Stand",
      "Listen",
      "Check phone",
      "Call",
      "Freeze",
    ].includes(s.action)
  )
    return pose;
  const clock = s.start + t,
    delta = clock - b.stress;
  const pulse = Math.exp(-((delta / 0.17) ** 2));
  const settle = Math.max(0, Math.min(1, delta / 0.26));
  const carry = b.from && b.from !== s.mood ? Math.max(0, 1 - t / 0.26) : 0;
  const a = Number.isFinite(b.energy) ? b.energy : 0.85,
    side = s.side === "Girl" ? -1 : 1;
  const listening = b.listener || s.passive;
  const breath = Math.sin(clock * 2.68 + side) * 0.009;
  const out = {
    ...pose,
    torso: pose.torso + breath,
    nod: pose.nod + breath * 0.6,
    brow: pose.brow + 0.023 * pulse * a,
    smileShift:
      pose.smileShift +
      (b.from === "Happy" ? 0.027 : b.from === "Sad" ? -0.022 : 0) * carry,
    gesture: b.quiet ? pose.gesture * 0.25 : pose.gesture,
  };
  if (b.vibe === "Playful romance" && !listening && !b.quiet)
    out.smileShift += 0.016 * pulse;
  if (b.vibe === "Confident explainer" && !listening) out.nod += 0.035 * pulse;
  if (listening) {
    out.gesture *= 0.24;
    out.nod += 0.056 * pulse;
    out.head += side * 0.061 * settle;
    out.smileShift -= 0.024 * settle;
  } else if (b.quiet) {
    out.lower += 0.095 * (1 - settle);
    out.head *= 0.66;
    out.torso *= 0.66;
  } else if (b.dry) {
    out.oneBrow += 0.046 * pulse;
    out.tilt -= 0.052 * settle;
    out.smileShift += 0.014 * settle;
  } else {
    out.nod += 0.041 * a * pulse;
    out.gesture = Math.min(1, out.gesture * 0.72 + a * 0.32 * pulse);
  }
  // Lead a reaction with the eyes. The head follows and the shoulders settle later.
  // Time is sampled analytically so frame seeks cannot accumulate motion.
  const lead = Math.exp(-(((delta + 0.125) / 0.125) ** 2));
  const answer = Math.exp(-(((delta - 0.125) / 0.215) ** 2));
  const release = Math.exp(-(((delta - 0.34) / 0.24) ** 2));
  const freeLook = !s.gazeTarget || s.gazeTarget === "Auto";
  const deflect = b.intent === "Deflect" || s.mood === "Nervous";
  const caught = ["Shocked", "Embarrassed", "Nervous"].includes(s.mood);
  const restrained = s.energy === "Subtle" ? 0.65 : 1;
  const gain = restrained * (b.quiet ? 0.52 : a);
  if (freeLook) {
    if (s.action === "Check phone") {
      out.lower += gain * (0.14 * lead - 0.11 * release);
      out.nod += gain * (0.105 * pulse - 0.09 * release);
    } else if (listening || deflect) {
      out.gaze += side * gain * (deflect ? -0.24 : 0.18) * lead;
      out.head += side * gain * (deflect ? -0.13 : 0.082) * answer;
    }
  }
  if (caught) {
    out.wide += gain * 0.14 * pulse;
    out.nod -= gain * 0.115 * answer;
    out.smileShift -= gain * 0.036 * settle;
    out.torso -= gain * 0.052 * release;
  } else if (b.vibe === "Playful romance" || b.dry) {
    out.tilt += side * gain * (0.13 * answer - 0.035 * lead);
    out.oneBrow += gain * 0.035 * lead;
    out.smileShift += gain * 0.037 * release;
  } else if (b.vibe === "Punchy comedy" || b.intent === "Punchline") {
    out.nod += gain * (0.15 * answer - 0.065 * lead);
    out.torso += gain * 0.075 * release;
  }
  if (freeLook) {
    const away = b.intent === "Deflect" || s.mood === "Nervous";
    out.gaze +=
      side * (away ? -0.16 * pulse : 0.028 * Math.sin(clock * 4.9) * pulse);
  }
  return out;
}
