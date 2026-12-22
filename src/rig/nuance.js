import { faces, headKeys } from "./actingData.js";
// Motion Engine head keys (via Rigo) in milliseconds. Absolute shot time
// keeps random seeks, single-frame retries and continuous playback identical.
const smooth = (v) =>
  Math.max(0, Math.min(1, v)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, v)));
export const actingOptions = [
  "nod",
  "nod_small",
  "shake",
  "tilt",
  "bow",
  "wink",
  "eyeroll",
  "side_glance",
  "amused",
  "excited",
  "curious",
  "pleading",
  "shy",
  "skeptical",
  "relieved",
  "disappointed",
  "pensive",
  "proud",
  "tender",
  "fear",
  "disgust",
  "contempt",
  "sleepy",
];
const aliases = {
  sarcastic: "skeptical",
  teasing: "amused",
  playful: "amused",
  embarrassed: "shy",
  flirty: "wink",
  apologetic: "bow",
  smirk: "amused",
};
export function cueFor(s, listener) {
  if (s.actingCue === "Off" || s.passive) return;
  if (actingOptions.includes(s.actingCue)) return s.actingCue;

  const directions = [s.note, s.direction, s.timing?.notes]
    .filter(Boolean)
    .join(" | ");
  const explicit = directions
    .match(/\bacting\s*:\s*([a-z_ ]+)/i)?.[1]
    ?.trim()
    .toLowerCase()
    .replaceAll(" ", "_");
  if (actingOptions.includes(explicit)) return explicit;
  if (
    s.performance?.held ||
    s.holdReaction ||
    !["Call", "Stand", "Listen", "Talk", "React"].includes(s.action)
  )
    return;
  const tone = listener ? "" : String(s.moodHint || "").toLowerCase();
  for (const word of tone.split(/[^a-z_]+/)) {
    if (actingOptions.includes(word)) return word;
    if (Object.hasOwn(aliases, word)) return aliases[word];
  }
  if (listener)
    return {
      Suspicious: "skeptical",
      Confused: "tilt",
      Shocked: "fear",
      Happy: "amused",
    }[s.mood];
  const line = s.text || "";
  if (/^(no\b|nope\b|never\b|absolutely not\b)/i.test(line)) return "shake";
  if (/^(yes\b|yep\b|of course\b|exactly\b)/i.test(line)) return "nod";
  if (/\b(please|begging)\b/i.test(line)) return "pleading";
  if (/^(sorry\b|thank you\b)/i.test(line)) return "bow";
  if (s.expression === "Sarcastic") return "skeptical";
}
export function nuance(s, t, listener, trigger) {
  const key = cueFor(s, listener);
  if (!key) return null;
  const range = s.actingWindow || s;
  const span = Math.max(0.001, (range.end ?? 1) - (range.start ?? 0));
  const local = t + ((s.start ?? 0) - (range.start ?? 0));
  const offset =
    listener && !s.actingWindow ? Math.min(span * 0.42, trigger) : 0;
  const u = Math.max(0, Math.min(1, (local - offset) / (span - offset)));
  const gain = s.actingCue === key ? 1 : 0.78;
  const curve = headKeys[key];
  if (curve) {
    const ms = u * curve.dt.reduce((a, b) => a + b, 0);
    function channel(name) {
      const values = curve.vs[name];
      if (!values) return 0;
      let at = 0,
        prev = 0;
      for (const [i, duration] of curve.dt.entries()) {
        const next = values[i] ?? 0;
        if (ms <= at + duration)
          return (prev + (next - prev) * smooth((ms - at) / duration)) * gain;
        prev = next;
        at += duration;
      }
      return 0;
    }
    return {
      yaw: channel("headRotateY"),
      pitch: channel("headRotateX") + channel("bodyRotateX") * 0.6,
      roll: channel("headRotateZ"),
    };
  }
  const au = faces[key];
  const weight =
    key === "wink"
      ? Math.exp(-(((u - 0.44) / 0.091) ** 2))
      : smooth(u / 0.28) * (1 - smooth((u - 0.68) / 0.32));
  const a = (name) => (au["AU" + name] || 0) * weight * gain;
  return {
    brow: 0.06 * (a(1) + a(2) - a(4)),
    single: 0.072 * (a("2_L") + a("4_R")),
    wink: Math.min(1, a("43_L") * 1.42),
    squint: 0.28 * a(7) + 0.18 * a(6) + 1.28 * a(43),
    smile: 0.067 * (a(12) + 0.62 * a("12_L") + 0.38 * a("12_R") - a(15)),
    gaze: 0.39 * (a(62) - a(61)),
    lower: 0.31 * (a(64) - a(63)),
    wide: 0.38 * a(5),
  };
}
