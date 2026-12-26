# Rachel and Brian refinement

Baseline e2f10a4 on script-to-reel. This pass targets the articulated front and supported oblique plates. Static catalog art stays intact.

## What changed

- Rachel's previous head crop included painted side panels and angular tips. Additional rear locks swung on their own clock. The hand changed shape at a fixed threshold and the absolute clock started another adjustment even in neutral speech. The new rear mass, inner shadow, crown, side ribbons and tapered locks share the face transform. The top anchors stay fixed. The middle and tips sample different delayed acting poses. Walking adds cadence and the contact envelope pushes the near lock, with a short settling tail. No persistent solver state or extra GPU texture is required.
- The five gestures have separate targets and paths. The wrist blends from the dialogue gesture, the arm uses the current arm solver, the fingers curl and release, and the near strand is composited over the fingers during contact. The first contact sheet exposed a palm across the eye. The revised target puts the fingertips nearer the temple and the palm farther out. A word-driven “why” gesture also blocked the requested brush on the timeline. Explicit hair cues now outrank inferred word gestures on a free hand. Phone and object grips keep priority.
- Automatic starts require context and a shot long enough for a release. Eligibility is limited to the first 1.25 seconds of each 11-second interval. A single event replaces the repeating routine. This conservative rule can skip an otherwise suitable line. See REELFORGE-MASTER-PROMPT.md for explicit controls.
- Brian's original polygon clipped the lower-right snout diagonally. The source contains a glass beside the muzzle and a baked mouth contour. The generic lip eraser intersected this boundary and the independent reaction mouth crossed the cut. The new cut retains the upper face and left ear. A vector far ear, cheek, jaw, mouth cavity and snout replace the affected section in one local coordinate system. The upper lip shares the snout contour and the nose travels with it. Existing timed speech drives opening, rounding, teeth and tongue. A dedicated compressed seal distinguishes M/B/P from silent rest. The first face test found only eight distinct mouth states and passed all nine after the seal correction.

## Local evidence

Base directory `C:/Users/sutha/Desktop/reel-editor/.local/refine/`. Media is intentionally local. Each comparison sheet has baseline on top and revised output below.

| Relative paths | Purpose |
|---|---|
| rachel/before.mp4, rachel/after.mp4, rachel/slow.mp4 | Neutral delivery followed by brush, tuck, nervous touch, shoulder adjustment and sweep |
| brian/before.mp4, brian/after.mp4, brian/slow.mp4 | Close shots with varied speech and emotional contrast |
| pair/before.mp4, pair/after.mp4 | Two-character speaker and listener comparison |
| timeline.mp4, timeline.json, compare.png | Separate four-line recorded dialogue through the final timeline, including a text payoff |
| timeline-contact.png | Six decoded frames from the actual two-shot |
| phases.png, turns.png | Five contact cycles, rapid lip changes, supported front-to-oblique angles with tilt |
| rachel/compare.png, brian/compare.png, pair/compare.png | Matched crops |
| rachel/before181.png, rachel/after181.png, brian/before143.png, brian/after143.png | Native 1080×1920 stills |

Slow files retain all video packets at half speed and omit sound. Normal-speed movies include speech. The fixture uses Windows David and Zira. No music was added.

## Verification

The first export encountered a stale Vite decoder dependency. The isolated browser test uses its own Vite cache. A subsequent attempt fell back to zero mouth cues when the local proxy failed. The test now passes the actual speech payload directly to the local Rhubarb job in ai/mouth.mjs and rejects missing cues. It exercises parseStory, directBeat, storyboard, compileReel, renderHook, the editor's recorded-audio autoBuild path with AI off, renderMP4 and movie verification. It bypasses the HTTP worker queue and uses existing audio takes. It does not test generation from scratch through the interactive UI.

The 377-frame final timeline had six clips, 48 cue entries over four shots, nonzero decoded audio and a timed compile plus export of 21.97 s. Decoded contact frames were inspected after correcting the inferred hand override. All normal and slow videos were decoded frame by frame using OpenCV. Matched samples in the retimed and original files were pixel-checked. Human visual review here is limited to sampled frame sequences and sheets. Browser playback was muted.

| 1080×1920 at 30 fps on GTX 1050 Ti | Frames | Before / after export s | After frames/s | After median / p95 ms |
|---|---:|---:|---:|---:|
| Rachel |481|11.29 / 11.02|43.66|2 / 175|
| Brian |579|15.78 / 13.85|41.81|2 / 182.3|
| Pair |1060|50.23 / 47.08|22.52|3.1 / 377.2|

These are single Windows browser runs including encoder waits. Concurrent jobs varied, so no speedup claim follows. Integrated graphics and peak export VRAM were not profiled. Automated results include 335 main tests, 60 pure 2D tests, production build, Rig7 face/viseme checks, quick sitcom stage, portrait phases and acting-story browser test.

## Reproduction and file inventory

Runtime changes are in src/inkActor.js and src/rig/{plate,sitcom,hairMotion,rachelHair,brianMuzzle}.js. Tests are tests/pure2d/sitcom.test.mjs, tests/sitcom-stage.mjs and the scripts below. Documentation includes this report and REELFORGE-MASTER-PROMPT.md.

Run tools/rig/fixture.ps1 -Acting first. Serve the source on port 5173. Run the proof harness on the baseline source first and retain its after files as before files in separate directories. Then run against current source.

```powershell
$env:RIG_GPU='accelerated'
foreach($part in 'rachel','brian','pair'){
  $env:PORTRAIT=$part
  $env:PROOF_DIR=".local/refine/$part/"
  New-Item -Force -ItemType Directory $env:PROOF_DIR
  node tests/acting-proof.mjs
}
node tests/portrait-phases.mjs
node tests/portrait-timeline.mjs
node tests/portrait-slow.mjs
python tests/portrait-review.py
```

## Limits

Contact is authored screen-space animation with an IK target. It has no full collision simulation or independent strand dynamics. Tips use gravity bias and delayed pose samples. Fingers can obscure highlights at small scales. Brian's resting jaw is shallow, so small sounds read more clearly up close. The angle sheet covers yaw 0 through 0.55. Rear artwork, sunglasses fallback, full turnarounds and static card art remain on their existing paths. The comparison uses the existing plate and baseline production footage. No separate new screenshot file was present with this brief. Artistic acceptance is open.
