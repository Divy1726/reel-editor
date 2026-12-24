# M2D style

M2D is a new visual style beside Toon (Pure 2D), Clay 3D, Facet (Low poly 3D)
and Ink. It is additive: existing styles, projects and rendered clips are
unchanged. Select it under Characters / Visual style like Toon.

## What M2D adds

- Movement language: 68 primitives + 20 presets cataloged frame by frame from
  the reference clip (src/rig/m2d/MOVEMENT-CATALOG.md), sampled on the same
  stress clock as cartoonBeat via src/rig/m2d/style.js m2dBeat().
- Named gestures: point, thumbs-to-self (puff-up-thumbs), arms-crossed hold,
  arms-fly-up (shock-pop), shrug, facepalm, recoil, count-off, present-evidence.
- Expression overlays: blush, sweat, vein/anger-mark, tears, shock-lines,
  heart-eyes, sparkle, steam, exclaim, dizzy, shadow-face (drawM2DOverlays).
- Face depth: 14 moods with intensity curves, brow/eye variant sets, mouth
  timeline with Rhubarb A-H/X, coarticulation, micro-expressions
  (src/rig/m2d/face.js, mouth.js, micro.js).
- Alive layer: breath, blink (incl. blink-on-beat), gaze saccades, weight
  shift, secondary hair/cloth lag springs (alive.js, secondary.js, springs.js).
- Render pass spec: paper grain, boiling line, line wobble (render.js).
- Backgrounds: 8 sets (cafe, home, beach, club, library, office, street,
  bedroom) with day/evening/night SVG plates + anchor metadata
  (src/rig/m2d/backgrounds/). Street and Bedroom also join the illustrated
  paperSet path; Evening light gets a warm tint in M2D.
- Hard QA gates: mouth moves on 100% of speaking lines, no frozen pose over
  3s, gesture apex within 80ms of the stressed word (qa.js, m2dQA).
- New-character auto-wiring: parameter JSON -> full 30-part rig + 4 IK chains
  (rig.js loadCharacter, schema/, characters/ params for all 23 cast,
  examples/new-character.json).
- Politicians stay adult: adult family proportions, elastic guard from
  cutout.json, and movement rubber channels damped by ADULT_FACTOR. Never
  childish.

## Layout

- src/rig/m2d/ — engine modules (pure, zero-dependency, deterministic)
- src/rig/m2d/style.js — the only adapter the production path calls
- src/rig/m2d/movement/ — primitives + presets
- tests/m2d/ — engine + movement tests (node tests/m2d/run-tests.mjs,
  node tests/m2d/movement.test.mjs)

Defaults are untouched: Toon remains the clean 2D, M2D is the absurd-cartoon
taste mode on the same cast, costumes and sets.
