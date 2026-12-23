import presets from "./expressions.js";
import { expressionAt, designFor } from "./design.js";
const keyOf = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^mixamorig\d*/, "");
const clamp = (n) => Math.max(0, Math.min(n, 1));
export function discoverRig(asset) {
  const bones = {},
    animations = {};
  asset.scene.traverse((obj) => {
    if (!obj.isBone) return;
    const key = keyOf(obj.name);
    for (const side of ["left", "right"]) {
      const tag = side[0];
      for (const [part, aliases] of Object.entries({
        UpperArm: ["upperarm", "arm"],
        LowerArm: ["lowerarm", "forearm"],
        Hand: ["hand", "wrist"],
        UpperLeg: ["upleg", "thigh", "upperleg"],
        LowerLeg: ["lowerleg", "leg", "shin", "calf"],
        Foot: ["foot", "ankle"],
      })) {
        if (
          aliases.some((id) =>
            [side + id, "jbip" + tag + id, id + tag, "def" + id + tag].includes(
              key,
            ),
          )
        )
          bones[side + part] ??= obj.name;
      }
    }
    if (["spine", "jbipcspine", "defspine"].includes(key))
      bones.spine ??= obj.name;
    if (["neck", "jbipcneck", "defneck"].includes(key)) bones.neck ??= obj.name;
    if (["head", "head01", "jbipchead", "defhead"].includes(key))
      bones.head ??= obj.name;
    if (["hips", "pelvis", "jbipchips", "defpelvis", "defspine"].includes(key))
      bones.hips ??= obj.name;
  });
  if (!bones.head || !bones.hips)
    throw Error(
      "This GLB needs head and hips or pelvis bones. Use a ReelForge ZIP for custom bone names.",
    );
  for (const clip of asset.animations) {
    const key = keyOf(clip.name.split("|").at(-1));
    const matches = {
      Idle: /^(idle|standingidle|breathingidle|stand)/,
      Walk: /^walk/,
      Run: /^run/,
      Sprint: /^sprint/,
      Sit: /^sit/,
      Call: /^call|^phonecall/,
      Talk: /^talk|^speak/,
      Wave: /^wav/,
      Jump: /^jump/,
      Dance: /^dance/,
      Turn: /^turn/,
      Point: /^point/,
      Laugh: /^laugh/,
      Clap: /^clap/,
      Cheer: /^cheer/,
      Shrug: /^shrug/,
      Crouch: /^crouch/,
      Listen: /^listen/,
    };
    for (const [name, pattern] of Object.entries(matches))
      if (pattern.test(key)) animations[name] ??= clip.name;
  }
  // Prefer forward cycles and complete or stable phases over the first
  // alphabetical clip (often a strafing, landing or sitting-down segment).
  const clips = new Map(
    asset.animations.map((a) => [keyOf(a.name.split("|").at(-1)), a.name]),
  );
  for (const [action, names] of Object.entries({
    Idle: ["unarmedidle", "idle"],
    Walk: ["walking a", "walk", "walking"],
    Run: ["running a", "run", "running"],
    Sprint: ["sprint", "running b", "run"],
    Sit: ["sitchairidle", "sitchairpose", "sitidle", "sit"],
    "Take seat": ["sitchairdown"],
    "Get up": ["sitchairstandup"],
    Jump: ["jumpfullshort", "jump"],
    "Pick up": ["pickup"],
  })) {
    const preferred = names.map((n) => clips.get(keyOf(n))).find(Boolean);
    if (preferred) animations[action] = preferred;
  }
  return { bones, animations };
}
const emotions = {
  Happy: "smile",
  Smirk: "asymmetric",
  Laughing: "smile",
  Shocked: "brow_raise",
  Nervous: "brow_raise",
  Sad: "frown",
  Angry: "frown",
  Suspicious: "squint",
  Deadpan: "squint",
  Confused: "asymmetric",
  Embarrassed: "lip_press",
};
const visemes = {
  A: "viseme_MM",
  B: "viseme_EE",
  C: "viseme_EE",
  D: "viseme_aa",
  E: "viseme_O",
  F: "viseme_O",
  G: "viseme_FF",
  H: "viseme_aa",
};
export function faceWeights(s, speech, pose, blink, gain) {
  // Charbaby max composition. Speech and blinking never replace a brow or smile.
  const out = {};
  function merge(weights, scale = 1) {
    for (const [key, value] of Object.entries(weights || {}))
      out[key] = Math.max(out[key] || 0, clamp(value * scale));
  }
  merge({ [s.mood]: 0.8 }, gain);
  merge(
    presets[emotions[s.mood]],
    gain *
      (["Deadpan", "Nervous", "Sad", "Confused"].includes(s.mood) ? 0.56 : 1),
  );
  if (s.mood === "Sad") merge({ browInnerUp: 0.86 }, gain);
  if (s.mood === "Confused")
    merge({ browInnerUp: 0.5, browOuterUpLeft: 0.9 }, gain);
  merge(presets.blink, blink);
  merge({
    blink,
    eyeSquintLeft: pose.squint,
    eyeSquintRight: pose.squint,
    browOuterUpRight: pose.oneBrow * 12,
  });
  const gaze = clamp(Math.abs(pose.gaze) / 0.44),
    tilt = clamp(Math.abs(pose.lower) / 0.26);
  for (const side of ["Left", "Right"]) {
    merge({
      ["eyeLook" + (pose.gaze > 0 === (side === "Left") ? "Out" : "In") + side]:
        gaze,
      ["eyeLook" + (pose.lower > 0 ? "Down" : "Up") + side]: tilt,
    });
  }
  const volume = clamp(speech.volume);
  const mouth = presets[visemes[speech.shape]];
  merge(mouth, speech.shape === "A" ? 1 : Math.min(1, volume * 2.4));
  merge({
    mouth: volume,
    round: speech.round,
    jawOpen: volume,
    mouthFunnel: speech.round * 0.72,
    mouthPucker: speech.round * 0.45,
  });
  // Common VRM and Ready Player Me aliases on embedded morph channels.
  const vowel =
    speech.shape === "F"
      ? "ou"
      : speech.round > 0.55
        ? "oh"
        : speech.shape === "B"
          ? "ee"
          : "aa";
  merge({
    [vowel]: volume,
    ["viseme_" + vowel]: volume,
    viseme_PP: speech.shape === "A" ? 1 : 0,
    eyeBlinkLeft: Math.max(blink, pose.wink || 0),
    browInnerUp: (pose.brow || 0) * 11,
    browDownLeft: -(pose.brow || 0) * 10,
    browDownRight: -(pose.brow || 0) * 10,
    mouthFrownLeft: -pose.smileShift * 8,
    mouthFrownRight: -pose.smileShift * 8,
    eyeWideLeft: pose.wide || 0,
    eyeWideRight: pose.wide || 0,
    mouthSmileLeft: pose.smileShift * 9,
    mouthSmileRight: pose.smileShift * 9,
    eyeBlinkRight: blink,
    blinkLeft: Math.max(blink, pose.wink || 0),
    blinkRight: blink,
  });
  if (["Happy", "Laughing", "Sad", "Angry", "Shocked"].includes(s.mood)) {
    const emotion = {
      Happy: "happy",
      Laughing: "happy",
      Sad: "sad",
      Angry: "angry",
      Shocked: "surprised",
    }[s.mood];
    merge({ [emotion]: 0.76 }, gain);
  }
  return out;
}
export function faceDriver(meshes, c, s) {
  const design = designFor(c);
  const targets = [];
  for (const mesh of meshes) {
    const dictionary = new Map(
      Object.entries(mesh.morphTargetDictionary).map(([key, i]) => [
        keyOf(key),
        i,
      ]),
    );
    targets.push({ mesh, dictionary, driven: new Set() });
  }
  return (t, u, speech, acting, blink) => {
    const weights = faceWeights(
      s,
      speech,
      acting,
      blink,
      expressionAt(s, t, u, acting, design).gain,
    );
    for (const { mesh, dictionary, driven } of targets) {
      const values = mesh.morphTargetInfluences;
      for (const i of driven) values[i] = 0;
      for (const [name, value] of Object.entries(weights)) {
        const i = dictionary.get(keyOf(c.expressions?.[name] || name));
        if (i == null) continue;
        if (!driven.has(i)) {
          driven.add(i);
          values[i] = 0;
        }
        values[i] = Math.max(values[i], value);
      }
    }
  };
}
