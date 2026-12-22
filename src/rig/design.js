import { morph } from "./morph.js";
export const hairstyles = [
  "curly",
  "bun",
  "cap",
  "bob",
  "fade",
  "braid",
  "swept",
  "ponytail",
];
export const controls = {
  jaw: ["Jaw width", -100, 100, 0],
  cheeks: ["Cheeks", -100, 100, 0],
  eyes: ["Eye size", -100, 100, 0],
  age: ["Maturity", 0, 100, 0],
  frame: ["Build", -100, 100, 0],
  height: ["Height", -100, 100, 0],
  bounce: ["Hair movement", 0, 150, 100],
  expression: ["Expression", 25, 150, 100],
};
export function designFor(c) {
  const d = c.design || {};
  return Object.fromEntries(
    Object.entries(controls).map(([key, [, lo, hi, base]]) => [
      key,
      Number.isFinite(d[key]) ? Math.max(lo, Math.min(hi, d[key])) : base,
    ]),
  );
}
// Sparse deltas on the contour, before revolving it into the face. Lip and
// cheek surfaces use the same adjusted spline so the mouth follows the jaw.
export function faceProfile(sections, d) {
  const starts = [0],
    channels = [],
    vectors = [];
  for (const [y, r] of sections) {
    if (y < -0.09 && y > -0.53) {
      channels.push(0, 2);
      vectors.push(0, r * 0.16, 0, 0, r * 0.065, 0);
    }
    if (y > -0.35 && y < 0.1) {
      channels.push(1);
      vectors.push(0, 0.032, 0.009);
    }
    starts.push(channels.length);
  }
  const pts = morph(sections.flat(), starts, channels, vectors, [
    d.jaw / 100,
    d.cheeks / 100,
    d.age / 100,
  ]);
  return sections.map((_, i) => Array.from(pts.subarray(3 * i, 3 * i + 3)));
}
export function hairMotion(s, t, acting, d) {
  const clock = t + (s.start || 0);
  const pace =
    { Walk: 7, Run: 11, Sprint: 14, Jump: 6, Dance: 9, Cheer: 8 }[s.action] ||
    3;
  const wind = ["Beach", "Beach Party", "Rooftop", "Pier"].includes(s.place)
    ? 0.025
    : 0;
  const swing =
    (0.006 + wind + (pace - 3) * 0.007) * Math.sin(clock * pace - 0.57);
  return (
    ((swing +
      0.018 * Math.sin(2.13 * clock) +
      0.13 * acting.head +
      0.12 * acting.nod) *
      d.bounce) /
    100
  );
}
// A reaction develops over the stressed word. Expression scales the acting,
// independently of blink speed, phoneme timing and jaw opening.
export function expressionAt(s, t, u, acting, d) {
  const listener =
    s.offscreen ||
    s.who === "Narrator" ||
    (s.who && s.side && s.side !== s.who);
  const duration = Math.max(0.1, s.end - s.start);
  const cue = Math.min(
    duration * 0.48,
    Math.max(0, (s.words?.at(-1)?.at ?? s.start) - s.start),
  );
  const rise = Math.min(
    1,
    Math.max(
      0,
      (t - (listener ? cue : 0) + 0.04) / Math.min(0.28, duration * 0.35),
    ),
  );
  const gain =
    (d.expression / 100) *
    (0.49 + 0.51 * rise * rise * (3 - 2 * rise)) *
    (1 - 0.14 * Math.max(0, (u - 0.82) / 0.18));
  const smirk = s.mood === "Smirk" || s.expression === "Sarcastic";
  return {
    gain,
    asymmetry: smirk ? 0.037 * gain : 0,
    wide:
      (acting.wide || 0) +
      (s.mood === "Shocked" ? 0.19 : s.mood === "Nervous" ? 0.08 : 0) *
        acting.hit *
        gain,
  };
}
