# Body shaping in ReelForge

Integrated from m2d-body b5eb729. This applies to the layered cast in M2D and Toon, plus Ink actors that use the canvas rig. Imported GLBs and the 3D portraits in Ink retain their own skeletons.

## Rendering

The renderer derives the neck, shoulder socket, sleeve cap, torso and hip anchors from the character build and body sliders. The 17 portrait keys are mapped to the full build names. The shoulder moves with posture. The same outline helper draws core shirts and portrait coats. Custom outfits keep their own fabric paths.

Two-bone arm IK solves from the shoulder to the wrist with an elbow hint, a minimum reach and a maximum stretch of 1.28. Driving keeps the steering pose. Phone calls and hands on the head have separate adult targets. The cutout JSON contains reference joints. Dynamic anchors come from bodyFor and applyPosture. Turnaround coordinates remain design helpers.

Regenerate the opening to use the new rig. Render caches use version 19 for M2D, Toon and Ink.

## Checks

Run the following commands with the local dev server running for the browser tests.

```powershell
node --test tests/*.test.js tests/pure2d/*.test.mjs
node tests/pure2d/body-browser.mjs
node tests/m2d/stage.mjs
$env:M2D='1'
node tests/script-studio.mjs
```

The browser check renders Clay Boy, Clay Girl, Modi, Kim and Macron in seven poses across three styles. Compare the local body-M2D, body-Toon and body-Ink PNG sheets for shoulder alignment, sleeve seams and grips. The test checks replay determinism. It cannot judge anatomy or guarantee contact in every costume.
