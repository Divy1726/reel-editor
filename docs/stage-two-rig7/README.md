# Stage Two production integration

Source commit 1db188a. The branch description at the bottom describes a standalone prototype.
The production behavior below supersedes it.

## Rendering contract

- Load the matching WebP for the neutral selector and use the same face cut, tracked eyes, and speech overlays during performance. The preview owns no prop state in a live shot.
- For all 17 IDs, inkActor binds the Rig7 bone ratios to the shoulder, hip, ear, limb widths and stance measured in the face plate's 200 by 300 reference space. See src/rig/cardFit.js. Each costume uses the same measurements. Create and Characters share the neutral audition unless an outfit, print or performance is selected. It samples the Rig7 acting curves and uses the existing gait, prop solver, shot time, speaker routing and wardrobe. Motion is sampled directly by timestamp. A static plate never handles an ordinary live line by default.
- The source masks are kept offline for inspection. Joey's head includes part of the sandwich, Rachel has both feet in one leg mask, and parts of the violin belong to multiple Shizuka layers. Rotating these as separate rigid bones creates duplicates and holes. The runtime instead poses the existing garment, limbs, facial cut and shoe layers. The 187 unsanitized masks stay out of the production bundle.
- Shot field stageTwoRig=false keeps the older card-pose selection. stageTwoPlate=false selects the SVG face. The current preview cache key is stage-v31 (stage-v32 for the six sitcom actors). Old exports must be rendered again to change.
- The working set of decoded SVG bitmaps targets six entries or 48 MiB. Active stages keep references until disposal. The separate WebP cache retains up to six decoded portraits. These are cache limits only, not total GPU usage.
- Action poses are derived from a front drawing. Side/back views, clothing changes and interrupted silhouettes are approximations. Sunglasses hide Johnny's eyes. Other eye motion and speech are drawn over the artwork, not independently authored drawings for every mood. The system has no ground truth for occluded body parts.

## Reproducible checks

Run from the repository root. The browser checks expect the local development server on port 5173 and use a disposable Chrome profile.

| Command | Evidence |
| --- | --- |
| node tools/rig/verify.mjs | Compare checked-in source, bone, mask and landmark hashes. |
| node --test tests/pure2d/rig7.test.mjs | Exercise every Rig7 clip at 60 samples and repeat a prior timestamp. |
| node tests/stage-plates.mjs | Exact neutral source pixels and speech change at source size. |
| node tests/rig7-faces.mjs | Render nine mood and nine viseme inputs per actor. Require nine distinct mouth renders and at least eight distinct reaction frames. Exempt opaque glasses from pupil checks. |
| node tests/rig7-seek.mjs | Revisit an earlier timestamp after a later one. Check silhouette changes and alpha drift in 34 characters (17 cards and 17 portraits) x 13 actions x three modes. |
| node tests/stage-rig7.mjs | Actual M2D stage, 17 x 16 cases. Two finite arms per frame, movement, listener and contact checks. Outputs .local/rig7-M2D.jpg, .json and a silent diagnostic .mp4. |
| node tests/rig7-video.mjs | Decode two frames per actor, exclude labels and compare moving pixels in every action tile. |
| node tests/stage-two.mjs | Exercise both selectors across all 17 actors, wardrobe persistence, preview and layers. |
| node tests/rig-identity.mjs | Save .local/identity.png with card, stand, talk, walk and call frames. IDS and ACTIONS accept comma-separated lists. |
| node --test tests/pure2d/card-stride.test.mjs | Sample Walk, Run and Sprint at 60 Hz across all 17 card profiles. Check foot lanes, wrist positions and sole contact. |
| node tests/card-motion.mjs | Export and seek .local/card-motion.mp4. Compare the four priority silhouettes in ten two-second sections at 24 fps. The video is silent. |
| node tests/stage-clothes.mjs | Original and formal wardrobe renders. |
| node tests/stage-v6.mjs | Turn, sit and pair occlusion sheet. |

The action montage shows one actor per second with simultaneous tiles at 12 fps. Each tile covers one second of a scripted motion using synthetic cue inputs. Contact checks measure the solver, not screen-space distances annotated by a human. Moving pixels do not certify acting quality. The upstream stress-matrix.json is reference data only.

## Source update checklist

1. Retain the authored plate and SVG with the same actor ID. Preserve independently editable wardrobe layers.
2. Identify head silhouette, hair, eyes, chin, ear and mouth. Update the plate landmarks, sockets and SVG groups if the artwork changed.
3. Inspect masks separately from the bind image. Reject cut-off accessories, fingers, missing feet or overlap holes before using a new layer directly.
4. Inspect the face sheets, action matrix and custom clothing. Verify contact and listeners at close range.
5. After reviewing intentional changes, run node tools/rig/verify.mjs --write and inspect the asset-lock.json diff. Never regenerate the lock just to silence a regression.
6. Rebuild, test an actual export and bump the shot cache version for render changes.

## Original branch notes

# Rig7 — all 17 stage-two characters as articulated rigs
Divy: "image nahi, character banana hai" + "17 all convert to proper
character rig, proper reel movement".
- All 17 (Joey Rachel Monica Dekisugi Shizuka Nobita Shinchan Nene Ai-chan
  Peter Lois Brian Johnny Bravo Mitzi Popeye Olive Mean man) are now
  articulated characters in ReelForge, not flat plates.
- Semantic parts: head/torso/pelvis + arm upper/forearm + leg thigh/shin,
  masked limb slices, two-bone IK (phone hand at ear, mug at mouth,
  contact error 0.0000 all 17, JS + Python evaluators agree).
- Clips: idle talk(visemes A-H) walk run sit(chair) phone drink wave
  point shock laugh angry hug; blink, brows, squash, lean, breathing.
- Identity: authored layers unchanged (old v6 peak; Mitzi approved
  identity-locked cutout segmented). No redraw, no dummy code-draw.
- Parts embedded as WebP base64 TEXT (stageTwoRigLayers.js) so snapshot
  pushes cannot drop binary; inkActor draws parts with joint transforms
  (stageTwoRig.js drawRigActor), plate is fallback only.
  Opt out per shot: stageTwoRig:false.
- Proof (local): stage-two-rig7/proof/RIG7-ARTICULATED-PROOF.mp4
  720x1280 79s, ACTION-SHEET.jpg 17x8, stress-matrix.json 17x12.
- Honest limits: parts are segmented authored layers (not hand-traced
  artist anatomy); face expression is anchored overlay (mouth/brows/
  blink), not authored expression sheets; signature props stay in the
  right hand (phone/drink use left arm); repo code not executed here —
  Divy PC npm test + pull/merge + in-product render still pending.

## Shot accents and visual review

The V3 master prompt defines the silent tag vocabulary. The shot carries the original scene direction and timed notes into the renderer. A single absolute time controls the accent. Fixed gaze, prop contacts and gesture windows have priority. An explicit peak also retimes signal lift. A held card intentionally remains unaccented.

Use PowerShell with the dev server running. The MP4 uses synthetic mouth cues for visual inspection and contains no recorded dialogue.

~~~powershell
$env:BEATS='1'
node tests/card-motion.mjs
$env:NAME='portraits'
$env:ACTIONS='Stand,Talk,Listen,Call,Walk,Point'
node tests/rig-identity.mjs
~~~

Inspect .local/acting-beats.mp4 for gaze leading the turn, mouth closures, hand recovery and relative motion scale. Inspect .local/portraits.png for phone placement and costume fit. The seek test checks alpha changes and reproducibility. It cannot judge likeness or dialogue accuracy.

### Reference index

The supplied drawings remain the source assets. [Eye darts](https://www.youtube.com/watch?v=ma8kDKAA68A) informed the anticipation pass. The timing constants are artistic choices. Series and ensemble reference pages include [Shin chan](https://www.tv-asahicontents.com/en/program/shinchan), [Doraemon](https://company.tv-asahi.co.jp/e/contents/announcement/0004/files/VcB4RreBlf.pdf), [Friends](https://www.youtube.com/watch?v=R0upazEwINc), [Family Guy](https://www.youtube.com/watch?v=ZWS62Lv19fI), [Cartoon Network](https://www.youtube.com/watch?v=fFn8cywmb-s), [Popeye](https://popeye.com/About/) and [G20](https://investnews.com.br/economia/no-ultimo-dia-do-g20-no-rio-lideres-focam-medidas-para-mudanca-climatica/).
