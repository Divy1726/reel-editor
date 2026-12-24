# Universal Performance Layer

Wow-factor acting for **every** character and **every** style — not only
M2D. One performance score, five-plus bodies:

- Styles: Toon 2D, M2D, Clay 3D, Low Poly 3D (Facet), Ink, imported GLB/VRM
- Cast: core six (full absurd), political 17 (adult-damped, never
  childish), any new character auto-wired with zero registration

## How it works

`src/performance/score.js` samples universal channels on the shared stress
clock. `src/performance/adapters.js` translates per renderer: 2D squash +
drawn overlays (canvas), bone-scale squash/stretch + morphs (Clay/Facet),
VRM blendshapes + finger chains (imported). Missing bones/blendshapes
degrade to zero, never throw.

## Channels

- Hand acting: finger-curl poses (count 1-5, scroll thumb, stir, hair
  tuck, table tap, nervous fidget, point, chop, present) + wrist micro-motion
- Prop business: phone raise/scroll, coffee sip + steam, chair push, door
  slam, bag drop — props get used, not held
- Listener reaction mid-line: flinch, eye-dart, suppressed laugh, jaw drop
  ~120ms after the twist word, brow flash, nod-along
- Face extremes: eye pop, mouth scale, vein pulse, tear fountain, blush
  spread, shadow face, sparkle, steam (adult-damped)
- Body extremes: pancake squash, ceiling stretch, lean, recoil, spin,
  fall, slide-in, tremble, smear
- Camera language: punch-in on twist, whip pan, OTS bias, evidence insert,
  impact shake, rack-focus pull, dutch tilt (`cameraEdit.js`)
- Edit rhythm: hard cut on stress, J-cut lead, silence before twist,
  3-frame freeze on impact
- SFX sync cues: whoosh, pop, record scratch, heartbeat, slam, thud, boing
  locked to performance landmarks
- Color script per emotion + confession vignette + reveal flash
- Background life: ceiling fan, rain, blinking neon, steam, passersby,
  dust motes, plant sway (`world.js`)
- Lip-sync coarticulation: closure snap 35ms, anticipatory rounding, F/V
  teeth bite, tongue, 50ms mouth lead, breath before line
- Loop ending matcher: final pose/camera blend to opening over 0.4s
- Hard QA gates (`qa.js`): mouth 100%, no frozen pose >3s, apex within
  80ms, reaction within 260ms, adult extreme cap, hand/prop coverage

## Wiring (additive, defaults preserved)

- `src/acting.js` — `performancePose` attaches `universal` score; every
  consumer (3D, Ink, imported) receives it
- `src/inkActor.js` — canvas delta for Toon/M2D/Ink; overlays now universal
  on Toon too (0.7 strength, adult-damped)
- `src/puppet.js` — bone-scale squash/stretch + torso/head deltas for
  Clay/Facet/portraits
- `src/clayStage.js` — camera-language delta over existing solve, restored
  after render (seek-deterministic); color/background metadata on shot

Opt out per shot with `performanceLayer: false`. Existing styles, projects
and renders are otherwise unchanged; nothing was deleted.

Tests: `node tests/performance/universal.test.mjs`
