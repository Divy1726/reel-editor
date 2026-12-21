# Script to Reel

Use **Start ReelForge.cmd** and open **Script to Reel** beside AI Studio. On a new Windows x64 machine, run **Install Local AI.cmd** first and **Install Script to Reel.cmd** once for the separate English CPU voice environment. Use desktop Chrome or Edge with hardware acceleration enabled. After the initial downloads, the local generation workflow runs offline. Stop ReelForge.cmd also stops active speech jobs.

## Make a reel

1. In **Voices**, upload a clean 6–30 second recording of a consenting speaker. Aim for 10–20 seconds. Give it a name, listen, and assign it to a role. The built-in sample is a single voice shared by all three roles until you change them. Chatterbox Turbo uses reference audio for conditioning on each job. Its native watermark is retained.
2. In **Create**, add an optional **Creative brief**, then paste the complete English narration into **Voiceover script**. Each spoken line is one caption. Use up to 80 lines, 10,000 characters and 10 minutes. Select actors, voice assignments, your existing AI Studio profile, and the aspect ratio.
3. **Auto** uses hook markers when present. Otherwise it chooses a line break around the first third, targeting at most twelve seconds. **Tags** requires a marked opening. **Seconds** sets a precise cut even inside a line. **Upload** accepts an existing video and a trim point. Leave spoken text after the opening.
4. Choose **Generate complete reel** to create the timeline directly. Or choose **Preview scenes**, then adjust individual shots, enter direction, lock a shot or regenerate a dialogue take before generating. Generated audio is cached locally. Changing narration timing rebuilds the shot boundaries. Rewriting a shot creates a new one. Scene planning works with a fixed vocabulary of settings, actions and props. Use the selectors if a direction needs correction.
5. Generation hands off to the regular editor, including review if enabled. Play, adjust the timeline or use Ask AI. Use **Export** for your MP4. Undo returns to the previous timeline. **Done** saves the workspace draft and closes it without building a reel.

```text
[hook]
[boy, nervous] I just got home.
[short pause]
[girl, suspicious] Then why are you at a café?
[/hook]
[narrator] He had a good excuse.
The map had a better one.
[outro]
Discover what you miss.
Available on iOS and Android.
```

Role tags persist until changed. Use [short pause], [long pause], [pause 0.5s] or a performance tag such as [laugh] or [chuckle]. Emotions direct the face. Turbo may interpret vocal cues differently across takes. In **Settings**, write pronunciation substitutions one per line, for example `TYP = Tee Why Pee`. Substitutions only affect speech.

## Direct a reel in two fields

In **Creative brief**, write up to 2,400 characters of English production notes. Explain the real location, what each person knows, how the scene should feel and the point at which the audience may see a surprise. The brief is local to the draft. It is also carried into the generated project to guide the edit. Qwen reads it with the entire script before voice generation. Only the spoken script supplies words to Turbo, Whisper alignment and the caption timeline. A brief edit reuses cached voice takes and replans unlocked shots. **Preview scenes** lets you inspect the interpretation before encoding.

Example brief

```text
Playful romantic comedy. Real location: a warm café. Lead: Boy. He lies about the library on a phone call. The girl is secretly three tables behind him, hidden until he turns around. Keep the camera on his reaction. She raises her iced latte, amused. Slow the last reveal. Finish with two map pins on black.
```

Paste the following in **Voiceover script**. The opening ends after the reveal.

```text
[hook]
[boy, happy] Babe, I'm at the library.
[girl, smirk] How's the coffee?
[boy] A little bitter, actually.
[short pause]
[boy, nervous] Wait. What coffee?
[girl, smirk] Turn around, handsome.
[long pause]
[narrator] She was sitting three tables behind him.
[/hook]
They both chose to share their location.
THE MAP WORKS BOTH WAYS.
[outro]
T. Y. P. Discover what you miss.
Available on iOS and Android.
```

The brief is optional. For an explicit cue, write `@3: Boy | Cafe | Freeze | Close` on a separate line in the brief. Count spoken lines from one, ignoring blank lines and tags. The corresponding caption and audio are unchanged. A `[scene: ...]` in the voiceover field has priority over the matching brief cue. `Setting: Park`, `Lead: Girl` and `Reveal on line 6` can clarify a misunderstanding. Keep any reveal inside the 3D opening. With an uploaded opening, the source video stays intact and the brief guides the text edit.

The **Scenes** panel shows the speaking role, the camera subject, the mood, the setting and the timing method. A listener may be visible during an offscreen line. Use **Lock** to preserve a shot when the same line is rebuilt. Unlock it to let a changed brief redirect it. The renderer checks projected head positions, samples planted foot drift for the built-in 3D rig and monitors camera speed. Check results appear in Scenes after a successful render. These checks cannot grade the story, recognize all collisions or validate every imported animation. Review the preview when a script needs an unusual location, a new prop or a complex interaction.

For a quiet soundtrack, uncheck **Scene and text sound effects** in Settings. For a voice track that already contains music and effects, enable the mixed recording option. A map caption can use **Map pins** when it fits. This is a graphic illustration and uses no real coordinates.

## Character files

Use **Characters → Export character** to obtain an editable JSON design. Import it to get a separate, editable character. A design contains `format` set to `ReelForge/1`, a name, style (`curly`, `bun`, `cap`, `bob`, `fade` or `braid`), stubble (boolean), and six-digit hex values for skin, hair, jacket, shirt. Assign a default voice locally and use **Cast as boy** or **Cast as girl**. Profiles and cast are separate from AI Studio style profiles.

For an original rig, import a ZIP under 32 MB with two files at its root, `model.glb` and `character.json`. Use GLB 2.0, Y up, facing +Z, an embedded single buffer and PNG or JPEG textures. Bake movement into named animation clips in place. The following example assumes the model actually has these names.

```json
{
  "format": "ReelForge/1",
  "name": "Cafe actor",
  "bones": {"hips": "Hips", "head": "Head"},
  "animations": {"Walk": "WalkCycle", "Talk": "Talking"},
  "expressions": {"mouth": "jawOpen", "blink": "eyesClosed", "Happy": "smile"}
}
```

Head and hip mappings are required. Named clips and morph targets are optional. When present, actions select the mapped clip or a clip named like the action, with Idle as fallback. A rig without matching animations may only move its head. Mouth opening uses the available timing cues and audio envelope. Map a round expression for rounded vowels. Exact phonemes and automatic retargeting of the built-in clay hand poses to arbitrary rigs are outside this format. The importer accepts data only and never runs uploaded scripts.

## Stage the opening

Keep the spoken words in English. Use one spoken line for each timeline caption. A speaker tag works on the same line or on a separate line. A narrator can describe an action while a character performs it silently. When a character lies about a location, describe the real place in narration or set it with a scene direction. The planner uses narration, speaker changes, the hook outline and timed words. It chooses from a built-in library of actions and props. You can correct an interpretation in **Scenes**.

```text
[hook]
[narrator]
Saturday. 4:15 in the afternoon.
He told her he was at the library.
[scene: Boy | Cafe | Call | Close]
[boy, nervous] My phone is on silent.
[narrator] With a coffee machine. And live music.
His friend posted a photo from the same cafe table.
[scene: Girl | Home | Phone | Close]
[girl, suspicious] Then why did he tag you?
[/hook]
[narrator] The map told a different story.
[outro]
T. Y. P. Discover what you miss. Available on iOS and Android.
```

- **Scene directions** are optional. Put `[scene: Girl | Park | Run | Track | Day]` or `[scene: Espresso]` before the next spoken line. Tags stay out of speech and captions. Use names from the shot menus. Split directions across spoken lines for independent cuts.
- **Use existing narration** accepts audio or a video with a soundtrack. It uses the audio for all speakers and saves the audio in the local draft. Check **Already mixed** for a finished soundtrack to prevent additional music and effects. Video defaults to this setting. Choose **Use Turbo voices** to return to per-speaker generation.
- **Preview scenes** matches script words to the recording with local Whisper. A line can cover multiple shots. Review unclear lines and use **Cutaway** for a clock, silent mode, an espresso machine, guitar, story, book or map. **Performance** returns to the actor. Changing the action also switches back to the actor. A shot can be locked, but rewriting its spoken words can create a new shot.
- **Timing** keeps the script order. Spoken word estimates cue camera changes, gestures, phrase groups and sound effects. When installed, Rhubarb estimates English mouth shapes from the hook audio and its transcript. Word timing and the audio envelope provide a fallback. Music, clipped speech and skipped words can affect timing. For best results use dry voice recordings.
- **Generate complete reel** renders an opening and hands off the recording, shots and line anchors to the editor. Long lines can display in several phrases while remaining a single editable timeline clip. Use the existing Export button for a final MP4. Previously exported openings are videos. Regenerate from the script to apply the new animation.

## Cast and visual style

**Create → Visual style** changes the opening. Clay 3D uses warm textured materials. Ink draws the cast with vector shapes in a 3D set and has a separate **Comic reactions** switch. Low poly 3D uses faceted surfaces. A custom GLB stays in 3D. Character inspection always shows the rotatable model. The selected look appears in Create, Scenes and export. Change the look without discarding the shot plan.

Choose **Arlo** (blue cap, round frames), **Nia** (bob, clips, scarf), **Kian** (fade, teal jacket) or **Mira** (braid, gold hoops) from the character selectors. The original pair remains available. The audio profile is independent of appearance. For separate speakers, assign separate voice profiles or provide the finished recording. Built-in character designs export as ReelForge/1 JSON. The additional style values are `cap` and `bob`.

Try the following short test of the sets, motion and stage commands. When using Ink, Town combines illustrated characters with three painted layers at different depths.

```text
[hook]
[scene: Boy | Town | Walk | Track | Day]
[narrator] He walked down the block.
[scene: Girl | Rooftop | Run | Track | Night]
She ran across the roof.
[scene: Boy | Arcade | Phone | Close]
[boy, nervous] You saw the photo?
[scene: Girl | Studio | Call | Close]
[girl, suspicious] I saw the whole thing.
[/hook]
[narrator] One message changed the ending.
```

## Design references

The following projects informed independent implementations in ReelForge. They are optional reading. The editor uses its own geometry, graphics and browser renderer. It does not run the third-party installers, model services or studio scripts.

| Reference | Application |
| --- | --- |
| [29Sandesh · acting and effects](https://github.com/29Sandesh/roblox-in-this-town) | Pose changes, emotion marks and deterministic animation |
| [laSenu · camera and shots](https://github.com/laSenu/roblox-in-this-town) | Keep dialogue framing steady, follow locomotion and reserve inserts for reveals. The acting guide overlaps with the 29Sandesh project. |
| [Anil Matcha · beat layer](https://github.com/Anil-matcha/zack-d-films-ai-video-generator) | Plan story beats within spoken lines. Separate camera and action cues from the script. |
| [mromidev · animated shorts](https://github.com/mromidev/claude-animated-shorts) | Camera-facing illustrated actors, painted layers and a foreground kept sharp against a softer set |
| [Artem Novitckii · animation skills](https://github.com/artemnovitckii/claude-animation-skills) | A shared scene plan for alternative renderers, low-poly geometry and articulated drawn characters |

## Local components and credits

- **Rhubarb 1.14.0** runs in the local job queue. The Windows setup uses the [official release](https://github.com/DanielSWolf/rhubarb-lip-sync/releases/tag/v1.14.0) and verifies a pinned SHA-256 before installation. The downloaded package and its license stay under `.local/ai`. For an existing setup run `python ai/install_mouth.py` once. Restart the local server after updating ReelForge. The executable is optional.
- **Six sampled motion tracks** come from the [KinemIQ CC0 GLB release v1.0](https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0), derived from [Quaternius](https://quaternius.com/packs/universalanimationlibrary.html). Their hip, torso, head and wrist curves guide walk, run, talk, sit, stand and dance motions. The renderer solves contacts for its own body proportions. To reproduce the small bundled data file run `node ai/bake-motion.mjs path/to/KinemIQ_Free_Animations_CC0_GLB.zip`.
- Direction and review techniques draw on [independent actor tracks](https://github.com/jackywest/idea-to-3d), [screen direction](https://github.com/Nagacash/narrative-film-direction), [contact checks](https://github.com/WinkLore/cartoon-shorts-kit), [camera checks](https://github.com/nocodehack/animation-engine), [clip blending](https://github.com/kaiji123/3danimate) and [cast variations](https://github.com/BarakBurger/castfig). These are design references. ReelForge implements the controls in its own renderer.

## Storage

The current workspace draft, audio samples, character files and generated takes use local browser storage on the ReelForge origin. Use the same browser profile and address. **Clear generated dialogue** removes cached takes. Deleting a voice or actor from its library leaves previously rendered projects intact. Keep backups of original media. Models and Python packages live in the ignored `.local` directory.

For automated checks, run `npm test` and `npm run build`. With ReelForge running, `npm run test:browser` exercises the regular editor, and `npm run test:script` uses test responses and real 3D encoding and MP4 export. Use `node tests/script-studio.mjs --live` for real local inference and a test movie under `.local`.
