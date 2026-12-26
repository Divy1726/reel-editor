> Current delivery, remaining work and benchmark evidence are in [the follow-up report](FOLLOWUP.md). The figures below are the earlier baseline.

# ReelForge 2D engineering and review report

**PARTIALLY IMPLEMENTED** · starting point 3433a7c236712f0e5d717b879490c35809437e94 on script-to-reel, clean and matching origin at intake. main, ai-studio, m2d and m2d-body were ancestors at fetch. No merge, dependency installation, trained weights or new service. Run `git log -1 --format=%H -- docs/rigs/REPORT.md` for the delivery commit and `git diff --stat 3433a7c HEAD` for exact changes. This is a focused production update and evidence pack. Human bind, view and performance acceptance are open.

[Requirement trace](TRACE.md) · [Resource register](SOURCES.md) · [Import contract](IMPORT.md) · [Actor/action evidence](MATRIX.md) · [Files](FILES.md)

M numbers refer to the master handoff lines, including its historical observations. The trace links each row to these workstreams. Scope, tests, artifacts and outstanding gaps below apply to the corresponding rows. No old visual score was carried forward as approval.

## Runtime and remaining gates

|Master lines|Implementation and evidence|Limits|
|---|---|---|
|M003–106, M109–124|Baseline detached checkout, local tests, Vite build and Chrome before render. R01–R16 dispositions below.|A Git ancestor check says nothing about visual parity. No hosted CI status assertion.|
|M125–217, R01/R03–05|Front plates now resolve to 17 standalone hash-named WebPs with original bytes checked against the lock. Role cards identify derived views. Weighted mesh validation, inverse bind, typed positions, per-vertex corrective deltas and dirty-buffer update in the optional Pixi adapter. Real WebGL patch measured 40 → 62 → 40 pixels. See IMPORT.|The main renderer still uses calibrated Canvas and Three. The 187 overlapping audit masks are not production skins. No automatic reconstruction of unseen anatomy or approvals. Manual layer cleanup, finger occlusion sets, approved turnarounds, garment corrective drawings and identity review remain. Oblique and glasses fallback remains.|
|M218–245, R02/R03/R10|Per-eye wink, independent brow direction, iris occlusion in place of vertical squeeze, cheek tint, three source-derived mouth beds and brow transforms. Corrected duplicate brows, jaw clipping and over-wide vowels on the supplied café art. Mouth-only comparison, 14 bilateral-lid checks and repeat neutral. See rig7-moods and rig7-visemes.|Window-based animation still uses raster samples. Covered or single-eye poses are excluded from bilateral checks. Other plates retain painted corrections and the tests do not certify emotion recognition or natural pronunciation.|
|M246–268, R09/R12|Pointing guard band expanded for the original six after they hit the edge in M2D. Finite IK validation, post-solve wrist residual at actor-canvas scale, full pose matrix and joint fingerprints. Existing grip targets, layered contacts, gestures, wardrobe, seated and stride systems retained.|A local wrist-to-solver error is not a separately annotated pixel error in a photographed scene. No universal shoe, chair, hug, phone or finger-contact certification. Body and sheet transforms still have several owners.|
|M269–294, R06–08|Final PCM analysis once per line, 40 ms windows, 20 ms hop, normalized autocorrelation with confidence and per-voice median. Absolute seconds, speaker gates, explicit Peak before scored or measured stress, speech-only M2D envelope, shared 2D beat routing. Cache key includes the actual audio digest. Silence and ambiguous overlaps fall back. Retakes replace touched track samples or invalidate stale data. Short X and A remain closed. Long loud X can recover from word timing.|Pitch is a local estimate. The comparison uses local synthetic dialogue and Rhubarb, no trained recognizer changes or manual phoneme ground truth. No global redesign of all clocks. Legacy and unaligned inputs keep existing alternatives.|
|M295–391, R11/R13–16|Local test scripts, separate preview texture budget for small medium/wide/tracking canvases, preserved export detail, deterministic same-frame skip without observers. Table below. SHA checks and action matrix are repeatable.|No automatic GPU certification, full memory attribution, multihour leak soak or user acceptance. Asset URLs require the local public directory to ship with the app.|
|M392–481, M513–539|Stunned hold, Side eye and Slow disbelief authored keyframes, independent timed listener beats, scripted brow/eye control and Reaction push camera. Production range controls and master prompt examples. Region overrides follow editing windows. Existing sets, evidence shots and sound routing stay in place.|No new full set library, complete movement catalogue, automatic comedic rewrite or universal blocking optimizer. No claim every scene reads correctly. Final samples use the same steady camera for comparison.|
|M482–512, M540–620|88 URL checks and decisions in SOURCES. Reused installed Three 0.188.0, Pixi 8.24.0, mp4-muxer 5.2.2, WebCodecs and local Rhubarb. No transferred media or model weights.|Some pages provided metadata only or failed. This is a compatibility screen, not a dependency or licensing certification.|
|M621–629|Reproduction commands, local evidence and open gates below.|Artist sign-off, new views and blind reviewer scores remain outstanding.|

## Local QA and reproduction

Use the Node 24 project dependencies and Chrome on Windows. Run the local dev server on 127.0.0.1:5173. For a baseline run, serve the detached 3433a7c tree at 5188 with the same dependencies. The comparison used Vite with configFile false for both roots and only loopback connections, bypassing local AI plugins. It exercises production stage rendering and MP4 writing directly. It does not represent an end-to-end run through the queue, voice model and every editor control.

```powershell
npm.cmd test
npm.cmd run test:pure2d
node tests/m2d/run-tests.mjs
npm.cmd run build
node tests/stage-two.mjs
node tests/acting-tags.mjs
npm.cmd run test:rig7
.\tools\rig\fixture.ps1
$env:BASE='1'
node tests/acting-bench.mjs
node tests/acting-proof.mjs
$env:BASE=''
node tests/acting-bench.mjs
node tests/acting-proof.mjs
node tests/acting-compare.mjs
```

Fixture requires Windows David and Zira voices plus .local/ai/rhubarb/rhubarb.exe. Audio is synthesized from original lines, with the first line accelerated. It is not an actor recording or a TYP pronunciation acceptance sample. Both proofs use the same local WAV bytes, frame counts, characters, wardrobe and lenses. The fixture resets time per shot. Two shared shots include a listener. The after pass also demonstrates manual performance directions. review.html randomizes the order locally. Score it before revealing the key. The browser decodes both files, compares PCM and reads seven native frames per film. One early direct draw immediately after seeking returned dark on Chrome. The reviewer now waits for a matching presentation timestamp and takes a decoded VideoFrame before reading pixels. No claim that all editor playback glitches are fixed.

## Measurements

Single-machine observations. Chrome ANGLE selected Intel HD Graphics 630 via D3D11. The GTX 1050 Ti was present, but its dedicated VRAM use measured zero in the snapshots. **GTX performance unverified.** RAM is total machine use from Node, not a Chrome allocation. Test order, caching, other activity and readback can skew a single comparison. No guarantee of real-time three-person playback.

The preview comparison below was taken during integration, before the final café face pass. At 540×960 the benchmark forces a frame readback, times 75 frames per cast after warm-up and makes 32 random seeks across a 180-second shot. It is not a continuous 180-second export. Startup measures module and renderer initialization only. The 3-person load increased on this run, so remeasure on the target GPU before changing defaults further. The small preview uses 75% texture dimensions for Wide/Track and 87.5% for Medium. Close shots, call subviews and export retain full density. The hookMovie chunk decreased from 1,865 kB to about 731 kB in the production build. The separate WebPs still cost disk and decode time. Vite reports large chunks.

|Actors|Mean ms before / after|Preview fps before / after|p95 ms|Seek p95 ms|Load ms|System RAM MiB|
|---|---|---|---|---|---|---|
|1|25.25 / 21.25|39.6 / 47.1|43.2 / 24.5|137 / 129|830 / 793|17,950 / 17,892|
|2|41.36 / 32.15|24.2 / 31.1|46.9 / 45.2|254 / 251|280 / 275|17,938 / 17,927|
|3|60.94 / 44.72|16.4 / 22.4|68.3 / 66.0|370 / 319|319 / 730|18,015 / 18,096|

Startup 710 / 418 ms. The local proof used 1080×1920 AVC, 30 fps and AAC mono at 48 kHz. Both MP4s decode to 646 frames and 21.547 seconds with equal decoded PCM. Export took 26.61 / 27.56 s including stage loading and encoding, excluding later playback. The after file is 22,538,762 bytes versus 22,675,538 bytes. Encode-loop p95 was 198 / 234 ms with explicit queue flushing every few frames. This measures backpressure as well as drawing. No export speedup claim. No peak RAM or dedicated VRAM attribution.

## Verification ledger

- Baseline 335 main and 46 pure2d tests. Updated 335 main, 53 pure2d and 45 M2D tests. Production build passed. Large chunks remain.
- Headless Chrome real Pixi patch, production storyboard with locked shot reuse, per-speaker pitch separation and JSON round trip, a partial range blink restoring the scripted eye setting outside the range, stage-two selection and silent tag parsing. No model server required in this test. No user's private saved project was edited.
- The first enlarged seek test detected all six original M2D pointers touching the texture edge. Added bleed without changing plane proportions. A repeat render on the café plate also exposed canvas readback differences. A later run reported a single Ink drink repeat mismatch. The lip bed now stays on a readback surface. The latest 1,560-case seek run passed with zero reported differences outside tolerance. RGBA tolerance is two levels per channel at 88×136. Sparse snapshots do not exclude intermittent GPU drift. The separate face test compares exact neutral images, isolated mouth crops and eye windows. The proof checks decoded frame availability using presentation callbacks.
- Local artifacts under `.local` are excluded from Git. The generated files include `audit/review.html`, `audit/before.mp4`, `audit/after.mp4`, corresponding PNGs and JSON logs, full-resolution frame grabs at 14.8 s, `rig7-moods.png`, `rig7-visemes.png`, `rig7-M2D.jpg`, `rig7-M2D.mp4` and the per-actor JSON. The final 17-second montage covered 272 actor/action cells, 3,264 stage draws and 272 decoded tile checks with zero recorded faults. It is a separate 12 fps silent diagnostic. It is not the dialogue export.
- Direct visual review covered sampled frames, including the café pair and the speaking close-up. The previous composite had a duplicate brow, flattened lid scaling and an angular jaw patch. Skin sampling initially picked up an outline on the lower boundary. It was moved to the upper skin margin. This is a calibrated repair, not proof every view passes. Some Calm and Happy columns are visually very close, especially at thumbnail size. The full-size movement atlas remains for human review.
- A clean blind rating, alternate artwork and clinical phoneme or contact labels cannot be inferred from these numbers. Pending work also includes long continuous soak, tuning on the NVIDIA adapter, fresh local-model inference, complete asset preparation, turnarounds, expression variants, extreme posing and a real saved-project/queue round trip. Do not promote provisional artwork to approved from this report.
