# Directing an animated hook

Use Script to Reel with Classic performance off. Regenerate to apply new direction. Existing exported files stay unchanged. Keep the words after [/hook] in your usual format.

## Example

Creative brief

```text
Solo Boy in his living room at night. Narrator off camera.
The incoming message is the evidence. Keep the phone in his hand.
@2: Twist
```

Voiceover script

```text
[hook]
[scene: Boy | Home | Check phone | Medium | Night]
[narrator, calm]
His ex texted for the first time in fourteen months.
[scene: Boy | Home | Check phone | Medium | Night | Message: “Turn around.”]
[narrator, deadpan]
The message read “Turn around.”
[scene: Boy | Home | React | Close | Shocked]
[narrator]
He froze.
[/hook]
[narrator]
Some stories come back.
```

- Put the exact message in a scene tag, or use a brief line like `@2: Message: “I'm outside.”`. The number counts spoken lines from one. Keep message copy short enough to read in the shot. Quoted messages following words such as “texted” can also be picked up automatically.
- Use `@3: Twist` for the line where the trap lands. Generated voice with explicit hook tags leaves room before a new take. An explicit pause wins. Uploaded tracks keep their timing. For a deliberate longer silence add `[pause 0.95s]` before the line.
- Use `SFX: None` to suppress automatic impact selection. Existing SFX and music controls still apply.
- Leave **On-camera narrator** off for voiceover. Enable it for an on-screen solo presenter, or add `Presenter` to one scene. An explicit off-camera narrator or silent lead in the brief takes priority.
- Use `No cuts` in the scene tag to hold the composition. Use `Gaze: Camera` or `Gaze: Partner` for deliberate eyelines. Existing group calls, replacement clips and locked source shots keep their direction.
- Story review suggests skipping a leading standalone weekday and time when the script can be changed. Check the proposed first line and re-read the story after editing. Adjust numbered brief notes and timed directions manually if you change script order.
- In Scenes, check mouth, continuity and prop warnings after rendering. Mouth coverage measures the requested mouth pose on voiced samples. It cannot verify every avatar mesh visually. Simulation, map and photo inserts use the existing staged visuals. Review them against your story.

## Reproduce the silent visual test

Start the local app, then run `node tests/animated-hooks.mjs`. The browser writes `.local/hook-act.mp4`. Run `npm test` for timeline and audio regression tests.
