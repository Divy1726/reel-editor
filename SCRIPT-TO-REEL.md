# Script to Reel

Use **Start ReelForge.cmd** and open **Script to Reel** beside AI Studio. On a new Windows x64 machine, run **Install Local AI.cmd** first and **Install Script to Reel.cmd** once for the separate English CPU voice environment. Use desktop Chrome or Edge with hardware acceleration enabled. After the initial downloads, the local generation workflow runs offline. Stop ReelForge.cmd also stops active speech jobs.

## Make a reel

1. In **Voices**, upload a clean 6–30 second recording of a consenting speaker. Aim for 10–20 seconds. Give it a name, listen, and assign it to a role. The built-in sample is a single voice shared by all three roles until you change them. Chatterbox Turbo uses reference audio for conditioning on each job. Its native watermark is retained.
2. In **Create**, paste the complete English narration. Each spoken line is one caption. Use up to 80 lines, 10,000 characters and 10 minutes. Select actors, voice assignments, your existing AI Studio profile, and the aspect ratio.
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

## Character files

Use **Characters → Export character** to obtain an editable JSON design. Import it to get a separate, editable character. A design contains `format` set to `ReelForge/1`, a name, style (curly or bun), stubble (boolean), and six-digit hex values for skin, hair, jacket, shirt. Assign a default voice locally and use **Cast as boy** or **Cast as girl**. Profiles and cast are separate from AI Studio style profiles.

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

Head and hip mappings are required. Named clips and morph targets are optional. When present, actions select the mapped clip or a clip named like the action, with Idle as fallback. A rig without matching animations may only move its head. Mouth opening uses the audio envelope. Exact phonemes and automatic retargeting of the built-in clay hand poses to arbitrary rigs are outside this format. The importer accepts data only and never runs uploaded scripts.

## Storage

The current workspace draft, audio samples, character files and generated takes use local browser storage on the ReelForge origin. Use the same browser profile and address. **Clear generated dialogue** removes cached takes. Deleting a voice or actor from its library leaves previously rendered projects intact. Keep backups of original media. Models and Python packages live in the ignored `.local` directory.

For automated checks, run `npm test` and `npm run build`. With ReelForge running, `npm run test:browser` exercises the regular editor, and `npm run test:script` uses test responses and real 3D encoding and MP4 export. Use `node tests/script-studio.mjs --live` for real local inference and a test movie under `.local`.
