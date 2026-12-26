const ease = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
export function planHair(s, note) {
  const tag = note
    .match(/\bhair set:\s*(off|on|brush|tuck|nervous|shoulder|sweep)\b/i)?.[1]
    ?.toLowerCase();
  if (tag === "off") return;
  const start = s.beatWindow?.start ?? s.start ?? 0;
  const end = s.beatWindow?.end ?? s.end ?? start + 2;
  const text = [s.mood, s.expression, s.text, s.note].join(" ");
  const type =
    tag ||
    (/\b(nervous|embarrassed|awkward|anxious|um+|uh+)\b/i.test(text)
      ? "nervous"
      : /\b(hair|bangs|windy|breeze)\b/i.test(text)
        ? "brush"
        : /\b(flirt|handsome|blush|date)\b/i.test(text)
          ? "tuck"
          : /\b(dress|jacket|shoulder)\b/i.test(text)
            ? "shoulder"
            : null);
  if (!type || end - start < 1.27) return;
  // Only one automatic onset in each eligibility interval. Require the
  // previous seven seconds to be outside the previous interval.
  if (!tag && (start % 11 >= 1.25 || s.hairCooldown)) return;
  const duration = Math.min(end - start, type === "nervous" ? 1.53 : 1.88);
  const lead = Math.min((end - start - duration) * 0.44, 0.6);
  return {
    explicit: !!tag,
    type: type === "on" ? "tuck" : type,
    start: start + lead,
    duration,
  };
}
export function hairContact(event, time) {
  if (!event) return null;
  const u = (time - event.start) / event.duration;
  if (u < 0 || u >= 1) return null;
  const approach = ease(u / 0.32) * (1 - ease((u - 0.65) / 0.35));
  const touch = ease((u - 0.25) / 0.12) * (1 - ease((u - 0.55) / 0.15));
  const sweep = ease((u - 0.29) / 0.32);
  const settle =
    ease((u - 0.29) / 0.26) * (1 - ease((u - 0.59) / 0.34)) -
    0.09 * Math.sin(Math.PI * ease((u - 0.77) / 0.23));
  const [x, y, push] = {
    tuck: [109 + 8 * sweep, 46 + 13 * sweep, 8],
    brush: [105 + 13 * sweep, 34 + 11 * sweep, 9],
    nervous: [110 + Math.sin(24 * u) * 1.2, 66 + 3 * Math.sin(33 * u), 3],
    shoulder: [110 + 9 * sweep, 78 + 10 * sweep, 7],
    sweep: [107 + 16 * sweep, 49 + 27 * sweep, 12],
  }[event.type];
  return {
    x,
    y,
    u,
    approach,
    touch,
    sweep,
    push: push * settle,
    type: event.type,
  };
}
// Evaluate lag from the pose curve rather than integrating over previous frames.
export function hairLag(rotation, walk, beat, intent, sample) {
  const lag = (delay) => {
    const prev = sample(delay);
    const sway = walk ? Math.sin(beat * 7 - delay * 7) * 2.2 : 0;
    return Math.max(
      -6,
      Math.min(
        6,
        rotation * delay * 51 +
          sway +
          ((prev?.tilt || 0) - (intent?.tilt || 0)) * 20 +
          ((prev?.lean || 0) - (intent?.lean || 0)) * 16,
      ),
    );
  };
  return { middle: lag(0.065), tip: lag(0.165) * 0.86 + lag(0.24) * 0.14 };
}
