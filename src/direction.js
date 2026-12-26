import { planBeat } from "./performance/lineBeat.js";
// Direction is resolved once per shot, independent of playback order.
import {cinemaMove} from "./cinema.js";
export const directing = {
  gazeTarget: ["Auto", "Camera", "Partner", "Away", "Down", "Phone"],
  cameraMove: [
    "Auto",
    "Steady",
    "Push in",
    "Reaction push",
    "Pull back",
    "Arc left",
    "Arc right","Follow","Orbit reveal","Dolly zoom","Crane down",
  ],
  energy: ["Auto", "Subtle", "Natural", "Expressive"],
};
// Use silent staging text only. Dialogue about looking at a phone is not a camera cue.
const notes = {
  gazeTarget: [
    [
      "Phone",
      /\b(?:looks?|glances?|stares?) (?:down )?at (?:the |her |his )?(?:phone|screen)\b/i,
    ],
    [
      "Camera",
      /\b(?:looks?|stares?|gazes?) (?:directly )?(?:at|into) (?:the )?(?:camera|lens)\b/i,
    ],
    [
      "Partner",
      /\b(?:looks?|glances?|stares?) (?:across )?at (?:her|him|each other|the other person)\b/i,
    ],
    [
      "Away",
      /\b(?:looks? away|averts? (?:her |his )?eyes|avoids? (?:the )?camera)\b/i,
    ],
    ["Down", /\b(?:eyes down|looks? down|drops? (?:her |his )?gaze)\b/i],
  ],
  cameraMove: [
    [
      "Steady",
      /\b(?:(?:static|locked|fixed|steady) camera|camera (?:stays )?(?:locked|still)|locked.off shot|no camera movement)\b/i,
    ],
    [
      "Push in",
      /\b(?:camera |slow |slowly )?(?:push(?:es)?|doll(?:y|ies))[- ]in\b/i,
    ],
    ["Reaction push", /\breaction push\b/i],
    ["Pull back", /\b(?:pulls? back|doll(?:y|ies) out)\b/i],
    ["Follow", /\b(?:follow(?:ing)? (?:camera|shot|the actor|the subject)|tracking shot|camera follows)\b/i],
    ["Orbit reveal",/\borbit(?:ing)? reveal\b/i],
    ["Dolly zoom",/\b(?:dolly zoom|vertigo effect)\b/i],
    ["Crane down",/\bcrane down\b/i],
    ["Arc left", /\b(?:arc|orbit)s? (?:to the )?left\b/i],
    ["Arc right", /\b(?:arc|orbit)s? (?:to the )?right\b/i],
  ],
  energy: [
    [
      "Subtle",
      /\b(?:understated|subtle|restrained) (?:acting|reaction|performance|gestures?)\b/i,
    ],
    [
      "Expressive",
      /\b(?:exaggerated|big|expressive) (?:acting|reaction|performance|gestures?)\b/i,
    ],
  ],
};
function fromNotes(field, text) {
  for (const clause of text.split(/[|,.;\n]/)) {
    for (const [name, re] of notes[field]) {
      const at = clause.search(re);
      if (
        at >= 0 &&
        !/\b(?:never|don['’]t|do not|no|without|avoid|not)\b/i.test(
          clause.slice(0, at),
        )
      )
        return name;
    }
  }
  return "Auto";
}
export function direction(s) {
  const text = [s.note, s.direction, s.timing?.notes]
    .filter(Boolean)
    .join(" | ");
  const out = {};
  for (const [field, label] of [
    ["gazeTarget", "gaze"],
    ["cameraMove", "move"],
    ["energy", "energy"],
  ]) {
    const hint = text
      .match(new RegExp("\\b" + label + "\\s*:\\s*([a-z ]+)", "i"))?.[1]
      .trim()
      .toLowerCase();
    out[field] =
      s[field] !== "Auto" && directing[field].includes(s[field])
        ? s[field]
        : directing[field].find((v) => v.toLowerCase() === hint) ||
          fromNotes(field, text);
  }
  return out;
}
export function performanceDirection(s, pose, side) {
  const e = s.energy === "Subtle" ? 0.58 : s.energy === "Expressive" ? 1.22 : 1;
  if (e !== 1) {
    for (const key of [
      "squint",
      "oneBrow",
      "brow",
      "wide",
      "smileShift",
      "tilt",
      "nod",
      "hit",
      "gesture",
    ])
      pose[key] *= e;
    pose.gesture = Math.max(0, Math.min(1, pose.gesture));
    pose.squint = Math.min(0.83, pose.squint);
  }
  if (s.passive) return pose;
  const gaze = {
    Camera: 0,
    Partner: side * 0.56,
    Away: -side * 0.63,
    Down: 0,
    Phone: -0.3,
  }[s.gazeTarget];
  if (typeof gaze === "number") {
    pose.gaze = gaze;
    pose.lower =
      s.gazeTarget === "Phone" ? 0.33 : s.gazeTarget === "Down" ? 0.28 : 0;
    if (s.action !== "Turn") {
      pose.head = gaze * 0.38;
      pose.nod = pose.nod * 0.5 + pose.lower * 0.52;
    }
  }
  return pose;
}
export function cameraAccent(s) {
  if (s.cameraMove === "Reaction push") return planBeat(s,{})?.peak ?? s.directorBeat?.stress ?? s.score?.stress ?? null;
}
export function cameraPath(s, clock, accent = cameraAccent(s)) {
  const mode = s.cameraMove;
  if (!mode || mode === "Auto") return;
  const { start, end } = s.cameraWindow || s;
  const u = Math.max(
    0,
    Math.min(1, (clock - start) / Math.max(1 / 30, end - start)),
  );
  const t = u * u * (3 - 2 * u);
  if(mode==="Reaction push"){
    const span=end-start
    const stress=accent
    const peak=Number.isFinite(stress)?Math.max(start,Math.min(end,stress)):start+span*.54
    const ease=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)}
    // Approach quickly, settle by two percent and hold through the reaction.
    const amount=s.actor==="Both"?.044:s.lens==="Close"?.055:.115
    const hit=Math.max(start,Math.min(end-.12,peak-.055))
    const delta=clock-hit
    return {yaw:0,scale:1-amount*(ease(delta/.145)-.16*ease((delta-.145)/.21))}
  }
  const cinematic=cinemaMove(mode,t);if(cinematic)return cinematic;
  const scale =
    mode === "Push in"
      ? 1.1 - 0.19 * t
      : mode === "Pull back"
        ? 0.93 + 0.21 * t
        : 1;
  const yaw =
    (mode === "Arc left" ? -1 : mode === "Arc right" ? 1 : 0) *
    0.54 *
    (t - 0.5);
  return { yaw, scale };
}
