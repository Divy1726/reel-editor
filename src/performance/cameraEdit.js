// Universal camera language + edit rhythm + SFX sync + color script +
// loop ending. Shot-level (not style-level): identical for 2D and 3D
// because the camera/edit/audio clocks sit above every renderer.
// All outputs are additive deltas/cues; existing camera paths, cuts and
// mixes stay authoritative unless a cue is explicitly consumed.
import { clamp, smooth, stressAt } from "./score.js";
const gauss = (d, w) => Math.exp(-((d / w) ** 2));

/**
 * Camera delta at shot time t: punch-in on the twist/stress word, whip pan
 * between speakers, OTS bias, evidence insert, impact shake, rack focus.
 * Returns offsets a stage applies after its existing camera solve.
 */
export function cameraLanguage(s, t) {
  if (s?.performanceLayer === false) return null;
  const at = (s.start || 0) + t, d = at - stressAt(s, t);
  const twist = !!(s.score?.twist || s.twist || s.reveal);
  const punch = twist ? smooth((d + 0.04) / 0.09) * (1 - smooth((d - 0.5) / 0.7)) : 0;
  const whip = s.whipPan ? gauss(t - 0.12, 0.07) : 0;
  const insert = s.evidence || s.insert
    ? smooth((d + 0.1) / 0.12) * (1 - smooth((d - 0.9) / 0.4)) : 0;
  const shake = (s.impact || twist) ? gauss(d, 0.09) : 0;
  return {
    zoom: 1 + punch * 0.22 + insert * 0.35,
    panX: whip * (s.side === "Girl" ? -0.5 : 0.5) + insert * 0.12,
    panY: punch * -0.04,
    shakeX: shake * 0.02 * Math.sin(at * 71),
    shakeY: shake * 0.016 * Math.cos(at * 83),
    ots: s.ots || s.overShoulder ? 0.32 : 0,
    focusPull: insert, // 0 subject -> 1 evidence plane
    dutch: twist ? punch * 0.035 : 0,
  };
}

/**
 * Edit rhythm plan for a shot sequence: hard cut on stress, J-cut audio
 * lead, silence before twist, freeze frame on impact. Pure metadata —
 * compile/director consume what they support; nothing retimes by itself.
 */
export function editRhythm(shots = []) {
  return shots.map((s, i) => {
    const stress = stressAt(s, 0);
    const twist = !!(s.score?.twist || s.twist || s.reveal);
    return {
      index: i,
      hardCutAt: twist ? Math.max(s.start || 0, stress - 0.02) : null,
      jCutLead: i > 0 ? 0.12 : 0,          // next voice starts over picture
      silenceBefore: twist ? 0.28 : 0,      // breath before the twist word
      freezeAt: twist ? stress + 0.06 : null,
      freezeFrames: twist ? 3 : 0,
      cutOnStress: twist,
    };
  });
}

/** SFX sync cues locked to performance landmarks (whoosh/pop/scratch/...). */
export function sfxCues(s) {
  if (s?.performanceLayer === false) return [];
  const stress = stressAt(s, 0), cues = [];
  const text = [s.gesture, s.direction, s.action].filter(Boolean).join(" ").toLowerCase();
  if (/point|arms|fly|wave|chop|spin/.test(text))
    cues.push({ type: "whoosh", at: stress - 0.05, gain: 0.5 });
  if (s.mood === "Shocked" || s.score?.twist)
    cues.push({ type: "pop", at: stress + 0.03, gain: 0.65 },
      { type: "record-scratch", at: stress - 0.3, gain: 0.4 });
  if (s.mood === "Nervous" || /heartbeat|waiting/.test(text))
    cues.push({ type: "heartbeat", at: (s.start || 0) + 0.2, gain: 0.45, loop: true });
  if (/door|slam/.test(text)) cues.push({ type: "slam", at: stress, gain: 0.8 });
  if (/bag|drop/.test(text)) cues.push({ type: "thud", at: stress + 0.1, gain: 0.6 });
  if (s.mood === "Laughing") cues.push({ type: "boing", at: stress, gain: 0.25 });
  return cues;
}

/** Color script: palette grade per emotion, universal post pass. */
// Fill only unassigned accents. Keep manual, muted, mixed and cut audio intact.
export function accentSounds(shots, draft) {
  if (!draft.sfx || draft.mixed || !(draft.performanceLayer ?? (draft.look==="M2D"))) return shots;
  const sounds={whoosh:"Whoosh",pop:"Snap",heartbeat:"Pulse",slam:"Door",thud:"Hit",boing:"Chime"};
  let last=-Infinity;
  return shots.map(s=>{
    if (s.sound && !["None","Auto"].includes(s.sound)) {last=s.start;return s;}
    if (s.edited || s.locked || s.scoreCut || s.quietFrom!=null || s.soundAt!=null ||
        s.timing?.fields?.sound || s.score?.muted || /(?:sfx|sound)\s*:/i.test([s.direction,s.note,s.timing?.notes].join(" ")))return s;
    const cue=sfxCues(s).find(c=>sounds[c.type] && c.at>=s.start && c.at<s.end && c.at-last>1.25);
    if(!cue)return s;
    last=cue.at;
    return {...s,sound:sounds[cue.type],soundAt:(cue.at-s.start)/(s.end-s.start),soundLevel:s.soundLevel??cue.gain};
  });
}

export const COLOR_SCRIPT = Object.freeze({
  Happy: { warmth: 0.18, saturation: 1.12, vignette: 0.08, tint: "#ffd9a0" },
  Excited: { warmth: 0.22, saturation: 1.2, vignette: 0.05, tint: "#ffe3b3" },
  Angry: { warmth: 0.3, saturation: 1.08, vignette: 0.22, tint: "#ffb59a" },
  Sad: { warmth: -0.22, saturation: 0.78, vignette: 0.3, tint: "#a8c4e8" },
  Shocked: { warmth: -0.05, saturation: 1.05, vignette: 0.18, tint: "#ffffff", flash: 0.35 },
  Nervous: { warmth: -0.1, saturation: 0.9, vignette: 0.26, tint: "#cfe0c8" },
  Embarrassed: { warmth: 0.26, saturation: 1.1, vignette: 0.12, tint: "#ffc4d1" },
  Suspicious: { warmth: -0.14, saturation: 0.86, vignette: 0.34, tint: "#b9c9d9" },
  Serious: { warmth: -0.08, saturation: 0.92, vignette: 0.24, tint: "#e8e2d4" },
  Neutral: { warmth: 0, saturation: 1, vignette: 0.1, tint: "#ffffff" },
});
export function colorScript(s, t) {
  const base = COLOR_SCRIPT[s.mood] || COLOR_SCRIPT.Neutral;
  const d = (s.start || 0) + t - stressAt(s, t);
  return { ...base, flash: (base.flash || 0) * gauss(d, 0.07),
    confessionVignette: s.confession ? 0.42 : base.vignette };
}

/**
 * Loop ending matcher: plan the last shot so its final pose/framing match
 * the first shot's opening (rewatch trigger). Returns blend weights the
 * renderer applies over the final 0.4s; identity when already matched.
 */
export function loopEnding(shots = []) {
  if (shots.length < 2) return null;
  const first = shots[0], last = shots[shots.length - 1];
  const sameCast = first.side === last.side || last.actor === "Both";
  return {
    matchSide: first.side || null, sameCast,
    blendSeconds: 0.4,
    poseTarget: { mood: first.mood || "Neutral", action: first.action || "Talk" },
    cameraTarget: { lens: first.lens || null, move: "Steady" },
    weightAt: (tFromEnd) => clamp(1 - Math.max(0, tFromEnd) / 0.4),
  };
}
