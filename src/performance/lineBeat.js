import { emotionName, emotions } from "./dialoguePose.js";
import { handNames } from "../rig/dialogueHands.js";
import { responses, responseAt } from "./response.js";
import { takePeak } from "./take.js";
// Silent scene controls. Keep timed brief notes lower priority than a
// scene tag. Never search the spoken line for commands.
export const beatChoices = {
  beat: [
    "Auto",
    "Double take",
    "Hold",
    "Recoil",
    "Lean in",
    ...responses,
    "Off",
  ],
  head: ["Auto", "Nod", "Shake", "Tilt", "Quiet"],
  eyes: ["Auto", "Dart", "Blink", "Narrow", "Widen", "Wink left", "Wink right"],
  brow: ["Auto", "Raise left", "Raise right", "Furrow"],
  listener: [
    "Auto",
    "Hold",
    "Double take",
    "Recoil",
    "Lean in",
    ...responses,
    "Off",
  ],
  fingers: ["Auto", "Open", "Curl", "Relax"],
  diction: ["Auto", "Clear", "Soft"],
};
const normalize = (x) =>
  String(x ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
export function readBeat(s) {
  const out = {};
  for (const source of [s.timing?.notes, s.note, s.direction]) {
    if (typeof source !== "string") continue;
    for (const [, key, value] of source.matchAll(
      /(?:^|[|;,\n])\s*(beat|head|eyes|listener|brow|fingers|diction|peak)\s*:\s*([^|;,\n\]]+)/gi,
    )) {
      const k = key.toLowerCase(),
        v = value.trim().replace(/[.]$/, "");
      if (k === "peak") {
        if (/^(?:100|\d{1,2})%$/.test(v)) out.peak = v;
        else if (/^[\p{L}\p{N}’'-]+$/u.test(v) && normalize(v))
          out.peak = normalize(v);
      } else {
        const match = beatChoices[k].find(
          (x) => x.toLowerCase() === v.toLowerCase(),
        );
        if (match) out[k] = match;
      }
    }
  }
  for (const key of Object.keys(beatChoices)) {
    const value = s.beatOverrides?.[key];
    if (beatChoices[key].includes(value)) out[key] = value;
  }
  return out;
}

const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const pulse = (d, rise, hold, fall) =>
  smooth(1 + d / rise) * (1 - smooth((d - hold) / fall));

// Secondary motion can lag the eyes without accumulating state on seek.
export function planBeat(s, c) {
  const cue = readBeat(s);
  if (
    s.cardPreview ||
    cue.beat === "Off" ||
    s.actingCue === "Off" ||
    s.passive ||
    s.action === "Freeze"
  )
    return null;
  const mood = s.expression || s.mood;
  const auto = !cue.beat || cue.beat === "Auto";
  const beat = auto
    ? /Shocked|Scared/.test(mood)
      ? "Recoil"
      : /Suspicious|Confused/.test(mood)
        ? "Double take"
        : /Smirk|Happy/.test(mood)
          ? "Lean in"
          : "Hold"
    : cue.beat;
  const start = s.beatWindow?.start ?? s.start ?? 0,
    end = s.beatWindow?.end ?? s.end ?? start + 1;
  const word = s.words?.find(
    (w) => Number.isFinite(w.at) && normalize(w.word) === cue.peak,
  );
  const anchor = cue.peak?.endsWith("%")
    ? start + parseInt(cue.peak, 10) * 0.01 * (end - start)
    : word?.at;
  const measured = anchor == null && s.directorBeat?.stress == null && s.score?.stress == null ? takePeak({ ...s, start, end }) : undefined;
  const stress =
    anchor ?? s.directorBeat?.stress ?? s.score?.stress ?? measured;
  const peak =
    Number.isFinite(stress) && stress >= start && stress <= end
      ? stress
      : start + Math.min(0.54, (end - start) * 0.42);
  const adult = !!c.portrait;
  const strength =
    (adult ? 0.56 : 1) *
    (s.energy === "Subtle" || s.subtle
      ? 0.58
      : s.energy === "Expressive"
        ? 1.18
        : 1);
  const tempo = adult
    ? 1.18
    : ({
        nobita: 1.12,
        shinchan: 0.77,
        joey: 1.05,
        rachel: 0.94,
        monica: 0.82,
        dekisugi: 1.09,
        shizuka: 1.16,
        nene: 0.9,
        "ai-chan": 0.95,
        peter: 1.2,
        lois: 0.87,
        brian: 1.25,
        "johnny-bravo": 0.78,
        mitzi: 0.98,
        popeye: 0.89,
        olive: 1.1,
        "mean-man": 1.22,
      }[c.id] ?? 1);
  return {
    ...cue,
    beat,
    peak,
    explicit: anchor != null || (measured != null && stress === measured),
    strength,
    tempo,
  };
}
// Reactions belong to the receiving actor, not to the speaking rig.
// Only copy timing. Never inherit a speaker wink, hand or diction override.
export function listenerPlan(s, index = 0) {
  const cue = readBeat(s);
  if (
    s.performanceLayer === false ||
    s.cardPreview ||
    s.action === "Freeze" ||
    s.actingCue === "Off" ||
    cue.listener === "Off" ||
    cue.beat === "Off"
  )
    return null;
  const explicit = cue.listener && cue.listener !== "Auto";
  const mood = s.expression || s.mood;
  const reveal = /Shocked|Scared|Confused|Suspicious|Smirk|Embarrassed|Nervous|Laugh/.test(mood);
  if (!explicit && !reveal && !s.take) return null;
  const plan = planBeat({ ...s, passive: false }, {});
  if (!plan) return null;
  const peak = Math.min(
    (s.beatWindow?.end ?? s.end) - 0.025,
    plan.peak + 0.19 + index * 0.071,
  );
  if (peak < (s.beatWindow?.start ?? s.start)) return null;
  return {
    peak,
    beat: explicit
      ? cue.listener
      : mood === "Embarrassed" ? "Quiet wince"
      : mood === "Nervous" ? "Swallow"
      : mood === "Laugh" ? "Delayed laugh"
      : mood === "Shocked"
        ? "Stunned hold"
        : mood === "Suspicious"
          ? "Side eye"
          : reveal
            ? "Double take"
            : "Lean in",
    strength: explicit ? 0.84 : reveal ? 0.64 : 0.36,
    tempo: 1.08 + index * 0.04,
  };
}
export function lineBeat(p, at, gain = 1) {
  const d = (at - p.peak) / p.tempo;
  const k = gain * p.strength;
  const response = responseAt(p.beat, d, k);
  const eye = pulse(d + 0.085, 0.07, 0.085, 0.19);
  const hit = pulse(d, 0.16, 0.08, 0.33);
  const body = pulse(d - 0.055, 0.16, 0.105, 0.39);
  const echo = pulse(d - 0.26, 0.115, 0.04, 0.25);
  const prep = pulse(d + 0.155, 0.095, 0.015, 0.135);
  const twice = p.beat === "Double take";
  const recoil = p.beat === "Recoil";
  const lean = p.beat === "Lean in";
  const head =
    p.head === "Quiet"
      ? 0
      : p.head === "Shake"
        ? Math.sin(d * 24) * hit
        : p.head === "Tilt"
          ? hit
          : twice
            ? hit - 0.73 * echo
            : 0;
  const nod =
    p.head === "Quiet"
      ? 0
      : p.head === "Nod"
        ? hit - 0.25 * prep - 0.28 * echo
        : recoil
          ? -0.85 * hit + 0.32 * echo
          : lean
            ? 0.46 * hit
            : 0;
  const motion = {
    winkLeft: p.eyes === "Wink left" ? pulse(d, 0.058, 0.085, 0.125) : 0,
    winkRight: p.eyes === "Wink right" ? pulse(d, 0.058, 0.085, 0.125) : 0,
    browLeft:
      (p.brow === "Raise left" ? 1 : p.brow === "Furrow" ? -0.55 : 0) * hit * k,
    browRight:
      (p.brow === "Raise right" ? 1 : p.brow === "Furrow" ? -0.55 : 0) *
      hit *
      k,
    tilt: 0.095 * head * k,
    nod: 0.066 * nod * k,
    lean:
      k *
      (lean ? 0.056 : recoil ? -0.069 : twice ? 0.029 : 0) *
      (body - 0.24 * prep),
    gaze:
      p.eyes === "Dart" || ((!p.eyes || p.eyes === "Auto") && twice)
        ? k * (0.075 * eye - 0.042 * echo)
        : 0,
    blink: p.eyes === "Blink" ? pulse(d, 0.055, 0.018, 0.086) : 0,
    narrow: p.eyes === "Narrow" ? 0.61 * hit * k : 0,
    wide:
      p.eyes === "Widen" || ((!p.eyes || p.eyes === "Auto") && recoil)
        ? 0.47 * hit * k
        : 0,
    brow: 0.09 * (eye + 0.4 * hit) * k,
    palm: k * (hit - 0.25 * prep - 0.15 * echo),
    curl:
      ({ Curl: 0.76, Open: -0.68, Relax: 0.22 }[p.fingers] ?? 0) *
      pulse(d - 0.035, 0.135, 0.12, 0.27) *
      k,
  };
  if (!response) return motion;
  if (p.eyes && p.eyes !== "Auto")
    for (const key of [
      "wide",
      "narrow",
      "blink",
      "gaze",
      "winkLeft",
      "winkRight",
    ])
      response[key] = motion[key];
  if (p.head && p.head !== "Auto") {
    response.tilt = motion.tilt;
    response.nod = motion.nod;
  }
  if (p.brow && p.brow !== "Auto") {
    response.browLeft = motion.browLeft;
    response.browRight = motion.browRight;
  }
  if (p.fingers && p.fingers !== "Auto") response.curl = motion.curl;
  return response;
}
export function shapeDiction(speech, p) {
  if (!p || !speech.volume || ["A", "X"].includes(speech.shape)) return speech;
  const gain = p.diction === "Clear" ? 1.19 : p.diction === "Soft" ? 0.81 : 1;
  if (gain === 1) return speech;
  return {
    ...speech,
    volume: clamp(speech.volume * gain),
    round: clamp((speech.round || 0) * Math.sqrt(gain)),
  };
}
export function beatWarnings(script, brief = "") {
  const warnings = [];
  for (const [source, text] of [
    ["Script", script],
    ["Brief", brief],
  ]) {
    const lines = (text || "").split(/\r?\n/);
    for (const [i, line] of lines.entries()) {
      if (
        source === "Script"
          ? !/^\s*\[scene\s*:/i.test(line)
          : !/^\s*\d.*\|/.test(line)
      )
        continue;
      const fields = line
        .replace(/^\s*\[scene\s*:/i, "")
        .replace(/\]\s*$/, "")
        .split(/[|;,]/);
      const seen = new Set();
      for (const field of fields) {
        const m =
          /^\s*(beat|eyes|listener|brow|head|fingers|peak|diction|emotion|reaction face|hands|listener hands)\s*:/i.exec(
            field,
          );
        if (!m) continue;
        const key = m[1].toLowerCase();
        const choices = key.endsWith("hands") ? handNames :
          ["emotion","reaction face"].includes(key) ? Object.keys(emotions) : null;
        const input = field.slice(m[0].length).trim().toLowerCase();
        const value = !choices ? readBeat({ direction: field })[key] :
          choices === handNames ? handNames.includes(input) : emotionName(input);
        const warn = (reason) =>
          warnings.push(
            source + " line " + (i + 1) + " · " + m[1] + " — " + reason,
          );
        if (!value)
          warn(
            "Use " +
              ((choices || beatChoices[key])?.join(", ") || "one word or 0% to 100%") +
              ".",
          );
        else if (seen.has(key)) warn("Keep one value per scene.");
        else if (
          key === "peak" &&
          source === "Script" &&
          !value.endsWith("%")
        ) {
          for (let j = i + 1; j < lines.length; j++) {
            const next = lines[j].trim();
            if (/^\[(?:scene\s*:|\/hook|outro)/i.test(next)) break;
            if (!next || next.startsWith("[")) continue;
            if (!next.split(/\s+/).some((w) => normalize(w) === value))
              warn(
                "Word missing from the next spoken line. Use a percentage or the exact word.",
              );
            break;
          }
        }
        seen.add(key);
      }
    }
  }
  return warnings;
}
