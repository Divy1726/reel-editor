# ReelForge production 2D follow-up

**Partial implementation.** Initial local HEAD and remote script-to-reel both resolved to fa0d47818697906fd5b30df5609da9f705bb71d7. Initial tree clean. No merge needed. The earlier [report](REPORT.md) describes that snapshot. The [416-row checklist](TRACE.md) keeps original Master line IDs and earlier assessments intact and links each requirement to this pass. Open items below remain open even where other parts of the row passed.

## Runtime

- M114–115, 125–217, 246–268, 415, 434–437. Articulated arms and legs use the existing bindSkin evaluator inside the production inkActor path. Two normalized bone frames drive 15 rings, 30 weighted vertices and 28 triangles per limb. Flex, forearm/calf and taper deltas are evaluated before skinning. A joint radius floor guards against cancelling normals on a deep fold. The reconstructed spans form a single filled vector path per color, with no per-triangle compositing edges. Hand and shoe anchors remain exact. Both garment depth passes use the same solver. The renderer submits the actor canvas to the existing Three stage. No second animation clock, per-actor WebGL context or extra model.
- M117, 248–255. Tapered calves and bent fingers use existing contact poses. Grips stay locked. A constrained shoulder translation takes up excess reach. QA now measures the pre-lock wrist residual independently of final grip error. All 361 tested bend angles were finite and maintained anchors. Full-body masks, cuff intersections, partner occlusion and fingertip contact need independent footage annotations.
- This is vector limb skinning. It does not turn the complete front card into an anatomically layered puppet. Reference poses and non-articulated cards remain unchanged. The textured Pixi part API remains separate. Future actors entering this path must supply a supported rig, body proportions and finite socket positions. See [import contract](IMPORT.md).
- Artwork gate M046–047, 132–161, 256, 321–360, 383–388. Verified 17 source hashes and 187 mask bounds against the lock. Derived turn previews and current masks lack approved hidden surfaces and exact back/side layers. Stretching a front image cannot recover the missing contours. No certification of those derived views. Remaining production work includes drawing hidden joints and garment backs, cleaning occlusions, authoring alternate views, packing per-view textures and comparing bind recomposites to the originals. Each new view needs identity review. No existing source was overwritten.
- Engineering still open independently of artwork includes a single final state for all legacy controllers, full projection of every grip into camera space, new textured character import through the editor and per-view atlas management. The new shared skin stage does not resolve all these tasks.

## Acting

- M116, 118, 218–245, 269–294, 392–481. Happy and calm no longer use the same resting artwork. Joy lifts cheeks and narrows the aperture. Sadness lowers gaze. Surprise changes iris width and adds a held intake independent of the speaking viseme. Extended the existing clip bank with Swallow, Quiet wince and Delayed laugh. The listener now uses the expression override consistently and follows the speaker after the accent. Beat, Listener, explicit eye/finger overrides and Peak share the existing script and review controls.
- Reaction push now resolves the actor's marked word, percentage or measured accent once per shot. It suppresses a second camera-language transform. Explicit stress avoids redundant take analysis. The existing signed speech timing, retake guards, local pitch analysis and Rhubarb cues remain in use. No speech weights were trained.
- Observed the paired café framing, speaking close-up, crossed arms, prop and hair-tuck poses, movement and facial contact sheets. Some small side-on faces and subjects with glasses still have subtle differences. Bent legs, held accessories and occluded hands need shot-level judgment. No blinded reviewer rating, manually annotated phoneme score, new actor-recorded stems or exact pixel-level pose approval. Existing Windows voice fixture and decoded audio checks cannot establish these. Required follow-up is a consented multi-speaker recording with overlap and annotated closures, then an independent rating of identical shots. Full scene library, custom timeline keyframe editor, all proposed comedy beats, per-character extreme expressions and distinct gesture drawings remain incomplete.

## Evidence

The following files stay on the workstation under `.local/`. Review the randomized A/B viewer before opening the key. It aligns playback time across cuts.

|Artifact|Location|
|---|---|
|Matched viewer, before and after films|skinQA/gpu/review.html, skinQA/gpu/before.mp4, skinQA/gpu/after.mp4|
|Full-resolution decoder stills|skinQA/gpu/before-frame.png, skinQA/gpu/after-frame.png|
|Cinematic camera and acting pass|skinQA/gpu/cinema/after.mp4|
|Saved project queue re-encode|skinQA/gpu/cinema/queued.mp4|
|17 × 16 silent movement montage and sheet|rig7-M2D.mp4, rig7-M2D.jpg|
|Expressions and A–H/X mouths|rig7-moods.png, rig7-visemes.png|

### Verification

- M112–113, 119, 121, 295–391, 513–539, 621–629. Default tests 335, pure2d 56 and M2D 45 passed. Production build passed with large chunk warnings. Asset verification, skin-browser, acting-story, acting-tags, stage-two, rig7-faces, rig7-seek, stage-rig7 and rig7-video passed individually. Stage-two first lost its DOM during Vite reload, then passed on a stable page. The old reaction test assumed three clips. It now requires at least six and verifies every peak is distinct.
- [Action matrix](MATRIX.md). 1,560 seek cases across 40 actors, 13 actions and three styles. 1,368 prop measurements, maximum pre-lock solver residual below 0.001 actor-canvas pixels. This measures joint targets, not the visible edge of the phone against an ear. Silent montage 3,264 draws, 272 decoded tiles, no reported faults. It was made before the final shoulder reach guard. The final seek suite included that guard. No universal visual approval.
- Identical voice fixture, 6 shots, 2 speakers, 646 frames, 1080 × 1920, 30 fps. The matched exports have equal decoded PCM digests. 14 decoder frame checks passed. The paused hardware decoder initially missed a compositor callback. The verifier now waits for decoded data and checks timestamps on seek as well. The separate cinematic version changes framing and listener direction. The shorter clip is a demonstration, not a long-render soak.
- A synthetic project containing the cinematic MP4 and a decoded voice stem survived IndexedDB save/reload in a fresh browser. Closed the submitting browser and ran the real local queue, render worker, media preparation, checkpointing and MP4 export. First queue playback reported 647 frames, 21.567 s video and 21.547 s audio with peak 0.984. The re-imported AAC track extends past the last exact 30 fps boundary, so export covers it. Separately, export now excludes up to half a microsecond of MP4 duration rounding at frame boundaries, preserving genuine extra samples and edit range semantics. Stress test covered 21 combinations and 7 cancellations. No user project was opened or altered. Existing historical projects, interrupted resume, full script-to-voice-model generation and long-running exports remain to validate.

### Measured hardware

Chrome ANGLE D3D11, NVIDIA GeForce GTX 1050 Ti 4096 MiB, using the same high-performance launch switch as the accelerated queue. 540 × 960 wide shots, readback per frame. Second run for each checkout, 75 frames after warmup and 32 seeks into a 180-second timeline. Mean frame time excludes seeks. System RAM and device VRAM are point samples, not process totals or peaks.

|Actors|Mean ms old / new|FPS old / new|p95 ms old / new|Seek p95 ms old / new|Load ms old / new|RAM MiB old / new|VRAM MiB old / new|
|---|---|---|---|---|---|---|---|
|1|10.5 / 13.5|95.0 / 74.3|12.5 / 21.1|106.7 / 150.9|869 / 1030|14465 / 14711|230 / 230|
|2|20.3 / 18.8|49.2 / 53.1|26 / 25.8|243.6 / 254.8|264 / 295|14488 / 14686|286 / 302|
|3|28.2 / 22.2|35.4 / 45.1|30.8 / 29.2|293.1 / 413.5|317 / 352|14476 / 14737|307 / 320|

Startup 1095 / 1096 ms. Matched export 24.07 / 21.65 s, encode loop p95 281 / 255 ms including periodic drains. Cinematic export 22.72 s. One-actor throughput, loading and random seeking regressed on this sample. Multiple actors benefit from reduced texture density on small wide/track previews only. Close-ups and offline exports retain their resolution. Earlier Intel HD 630 measurements during integration were 45.0, 20.9 and 18.1 FPS before texture tuning. No assertion of universal 30 FPS, dedicated memory attribution, thermal stability or 30/60/180-second hardware certification. Next run separate duration fixtures on each adapter, profile random seek stalls and repeat with a clean cold cache.

## Resources

Retained Three, the project's bindSkin implementation, installed PixiJS support, mp4-muxer, WebCodecs, Rhubarb and Playwright. No new downloads, source copies, voice models or licenses. [Resource decisions](SOURCES.md) cover the prior review, including unavailable links. A second physics runtime, inference in the draw loop and automatic inpainting of unsupported views would add cost or risk identity changes without approved targets.

## Reproduction

Use Node 24, desktop Chrome and the installed project dependencies. Serve the app on loopback port 5173. For the paired benchmark serve a clean detached fa0d478 checkout on port 5188 using Vite with the same dependencies. Use the local dialogue fixture from tools/rig/fixture.ps1 with David, Zira and Rhubarb. Run from the repository root in PowerShell.

```powershell
npm.cmd test
npm.cmd run test:pure2d
node tests/m2d/run-tests.mjs
npm.cmd run build
node tests/stage-two.mjs
node tests/acting-tags.mjs
npm.cmd run test:rig7
node tests/stress-export.mjs
$env:RIG_GPU='accelerated'
$env:ALIGNED_BASE='1'
$env:PROOF_DIR='.local/skinQA/gpu/'
New-Item -ItemType Directory -Force "$env:PROOF_DIR/cinema"
foreach ($base in '1','') {
  $env:BASE=$base
  node tests/acting-bench.mjs
  node tests/acting-bench.mjs
  node tests/acting-proof.mjs
}
node tests/acting-compare.mjs
$env:CINEMA='1'
$env:PROOF_DIR='.local/skinQA/gpu/cinema/'
node tests/acting-proof.mjs
node tests/rig-queue.mjs
```

The queue test uses its own loopback server on 5192 and disposable profile. Confirm the recorded renderer in the JSON before attributing results to NVIDIA. Clear RIG_GPU for default adapter testing. The driver can still choose an adapter. The comparison tests use fixed 1080p samples. Environment switches are for test processes only.

## Changed files

- `REELFORGE-MASTER-PROMPT.md`
- `docs/rigs/FOLLOWUP.md`
- `docs/rigs/IMPORT.md`
- `docs/rigs/REPORT.md`
- `docs/rigs/TRACE.md`
- `src/clayStage.js`
- `src/direction.js`
- `src/inkActor.js`
- `src/patchFrames.js`
- `src/performance/lineBeat.js`
- `src/performance/response.js`
- `src/render.js`
- `src/rig/hands.js`
- `src/rig/inkArm.js`
- `src/rig/m2d/limbSkin.js`
- `src/rig/plate.js`
- `src/rig/stageSvg.js`
- `tests/acting-bench.mjs`
- `tests/acting-compare.mjs`
- `tests/acting-proof.mjs`
- `tests/browser.mjs`
- `tests/pure2d/production-skin.test.mjs`
- `tests/pure2d/take-skin.test.mjs`
- `tests/rig-queue.mjs`
- `tests/rig7-faces.mjs`
- `tests/rig7-seek.mjs`
