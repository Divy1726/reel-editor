import { handNames } from "../rig/dialogueHands.js";
// Pose tracks in shot seconds. The eye leads the sternum, which leads the hand.
// The cue owns the timing even when only a subsection of a line is rendered.
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const voices = {
  joey: [1.12, 0.93, 1.1],
  rachel: [0.92, 1.12, 1.04],
  monica: [1.06, 0.82, 1.14],
  peter: [1.06, 1.17, 0.84],
  lois: [1, 0.9, 1.16],
  brian: [0.72, 1.24, 0.84],
};
// brow L/R, slant, lid, gaze, chin angle, lean, spine length, oral arc, hand
export const emotions = {
  Happy: [0.38, 0.43, 0, 0.21, 0.1, -0.045, 0.04, 1.03, 0.68, "offer"],
  Laugh: [0.78, 0.76, 0, 0.95, 0, -0.14, -0.12, 1.09, 0.92, "celebrate"],
  Angry: [-0.36, -0.44, -0.38, 0.29, 0.03, 0.08, 0.115, 0.94, -0.48, "chop"],
  Furious: [-0.59, -0.6, -0.54, 0.13, 0.04, 0.11, 0.155, 0.91, -0.64, "fist"],
  Confused: [
    -0.18,
    0.84,
    0.04,
    0.2,
    0.36,
    -0.14,
    -0.06,
    0.98,
    -0.19,
    "question",
  ],
  Disbelief: [0.79, -0.34, 0.15, 0.36, -0.48, 0.13, -0.11, 1.04, -0.2, "shrug"],
  Shocked: [1, 1, 0.02, -0.34, 0, -0.08, -0.14, 1.1, 0, "guard"],
  Suspicious: [
    -0.32,
    0.38,
    -0.12,
    0.55,
    0.78,
    0.045,
    0.065,
    0.965,
    -0.16,
    "think",
  ],
  Sarcastic: [0.58, -0.19, 0.1, 0.37, -0.65, 0.12, -0.045, 1, 0.32, "present"],
  Embarrassed: [
    0.4,
    0.2,
    0.16,
    0.21,
    -0.61,
    -0.11,
    0.04,
    0.91,
    -0.06,
    "scratch",
  ],
  Frustrated: [
    -0.35,
    0.16,
    -0.18,
    0.39,
    0.44,
    0.12,
    0.07,
    0.94,
    -0.38,
    "facepalm",
  ],
  Scared: [0.84, 0.79, 0.28, -0.18, 0.39, -0.09, -0.14, 0.92, -0.45, "guard"],
  Sad: [0.44, 0.47, 0.28, 0.19, -0.18, 0.095, 0.04, 0.925, -0.49, "heart"],
  Cry: [0.51, 0.43, 0.39, 0.82, -0.12, 0.11, 0.075, 0.91, -0.65, "heart"],
  Disgust: [-0.37, 0.49, -0.16, 0.38, 0.49, -0.13, -0.095, 1.03, -0.49, "stop"],
  Nervous: [
    0.54,
    0.25,
    0.19,
    0.02,
    -0.43,
    -0.086,
    0.026,
    0.96,
    -0.12,
    "fidget",
  ],
  Awkward: [0.5, -0.05, 0.09, 0.24, 0.5, 0.083, -0.042, 0.945, 0.18, "fidget"],
  Smirk: [0.52, -0.08, 0.03, 0.31, 0.37, -0.087, 0.04, 1.01, 0.5, "present"],
  Deadpan: [0, 0.06, 0, 0.46, 0.08, 0, 0, 1, 0, "rest"],
  Judgment: [
    -0.19,
    -0.27,
    -0.08,
    0.57,
    0.67,
    0.065,
    -0.032,
    1.015,
    -0.19,
    "hip",
  ],
  Calm: [0.06, 0.09, 0, 0, 0, 0.02, 0.015, 1, 0.08, "offer"],
};
const names = {
  happiness: "Happy",
  laughter: "Laugh",
  "extreme laughter": "Laugh",
  anger: "Angry",
  "extreme anger": "Furious",
  confusion: "Confused",
  shock: "Shocked",
  suspicion: "Suspicious",
  sarcasm: "Sarcastic",
  embarrassment: "Embarrassed",
  frustration: "Frustrated",
  fear: "Scared",
  sadness: "Sad",
  crying: "Cry",
  nervousness: "Nervous",
  awkwardness: "Awkward",
  smugness: "Smirk",
  "silent judgment": "Judgment",
};
export function emotionName(input) {
  const name = String(input || "")
    .trim()
    .toLowerCase();
  return (
    (Object.hasOwn(names, name) ? names[name] : undefined) ||
    Object.keys(emotions).find((k) => k.toLowerCase() === name)
  );
}
const replies = {
  Angry: "Scared",
  Furious: "Shocked",
  Laugh: "Happy",
  Smirk: "Judgment",
  Confused: "Suspicious",
  Sarcastic: "Deadpan",
  Sad: "Sad",
  Cry: "Sad",
  Nervous: "Suspicious",
  Embarrassed: "Awkward",
  Shocked: "Disbelief",
  Scared: "Shocked",
};
function interpret(text, base, prior) {
  if (
    /\b(yeah right|oh great|genius|very funny|as if)\b/i.test(text) ||
    (/^(fantastic|brilliant|great)\b/i.test(text) && prior)
  )
    return "Sarcastic";
  if (/\b(miss(ed)? you|lost you|heartbroken|goodbye)\b/i.test(text))
    return "Sad";
  if (
    /\b(shut up|how dare|enough|furious)\b/i.test(text) ||
    (base === "Angry" && /!/.test(text))
  )
    return "Furious";
  if (/\b(gross|disgusting|eww+)\b/i.test(text)) return "Disgust";
  if (/\b(sobbing|crying)\b/i.test(text)) return "Cry";
  if (base && base !== "Calm") return base;
  if (/^(really|seriously|no way)\b/i.test(text)) return "Disbelief";
  if (/\?/.test(text)) return "Confused";
  return base || "Calm";
}
export function planDialogue(s, c, cue) {
  if (
    s.beatOverrides?.beat === "Off" ||
    s.cardPreview ||
    s.performanceLayer === false ||
    s.pure2d === false ||
    s.action === "Freeze" ||
    (!s.passive && s.actingCue === "Off")
  )
    return null;
  const note = [s.direction, s.note, s.timing?.notes].filter(Boolean).join("|");
  const passive =
    s.passive ||
    s.action === "Listen" ||
    s.offscreen ||
    (s.who && s.who !== s.side && !s.presenter);
  if (
    /(?:^|\|)\s*beat:\s*off\b/i.test(note) ||
    (passive && /listener:\s*off\b/i.test(note))
  )
    return null;
  const text = String(s.dialogueText ?? s.text ?? "").trim();
  const prev = s.previousText || "";
  const explicit = emotionName(
    note.match(/(?:^|\|)\s*emotion:\s*([^|;\]]+)/i)?.[1],
  );
  const base =
    explicit ||
    interpret(
      text,
      emotionName(s.dialogueMood) ||
        emotionName(s.expression) ||
        emotionName(s.mood),
      prev,
    );
  const listener = emotionName(
    note.match(/(?:^|\|)\s*reaction face:\s*([^|;\]]+)/i)?.[1],
  );
  const mood = passive
    ? listener ||
      {
        "Stunned hold": "Shocked",
        "Quiet wince": "Embarrassed",
        "Side eye": "Judgment",
        "Delayed laugh": "Laugh",
        "Slow disbelief": "Disbelief",
        Swallow: "Nervous",
      }[cue?.beat] ||
      emotionName(replies[base]) ||
      emotionName(s.mood) ||
      "Calm"
    : base;
  const start = s.beatWindow?.start ?? s.start ?? 0,
    end = s.beatWindow?.end ?? s.end ?? start + 2;
  const punch =
    /\b(actually|except|turns out|plot twist|instead|never said|that explains)\b/i.test(
      text,
    ) ||
    (/\?\s*$/.test(prev) && /^(no|yes|nothing|absolutely)\b/i.test(text));
  const key = s.words?.find(
    (w) =>
      Number.isFinite(w.at) &&
      /^(why|never|except|actually|stop|last|first|enough|only|two|three|lost|missed)$/i.test(
        w.word,
      ),
  );
  const peak = Math.max(
    start,
    Math.min(
      end - 0.04,
      (!cue?.explicit && !passive ? key?.at : undefined) ??
        cue?.peak ??
        start + (end - start) * (passive ? 0.59 : 0.42),
    ),
  );
  const [size, tempo, wr] = Object.hasOwn(voices, c.id)
    ? voices[c.id]
    : [1, 1, 1];
  const handField = passive
    ? /(?:^|\|)\s*listener hands:\s*([^|;\]]+)/i
    : /(?:^|\|)\s*hands:\s*([^|;\]]+)/i;
  const label = note.match(handField)?.[1].trim().toLowerCase();
  const requested = handNames.includes(label) ? label : undefined;
  const number = text
    .match(/\b(one|two|three|four|five|[1-5])\b/i)?.[1]
    ?.toLowerCase();
  const count = number
    ? ["one", "two", "three", "four", "five"].indexOf(number) + 1 ||
      Number(number)
    : 0;
  const gesture =
    requested ||
    (!passive && count
      ? "count " + count
      : !passive && /\b(stop|wait|hold on)\b/i.test(text)
        ? "stop"
        : !passive && /\b(you|your)\b/i.test(text) && /Angry|Furious/.test(mood)
          ? "point"
          : passive && punch
            ? "rest"
            : emotions[mood][9]);
  const arms =
    !/(?:^|\|)\s*fingers:\s*(?!auto\b)\w/i.test(note) &&
    [
      "Talk",
      "React",
      "Stand",
      "Listen",
      "Laugh",
      "Cry",
      "Argue",
      "Sit",
    ].includes(s.action) &&
    !s.drink &&
    (!s.gesture || s.gesture === "Auto") &&
    !s.gestureCue;
  return {
    mood,
    gesture,
    requested: !!requested,
    arms,
    passive: !!passive,
    punch,
    peak,
    start,
    end,
    tempo,
    size: size * (c.portrait ? 0.52 : 1) * (s.subtle ? 0.58 : 1),
    wr,
    carry: !!prev,
    reason: explicit
      ? "direction"
      : punch
        ? "reversal"
        : key
          ? "word"
          : passive
            ? "listener"
            : "delivery",
  };
}
// Keys are anticipation, stroke, overshoot, hold and recovery. Time is absolute.
const snap = [
  [-0.34, 0],
  [-0.14, -0.22],
  [0, 1.15],
  [0.105, 0.91],
  [0.27, 1],
  [0.5, 0.91],
  [0.82, 0],
];
const float = [
  [-0.49, 0],
  [-0.29, -0.09],
  [0.02, 1.04],
  [0.28, 0.94],
  [0.58, 0.87],
  [1.1, 0],
];
const freeze = [
  [-0.2, 0],
  [-0.09, -0.13],
  [0.02, 1.14],
  [0.14, 0.92],
  [0.24, 0.96],
  [0.79, 0.96],
  [0.93, 0.74],
  [1.4, 0],
];
function curve(keys, d) {
  for (let i = 1; i < keys.length; i++) {
    const [a, x] = keys[i - 1],
      [b, y] = keys[i];
    if (d <= b) return x + (y - x) * smooth((d - a) / (b - a));
  }
  return 0;
}
export function sampleDialogue(plan, at, gain = 1) {
  if (!plan || gain <= 0) return null;
  const { mood, peak, tempo, size, punch, passive } = plan;
  const d = (at - peak) / tempo;
  const keys =
    (punch && passive) || /Shocked|Deadpan|Judgment/.test(mood)
      ? freeze
      : /Sad|Cry|Nervous|Confused/.test(mood)
        ? float
        : snap;
  const body = curve(keys, d) * size * gain,
    head = curve(keys, d - 0.042) * size * gain;
  const face = clamp(
    (plan.carry ? 0.32 : 0.14) +
      0.64 * smooth((at - plan.start) / 0.36) +
      0.24 * curve(keys, d + 0.06),
  );
  const [l, r, slope, lids, look, tilt, lean, length, arc] = emotions[mood];
  const roll = /Sarcastic|Disbelief/.test(mood)
    ? smooth((d + 0.23) / 0.16) * (1 - smooth((d - 0.1) / 0.22))
    : 0;
  const tension = Math.min(1.2, face * gain),
    blink = clamp(lids * tension);
  const pulse = mood === "Laugh" ? Math.sin(31 * d) * 0.037 * clamp(body) : 0;
  return {
    mood,
    arc: arc * tension,
    face: tension,
    lids: blink,
    wide: Math.max(0, -lids * tension),
    slope: slope * tension,
    brows: [l * tension, r * tension],
    gaze: look * tension * (0.45 + 0.55 * curve(keys, d + 0.09)),
    down: -roll * 0.8 + (/Sad|Embarrassed|Cry/.test(mood) ? 0.42 * tension : 0),
    tilt: tilt * (0.48 * tension + 0.52 * head),
    lean: lean * body,
    stretch: 1 + (length - 1) * body + pulse,
    shift: body * tilt * 0.25,
    shoulder: body * (1 - length) * 0.39,
    body,
    d,
    requested: plan.requested,
    gesture: plan.gesture,
    wr: plan.wr,
    arms: plan.arms,
    hand: curve(keys, d - 0.03) * gain,
    secondary: curve(keys, d - 0.128) * gain,
  };
}
