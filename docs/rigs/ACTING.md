# 2D performance delivery

Branch `script-to-reel` started at verified GitHub and local HEAD `3399327fd9ec0d135f18c51c7ac4b672010b181b`. **Partial. Artistic acceptance pending.** [Line checklist](ACTING-TRACE.md) complements the [original master trace](TRACE.md), [prior integration](FOLLOWUP.md) and [resource evaluations](SOURCES.md).

## Watch first

Files are local under `.local/acting/` and omitted from Git. The comparison page uses a randomized order with an answer reveal. Start muted to judge posture and intent, then listen for consonants and reaction timing.

| File | What to check |
|---|---|
| cinema/after.mp4 | 1080×1920 at 30 fps with AAC. Three short two-person exchanges about the last slice, expired tickets and a collar. |
| review.html, before.mp4, after.mp4 | Same voice track and steady two-shots, randomized playback. Same decoded mono PCM. |
| motion.mp4 | 12 seconds silent, all six independently rendered side by side, question, stop, think, counting, phone and walk. |
| faces.png, poses.png | 21 face states and eight body poses per character, including silent reactions. |
| motion-strip.png, cinema/after-strip.png | Twenty playback samples each in four short sequences. |
| ../rig7-M2D.mp4 | 17-actor regression grid, 16 actions including prop interactions. |

These are direct production stage, speech and MP4 writer renders. The harness supplies shot records and local SAPI voices with Rhubarb cues. It bypasses model generation, editor transitions and the final branded timeline. The separate storyboard browser test covers script parsing, locked-shot restoration, PCM and range overrides. No full AI-generated project or production voice quality certification is implied.

## Changes and visual findings

The old arm solver knew how to bend a joint but a generic beat could choose folded arms even during a requested thinking gesture. Shared blink timing also made groups blink together. The silent listener lost text and delivery cues when its audio was suppressed.

- `src/hookScore.js`, `src/clayStage.js`, `src/narration.js` carry preceding dialogue within a location and retain the line for a muted actor. A locked record missing actor or action now recovers those fields through local direction. Existing explicit fields win.
- `src/performance/dialoguePose.js`, `src/performance/lineBeat.js`, `src/inkActor.js` add sampled acting curves to the current evaluator. Speaker and listener have separate commands. Absolute time permits seeking. Existing prop constraints, explicit fingers, arms-crossed direction and driving retain priority. The planted base supports a torso shear, anticipation, emphasis, recovery and delayed hand motion. The six use individual timing, amplitude and wrist settings.
- `src/rig/dialogueFace.js`, `src/rig/plate.js`, `src/rig/stageSvg.js` use the six approved plates, individual eye landmarks, independent brows, lid shapes, tears, reaction mouths and speaking emphasis. Other actors retain existing faces and compatible motion controls. The A and X closures are preserved. Brian's small reaction mouth was enlarged after inspecting the first atlas. The snout still obscures subtle mouth changes. Eye aperture is constrained by existing lens rims.
- `src/rig/dialogueHands.js` supplies hand curves with individual digit curls and wrist targets for the existing arm rig. The revised atlas separates thinking from automatic folded arms. The initial demonstration mistakenly passed the display label for a phone call. It now passes the canonical action and checks grip diagnostics at every sampled call frame. Rachel's hand travels from temple to shoulder in the decoded strip. Joey's questioning palms spread while his shoulders tilt. At two-shot scale the count is harder to read than the stop gesture. A precise clasp or release cannot be inferred from wrist distance alone.
- `REELFORGE-MASTER-PROMPT.md` documents optional speaker and listener controls. Validation includes unsupported emotions and count values. `tests/acting-story.mjs`, `tests/pure2d/dialogue-pose.test.mjs` exercise passage into storyboard data and deterministic sampling.
- `tools/rig/fixture.ps1`, `tests/acting-proof.mjs`, `tests/acting-compare.mjs`, `tests/acting-playback.mjs`, `tests/dialogue-atlas.mjs` generate the evidence. This report, its checklist and the link in TRACE.md complete the file inventory.

## Measurements and regression

Windows Chromium reported ANGLE D3D11 on NVIDIA GTX 1050 Ti. Three 1,060-frame movies each decoded to 35.349333 seconds with audio/video duration difference under 1 ms. Decoded mean square was 0.006061. The harness times frame drawing and encoder submission including backpressure. These rates are offline throughput. Workloads overlapped with tests.

| Run | Timed export s | Frames/s | p50 / p95 ms | First load ms | Sum of shot loads ms |
|---|---:|---:|---:|---:|---:|
| Baseline |44.98|23.57|2.9 / 374.9|1409|4531|
| Fixed after |49.78|21.29|3.3 / 394.8|1530|5088|
| Cinema |28.26|37.51|2.1 / 189.1|1249|3453|

Playback reported 0/1060 dropped in cinema and 4/288 dropped in the silent grid. Memory samples during playback peaked at 14,690 MiB system RAM used and 126 MiB NVIDIA memory used across the device. Neither is process attribution or peak export memory. The Intel fallback, live preview FPS, long-duration 4 GB budget and interrupted-export recovery remain uncertified. To measure them run the same scene separately with each Windows graphics preference, log Task Manager process working set and dedicated GPU memory and run `nvidia-smi --query-gpu=timestamp,memory.used,utilization.gpu --format=csv -l 1` during export. Compare output frame count and PCM after a queue restart.

- 335 main tests, 59 pure 2D tests, 45 M2D tests and production build passed. Acting tag UI, storyboard and stage-two browser checks passed.
- Rig7 suite passed 1,560 seek cases, 1,368 contacts and 272 actor/action cells across 3,264 rendered samples. All 272 decoded grid cells passed visibility checks. These checks detect drift, blank cells and broken contacts. They cannot rate emotional clarity. The broad sweep ran during development. Tag validation and the locked-shot fix received targeted reruns afterward.
- Frames and strips were inspected visually. Browser playback ran muted. Decoded audio checks do not establish subjective lip sync or natural voice acting.

## Reproduction

Start Vite on 5173. Use the existing local Rhubarb executable and installed Windows David and Zira voices. For the baseline serve the prior source on port 5188 and run the current harness with BASE=1 and ALIGNED_BASE=1. Clear both variables for current renders. Keep before.mp4 under .local/acting for comparison.

```powershell
powershell.exe -File tools/rig/fixture.ps1 -Acting
$env:ACTING_DEMO='1'
$env:RIG_GPU='accelerated'
$env:PROOF_DIR='.local/acting/'
node tests/dialogue-atlas.mjs
node tests/dialogue-atlas.mjs --motion
node tests/acting-proof.mjs
node tests/acting-compare.mjs
$env:CINEMA='1'
$env:PROOF_DIR='.local/acting/cinema/'
New-Item -ItemType Directory -Force $env:PROOF_DIR
node tests/acting-proof.mjs
node tests/acting-playback.mjs
```

## Reuse and open work

Existing Canvas, Three.js, Rhubarb, WebCodecs and mp4-muxer remain in service. [Godot's filtered blending](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html) and [Three.js additive animation](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_animation_skinning_additive_blending.html) informed channel priorities. [maath](https://github.com/pmndrs/maath) was considered for damping. Sampled curves avoid frame-history dependence on seek. No external code, artwork, character replacement or additional engine was imported.

1. The approved plates support local correctives and limited yaw. Full hidden surfaces, back and true side views need individually authored matched drawings and registration to turn pivots. Existing silhouettes do not establish hidden geometry. Draw, review and bind these before enabling full turns.
2. Cheek tint and existing head deformation cannot supply independent cheek volumes or a hinged jaw on every plate. Separate mouth, muzzle, cheek and jaw masks with matched outlines are still needed. Full-body gestures need larger readable hand poses and per-prop release contacts.
3. Line rules use words, punctuation, prior line, cue timing and existing speech analysis. No learned understanding of arbitrary relationships, overlapping interruptions or long narrative subtext. Evaluate longer unscripted sequences and persist per-pair intent across cuts before certifying these.
4. No artistic percentage is assigned. A human muted and sound-on comparison, plus long-run hardware testing, remain open. No outside approval is needed for the remaining engineering work.
