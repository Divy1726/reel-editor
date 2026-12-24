# M2D in ReelForge

Select Script to Reel → Characters → M2D, or Create → Visual style → M2D. Both controls use the same project value. Regenerate the opening to update existing footage. Ask AI accepts “switch to M2D” on editable generated shots. The brief recognises “Style: M2D” and reports a mismatch if a different style is selected.

Expressive acting enables additional movement, reaction and camera accents. It defaults on for M2D and off for older styles. An explicit checkbox choice overrides the default. Comic reactions controls drawn marks. Lip lead is adjustable from 40 to 60 ms. Use SFX: None to suppress extra sound accents on a scene.

## Example

```text
[hook]
[scene: Boy | Cafe | Talk | Medium | Happy | M2D: boast-point]
[boy, happy]
I planned the whole thing.

[scene: Girl | Cafe | React | Close | Suspicious | M2D: double-take | SFX: None]
[girl, sarcastic]
Including the wrong address?
[/hook]

[narrator]
Always check the pin.
```

The M2D tag is optional. Use one exact preset name per scene. Speech, listener roles, prop grips, travel and explicit blocking take priority over free gestures.

- Dialogue and emphasis — talk-beat, boast-point, puff-up-thumbs, angry-point, present-evidence, count-off
- Reactions — listener-reaction, double-take, freeze-stare, shock-pop, recoil, facepalm, confused-head-tilt
- Attitude — unimpressed-hold, smug-chin-up, shrug-whatever, sad-deflate, laugh-burst, love-eyes, scream-explode

## Rendering and limits

The original six and seventeen adult portraits keep the existing layered artwork, wardrobe and cutout joints. M2D adds fixed-step motion, timed face and gesture channels and a second mouth pass where compatible Rhubarb cues exist. Imported avatars keep their skeletal rig and cel materials. Available morphs vary by model.

Cafe, Home, Beach, Club, Library, Office, Street and Bedroom have day, evening and night plates. Warm lighting selects evening. Special sets, interactive props, vehicles, family blocking and inserts may stay on the original stage. The 68 primitives form a library behind the presets. The drawing uses selected channels, not every primitive as an individual command. Existing framing, audio timing and story cuts remain authoritative. QA warnings measure rig signals and do not replace visual review.

## Verification

Run npm test and npm run build. Run these extra checks with the local development server running for browser tests.

```powershell
node tests/m2d/run-tests.mjs
node tests/m2d/movement.test.mjs
node tests/performance/universal.test.mjs
node tests/m2d/stage.mjs
$env:ALL_CAST='1'
node tests/character-looks.mjs
$env:M2D='1'
node tests/script-studio.mjs
```

The Script Studio test uses fixture AI responses and real rendering and export. For card regeneration set WRITE_CARDS and M2D to 1, then run node tests/cartoon-gallery.mjs with each of core, guest and portrait.
