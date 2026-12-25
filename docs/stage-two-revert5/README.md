# Revert5 — redo5 rejected, old v6 peak restored
Divy rejected redo5 code-draw Joey/Rachel/Monica/Johnny/Peter as worse than old.
Those five plates reverted to old v6 peak, finishing only:
alpha fringe clean, mild contrast/colour/sharpness. No redraw, identity unchanged.
Mitzi approved plate unchanged. All 17 plates embedded as text in stageTwoPlates.js.
Authored-sheet image generation for the five was safety-blocked again; no workaround.
Old vs redo5 vs reverted side-by-side renders kept locally in stage-two-revert5/single/.

## Integrated renderer

The Characters grid and neutral 2D previews use the 17 WebP sources from 8848548.
The decoded image cache and per-face coordinates live in src/rig/plate.js.
Neutral art is preserved at rest. The speaking path draws eye and speech cues
over it. Action poses, custom garments and turns require separate SVG pieces,
so they are approximations of the single supplied front view. Use
stageTwoPlate: false on a shot to exercise the layered SVG path alone.

With the editor running at 127.0.0.1:5173, run node tests/stage-plates.mjs
to check neutral pixels and mouth movement, node tests/stage-compare.mjs
for the four-column visual sheet, and node tests/stage-v6.mjs for action views.
