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
