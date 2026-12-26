# Adding a weighted cutout

This path is available to callers of createPixiCharacter with Pixi v8. The current film renderer still uses Canvas artwork on Three planes. Its articulated vector limbs use the same bindSkin evaluator on two-bone strips, with fixed shoulder/wrist and hip/ankle endpoints. Supply the usual character proportions and IK anchors. Flat cards do not acquire mesh capability by having a rig file. Custom textured Pixi parts are separate from those vector strips.

1. Prepare a transparent, separately drawn patch with restored underlap and approved back/side drawings. Check the shoulder and wrist at rest and at maximum travel. Never bind the audit masks as a finished puppet.
2. Start from a character accepted by loadCharacter in src/rig/m2d/rig.js. Add a mesh to an existing part. Each part needs an unambiguous id, parent chain and a finite local transform. XY values below are in the same world pixels as computeWorldTransforms at bind. UV is normalized to the supplied texture. Each vertex has one to four positive weights summing to one. Supply explicit triangles. Corrective shape deltas are applied in bind space before skinning.

```json
{
  "xy": [10,10,50,10,50,50,10,50],
  "uv": [0,0,1,0,1,1,0,1],
  "triangles": [0,1,2,0,2,3],
  "weights": [
    [["arm",1]],
    [["wrist",1]],
    [["wrist",1]],
    [["arm",1]]
  ],
  "morphs": {"bend":[0,0,0,-1,0,1,0,0]}
}
```

3. Supply textures by part id or part:variant. Missing mesh texture throws. Use rigCoverage from src/rig/m2d/skin.js to list rig declarations. Treat approval as user metadata only. Mesh limits are 8,192 vertices, 16,384 triangles, 32 morphs per mesh. Validation catches malformed indices, degenerate UV and position triangles, cycles and invalid weights. It cannot detect artistic overlap, self-intersection in a pose or missing unseen anatomy.
4. Pass complete snapshots to applyState, with local joint transforms under parts and optional morphs.bend in [-1,1]. Reuse the same view until destroy. Test with node tests/skin-browser.mjs. It renders a real weighted texture, translates the wrist and returns to bind in Chrome. The app character importer for 3D GLBs remains separate.
