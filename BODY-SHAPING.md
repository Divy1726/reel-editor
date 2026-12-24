# Body shaping — single table, all characters (pure 2D)

Divy flagged: shoulder / where the arm originates did not sit properly.
Scope fixed NOT only the highlight: full body shaping for every character.

## Root causes found
- One fixed shoulder point for all (`sx=±0.245, sy=-0.448/-0.562`), too low
  (torso top -0.735): arm emerged from ribs, inside torso, pasted tube,
  double outline over shirt. No cap, clavicle, or sleeve seam.
- No pose follow (shrug/raise/slump never moved the socket).
- Three disagreeing anchor tables; M2D JSON pivots read by no renderer.
- Rectangle torso for core; adult coat rectangle; elbow/hand hardcoded,
  segment lengths unconstrained, IK only on some paths.

## Fix (src/pure2d/body.js, consumed by inkActor Toon/M2D/Ink)
- `bodyFor(c,{adult,shape})`: per-character proportions for core six +
  political 17 (real relative builds: Kim widest, Macron/Putin slim,
  belly-aware) + imported/new auto-wired; bodyShape sliders honoured.
- Shoulder = rounded cap at neck height on torso edge; socket inside cap;
  sleeve seam + clavicle drawn; arm exits under cap (reference construction).
- Shaped torso silhouette stations (cap/chest/waist/belly/hip), clothing
  follows body; adult coat shaped in cartoon.js; neck trapezoid per character.
- Posture system: slump, puff, shrug, lean, twist, seat, crouch,
  contrapposto weight shift; socket+cap+seam move together; adult damped.
- Hand movement: `solveArm` IK from real socket on ALL paths, fixed segment
  lengths, noodle stretch cap 1.28, wrist narrowing + cuff before hand.
- Hip anchors per character, per-shoe contact shadows, ground shadow follows
  weight shift. Turnaround anchors front/threeQuarter/side/back.
- cutout.json joints reconciled to the same socket; QA gates in `qaBody`
  (socket-in-cap, above chest, at edge, limb ratio, stretch cap).
- Contact sheet spec: `BODY_CONTACT_SHEET` 23 characters × 10 poses × 4 views.

## Verify on PC before merging PR #2
- npm test; render point / arms-crossed / arms-up / shrug / walk / sit for
  Clay Boy, Clay Girl, Modi, Kim, Macron in Toon + M2D + Ink.
- Check: no socket gap, cap follows pose, adults never childish.
