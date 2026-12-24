// Movement primitives: the ReelForge 2D movement language, cataloged frame by
// frame from TYP-2D-Cafe-Test.mp4 (8.0s, 24fps, 192 frames) + the Clay pair
// identity sheet. See MOVEMENT-CATALOG.md for every observed timestamp.
//
// A primitive is DATA + a sampler: name, duration, easing, anticipation/apex/
// hold timing, and peak channel values. Channels match the existing engine:
//   rotations rad (headTilt, lean, torsoTwist, browAngle)
//   translations px at reference height 1000 (headX/Y, hipsY, hipX, shoulderY)
//   hand offsets in arm-length units from idle (handLX/LY, handRX/RY)
//   face deltas in src/face.js units (eyeOpen, eyeSquint, pupilScale, browRaise)
//   mouth in src/mouth.js units (mouthWidth 1=full grin, >1 past head edge;
//     mouthJaw 0..1, mouthCorner -1..1, lipPress, teeth, tongue)
//   squash: volume-preserving amount for springs.squashStretch (+tall/-wide)
//   armBendL/R: noodle curvature -1..1 (IK pole bow), gazeX/Y -1..1,
//   puff/slump/chinUp/tremble/boil/smear/mouthWobble/mouthAsym 0..1,
//   chestScale/eyeScale/cheekScale: scale deltas (0.45 = +45%)
//   handShapeL/R: discrete src/poses.js HANDS names, switch at apex.
// Zero dependencies, pure functions, deterministic. Timing law from the clip:
// anticipation dip 83-220ms -> snap apex in 1-2 frames (42-83ms) -> HOLD the
// readable pose -> settle oscillation (overshoot ~12%, 1.5 cycles, 320-520ms).
// Holds are never dead: breath/blink/weight-shift/boil run underneath.

export const FPS = 24;
export const FRAME_MS = 1000 / FPS; // 41.67ms: one drawing at 24fps
export const TIMING = Object.freeze({
  snapMs: 42,          // 1 frame: eye-pop, brow slam (clip f157->158)
  popMs: 83,           // 2 frames: full pose arrival (clip f157->160 = 125ms incl. arms)
  anticipationMs: 110, // default wind-up (clip crouch 167ms before explosion)
  anticipationMaxMs: 220,
  gestureApexLeadMs: 0, // apex ON the stressed word / vocal accent
  followThroughMs: 320,
  settleOvershoot: 0.12,
  settleCycles: 1.5,
  holdMinMs: 250,      // readable pose hold before settle/exit
  boilFps: 8,          // boiling line redraw rate on holds
  drawingsPerSecond: 12, // on-twos default; pops/snaps on ones
  blinkCloseMs: 70, blinkHoldMs: 50, blinkOpenMs: 110,
  mouthClosureMs: 35, mouthOpenMs: 75, mouthLeadMs: 50,
  frozenPoseMaxMs: 3000, // QA gate: alive-motion must break any longer freeze
});

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
// Local easing subset (names match src/easing.js EASINGS; inlined so this
// module stays importable standalone and in the no-CDN demo).
export const MOVEMENT_EASINGS = Object.freeze({
  linear: (t) => clamp(t),
  hold: (t) => (clamp(t) < 1 ? 0 : 1),
  easeInOutSine: (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2,
  easeInOutCubic: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  easeOutCubic: (t) => 1 - Math.pow(1 - clamp(t), 3),
  easeOutBack: (t, s = 1.70158) => { t = clamp(t) - 1; return 1 + (s + 1) * t ** 3 + s * t ** 2; },
  easeOutElastic: (t) => { t = clamp(t); if (t === 0 || t === 1) return t;
    return Math.pow(2, -10 * t) * Math.sin((t - 0.08) * 2 * Math.PI / 0.32) + 1; },
  easeOutBounce: (t) => { t = clamp(t); const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375; },
  snap: (t) => 1 - Math.pow(1 - clamp(t), 5), // most travel in first third
});

/** Channels whose exaggeration is damped for political-adult characters. */
export const ADULT_DAMPED = Object.freeze(['squash', 'mouthWidth', 'mouthJaw', 'eyeScale', 'eyeOpen', 'cheekScale']);
export const ADULT_FACTOR = 0.45; // adult weight, not rubber (master prompt)

export const PRIMITIVES = Object.freeze({
  "eye-pop": Object.freeze({"name": "eye-pop", "category": "face", "durationMs": 250, "frames24": 6.0, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 120, "rest": 0, "repeat": 1, "channels": {"eyeScale": 0.45, "eyeOpen": 0.35, "pupilScale": -0.4, "browRaise": 16}, "observed": "clip 6.54-6.62s f157-158 Girl: half-lid to huge round eyes in 1 frame (42ms), held through scream", "description": "Eyes balloon past head-socket size, pupils shrink: the shock read. Snap in 1-2 frames, never ease."}),
  "eye-squint-squeeze": Object.freeze({"name": "eye-squint-squeeze", "category": "face", "durationMs": 420, "frames24": 10.1, "easing": "easeOutBack", "anticipationMs": 42, "apexMs": 182, "holdMs": 180, "rest": 0, "repeat": 1, "channels": {"eyeOpen": -0.75, "eyeSquint": 0.8, "browRaise": -4, "mouthCorner": 0.6}, "observed": "clip 4.67-4.83s f112-116 Boy laugh squeeze; 6.46-6.54s f155-157 Girl pre-scream squeeze", "description": "Eyes crush to slits/arcs. Laugh, emphasis, or the wind-up before an explosion."}),
  "lid-half-drop": Object.freeze({"name": "lid-half-drop", "category": "face", "durationMs": 600, "frames24": 14.4, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 200, "holdMs": 2400, "rest": 1, "repeat": 1, "channels": {"eyeOpen": -0.42, "eyeSquint": 0.45, "browRaise": -3, "headTilt": 0.06}, "observed": "clip 0.00-6.33s Girl entire first act: lids at ~55% open, gaze sideways at Boy", "description": "Unimpressed lids. Slow drop (not a blink), then held for seconds; only blinks/breath move."}),
  "pupil-shrink": Object.freeze({"name": "pupil-shrink", "category": "face", "durationMs": 180, "frames24": 4.3, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 300, "rest": 0, "repeat": 1, "channels": {"pupilScale": -0.45, "eyeOpen": 0.15}, "observed": "clip 6.62s f159 Girl pupils tiny inside popped whites", "description": "Fear/shock pupil constriction, 1-frame snap paired with eye-pop."}),
  "pupil-dilate": Object.freeze({"name": "pupil-dilate", "category": "face", "durationMs": 500, "frames24": 12.0, "easing": "easeOutCubic", "anticipationMs": 0, "apexMs": 166, "holdMs": 600, "rest": 0, "repeat": 1, "channels": {"pupilScale": 0.4, "eyeOpen": 0.08, "mouthCorner": 0.5}, "observed": "sheet bottom-right heart-eyes/expression row; not in clip", "description": "Love/awe dilation, slow swell opposite of pupil-shrink."}),
  "brow-raise-pop": Object.freeze({"name": "brow-raise-pop", "category": "face", "durationMs": 220, "frames24": 5.3, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 200, "rest": 0, "repeat": 1, "channels": {"browRaise": 18, "browAngle": -0.08, "eyeOpen": 0.18}, "observed": "clip 6.58s f158 Girl brows jump with eye-pop; Boy talk peaks 0.38s/3.62s", "description": "Both brows leap up: surprise/question. 2-frame snap, overshoot +12%."}),
  "brow-angry-slam": Object.freeze({"name": "brow-angry-slam", "category": "face", "durationMs": 260, "frames24": 6.2, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 500, "rest": 1, "repeat": 1, "channels": {"browAngle": 0.55, "browRaise": -9, "eyeSquint": 0.4}, "observed": "clip 6.38-6.46s f153-155 Girl brows slam down/in before crouch", "description": "Brows crash into a V in 2 frames and stay: anger locks in before body moves."}),
  "brow-one-up": Object.freeze({"name": "brow-one-up", "category": "face", "durationMs": 380, "frames24": 9.1, "easing": "easeOutBack", "anticipationMs": 0, "apexMs": 126, "holdMs": 900, "rest": 1, "repeat": 1, "channels": {"browRaise": 7, "browAngle": 0.14, "mouthCorner": 0.35, "headTilt": -0.07}, "observed": "sheet Girl expression row 1 (smirk); clip Girl 0-6.3s slight asymmetry", "description": "One brow up, one flat: smug/contempt/skepticism. Asymmetric, held."}),
  "brow-sad-lift": Object.freeze({"name": "brow-sad-lift", "category": "face", "durationMs": 700, "frames24": 16.8, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 220, "holdMs": 800, "rest": 1, "repeat": 1, "channels": {"browAngle": -0.45, "browRaise": 5, "eyeOpen": -0.2, "mouthCorner": -0.7}, "observed": "sheet Boy shock/sad face row; docs sad mood", "description": "Inner brow ends lift slowly: sadness builds, never pops."}),
  "blink-normal": Object.freeze({"name": "blink-normal", "category": "face", "durationMs": 230, "frames24": 5.5, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 83, "holdMs": 50, "rest": 0, "repeat": 1, "channels": {"eyeOpen": -1.0}, "observed": "clip Girl ~2.54-2.75s f61-66 (slow variant); Boy micro-blinks in talk holds", "description": "70ms close / 50ms hold / 110ms open (src/alive.js). On pauses >250ms and reaction beats."}),
  "blink-slow": Object.freeze({"name": "blink-slow", "category": "face", "durationMs": 700, "frames24": 16.8, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 180, "rest": 0, "repeat": 1, "channels": {"eyeOpen": -1.0, "headTilt": 0.04}, "observed": "clip 5.00-5.17s f120-124 Girl slow blink during Boy thumbs boast", "description": "220/180/300ms: contempt, sleepy, unimpressed. The listener's only move in a long hold."}),
  "blink-double": Object.freeze({"name": "blink-double", "category": "face", "durationMs": 510, "frames24": 12.2, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 170, "holdMs": 40, "rest": 0, "repeat": 2, "channels": {"eyeOpen": -1.0}, "observed": "docs alive.js double pattern; Boy 3.75-3.88s f90-93 processing blink pair", "description": "Two blinks ~320ms apart: surprise/processing. Repeats=2 in envelope keys."}),
  "blink-squeeze": Object.freeze({"name": "blink-squeeze", "category": "face", "durationMs": 350, "frames24": 8.4, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 160, "rest": 0, "repeat": 1, "channels": {"eyeOpen": -1.0, "eyeSquint": 0.6, "squash": -0.05}, "observed": "clip 4.75s f114 Boy laugh; 5.50-5.75s f132-138 smug closed-eye hold", "description": "Hard shut + hold: laugh, pain, punchline emphasis."}),
  "gaze-saccade": Object.freeze({"name": "gaze-saccade", "category": "face", "durationMs": 90, "frames24": 2.2, "easing": "snap", "anticipationMs": 0, "apexMs": 69, "holdMs": 400, "rest": 1, "repeat": 1, "channels": {"gazeX": 0.75, "gazeY": 0.05}, "observed": "clip Boy gaze locked on Girl 0-6.3s; Girl side-eye return gaze whole clip", "description": "Pupils dart in ~45-90ms, head follows 150-250ms later (eyes first, always)."}),
  "gaze-lock": Object.freeze({"name": "gaze-lock", "category": "face", "durationMs": 300, "frames24": 7.2, "easing": "easeOutCubic", "anticipationMs": 0, "apexMs": 100, "holdMs": 1500, "rest": 1, "repeat": 1, "channels": {"gazeX": 0.75, "headTilt": 0.05, "lean": 0.05}, "observed": "clip 0.00-4.58s Boy point+gaze lock on Girl", "description": "Confrontation eyeline: pupils + head + lean all commit to partner."}),
  "gaze-avert": Object.freeze({"name": "gaze-avert", "category": "face", "durationMs": 450, "frames24": 10.8, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 150, "holdMs": 700, "rest": 0, "repeat": 1, "channels": {"gazeX": -0.85, "gazeY": -0.25, "headTilt": -0.1}, "observed": "sheet Girl side glance; docs look-away-on-lies", "description": "Look away up-left: lying, guilt, dismissing. Slower than saccade-to-target."}),
  "mouth-grin-stretch": Object.freeze({"name": "mouth-grin-stretch", "category": "face", "durationMs": 380, "frames24": 9.1, "easing": "easeOutBack", "anticipationMs": 42, "apexMs": 168, "holdMs": 500, "rest": 1, "repeat": 1, "channels": {"mouthWidth": 1.0, "mouthJaw": 0.38, "mouthCorner": 1.0, "eyeSquint": 0.3}, "observed": "clip Boy grin 0.00s, 2.12-2.25s f51-54 teeth grin ~0.68x head width, corners past cheek line", "description": "Enormous grin: width 1.0 = corners at/past face edge, teeth band shows. Core-six only at full size."}),
  "mouth-shout-open": Object.freeze({"name": "mouth-shout-open", "category": "face", "durationMs": 300, "frames24": 7.2, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 600, "rest": 0, "repeat": 1, "channels": {"mouthWidth": 0.92, "mouthJaw": 1.0, "headTilt": -0.08, "squash": 0.08}, "observed": "clip Girl scream 6.62-7.88s f159-189 mouth ~0.92x head width, ~0.58x head height; Boy O-mouth 0.25s/2.50s", "description": "Jaw drops to full open, mouth wider than cheeks: shout/scream. Snap 2 frames."}),
  "mouth-o-pop": Object.freeze({"name": "mouth-o-pop", "category": "face", "durationMs": 240, "frames24": 5.8, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 180, "rest": 0, "repeat": 1, "channels": {"mouthWidth": 0.38, "mouthJaw": 0.55, "browRaise": 10}, "observed": "clip Boy 0.25s f6, 1.38s f33, 2.38s f57 round O between grins (talk cycle)", "description": "Small round O: surprise/talk vowel peak. Alternates with grin at ~2-3Hz in excited talk."}),
  "mouth-smirk-slide": Object.freeze({"name": "mouth-smirk-slide", "category": "face", "durationMs": 500, "frames24": 12.0, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 166, "holdMs": 1200, "rest": 1, "repeat": 1, "channels": {"mouthWidth": 0.62, "mouthJaw": 0.08, "mouthCorner": 0.7, "mouthAsym": 0.5}, "observed": "clip Girl smirk 0-6.33s; Boy smug smile 4.88-5.00s f117-120", "description": "One corner slides up sideways: smug/contempt. Asymmetry is the read."}),
  "mouth-flatline": Object.freeze({"name": "mouth-flatline", "category": "face", "durationMs": 320, "frames24": 7.7, "easing": "easeOutCubic", "anticipationMs": 0, "apexMs": 106, "holdMs": 900, "rest": 1, "repeat": 1, "channels": {"mouthWidth": 0.55, "mouthJaw": 0.02, "mouthCorner": -0.25, "lipPress": 0.7}, "observed": "clip Girl 6.42s f154 mouth flattens before explosion; sheet Girl flat face", "description": "Mouth presses to a line: suppressed anger, deadpan. Precedes explosions."}),
  "mouth-wobble": Object.freeze({"name": "mouth-wobble", "category": "face", "durationMs": 900, "frames24": 21.6, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 5, "channels": {"mouthWidth": 0.6, "mouthJaw": 0.16, "mouthCorner": -0.8, "mouthWobble": 1.0}, "observed": "sheet sad/worried faces; docs wobble mouthBias", "description": "Trembling lip ~6Hz small amplitude: about to cry. Repeat envelope."}),
  "jaw-drop": Object.freeze({"name": "jaw-drop", "category": "face", "durationMs": 420, "frames24": 10.1, "easing": "easeOutBack", "anticipationMs": 83, "apexMs": 223, "holdMs": 500, "rest": 0, "repeat": 1, "channels": {"mouthJaw": 0.85, "mouthWidth": 0.55, "headY": 10, "eyeOpen": 0.25}, "observed": "clip Girl 6.58-6.67s f158-160 jaw falls as arms fly up", "description": "Whole jaw/head drops with mouth: disbelief. Slower than shout snap, overshoots."}),
  "teeth-grit": Object.freeze({"name": "teeth-grit", "category": "face", "durationMs": 300, "frames24": 7.2, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 700, "rest": 1, "repeat": 1, "channels": {"mouthWidth": 0.85, "mouthJaw": 0.14, "teeth": 1.0, "browAngle": 0.4, "tremble": 0.4}, "observed": "clip Girl 7.88s f189 scream morphs to gritted teeth; Boy teeth grin 2.25s", "description": "Teeth clenched wide, jaw shut: rage/effort. Add tremble at high intensity."}),
  "tongue-out": Object.freeze({"name": "tongue-out", "category": "face", "durationMs": 450, "frames24": 10.8, "easing": "easeOutBack", "anticipationMs": 42, "apexMs": 192, "holdMs": 400, "rest": 0, "repeat": 1, "channels": {"mouthJaw": 0.5, "tongue": 1.0, "eyeSquint": 0.5, "headTilt": 0.14}, "observed": "sheet Boy expression row tongue-out face; not in clip", "description": "Teasing tongue, head tilt, squint. Comedy beat only."}),
  "cheek-puff": Object.freeze({"name": "cheek-puff", "category": "face", "durationMs": 600, "frames24": 14.4, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 200, "holdMs": 500, "rest": 0, "repeat": 1, "channels": {"cheekScale": 0.35, "mouthWidth": 0.3, "lipPress": 0.6, "puff": 0.3}, "observed": "docs puff posture; Boy chest puff 4.88-6.25s is body variant", "description": "Cheeks inflate: holding breath/words, suppressed laugh."}),
  "head-tilt-curious": Object.freeze({"name": "head-tilt-curious", "category": "head", "durationMs": 550, "frames24": 13.2, "easing": "easeOutBack", "anticipationMs": 0, "apexMs": 183, "holdMs": 700, "rest": 0, "repeat": 1, "channels": {"headTilt": 0.22, "browRaise": 6, "gazeX": 0.3}, "observed": "sheet confused tilt; Boy talk tilts 0.62-0.88s +-0.1rad", "description": "Big curious tilt ~13deg with brow lift. Question beats."}),
  "head-tilt-smug": Object.freeze({"name": "head-tilt-smug", "category": "head", "durationMs": 650, "frames24": 15.6, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 216, "holdMs": 1400, "rest": 1, "repeat": 1, "channels": {"headTilt": -0.12, "headY": -8, "chinUp": 1.0, "eyeOpen": -0.3}, "observed": "clip Boy 4.88-6.25s chin up, head back during thumbs boast; Girl counter-tilt", "description": "Chin lifts, head tips back: superiority. Slow in, long hold."}),
  "head-bob-talk": Object.freeze({"name": "head-bob-talk", "category": "head", "durationMs": 360, "frames24": 8.6, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 120, "holdMs": 0, "rest": 0, "repeat": 3, "channels": {"headY": 9, "headTilt": 0.05, "squash": -0.04}, "observed": "clip Boy talk bob 0-4.58s, peaks on grin/O alternation ~2.8Hz", "description": "Talk bob synced to vocal accents: down on stressed word, up between. Repeat."}),
  "head-shake-no": Object.freeze({"name": "head-shake-no", "category": "head", "durationMs": 720, "frames24": 17.3, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"headTilt": 0.16, "gazeX": -0.4}, "observed": "docs head-shake gesture; Girl micro-shake 6.38s f153", "description": "Side-to-side no: 3 swings, amplitude decays. Tilt+turn fake in 2D front view."}),
  "head-nod-yes": Object.freeze({"name": "head-nod-yes", "category": "head", "durationMs": 640, "frames24": 15.4, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 213, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"headY": 14, "headTilt": 0.06}, "observed": "docs nod gesture; Boy affirming nods in talk beats", "description": "Two nods, second smaller. Down-stroke faster than up (60/40)."}),
  "head-recoil-back": Object.freeze({"name": "head-recoil-back", "category": "head", "durationMs": 280, "frames24": 6.7, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 350, "rest": 0, "repeat": 1, "channels": {"headY": -16, "headX": -18, "headTilt": -0.14, "eyeOpen": 0.3}, "observed": "clip Boy exits/recoils left 6.62-7.00s f159-168 as Girl explodes", "description": "Head jerks back/up away from threat in 2-3 frames, then freeze."}),
  "head-lean-in": Object.freeze({"name": "head-lean-in", "category": "head", "durationMs": 600, "frames24": 14.4, "easing": "easeOutCubic", "anticipationMs": 83, "apexMs": 283, "holdMs": 800, "rest": 1, "repeat": 1, "channels": {"headX": 26, "headY": 6, "lean": 0.12, "gazeX": 0.6}, "observed": "clip Boy leans toward Girl 1.75-2.12s push-in beat f42-51 (camera+lean)", "description": "Head+torso invade partner space: confrontation/intimacy. Anticipation dip back first."}),
  "head-drop-sad": Object.freeze({"name": "head-drop-sad", "category": "head", "durationMs": 900, "frames24": 21.6, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 220, "holdMs": 1000, "rest": 1, "repeat": 1, "channels": {"headY": 24, "headTilt": 0.14, "slump": 0.6, "eyeOpen": -0.3}, "observed": "sheet sad faces; docs slump", "description": "Head sinks, gaze down: defeat. Slowest head move, no overshoot."}),
  "head-pop-up": Object.freeze({"name": "head-pop-up", "category": "head", "durationMs": 300, "frames24": 7.2, "easing": "easeOutBack", "anticipationMs": 83, "apexMs": 183, "holdMs": 300, "rest": 0, "repeat": 1, "channels": {"headY": -20, "squash": 0.1, "browRaise": 12}, "observed": "clip Girl head snaps up 6.54-6.62s from crouch; Boy grin pops 3.62s f87", "description": "Idea/startle pop: dip 83ms then stretch up past neutral, settle."}),
  "double-take": Object.freeze({"name": "double-take", "category": "head", "durationMs": 680, "frames24": 16.3, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 220, "rest": 0, "repeat": 1, "channels": {"headTilt": 0.18, "gazeX": 0.85, "eyeScale": 0.3, "headX": 20}, "observed": "grammar from clip gaze locks; not isolated in clip", "description": "Look, look away, snap back bigger: two saccades + eye-pop on second."}),
  "point-jab": Object.freeze({"name": "point-jab", "category": "hands", "durationMs": 520, "frames24": 12.5, "easing": "snap", "anticipationMs": 110, "apexMs": 193, "holdMs": 650, "rest": 1, "repeat": 1, "channels": {"handRX": 0.85, "handRY": -0.55, "armBendR": -0.35, "lean": 0.1, "handShapeR": "point"}, "observed": "clip Boy point at Girl 0.00-4.58s held, jab peaks 0.50s/2.12s/4.00s; sheet hero pose", "description": "Index point at partner chest/face height, noodle elbow bowed down. Apex on stressed word, then HOLD."}),
  "thumbs-to-self": Object.freeze({"name": "thumbs-to-self", "category": "hands", "durationMs": 700, "frames24": 16.8, "easing": "easeOutBack", "anticipationMs": 110, "apexMs": 330, "holdMs": 1600, "rest": 1, "repeat": 1, "channels": {"handLX": 0.42, "handLY": -0.5, "handRX": -0.42, "handRY": -0.5, "armBendL": 0.55, "armBendR": -0.55, "puff": 0.55, "handShapeL": "thumbs-up", "handShapeR": "thumbs-up"}, "observed": "clip Boy 4.88-6.33s f117-152 both thumbs at sternum, elbows out, chest puffed", "description": "Both thumbs jab own chest: ME. Elbows flare, puff + chin-up compose the boast."}),
  "arms-crossed-snap": Object.freeze({"name": "arms-crossed-snap", "category": "hands", "durationMs": 480, "frames24": 11.5, "easing": "snap", "anticipationMs": 83, "apexMs": 166, "holdMs": 3000, "rest": 1, "repeat": 1, "channels": {"handLX": 0.48, "handLY": -0.45, "handRX": -0.48, "handRY": -0.38, "armBendL": 0.3, "armBendR": -0.3, "lean": -0.05, "handShapeL": "fist", "handShapeR": "fist"}, "observed": "clip Girl arms crossed 0.00-6.38s (6.4s hold), forearms stacked horizontal, hands grip elbows", "description": "Forearms stack across chest in 3-4 frames then freeze for seconds. Listener armor."}),
  "arms-fly-up": Object.freeze({"name": "arms-fly-up", "category": "hands", "durationMs": 340, "frames24": 8.2, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 900, "rest": 1, "repeat": 1, "channels": {"handLX": -0.55, "handLY": -1.75, "handRX": 0.55, "handRY": -1.75, "armBendL": -0.25, "armBendR": 0.25, "squash": 0.12, "handShapeL": "open", "handShapeR": "open"}, "observed": "clip Girl 6.54-6.67s f157-160 arms from waist fists to above head in ~3 frames, held waving to 8.0s", "description": "Both arms rocket overhead, fingers spread: scream/shock/celebration. Smear on the 2 transit frames."}),
  "open-palms-present": Object.freeze({"name": "open-palms-present", "category": "hands", "durationMs": 650, "frames24": 15.6, "easing": "easeOutBack", "anticipationMs": 110, "apexMs": 326, "holdMs": 700, "rest": 0, "repeat": 1, "channels": {"handLX": -0.5, "handLY": -0.55, "handRX": 0.5, "handRY": -0.55, "armBendL": -0.4, "armBendR": 0.4, "handShapeL": "open", "handShapeR": "open"}, "observed": "sheet hand row open hand; Boy open hand 2.75s f66", "description": "Palms up/out presenting evidence: TA-DA / look at this. Noodle elbows bow out."}),
  "palms-push-away": Object.freeze({"name": "palms-push-away", "category": "hands", "durationMs": 420, "frames24": 10.1, "easing": "snap", "anticipationMs": 83, "apexMs": 166, "holdMs": 400, "rest": 0, "repeat": 1, "channels": {"handLX": -0.15, "handLY": -0.8, "handRX": 0.15, "handRY": -0.8, "lean": -0.14, "handShapeL": "open", "handShapeR": "open"}, "observed": "docs push-away gesture", "description": "Palms shove toward partner/camera with body recoil: stop/nope."}),
  "fist-pump": Object.freeze({"name": "fist-pump", "category": "hands", "durationMs": 500, "frames24": 12.0, "easing": "easeOutBack", "anticipationMs": 110, "apexMs": 276, "holdMs": 250, "rest": 0, "repeat": 1, "channels": {"handRX": 0.35, "handRY": -1.1, "armBendR": 0.6, "squash": 0.08, "handShapeR": "fist"}, "observed": "Girl waist fists 6.50s f156 are loaded variant; celebration grammar", "description": "Fist yanks down/up: victory. Anticipation raise, snap down."}),
  "finger-wag": Object.freeze({"name": "finger-wag", "category": "hands", "durationMs": 760, "frames24": 18.2, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"handRX": 0.55, "handRY": -0.85, "headTilt": 0.08, "handShapeR": "point"}, "observed": "point-jab variant; scolding grammar", "description": "Point hand wags side-to-side 3x: naughty-naughty. Repeat envelope."}),
  "hand-wave-off": Object.freeze({"name": "hand-wave-off", "category": "hands", "durationMs": 600, "frames24": 14.4, "easing": "easeInOutSine", "anticipationMs": 83, "apexMs": 283, "holdMs": 200, "rest": 0, "repeat": 1, "channels": {"handRX": 0.75, "handRY": -0.9, "headTilt": -0.1, "gazeX": -0.6, "handShapeR": "wave"}, "observed": "docs wave-off gesture", "description": "Dismissive flick away + gaze avert: whatever, bye."}),
  "facepalm-slap": Object.freeze({"name": "facepalm-slap", "category": "hands", "durationMs": 380, "frames24": 9.1, "easing": "snap", "anticipationMs": 83, "apexMs": 166, "holdMs": 900, "rest": 1, "repeat": 1, "channels": {"handRX": -0.05, "handRY": -1.25, "headY": 16, "slump": 0.35, "handShapeR": "facepalm"}, "observed": "docs facepalm pose; not in clip", "description": "Palm slaps forehead/face, head drops into it, hold. Smear 1 frame."}),
  "shrug-palms": Object.freeze({"name": "shrug-palms", "category": "hands", "durationMs": 700, "frames24": 16.8, "easing": "easeOutBack", "anticipationMs": 83, "apexMs": 303, "holdMs": 600, "rest": 0, "repeat": 1, "channels": {"handLX": -0.7, "handLY": -0.45, "handRX": 0.7, "handRY": -0.45, "shoulderY": -14, "headTilt": 0.12, "handShapeL": "shrug", "handShapeR": "shrug"}, "observed": "docs shrug pose; sheet open-hand row", "description": "Shoulders to ears, palms up, head tilt: dunno. Shoulder rise is the read."}),
  "noodle-arm-bend": Object.freeze({"name": "noodle-arm-bend", "category": "hands", "durationMs": 500, "frames24": 12.0, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 166, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"armBendL": 0.7, "armBendR": -0.7}, "observed": "clip Boy pointing arm elbow bows ~35deg below shoulder-hand line; Girl scream arms curve outward", "description": "Arms bend like rubber hose, no hard elbow: curvature channel for IK pole. Sign = bow direction."}),
  "arm-swing-followthrough": Object.freeze({"name": "arm-swing-followthrough", "category": "hands", "durationMs": 620, "frames24": 14.9, "easing": "easeOutElastic", "anticipationMs": 0, "apexMs": 206, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"armBendR": 0.5, "handRY": 0.25, "hairLag": 0.4}, "observed": "clip Girl scream arms wobble 6.67-8.0s; Boy arm settle after point retract 4.67s", "description": "Loose arm/hair overshoot after body stops: secondary motion, elastic settle ~1.5 cycles."}),
  "counting-fingers": Object.freeze({"name": "counting-fingers", "category": "hands", "durationMs": 900, "frames24": 21.6, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 300, "rest": 0, "repeat": 3, "channels": {"handRX": 0.4, "handRY": -0.75, "headY": 6, "handShapeR": "counting"}, "observed": "docs count gesture; listing-beat grammar", "description": "Fingers tick off list points, head nod per count. Step envelope."}),
  "lean-in": Object.freeze({"name": "lean-in", "category": "body", "durationMs": 650, "frames24": 15.6, "easing": "easeOutCubic", "anticipationMs": 110, "apexMs": 326, "holdMs": 900, "rest": 1, "repeat": 1, "channels": {"lean": 0.16, "headX": 22, "puff": 0.2}, "observed": "clip Boy lean+point 0-4.58s, deepest 3.62-4.00s grin lean", "description": "Torso tips toward partner ~9deg: pressure. Pair with point/gaze-lock."}),
  "puff-up": Object.freeze({"name": "puff-up", "category": "body", "durationMs": 800, "frames24": 19.2, "easing": "easeOutBack", "anticipationMs": 110, "apexMs": 330, "holdMs": 1800, "rest": 1, "repeat": 1, "channels": {"puff": 0.65, "chestScale": 0.09, "shoulderY": -10, "headY": -8, "squash": 0.05}, "observed": "clip Boy 4.88-6.33s chest out, shoulders back, taller during thumbs boast", "description": "Chest inflates, shoulders roll back, +5% height: pride. Build 300ms, hold seconds."}),
  "recoil-body": Object.freeze({"name": "recoil-body", "category": "body", "durationMs": 360, "frames24": 8.6, "easing": "snap", "anticipationMs": 0, "apexMs": 83, "holdMs": 500, "rest": 0, "repeat": 1, "channels": {"lean": -0.16, "hipsY": -12, "headX": -24, "squash": -0.08, "handLX": -0.4, "handLY": -0.7, "handRX": 0.4, "handRY": -0.7}, "observed": "clip Boy recoils/exits left 6.62-7.00s; docs recoil gesture", "description": "Whole body jerks away, hands up guard. 2-3 frame snap, freeze after."}),
  "freeze-hold": Object.freeze({"name": "freeze-hold", "category": "body", "durationMs": 2000, "frames24": 48.0, "easing": "hold", "anticipationMs": 0, "apexMs": 220, "holdMs": 2000, "rest": 1, "repeat": 1, "channels": {"tremble": 0.06}, "observed": "clip Girl unimpressed freeze 0-6.33s; Boy profile freeze 7.00-8.0s f168-191; point hold f101-108 diff<0.7", "description": "Held pose: NO pose change, only alive-motion (breath/blink/boil). Comedy is in the stillness vs partner chaos."}),
  "anticipation-dip": Object.freeze({"name": "anticipation-dip", "category": "body", "durationMs": 220, "frames24": 5.3, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 83, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"squash": -0.14, "hipsY": 16, "headY": 10, "lean": -0.05}, "observed": "clip Girl crouch 6.38-6.54s f153-157 height -12% before explosion; Boy dip 4.58-4.67s before laugh", "description": "Crouch/squash opposite the coming move, 110-220ms. Bigger dip = bigger pop. Never skip."}),
  "stretch-pop": Object.freeze({"name": "stretch-pop", "category": "body", "durationMs": 300, "frames24": 7.2, "easing": "snap", "anticipationMs": 42, "apexMs": 125, "holdMs": 250, "rest": 0, "repeat": 1, "channels": {"squash": 0.22, "hipsY": -14, "headY": -12}, "observed": "clip Girl stretch tall 6.58-6.75s f158-162 +8-12% height; Boy grin pops 3.62s", "description": "Volume-preserving stretch tall on pop apex, scaleX=1/scaleY. Overshoot then settle."}),
  "landing-squash": Object.freeze({"name": "landing-squash", "category": "body", "durationMs": 420, "frames24": 10.1, "easing": "easeOutBounce", "anticipationMs": 0, "apexMs": 140, "holdMs": 120, "rest": 0, "repeat": 1, "channels": {"squash": -0.2, "hipsY": 18, "armBendL": 0.4, "armBendR": -0.4}, "observed": "Boy knees-bend squash 4.75s f114 laugh landing; docs squashFromVelocity", "description": "Squash wide on landing/emphasis, bounce settle 1.5 cycles."}),
  "slump-deflate": Object.freeze({"name": "slump-deflate", "category": "body", "durationMs": 1100, "frames24": 26.4, "easing": "easeInOutCubic", "anticipationMs": 0, "apexMs": 220, "holdMs": 1200, "rest": 1, "repeat": 1, "channels": {"slump": 0.8, "puff": -0.35, "headY": 26, "shoulderY": 14, "squash": -0.07}, "observed": "sheet sad; inverse of Boy puff-up", "description": "Air leaves: chest caves, shoulders drop, -7% height. Slow, no bounce."}),
  "twist-turn": Object.freeze({"name": "twist-turn", "category": "body", "durationMs": 550, "frames24": 13.2, "easing": "easeInOutCubic", "anticipationMs": 83, "apexMs": 266, "holdMs": 500, "rest": 1, "repeat": 1, "channels": {"torsoTwist": 0.28, "headTilt": 0.08, "gazeX": 0.5}, "observed": "Boy turns profile-left 6.88-8.0s; Girl turns to camera 6.62s", "description": "Torso twists toward/away, head leads by ~80ms, hips follow."}),
  "weight-shift": Object.freeze({"name": "weight-shift", "category": "body", "durationMs": 2400, "frames24": 57.6, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"hipX": 8, "hipTilt": 0.025, "headTilt": 0.02}, "observed": "clip both sway subtly in holds; docs alive weightShift 0.37rad/s+0.113rad/s", "description": "Slow hip sway in holds so freeze never reads dead. Two incommensurate sines."}),
  "breath-idle": Object.freeze({"name": "breath-idle", "category": "body", "durationMs": 4167, "frames24": 100.0, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"chestScale": 0.018, "shoulderY": -3.2, "headY": -2.4}, "observed": "docs alive breath 0.24Hz inhale40/exhale60; visible Girl chest in crossed hold", "description": "Breath: chest +1.8%, shoulders/head bob. Asymmetric inhale/exhale + occasional sigh."}),
  "boil-line": Object.freeze({"name": "boil-line", "category": "body", "durationMs": 125, "frames24": 3.0, "easing": "hold", "anticipationMs": 0, "apexMs": 83, "holdMs": 0, "rest": 0, "repeat": 8, "channels": {"boil": 1.0}, "observed": "clip scream hold outline jitter f160-191 diff 5-13 vs quiet hold 0.4; docs 8fps boil", "description": "Outline redraw wobble on holds at 8fps (125ms steps). AI clip boils faster; engine spec stays 8."}),
  "smear-whip": Object.freeze({"name": "smear-whip", "category": "body", "durationMs": 83, "frames24": 2.0, "easing": "snap", "anticipationMs": 0, "apexMs": 62, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"smear": 1.0, "squash": 0.3}, "observed": "clip Girl arms blur f158 (1 frame); Boy arm morph f112-114; docs SMEAR_RULES", "description": "1-2 frame stretch/ghost along velocity when part travels >0.9x own size/frame. Never face/mouth."}),
  "settle-oscillation": Object.freeze({"name": "settle-oscillation", "category": "body", "durationMs": 520, "frames24": 12.5, "easing": "easeOutElastic", "anticipationMs": 0, "apexMs": 173, "holdMs": 0, "rest": 0, "repeat": 1, "channels": {"squash": 0.09, "headTilt": 0.05, "armBendR": 0.35}, "observed": "clip scream arm/head wobble 6.67-8.0s ~3Hz; docs followThrough 320ms overshoot 0.12", "description": "Decaying wobble after apex: overshoot 12%, 1.5 cycles, ~320-520ms. Sustained = tremble."}),
  "tremble": Object.freeze({"name": "tremble", "category": "body", "durationMs": 1000, "frames24": 24.0, "easing": "easeInOutSine", "anticipationMs": 0, "apexMs": 220, "holdMs": 0, "rest": 0, "repeat": 3, "channels": {"tremble": 1.0, "headTilt": 0.03}, "observed": "clip Girl scream tremble 6.75-8.0s arms/head jitter ~3Hz sustained", "description": "High-frequency small shake: rage/fear/effort. Amplitude scales with intensity, not decaying."}),
  "laugh-bob": Object.freeze({"name": "laugh-bob", "category": "body", "durationMs": 380, "frames24": 9.1, "easing": "easeInOutSine", "anticipationMs": 42, "apexMs": 168, "holdMs": 0, "rest": 0, "repeat": 3, "channels": {"headY": 12, "squash": -0.09, "hipsY": 10, "eyeOpen": -0.6, "mouthJaw": 0.6}, "observed": "clip Boy laugh 4.67-4.92s f112-118 squash+bob, eyes squeezed", "description": "Repeated squash-bob per laugh syllable ~2.6Hz, eyes squeeze, head back then forward."}),
  "angry-stomp-lean": Object.freeze({"name": "angry-stomp-lean", "category": "body", "durationMs": 450, "frames24": 10.8, "easing": "snap", "anticipationMs": 110, "apexMs": 193, "holdMs": 600, "rest": 1, "repeat": 1, "channels": {"lean": 0.2, "hipsY": 8, "squash": -0.06, "browAngle": 0.5}, "observed": "docs shout lean 0.2; Girl pre-explosion plant 6.50s", "description": "Plant feet, lean in low: threat posture before shout/point."}),
  "jump-startle": Object.freeze({"name": "jump-startle", "category": "body", "durationMs": 520, "frames24": 12.5, "easing": "easeOutBack", "anticipationMs": 110, "apexMs": 283, "holdMs": 200, "rest": 0, "repeat": 1, "channels": {"hipsY": -34, "squash": 0.18, "handLX": -0.5, "handLY": -1.4, "handRX": 0.5, "handRY": -1.4}, "observed": "docs react-shock pose hipsY-10 scaled up; Girl explosion is grounded variant", "description": "Whole body leaves ground, arms fly: startle. Dip, stretch airborne, landing-squash."}),
});

export const PRIMITIVE_NAMES = Object.keys(PRIMITIVES);
export const PRIMITIVE_CATEGORIES = Object.freeze(
  [...new Set(Object.values(PRIMITIVES).map((p) => p.category))]);
export function getPrimitive(name) {
  const p = PRIMITIVES[name];
  if (!p) throw new Error(`getPrimitive: unknown primitive "${name}" (have ${PRIMITIVE_NAMES.join(', ')})`);
  return p;
}
export const primitivesByCategory = (cat) =>
  Object.values(PRIMITIVES).filter((p) => p.category === cat);

/**
 * Envelope amount at tMs into a primitive: anticipation dip below 0, snap to
 * overshoot peak at apexMs, hold at 1, settle oscillation to `rest`.
 * Repeat primitives (bob/blink/tremble) cycle their envelope `repeat` times.
 * Returns {amount, phase} phase: idle|anticipation|action|apex|hold|
 * follow-through|settle|done.
 */
export function envelopeAt(def, tMs) {
  const p = typeof def === 'string' ? getPrimitive(def) : def;
  if (tMs < 0) return { amount: 0, phase: 'idle' };
  if (tMs >= p.durationMs) return { amount: p.rest, phase: 'done' };
  const cycleMs = p.durationMs / (p.repeat || 1);
  const t = tMs % cycleMs;
  const anti = Math.min(p.anticipationMs, cycleMs * 0.4);
  const apex = Math.min(Math.max(p.apexMs / (p.repeat || 1), anti + 1), cycleMs * 0.75);
  const holdEnd = Math.min(cycleMs, apex + p.holdMs / (p.repeat || 1));
  const ease = MOVEMENT_EASINGS[p.easing] ?? MOVEMENT_EASINGS.easeInOutCubic;
  if (anti > 0 && t < anti) {
    return { amount: -0.25 * smooth(t / anti), phase: 'anticipation' };
  }
  if (t < apex) {
    const k = (t - anti) / Math.max(1, apex - anti);
    return { amount: lerp(anti > 0 ? -0.25 : 0, 1 + TIMING.settleOvershoot, ease(k)),
             phase: k > 0.85 ? 'apex' : 'action' };
  }
  if (t < holdEnd) {
    const k = (t - apex) / Math.max(1, holdEnd - apex);
    return { amount: lerp(1 + TIMING.settleOvershoot, 1, smooth(Math.min(1, k * 2))), phase: 'hold' };
  }
  const k = (t - holdEnd) / Math.max(1, cycleMs - holdEnd);
  const wobble = Math.sin(k * Math.PI * 2 * TIMING.settleCycles)
    * TIMING.settleOvershoot * (1 - k) ** 2;
  return { amount: lerp(1, p.rest, smooth(k)) + wobble * (p.rest === 1 ? 0.4 : 1),
           phase: k < 0.4 ? 'follow-through' : 'settle' };
}

/**
 * Sample one primitive at tMs (from its start; negative = anticipation lead
 * handled by presets offsetting start before the accent).
 * opts: intensity 0..1 (amplitude, nonlinear like face.scaleMood),
 * family 'core'|'political-adult' (damps rubber channels), scale multiplier.
 * Returns {name, amount, phase, channels} — numeric channels scaled,
 * handShapeL/R present only from apex onward (discrete switch).
 */
export function samplePrimitive(name, tMs, { intensity = 1, family = 'core', scale = 1 } = {}) {
  const p = getPrimitive(name);
  const { amount, phase } = envelopeAt(p, tMs);
  const amp = Math.pow(clamp(intensity), 0.8) * scale;
  const channels = {};
  for (const [k, v] of Object.entries(p.channels)) {
    if (typeof v !== 'number') {
      if (tMs >= p.apexMs / (p.repeat || 1)) channels[k] = v;
      continue;
    }
    let s = amp;
    if (family === 'political-adult' && ADULT_DAMPED.includes(k)) s *= ADULT_FACTOR;
    channels[k] = v * amount * s;
  }
  return { name, amount, phase, channels };
}

/** Additive channel composition (hand shapes: last non-empty wins). */
export function composeChannels(samples) {
  const out = {};
  for (const s of samples) {
    for (const [k, v] of Object.entries(s.channels ?? s)) {
      if (typeof v === 'number') out[k] = (out[k] ?? 0) + v;
      else if (v != null) out[k] = v;
    }
  }
  return out;
}

/** Peak absolute channel values of a primitive at intensity 1 (for QA/demo). */
export function primitivePeak(name) {
  const p = getPrimitive(name);
  return { ...p.channels };
}
