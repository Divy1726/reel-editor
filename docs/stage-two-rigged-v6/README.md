# Stage-two V6 in ReelForge

Enable Expressive acting in Script to Reel. M2D enables it by default.
Use the existing scene fields with one of these silent directions.

    [scene: Boy | Home | Turn | Wide | View: Three-quarter]
    [scene: Boy | Home | Turn | Wide | View: Side]
    [scene: Boy | Home | Turn | Wide | View: Back]
    [scene: Boy | Home | Turn | Wide | View: Front]
    [scene: Both | Home | Hug | Wide]
    [scene: Boy | Home | Sit | Wide]

A Turn starts facing front and reaches the requested angle in up to 0.9s.
Without a View field, Turn defaults to Side. These are derived poses. The
rear silhouette hides the front face and chest print. Use a front or
three-quarter shot for dialogue that depends on visible lip sync.

Hug uses separate arm planes behind and in front of the paired characters.
Sit follows the production hip height, including seat transitions. The numeric
evaluator defaults to 80% of the reference height when used standalone.
Disable the V6 pose layer on a shot with stageTwoEvaluator set to false.

Run node tests/stage-v6.mjs against the local dev server for a 12-frame
contact sheet in .local/v6-actions.png. Run tests/pure2d/stage-v6.test.mjs
with node --test for rig, contact, seat and view checks.

## Upstream notes

The following notes and stress measurements describe the contributor's local
proof. Its artwork sheets and video were not committed. The production
renderer uses the existing SVG artwork with runtime adjustments.

### Stage-two rigged v6 — second half, characters neutral, NOT all-done/OG
Proof: workspace stage-two-rigged-v6 (video 720x1280 18.7s voice, singles 17,
FACE-VARIANTS/VISEMES/ACTIONS-ALL17/TURNAROUND-ALL17/HUG/MULTI sheets).
Stress 17x12 pixel-diff min 0.35, recomposite max 2.84, contacts in stress-matrix.json.
V6 fixes: Johnny authored head v2 (tapered square jaw, no rectangle patch,
smooth pompadour crest, shades+temple arms, nose, grin above torso),
Shinchan face patch enlarged (tongue covered), Joey eyes enlarged,
hug arm root cap removed + tucked root + thinner limb.
Evaluator: hug occlusion (far arm behind partner, near over back),
turn views front/threequarter/side/back, sit seatY, sad/happy clips.
Honest remaining: layers segmentation not hand-traced artist art; face swaps
drawn, patch edge close-up; hug/walk/run/sit/turnaround derived not authored
sheets; Rhubarb binary, GTX benchmark, blind A/B, Divy PC npm test/render+merge pending.
