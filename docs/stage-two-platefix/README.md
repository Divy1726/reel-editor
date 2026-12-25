# Shown = product sync fix (all characters)
Root cause:
- Shown render = authored plate PNG; PNG binaries excluded from snapshot pushes (UTF-8 only), never in repo.
- Product inkActor never drew the card; it drew generic rig from params. Shown Shinchan != product Shinchan.
Fix:
- src/pure2d/stageTwoPlates.js: 17/17 authored plates embedded WebP base64 TEXT, preloaded, push-proof.
- Mitzi: Divy-approved image, ISNet cutout, cleaned, same plate path. Identity locked.
- src/inkActor.js: stage-two cast (c.card) draws plate with evaluator squash/lean/bob, kid/dog/adult height, opt-out stageTwoPlate:false. Add-only vs m2d head.
- Other cast (core 6, political 17): no card/plate, product generic rig is their render path; no shown-plate divergence found in code audit.
- Movement is plate transform, not articulated limbs (honest limit).
- Syntax checked only here; Divy PC npm test + render + merge pending.
