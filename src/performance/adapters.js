// Style adapters: translate ONE universal performance score into each
// renderer's native language. Same acting, five bodies:
//  - Toon/M2D (canvas cutout): 2D squash, drawn overlays, noodle-arm bends
//  - Ink (canvas puppet): same, monochrome-safe overlay set, gentler squash
//  - Clay/Facet (Three.js bones): bone scale squash/stretch, head/hand
//    rotation deltas, morph-target weights for face extremes
//  - Imported GLB/VRM: bone scale + blendshape names (VRM presets), finger
//    chain curls; missing bones/blendshapes degrade to zero, never throw.
import { clamp } from "./score.js";

const OVERLAYS_BY_MOOD = {
  Angry: ["vein", "steam"], Sad: ["tears"], Embarrassed: ["blush", "sweat"],
  Shocked: ["shock-lines", "exclaim"], Happy: ["sparkle"],
  Excited: ["sparkle", "hearts"], Nervous: ["sweat"],
  Suspicious: ["shadow-face"], Laughing: ["tears"],
};
export const overlaysFor = (s, perf) => {
  const base = OVERLAYS_BY_MOOD[s.mood] || [];
  const extra = [];
  if (perf?.face.veinPulse > 0.25 && !base.includes("vein")) extra.push("vein");
  if (perf?.reaction.jawDrop > 0.5) extra.push("exclaim");
  return [...base, ...extra];
};

/** Canvas styles (Toon, M2D, Ink): transform + overlay deltas. */
export function canvasAdapter(perf, look) {
  if (!perf) return null;
  const ink = look === "Ink", k = ink ? 0.55 : 1;
  const squash = clamp(perf.body.squash - perf.body.stretch, -0.2, 0.2) * k;
  return {
    scaleX: 1 + squash * 0.6, scaleY: 1 - squash,
    rotate: (perf.body.lean - perf.reaction.recoil) * k + perf.body.fall * 1.35,
    translateX: perf.body.slideIn * k,
    translateY: perf.body.fall * 0.55,
    spin: perf.body.spin,
    eyeScale: 1 + perf.face.eyePop * k,
    mouthScale: 1 + (perf.face.mouthScale - 1) * k,
    jawDrop: perf.reaction.jawDrop,
    tremble: perf.body.tremble,
    smear: perf.body.smear && !ink,
    overlays: ink ? overlaysFor({ mood: perf.mood }, perf)
      .filter((o) => ["sweat", "vein", "exclaim", "shock-lines"].includes(o))
      : null, // Toon/M2D overlay drawing stays with existing paths + these
    fingers: perf.hands.fingers, handMicro: perf.hands.micro,
    prop: perf.prop,
  };
}

/** Bone styles (Clay, Facet): scale/rotation deltas for puppet bones. */
export function boneAdapter(perf, look) {
  if (!perf) return null;
  const facet = look === "Facet", k = facet ? 0.7 : 1;
  const squash = clamp(perf.body.squash - perf.body.stretch, -0.14, 0.14) * k;
  return {
    bodyScale: { x: 1 + squash * 0.7, y: 1 - squash, z: 1 + squash * 0.7 },
    headScale: 1 + perf.face.eyePop * 0.12 * k,
    headRot: {
      x: perf.reaction.flinch * 0.16 + perf.reaction.nodAlong * 0.05,
      y: perf.reaction.eyeDart * 0.3,
      z: perf.body.lean * 0.8,
    },
    torsoRotZ: (perf.body.lean - perf.reaction.recoil) * k,
    rootY: -perf.body.fall * 0.9, rootRotZ: perf.body.fall * 1.3,
    rootX: perf.body.slideIn * k, spinY: perf.body.spin,
    morphs: {
      jawOpen: clamp(perf.reaction.jawDrop + (perf.face.mouthScale - 1) * 0.5),
      eyeWide: clamp(perf.face.eyePop),
      browUp: clamp(perf.reaction.browFlash),
      blush: clamp(perf.face.blushSpread),
      tear: clamp(perf.face.tears),
    },
    fingers: perf.hands.fingers, handMicro: perf.hands.micro,
    prop: perf.prop,
  };
}

/** Imported GLB/VRM: VRM preset blendshapes + generic morph fallbacks. */
export function importedAdapter(perf) {
  const bone = boneAdapter(perf, "Clay");
  if (!bone) return null;
  return {
    ...bone,
    blendshapes: {
      surprised: clamp(perf.face.eyePop + perf.reaction.jawDrop * 0.6),
      angry: clamp(perf.face.veinPulse),
      sad: clamp(perf.face.tears),
      happy: clamp(perf.face.sparkle),
      relaxed: clamp(perf.face.blushSpread * 0.6),
      aa: clamp(perf.reaction.jawDrop),
      blink: clamp(perf.reaction.flinch * 0.8),
    },
    // Finger chain names used by VRM/Avaturn-style rigs; absent bones skip.
    fingerChains: ["thumb", "index", "middle", "ring", "little"]
      .map((name, i) => ({ name, curl: perf.hands.fingers[i] ?? 0 })),
  };
}

export function adaptPerformance(perf, look) {
  if (!perf) return null;
  if (look === "Toon" || look === "M2D" || look === "Ink")
    return { kind: "canvas", ...canvasAdapter(perf, look) };
  if (look === "Imported" || look === "VRM" || look === "GLB")
    return { kind: "imported", ...importedAdapter(perf) };
  return { kind: "bone", ...boneAdapter(perf, look || "Clay") };
}
