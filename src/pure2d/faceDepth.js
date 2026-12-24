// Pure-2D face depth — the small channels that stop a flat cartoon face
// reading as a mask: cheek raise (Duchenne), nose scrunch, asymmetric lip,
// eyelid weight, pupil dilation. Per mood × intensity, pulsed on the
// stress landmark, deterministic in t. Asymmetry side is hashed from the
// character id, so any new character auto-wires with their own dominant
// side and keeps it forever.
//
// Adult/political: deformation channels (scrunch, lip asym, cheek) are
// damped by ADULT_DAMP 0.28 — readable, never rubber. Pupil/eyelid are
// physiology, not rubber, so they damp only halfway.
import { clamp, smooth, familyOf, dampFor, stressAt, hash01 } from "./locomotion.js";

// Mood table: [cheekRaise, noseScrunch, lipAsym, eyelidWeight, pupil]
// eyelidWeight 0 wide .. 1 heavy-lidded; pupil -1 constrict .. +1 dilate.
const MOODS = Object.freeze({
  Neutral:     [0.05, 0,    0.05, 0.25, 0],
  Happy:       [0.75, 0.10, 0.15, 0.35, 0.35],
  Excited:     [0.85, 0.15, 0.20, 0.10, 0.65],
  Laughing:    [1.0,  0.35, 0.25, 0.75, 0.30],
  Shocked:     [0,    0.10, 0.10, 0.0,  -0.55],
  Angry:       [0.10, 0.85, 0.55, 0.45, -0.25],
  Sad:         [0,    0.15, 0.20, 0.80, -0.10],
  Nervous:     [0.15, 0.30, 0.45, 0.40, 0.45],
  Suspicious:  [0.05, 0.45, 0.80, 0.55, -0.35],
  Serious:     [0,    0.25, 0.30, 0.40, -0.15],
  Embarrassed: [0.55, 0.20, 0.35, 0.60, 0.50],
  Romantic:    [0.60, 0.05, 0.10, 0.55, 0.90],
  Smug:        [0.45, 0.20, 0.90, 0.50, 0.10],
  Disgusted:   [0.20, 1.0,  0.60, 0.50, -0.40],
});
const pulse = (d, rise = 0.1, fall = 0.5) =>
  smooth((d + rise) / rise) * (1 - smooth((d - 0.04) / fall));

/**
 * Sample face-depth channels at shot time t.
 * ctx: { character|c } — id hashes the asymmetry side/amount.
 * All channels 0..1 except pupil (-1..1) and lipAsym (signed: + dominant
 * corner up). cheek/lid split left/right with the hashed asymmetry.
 */
export function faceDepth(s, t, ctx = {}) {
  const c = ctx.character || ctx.c || {};
  const family = familyOf(s, c);
  const damp = dampFor(family);
  const physio = damp === 1 ? 1 : 0.72; // pupil/lid: half-damped for adults
  const mood = s.visibleMood || s.mood || "Neutral";
  const [cheek, scrunch, asym, lid, pupil] = MOODS[mood] || MOODS.Neutral;
  const energy = clamp(s.intensity ?? 0.85);
  const d = (s.start || 0) + t - stressAt(s, t);
  const beat = 0.55 + 0.45 * pulse(d);          // channels swell on the beat
  const settle = smooth(t / 0.35);              // mood arrives, not pops
  const side = hash01(c.id || c.name || s.side || "core") > 0.5 ? 1 : -1;
  const asymAmt = 0.7 + 0.6 * hash01((c.id || s.side || "core") + ":asym");

  const cheekV = clamp(cheek * energy * beat * settle) * damp;
  const lidV = clamp(lid * (0.6 + 0.4 * energy) * settle +
    (mood === "Sad" ? clamp((t - 0.4) / 1.2) * 0.15 : 0));
  return {
    family, mood,
    cheekRaise: {
      left: clamp(cheekV * (side > 0 ? 1 : 0.82)),
      right: clamp(cheekV * (side > 0 ? 0.82 : 1)),
    },
    noseScrunch: clamp(scrunch * energy * beat * settle) * damp,
    // Signed corner lift: smug/suspicious one-sided smirk, side is identity.
    lipAsym: clamp(asym * asymAmt * energy * settle, 0, 1.2) * damp * side,
    eyelidWeight: {
      left: clamp(lidV * (mood === "Suspicious" && side > 0 ? 1.25 : 1)) * physio,
      right: clamp(lidV * (mood === "Suspicious" && side < 0 ? 1.25 : 1)) * physio,
    },
    pupilDilation: clamp(pupil * energy * (0.7 + 0.3 * pulse(d, 0.15, 0.9)) * settle, -1, 1) * physio,
    // Supporting channels renderers asked for alongside depth:
    browInner: clamp((mood === "Sad" || mood === "Nervous" ? 0.7
      : mood === "Angry" ? -0.6 : 0.1) * energy * settle, -1, 1) * (0.4 + 0.6 * damp),
    chinTremble: mood === "Sad" || mood === "Nervous"
      ? Math.sin(((s.start || 0) + t) * 26) * 0.05 * energy * damp * settle : 0,
    nostrilFlare: clamp(scrunch * 0.7 * energy * beat) * damp,
  };
}
