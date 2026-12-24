import weights from "./briefWeights.json" with { type: "json" };
import { classify } from "./briefFeatures.js";
export const expressionOf = (text) => classify(weights.mood, text);
export const faceFor = (style) => (style === "Sarcastic" ? "Smirk" : style);
export function styleOf(tag) {
  for (const part of (tag || "").split(/,\s*/).reverse()) {
    const style = weights.mood.labels.find(
      (k) => k.toLowerCase() === part.toLowerCase(),
    );
    if (style) return style;
    const result = expressionOf(part);
    if (result.confidence > 0.48) return result.label;
  }
}
// Voice notes stay on their own role and never become performance text.
export function castingNotes(brief) {
  const notes = {};
  for (const clause of brief.split(/[.!?;\n]+/)) {
    const match = clause
      .replace(/^\s*[-*•]?\s*(narrator|voiceover)\s*:/i, "$1 voice:")
      .match(
        /^\s*(?:[-*•]\s*)?(?:the\s+)?(narrator|voiceover|boy|girl|he|she|woman|man)(?:['’]s)?\s*(?:(?:voice(?![ -]only)|delivery|tone|speaks?|sounds?|says?|talks?|is|should be)\s*)+(?:[:=-]\s*)?(.+)$/i,
      );
    if (!match) continue;
    const [, role, desc] = match;
    const who = /narrator|voiceover/i.test(role)
      ? "Narrator"
      : /girl|she|woman/i.test(role)
        ? "Girl"
        : "Boy";
    if (/^voice[- ]only/i.test(desc) && who !== "Narrator") continue;
    const arc = desc
      .split(/\s*(?:->|→|\bthen\b)\s*/i)
      .map((x) => styleOf(x.split(",")[0].trim()))
      .filter(Boolean);
    if (arc.length > 1) (notes[who] ??= {}).arc = arc;
    const words = desc
      .split(/[,:]|\b(?:then|and|but)\b/i)
      .filter(
        (x) =>
          !/\b(?:no|not|never|without|avoid|friend\w*|family|crowd|when|until|before|after|says|told|lies)\b/i.test(
            x,
          ),
      );
    for (const part of words) {
      const style = styleOf(part.trim());
      if (!style && /\bsoft\b/i.test(part)) (notes[who] ??= {}).soft = true;
      if (!style) continue;
      const voice = (notes[who] ??= {});
      if (style !== "Calm" || !voice.style) voice.style = style;
      if (/\b(soft|gently|softly|quietly|low voice)\b/i.test(part))
        voice.soft = true;
    }
  }
  return notes;
}
export function deliveryFor(line, plan) {
  const role = plan?.voices?.[line.who];
  const hint = line.emotion || "";
  const preference = {
    "Dry sarcasm": "Sarcastic",
    "Playful romance": "Smirk",
    "Quiet confession": "Calm",
    Suspense: "Deadpan",
    "Punchy comedy": "Happy",
    "Confident explainer": "Calm",
  }[plan?.vibe];
  const style =
    styleOf(hint) || plan?.delivery?.[line.first] || role?.style || preference;
  const soft =
    /\b(soft|softly|gentle|quietly|hushed|whisper\w*)\b/i.test(hint) ||
    !!role?.soft || (!hint && !role?.style && plan?.vibe==="Quiet confession");
  return style || soft ? { style: style || "Calm", soft } : undefined;
}
// Start, stressed vowel and release offsets in percent, level, extra air
// between lines. These are small performance curves on generated takes only.
const profiles = {
  Deadpan: [-1, 0, -4, 0.97, 0.09],
  Sarcastic: [-2, 4, -5, 1, 0.105],
  Smirk: [0, 3, -2, 0.98, 0.045],
  Happy: [1, 4, 1, 1.02, 0.005],
  Laughing: [2, 4, 1, 1, 0.04],
  Suspicious: [-2, -2, 3, 0.98, 0.06],
  Sad: [-3, -1, -5, 0.92, 0.11],
  Angry: [1, 4, -1, 1.035, 0.01],
  Embarrassed: [-2, 2, -3, 0.94, 0.08],
  Shocked: [3, 1, -4, 1, 0.1],
  Confused: [-2, 1, 4, 0.99, 0.07],
  Nervous: [1, 4, 2, 0.98, 0.015],
  Calm: [0, 0, -1, 0.98, 0.04],
};
export const breathFor = (delivery) => profiles[delivery?.style]?.[4] || 0;
export function shapeSpeech(pcm, delivery) {
  if (!delivery || !profiles[delivery.style] || pcm.length < 48) return pcm;
  const [from, stress, tail, gain] = profiles[delivery.style];
  const out = new Int16Array(Math.ceil(pcm.length * 1.12));
  let n = 0;
  // Smooth cubic interpolation. Time is measured from the returned buffer
  // before the alignment pass, so changed phrase lengths never cause drift.
  for (let pos = 0; pos < pcm.length;) {
    const x = pos / pcm.length;
    const peak = Math.exp(-(((x - 0.61) / 0.186) ** 2));
    const i = Math.floor(pos),
      u = pos - i;
    const b = pcm[i],
      c = pcm[i + 1] ?? b,
      a = pcm[i - 1] ?? b,
      d = pcm[i + 2] ?? c;
    const v =
      b +
      0.5 *
        u *
        (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    const level = gain * (delivery.soft ? 0.887 : 1) * (1 + 0.034 * peak);
    out[n++] = Math.max(-32768, Math.min(32767, Math.round(v * level)));
    pos +=
      1 +
      0.0035 *
        (from +
          (tail - from) * x +
          (stress - (from + tail) * 0.5) * peak -
          (delivery.soft ? 1.1 : 0));
  }
  return out.slice(0, n);
}
