# M2D in ReelForge

Select Script to Reel → Characters → M2D, or Create → Visual style → M2D. Both controls use the same project value. Regenerate the opening to update existing footage. Ask AI accepts “switch to M2D” on editable generated shots. The brief recognises “Style: M2D” and reports a mismatch if a different style is selected.

Expressive acting enables additional movement, reaction and camera accents. It defaults on for M2D and off for older styles. An explicit checkbox choice overrides the default. Comic reactions controls drawn marks. With Expressive acting on, Acting strength ranges from 0 (subtle, 10% of accent movement) through 100 (balanced, the default) to 200 (the previous full effect). The switch preserves the slider setting. Lip lead is independent. It starts mouth cues 40 to 60 ms before speech in Toon and M2D, with a default of 45 ms. Use SFX: None to suppress extra sound accents on a scene.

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

## Illustrated worlds and motion (through m2d 551e736)

Choose M2D, open World Library and click the M2D filter or use Illustrated set. Choose a card, preview it and use it in Create. A scene can override the choice with a Set tag. The ordinary location controls staging, sound and fallback. Use both for predictable results. Selecting Auto clears the manual choice. A new render is required for saved footage.

```text
[hook]
[scene: Boy | Street Food | Set: tea-stall | Talk | Wide | Day | Motion: doubleTake]
[boy, confused]
You ordered how many cups?
[scene: Girl | Street Food | Set: tea-stall | React | Medium | Motion: shrug]
[girl, calm]
Just one for each of us.
[/hook]
```

68 illustrated options reuse scenery components across 14 categories. See [the catalog](src/pure2d/catalog.js) for the ID, label, fallback location and group. These are camera backgrounds. Some props are scenery only. Weather, water and crowd movement depend on the shot. Custom GLB stages and shots requiring physical blocking can take precedence.

The Motion tag adds one optional timed accent to the layered cast. Entrances start with the shot. Exits end with it. Reactions use the stress cue when available. Loops repeat. Existing mouth timing and prop grips take priority. The 22 imported 3D avatars keep their existing cel rig. They do not acquire the layered motion controls. Some presets share movement channels and do not include standalone graphic effects.

- Entrances include popIn, slideInLeft, slideInRight, dropIn, spinIn, zoomSmashIn, peekIn, bounceIn and stretchIn.
- Exits include popOut, slideOutLeft, slideOutRight, shrinkAway, spinOut, fallOut, zoomOut and meltDown.
- Reactions include shockPop, jawDropHold, doubleTake, facepalm, laughShake, cryWobble, angrySteam, heartEyes, dizzyStars, nervousSweat, smugNod, eyeRoll, gaspFreeze, recoilFlinch, pointAccuse, shrug, swoon and victoryJump.
- Loops include idleBob, breathe, sway, tapFoot, thinkTilt, bounceHappy, shiver, floatDreamy, headBang, waveLoop, typingBob and nervousPace.

The branch's effect descriptions, cue converters, turnaround helpers, taste scoring and blind comparisons are development utilities. There is no automatic training or new A/B panel. The established director continues to control cuts, sound and evidence inserts.

## Verification

Run npm test and npm run build. Run these extra checks with the local development server running for browser tests.

```powershell
node tests/m2d/run-tests.mjs
node tests/m2d/movement.test.mjs
node tests/performance/universal.test.mjs
node tests/m2d/stage.mjs
node --test tests/pure2d/*.test.mjs
node tests/pure2d/world-browser.mjs
$env:ALL_CAST='1'
node tests/character-looks.mjs
$env:M2D='1'
node tests/script-studio.mjs
```

The Script Studio test uses fixture AI responses and real rendering and export. For card regeneration set WRITE_CARDS and M2D to 1, then run node tests/cartoon-gallery.mjs with each of core, guest and portrait.
