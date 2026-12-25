# Stage-two rigged v5 in ReelForge

The production renderer loads the 17 existing layered SVG actors in Toon, Ink
and M2D. It validates the manifest shape once per actor instance and binds
the mouth, shoulder, hip and ear positions to the selected artwork. The reference
hashes in the manifest do not match the production SVG files. They identify the
upstream references only. The stress matrix is also an upstream report.

The evaluator samples the existing speech and gaze tracks, aligns pose emphasis
to director stress or word timing and consumes the production gait clock for
walk, run and seat poses. Phone, drink and hug actions use the two-bone elbow
hint with the existing projected arm solver. Prop targets follow the live head.
The standalone evaluator can also sample normalized poses without a renderer.
The character picker preserves the illustrated pose. Setting
`stageTwoEvaluator: false` on a shot selects the previous motion path.
Expressive acting must be enabled. It defaults on for M2D and off for Toon
and Ink. Rebuild the opening to refresh any previously rendered video.

## Verification

Run these from the repository root with the dev server on 127.0.0.1:5173.
Only the first test runs without Chrome. The last command uses test fixtures.

```powershell
node --test tests/pure2d/stage-v5.test.mjs
node tests/stage-two.mjs
node tests/stage-clothes.mjs
node tests/cast-performance.mjs
$env:FULL_CAST='1'
node tests/cast-performance.mjs
$env:M2D='1'
$env:STAGE_TWO='1'
node tests/script-studio.mjs
```

## Scope of the upstream proof

Commit b832ea3 included the evaluator, two copies of the manifest, an integration
sketch, these notes and the stress results. Its referenced proof movie and
Johnny PNG were absent. The renderer uses the original Johnny SVG face and
temple arms, excludes decoration strokes and keeps the raised hand in front.
Full hand-drawn turnaround sheets, separate embrace drawings, a local Rhubarb
benchmark, GTX timing and blind audience approval were outside that commit.
The reference back pose is a numeric intent only. No rear artwork is supplied.
