// Direct the person in frame independently from the person on the mic.
// Use local shot time so playback, seeking and export land on the same pose.
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const at = (x, a, b) => smooth((x - a) / (b - a));

export function playBeat(s, previous) {
  if (
    s.locked ||
    s.edited ||
    s.note ||
    s.actor === "Both" ||
    s.family ||
    s.focus !== "Performance"
  )
    return;
  const cues = [
    s.timing?.notes,
    s.cue,
    s.direction,
    s.who === s.actor ? s.moodHint : "",
  ]
    .filter(Boolean)
    .join(" ");
  const hear = s.offscreen || s.who === "Narrator";
  const wasSmiling =
    previous?.actor === s.actor &&
    ["Happy", "Smirk", "Laughing"].includes(previous.mood);
  const falling =
    (wasSmiling &&
      hear &&
      ["Nervous", "Shocked", "Embarrassed"].includes(s.mood) &&
      !s.holdReaction) ||
    /\b(?:smile (?:slowly )?(?:drops?|dies|fades?|vanishes|disappears?)|smile gone|stops smiling|heart sinks)\b/i.test(
      cues,
    );
  const panic =
    (s.mood === "Nervous" && !hear && /[!?]/.test(s.text || "")) ||
    /\b(?:panick\w*|panic|steps? back|frantic|handheld|trembling)\b/i.test(
      cues,
    );
  const still =
    /\b(?:caught|stunned|speechless|goes still|realizes|silence beat|beat of silence)\b/i.test(
      cues,
    );
  const scan =
    (!s.timing &&
      !s.direction &&
      hear &&
      ["Suspicious", "Confused"].includes(s.mood)) ||
    /\b(?:left[- ]right|eyes (?:move|dart)|looks? (?:at|around|away)|glances?|avoids? (?:the )?camera)\b/i.test(
      cues,
    );
  const bluff =
    /\b(?:fake|forced|forcing|bluff|feigned|pretends?|straightens?|keynote)\b/i.test(
      cues,
    );
  const push = /push[- ]?in|dolly in|slow zoom/i.test(cues);
  const direct =
    /directly (?:at|into) (?:the )?(?:camera|lens)|eye contact/i.test(cues);
  const flash =
    /\b(?:phone glow|phone notifications?|notifications? exploding|screen glow|flicker)\b/i.test(
      cues,
    );
  const lapel =
    /\b(?:adjusts?|straightens?|tugs?)\b.{0,26}\b(?:jacket|tie|collar)\b/i.test(
      cues,
    );
  const freeze =
    s.action === "Walk" && /\b(?:freezes?|stops? short|halts?)\b/i.test(cues);
  if (
    ![
      "Call",
      "Talk",
      "Listen",
      "React",
      "Stand",
      "Check phone",
      "Hide phone",
      "Phone",
      "Freeze",
    ].includes(s.action) &&
    !freeze
  )
    return;
  // Leave ordinary movement and user-specified staging alone.
  if (!(
    s.timing?.block ||
    s.action === "Call" ||
    s.subtle ||
    falling ||
    panic ||
    push ||
    direct ||
    scan ||
    freeze ||
    bluff ||
    still
  ))
    return;
  const same = previous?.actor === s.actor && previous?.place === s.place;
  const continued =
    same &&
    s.timing?.first != null &&
    s.timing.first === previous.timing?.first;
  const repeat =
    same && previous.action === s.action && previous.lens === s.lens;
  const held = still || direct || s.holdReaction;
  const kind = freeze
    ? "stop"
    : direct
      ? "confront"
      : falling
        ? "realize"
        : panic
          ? "recoil"
          : still
            ? "hold"
            : bluff
              ? "bluff"
              : scan
                ? "glance"
                : hear
                  ? "listen"
                  : "explain";
  const words = s.words || [];
  const stresses = words.filter(
    (w) => /[?!]$/.test(w.word) || /^[A-Z]{3,}\b/.test(w.word),
  );
  const span = Math.max(0.01, s.end - s.start);
  const beat = (stresses.at(-1) || words.at(-1))?.at;
  const point = Number.isFinite(beat) ? clamp((beat - s.start) / span) : 0.55;
  const cue = hear
    ? Math.max(0.15, Math.min(0.76, point))
    : Math.min(0.42, point);
  const side = s.actor === "Girl" ? -1 : 1;
  const angle = direct
    ? 0
    : side *
      (scan ? -0.21 : bluff ? 0.19 : panic ? -0.13 : hear ? -0.075 : 0.095);
  s.performance = {
    kind,
    cue,
    scan,
    flash,
    lapel,
    push,
    held: !!held,
    angle,
    hear,
    fall: falling && !continued,
    accent: /red accent/i.test(cues),
    tighten: !!(repeat && !continued && !s.direction && !s.cue),
    close: direct && s.timing?.last === s.line,
    still: !!(held && continued),
  };
  if (still && !s.direction && !s.cue && !s.moodHint && !s.timing?.fields.mood)
    s.mood = "Shocked";
}

export function beatPose(p, u) {
  const impact = at(u, p.cue - 0.06, p.cue + 0.105);
  const recoil = Math.sin(Math.PI * at(u, p.cue - 0.04, p.cue + 0.22));
  const eye = p.scan
    ? at(u, 0.1, 0.16) - 1.75 * at(u, 0.38, 0.44) + 0.75 * at(u, 0.7, 0.79)
    : 0;
  const head = p.scan
    ? at(u, 0.14, 0.28) - 1.75 * at(u, 0.44, 0.59) + 0.75 * at(u, 0.77, 0.93)
    : 0;
  const reach = at(u, 0.09, 0.34) - at(u, 0.59, 0.86);
  const panic = p.kind === "recoil",
    bluff = p.kind === "bluff";
  const gesture = p.held
    ? 0
    : p.lapel
      ? reach
      : p.hear
        ? 0.18 * recoil
        : panic
          ? 0.36 * reach + 0.64 * recoil
          : 0.7 * reach + 0.28 * recoil;
  return {
    eye,
    head,
    gesture,
    impact,
    recoil,
    drop: p.fall ? 0.108 * (1 - impact) : bluff ? 0.071 * reach : 0,
    tilt: panic ? -0.095 * recoil : bluff ? 0.067 * reach : 0,
    lean: panic ? -0.11 * impact : bluff ? 0.07 * reach : 0,
    blink: p.still ? 0 : Math.exp(-(((u - (p.cue - 0.075)) / 0.032) ** 2)),
  };
}

export function cameraBeat(p, u, t) {
  const drift =
    p.kind === "recoil" ? 0.008 * Math.sin(17 * t) * Math.sin(Math.PI * u) : 0;
  const push = p.push ? smooth(u) : p.held ? at(u, 0.08, p.cue + 0.17) : 0;
  const hit =
    p.kind === "recoil" && !p.still && !p.push && !p.held
      ? -0.012 * at(u, p.cue - 0.16, p.cue - 0.04) +
        0.065 * at(u, p.cue - 0.04, p.cue + 0.105) -
        0.026 * at(u, p.cue + 0.105, p.cue + 0.32)
      : 0;
  return {
    yaw: p.angle + drift,
    scale:
      (p.close ? 0.86 : p.tighten ? 0.92 : 1) *
      (1 - (p.push ? 0.14 : 0.055) * push - hit),
    pulse: p.flash ? 0.45 + 0.55 * Math.exp(-(((u - 0.28) / 0.1) ** 2)) : 0,
  };
}
