# Character performance in Script to Reel

## Rehearse before rendering

1. Open **Characters**, choose Boy or Girl, then pick an actor.
2. Try **Preview action**, **Preview emotion**, **Acting cue** and **Free hand**. These are rehearsal controls. Drag the 3D preview to rotate the actor.
3. Open **Customize appearance** and choose **Customize a copy**. The original stays available. Use **Character options** to rename the copy or export it. Changes to a custom character are saved locally. Duplicate it first to keep an older version.
4. The **Character original** outfit uses the jacket and shirt colors. A wardrobe override or a location-specific costume can replace them. Maturity adjusts the jaw and eyes. Hair motion is strongest on longer locks.
5. Use **Scenes** to change a whole shot. To change only a few seconds, select the shot in production review, set the range, choose a cue and apply the range. Regenerate the affected footage to see edits in a previously rendered timeline.

## Direct a scene

```text
[hook]
[scene: Boy | Cafe | Call | Medium | Gesture: Halt | Acting: shake]
[boy, nervous]
Wait. That's not my coffee.
[scene: Girl | Home | Talk | Medium | Gesture: Two | Acting: wink]
[girl, amused]
Then why are there two cups?
[/hook]
```

Auto uses scene metadata, speaker, reaction, words and existing voice timing. It uses rules and local animation data. **Acting cue → Off** disables the additional acting layer while leaving the base mood, speech, blink and body animation active. Gesture names in scene tags use the motion ID, for example `Wave`, `Two`, `Halt`, `Quotation` or `Approve`. Prop contacts, dedicated actions and silent supporting roles take precedence. A signal animates the hand. It does not create a prop.

## Portable characters

- ReelForge JSON stores a procedural actor's colors, sculpt and performance settings. Existing files without sliders keep neutral defaults.
- A self-contained GLB 2.0 under 32 MB needs mapped head and hips or pelvis bones. Use embedded, uncompressed geometry and PNG or JPEG textures. For unusual bone names, map them in a ReelForge ZIP. Exporting an imported actor includes its model in that ZIP.
- The GLB path plays matching embedded actions or an idle fallback. Facial controls require compatible morph targets. Hand flexion is inferred from recognized finger chains, including common Mixamo names. Existing finger animation takes priority. Models with different bind poses or axes may need authoring in a 3D editor. This path does not supply full-body clips or automatically attach props to external rigs.
- Import an embedded VRM 1.0 humanoid in Characters. See [local shot direction](LOCAL-SHOTS.md) for supported features and limits. Ink is a drawn representation of the procedural cast. Imported actors stay 3D.

## Implementation and sources

The motion bank, expression weights and geometry routines run locally. The built app serves the upstream MIT notices in [characters.txt](public/licenses/characters.txt).

| Origin | Included component |
| --- | --- |
| [Humanoit](https://github.com/azakhary/humanoit/blob/f5f3585790135379e78a84e16e3941f2e90d502b/src/character/morph.js) | Sparse morph calculation applied to ReelForge contour deltas. |
| [Mesh2Hair](https://github.com/vibegameengine/mesh-2-hair/tree/c60789fc63832fad98aeb936698229a21e87273e/packages/plugin-mesh2hair/src/mesh2hair) | Strand frame math for tapered locks. Root sway is sampled from shot time and motion. |
| [Charbaby](https://github.com/directed-games/charbaby/blob/cc93f6225e5e929a9e40f76e92c49c9fb28e04a9/src/charbaby/rig/control_composition.py) | Expression and viseme presets, adapted max-composition policy for embedded morphs. |
| [Handcraft](https://github.com/kevintngo/handcraft/tree/af2c578e6489afe88bf5dcc092a5da5cac11be68/library) | 64 takes, both hands. Each sample contains 15 joint bends, five spreads and two wrist angles. Rebuild with `node ai/bake-hands.mjs PATH_TO_HANDCRAFT` at the linked commit. |
| [Rigo](https://github.com/usemosio/rigo/tree/74094e5ae45234fae130f3408650181ee846c58d/src/adopted/facs) | Motion Engine facial action-unit weights and head keyframes, sampled independently of playback history. |
| [Three.js](https://threejs.org/examples/webgl_animation_skinning_morph.html) | Existing renderer, skeletal clip mixing and separate facial animation. |

No demo avatars, neural checkpoints or third-party scenes are included in this update. The existing local Rhubarb cues and speech fallback remain available.

## Verification

Run `npm test` and `npm run build`. With the local editor running on port 5173, run `npm run test:script` and `node tests/world-render.mjs --actions`. The cast test uses a disposable Chrome profile and generates its own synthetic skinned GLB fixture.
