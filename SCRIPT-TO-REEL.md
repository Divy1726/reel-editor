# Script to Reel

Use **Start ReelForge.cmd** and open **Script to Reel** beside AI Studio. On a new Windows x64 machine, run **Install Local AI.cmd** first and **Install Script to Reel.cmd** once for the separate English CPU voice environment. Use desktop Chrome or Edge with hardware acceleration enabled. After the initial downloads, the local generation workflow runs offline. Stop ReelForge.cmd also stops active speech jobs.

## Make a reel

1. In **Voices**, upload a clean 6–60 second recording of a consenting speaker. Start with clear speech from a single person, without music or a long silence. Give it a name, listen, and assign it to a role. The built-in sample is a single voice shared by all three roles until you change them. Chatterbox Turbo uses reference audio for conditioning on each job. Its native watermark is retained.
2. In **Create**, add an optional **Creative brief**, then paste the complete English narration into **Voiceover script**. Each spoken line is one caption. Use up to 80 lines, 10,000 characters and 10 minutes. Select actors, voice assignments, your existing AI Studio profile, and the aspect ratio.
3. **Auto** uses hook markers when present. Otherwise it chooses a line break around the first third, targeting at most twelve seconds. **Tags** requires a marked opening. **Seconds** sets a precise cut even inside a line. **Upload** accepts an existing video and a trim point. Leave spoken text after the opening.
4. Choose **Generate complete reel** to open Production. **Preview scenes** remains a separate shortcut for making a draft storyboard, editing individual shots and locking direction.
5. Read the synopsis and script breakdown. Use **Correct the direction** to add a silent note, **Fine-tune the plan** to set specific choices, or **Edit brief and script** to replace contradictory text. Click **Update summary** after changes. Check the cast, real location and reveal against your script before choosing **Approve & generate**. This is the only required approval.
6. Leave Production alone for automatic handoff to the regular editor. Interacting with Voice or Animation keeps the workspace open for inspection as processing continues. Choose **Open timeline** once the cut is ready. Play the result, use Ask AI if needed, and choose **Export** for MP4. Undo restores the previous timeline.

### Directing a conversation

Try [the phone call example](examples/Phone-Call.txt). Copy each section into its matching field without the headings. Assign separate voices for the three roles if you want different speakers.

- Begin a shot with a time range, the person visible and the camera framing separated by pipes. Put short action notes and a speaker label with exact dialogue on the following lines. Leave a blank line between shots.
- Story Review shows how many opening scenes matched spoken lines. Matching dialogue follows the recorded voice even if a planned ten seconds takes four. Unmatched shots fall back to the planned clock. Review these before generating. The rendering style comes from the dropdown. Use the suggested style in Story Review if the brief asks for a different one.
- Use [boy], [girl] and [narrator] for reliable casting. [wife] and [husband] use the Girl and Boy voice slots. A voice-only character can speak while the visible character reacts. Explicit scene tags and locked shots take priority.
- Separate a role's changing delivery with arrows, for example `Boy voice: confident -> nervous -> panicked`. A local emotion tag on a spoken line overrides the voice default. Camera and acting cues use the available rigs and actions. The renderer cannot create arbitrary new character models or sets from prose.
- Known initialisms such as TYP, CEO, GPU and AI are spelled out for English speech. To override a reading, enter a rule such as `TYP = Tee, why, pee` under **Settings → Pronunciation rules**. Captions keep the original text. Listen in **Voice** and retake a line if needed.

### Review while generating

- **Voice** shows completed batches first. Whisper checks timing and can trigger an automatic retake. Play a take or click the waveform to mark a word. After alignment, change its voice or spoken spelling and choose **Regenerate take**. The original caption text stays intact. A single spoken sentence can span several caption lines. The whole take is then recorded together. **Regenerate all voices** requests every take again. A prerecorded track can be previewed and replaced in Settings.
- **Animation** shows opening shots in batches. Direction and mouth timing can run concurrently once the audio clock is known. Shots can appear before final lip timing. Select a shot, move the playhead, choose **Set from here** and **Set to here**, then **Play range**. Change cast, action, expression, frame or sound, or enter a note and try **Preview AI direction**. Choose **Apply range** to commit it or **Undo range edit** to remove the latest mark. Time ranges follow their shot proportionally after a retake. Unlock protected shots in Scenes first. An uploaded hook supplies its own pictures.
- **Timeline** reports render progress and assembly. Voice edits can change downstream timing. Matching audio takes and directed shots are reused when possible. Up to 64 MiB of independently encoded shot data is kept in this review session for reuse when frame times, motion, wardrobe and mouth levels still match. Some edits require re-encoding and a new timeline mix.
- Optional voice and animation approvals and flags are session review markers. They do not pause or lock the queue. Edits invalidate the affected approval. Cancelling or going back before handoff leaves the editor timeline unchanged. Updated brief, voice and shot settings remain in the local draft. Use **Done** in Script to Reel to save and exit.

### Full Reel Director in Ask AI

Open **Ask AI** beside the timeline preview. Select the frame where the change starts, then open **Full Reel Director**. The panel shows the original shot, applied changes and how many frames you selected. Set **Until** to protect everything after a specific time. Without an end time, the default Director scope is the current shot. A time range takes priority over wider scopes.

1. Type a direction or open **Cast & wardrobe**, **Acting & movement** or **Camera & setting**. Each control starts at **Keep current**. Explicit choices take priority over parsed instructions and optional local Qwen suggestions. Qwen can suggest expression and framing. The scene engine uses the available characters, actions, locations and props.
2. Use **Add to chat** for each change. Queue up to 12 requests. Keep text, sound and scene requests in separate notes. Overlapping 3D requests share one preview so no rejected edits leak into an accepted video. Later instructions win for the same field.
3. Choose **Apply all changes** to prepare proposals. Compare **Before** and **After** and use **Play edit**. Only checked proposals are saved when you accept. Use Undo or reopen the Director at a patched time and choose **Restore original** to recover the original picture there.

| Try this request | Expected edit |
| --- | --- |
| `12–15s boy looks nervous, phone at ear, zoom in` | Change the performance and camera for 90 frames of generated footage. |
| `12.5–14s boy wearing a red hoodie` | Keep the rest of the shot and change the outfit. |
| `Add a palm tree on the left` | Place a set prop. Choose a wide shot to see surrounding props. |
| `8–9s remove the crowd` | Keep the set and remove the crowd in that interval. |
| `12–13s restore original shot` | Switch back to the source frames without encoding. |
| `23.1–23.7s set caption to "Still here."` | Replace the displayed words inside one caption. Audio stays unchanged. |
| `23–25s lower music` | Adjust the music level during that range. |

Select an expression and check **Retake speaker with this emotion** to include local Turbo speech and its mouth movement in the same proposal. Include the complete timed take in the range. If a take crosses a boundary, extend the range or leave the checkbox off. For pronunciation alone use **Retake voice**. A visual change by itself keeps the existing soundtrack, including ambience and effects.

Generated openings save their resolved scene data locally. Older openings can be recovered only when the saved draft matches. Verify the recovered cast and look before accepting. Uploaded videos and inserted footage have no editable actor rig. A locked shot must be unlocked in Script to Reel before generating the editable source. Imported models keep their embedded clothing. A set supports one extra Director prop at a time. For a new choice outside the supported controls, change the source in Script to Reel.

At 30 fps the selected range includes frame starts at or after the start time and strictly before the end. The original video stays in place. New picture segments and scene data live in this browser's local storage. A hard change of pose, costume or location can produce a visible cut at a boundary. Match edits to shot boundaries for smoother transitions. Caption styles and volume changes can use partial ranges. Timing and sound-effect commands operate on cues. Full MP4 export still encodes the combined timeline.

### Fix narration from Ask AI

Open the timeline preview, pause near the word and choose **Ask AI → Retake voice**. Or type a request such as `Fix iOS pronunciation, speak the words together`. Use **This scene only** for one take, set **Until** for a range or choose **This reel only** for all matching takes. A reel-wide retake without a named word can synthesize every spoken line. Use separate notes for audio, captions and effects.

- Try `Pronounce Ari as "Ah ree"` to change a name. The optional spoken line field replaces the entire selected reading, including any caption lines recorded together. Keep the replacement close to the original length. Set future pronunciations under **Script to Reel → Settings**.
- Use **Add to chat → Apply all changes**. Listen to **Hear original** and **Hear retake**. Uncheck unwanted takes before accepting. The original voice remains available through Undo. The editor keeps existing video, captions, shot timing and lip animation. Preview the mouth movement when changing words.
- New Turbo narrations keep the line boundaries, delivery and profile IDs with the project. Older Turbo projects need complete timing anchors and use the matching draft's cast. Choose a profile manually if needed. A missing profile, a mixed source, an unsupported recording or a reading too long for its slot may require returning to Script to Reel.
- Try `Mute voice`, `Lower music`, `Make voice louder` or `Unmute music`. Choose a caption, a time range, or the whole reel. The voice and music tracks must exist separately. A sound effect has its own controls, for example `Mute SFX`.

### Motion and editor design references

ReelForge keeps its own Web Audio and Three.js rendering path. [WaveSurfer regions](https://github.com/katspaugh/wavesurfer.js/blob/main/src/plugins/regions.ts) informed waveform marks and interval editing. [Theatre.js sequences](https://www.theatrejs.com/docs/latest/manual/sequences) informed playhead-based previews. [Three Procedural Locomotion](https://github.com/PabloMesquida/three-procedural-locomotion) was a reference for coordinating travel and foot placement. ReelForge uses its existing sampled motion and analytic joint solver with a shared stride clock across cuts. These references introduce no runtime dependencies.

### Example script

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

Role tags persist until changed. Use [short pause], [long pause], [pause 0.5s] or a performance tag such as [laugh] or [chuckle]. For a restrained ironic delivery, try [girl, soft, sarcastic]. Use [boy, nervous] and [narrator, deadpan] for contrasting reactions. Tags direct the face and apply small performance changes to newly synthesized takes. Turbo can interpret the same cue differently across takes. Imported audio keeps its performance. In Ink, **Comic reactions** adds ! or ? on some expressions. It can stay off while faces and lip sync continue. In **Settings**, write pronunciation substitutions one per line, for example `TYP = Tee Why Pee`. Substitutions only affect speech.

## Direct a reel in two fields

In **Creative brief**, write English production notes. The brief has no fixed character or word limit. The separate voiceover limits still apply. Explain the real location, what each person knows, how the scene should feel and the point at which the audience may see a surprise. The brief is local to the draft. It is also carried into the generated project to guide the edit. Qwen reads long briefs in sections against the numbered script before voice generation. A reconciliation pass combines the decisions. Each shot group receives relevant notes plus the plan. A very large script can require a shorter outline per pass. Each additional section takes local inference time. Only the spoken script supplies words to Turbo, Whisper alignment and the caption timeline. A brief edit reuses unchanged voice takes and replans unlocked shots. Changing voice direction can invalidate the corresponding takes. **Preview scenes** lets you inspect the interpretation before encoding.

**Keeping the camera on the listener**

Describe what is true for each actor in a separate sentence, then explain any excuse. Quote the words exactly for the reveal. “Reveal on” cuts at that line, and “Reveal after” waits for the next spoken line, including the pause. For repeated words, use a line number. The planner looks for these cues throughout the full brief. English phrases are interpreted best when they name the actor. Check **Scenes** for the locations, on-camera role and reveal line. Unsupported settings or ambiguous instructions may need a scene tag.

```text
The girl is at the airport. She claims to be at work.
The boy is sitting at home with his parents.
They are on a phone call. Keep him offscreen until the reveal.
Stay on her face while he speaks. Start with a wide establishing shot.
Her mood changes from happy, then confused, then nervous.
Reveal after “I can see your boarding pass.” Hold silence.
Finish with two map pins, one in Paris and one at home.
```

**Timed briefs and reveals**

Write each time range on its own line. Include the intended action, then the speaker and the exact words from the script. The times are estimates. The editor anchors matching dialogue to the recording and falls back to shot times for unmatched rows. It flags conflicting reveal times in Create. A fixed duration requires a recording or a delivery paced to that duration.

```text
Girl only on screen until the reveal. Boy is voice only. Stay on her during his lines.
0-4s: Girl at Airport, wide, on the phone, denim jacket. Girl: Just leaving work.
4-7s: Girl listening, close, smile gone. Boy: Then who is boarding?
7-11s: Reveal. Boy at Home on the sofa with his mother. Narrator: He already knew.
11-15s: Black screen, centered kinetic text only. Narrator: The map gave it away.
15-19s: Black outro, original logo centered, text centered below.
```

A scene tag stays active for the spoken block. A speaker change, a new scene, `[scene: Auto]` or the end of the hook releases it. To hold the shot on a listener, put `[scene: Girl | Airport | Phone reaction | Close]` before the boy’s lines. Use `@3` in the brief for a one-line direction. When updating an existing draft, unlock any shots that should follow the new direction. The automatic director cannot override a locked shot.

**Dialogue checks**

Turbo reads a spoken version of the line, including expansions for common initials, times and custom pronunciations. Captions keep the original wording and case. Use **Settings → Pronunciation rules** for unusual names, one spelling per line, such as `Ari = Ah ree`. Whisper checks synthesized takes, including older cached takes. A suspect line gets at most one automatic retry. The new audio must improve the score and match all expected words in order. Remaining differences are marked under **Scenes → Dialogue**. Choose **Build preview** after reopening a saved draft to listen and regenerate a single line. Recognition can miss a pronunciation or flag a correct take. Uploaded recordings are aligned as supplied.

**Car scenes**

Choose the action under **Scenes** or use one of these silent tags before a line. The car is a two-seat convertible. Use Wide for the exterior and Close for a face. Idle car keeps the wheels stationary with a running engine. Parked car cuts the engine. Drive animates the steering, wheel rotation, suspension and passing road markings. Passenger sits on the other side. Sit on hood also recognizes “sit on the bonnet”. Enter car and Exit car use the side view. For exact cuts, use one scene tag per spoken line.

```text
[scene: Girl | Parking | Parked car | Wide]
[scene: Girl | Parking | Idle car | Medium]
[scene: Girl | Highway | Drive | Wide]
[scene: Boy | Street | Passenger | Close]
[scene: Girl | Parking | Sit on hood | Wide]
```

**Local training**

Two small text classifiers help separate facts, claims, exclusions and direction, and infer delivery from emotion words. Their weights ship with the app. They use synthetic English examples and run in the browser alongside the local director. This does not update Qwen, Turbo or Whisper. No prompts or media are collected for training.

Run `node ai/train-brief.mjs` to reproduce the default weights, or pass a local JSON file with additional examples such as `[{"task":"mood","label":"Smirk","text":"a knowing look"}]`. The label names are in the training script. The command replaces `src/briefWeights.json`. Its vocabulary can include training words, so keep private material out of committed weights. Run `npm test` after training. Use `node ai/evaluate-brief.mjs` to inspect errors on 30 separate sample phrases. This is a development check for the two small classifiers. Full story generation is exercised separately.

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

See [local shot direction](LOCAL-SHOTS.md) for VRM 1.0 import, gaze, camera motion, acting intensity, local video ranges and shot plan export.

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

## World Library

Open **Script to Reel → World Library** or use the shortcut in **Create**. The built-in library contains 108 named sets in 9 groups. Related sets share props and modular layouts. They are staged for a camera shot. They do not simulate an entire navigable city.

1. Leave **Auto** selected for multiple locations. A short creative brief can describe a route in order, such as `Sunset Beach → Beach Party → Nightclub`. Routes are approximate across the hook. Use numbered directions for an exact cut on a spoken line.
2. Select any card to keep a single set for the opening. Pick **Crowd**, **Weather** and **Lighting**, or let each follow the story. **Hear set** plays a four-second example if the set has audible ambience. Open **Try an action** to audition a role, gesture and camera without generating speech. Use **Copy tag** to take the direction back to the script. A scene tag overrides the global setting for that shot.
3. Choose **Use in Create**, then **Preview scenes**. Review the strip and press **Play shot** to check performance and sound against the voice. Change an individual location or effect under **Scenes**. Lock shots you want to keep when rebuilding.
4. Choose **Generate complete reel**. Only generated opening shots use these sets. Uploaded openings, kinetic captions after the hook and previously exported movies stay as they were. If you change the world, regenerate to update the timeline.

**Example creative brief**

```text
An energetic date. Lead: Girl. Together.
Start at Sunset Beach, then Beach Party, then Nightclub.
```

**Example voiceover script**

```text
[hook]
[narrator] She took a selfie at sunset on the beach.
They danced together at the beach party.
He hid his phone at the nightclub.
[/hook]
[narrator] That was his first mistake.
```

For an exact shot, add `@2: Both | Beach Party | Couple dance | Wide | Party crowd` to the brief, or put `[scene: Girl | DJ Stage | DJ | Wide | Night]` immediately before a spoken line. Directions are silent. Use `no crowd` to clear extras and `SFX: Crowd` to request only the effect. A location name in a character's excuse can be ambiguous. State the actual location in the brief.

**Sound and motion**

- Clay, Facet and Ink have 51 action choices. Custom rigged actors still need matching clips. Pair actions use the built-in Boy and Girl roles. Extras are lightweight background figures with up to twelve performers. Dancers blend six moves on the hook clock with individual timing, footwork and gestures. Party sound can lift under a line described in the brief, such as “party music gets louder when he says all quiet”. A requested silent reaction lowers generated backing audio. Music already baked into an imported recording cannot be isolated.
- **Location sounds** controls ambient layers, including surf, rain and a 120 BPM club beat. The editor mixes the layers with the scene cues, voice and optional music. Set a shot's **Sound effect** to **None** to remove its action cue. Disable **Scene and text sound effects** to mute both cues and ambience. The already-mixed narration option also suppresses extra layers.
- **Import GLB** accepts a static local backdrop up to 32 MiB, with a single embedded buffer, optional embedded PNG/JPEG textures and up to 600,000 displayed vertices. Check scale and rotation in the preview. The app does not infer door hinges, seats, collisions or interactive components from imported scenery. Change shots that reference a custom backdrop before removing it.

| Group | Locations |
| --- | --- |
| Coast (11) | Beach, Sunset Beach, Beach Party, Resort, Island, Yacht, Pool, Pool Party, Pier, Marina, Beach Cafe |
| Nightlife (10) | Nightclub, DJ Stage, Concert, Lounge, Pub, Bar, House Party, Rooftop Party, Karaoke, Wedding |
| Home (10) | Home, Bedroom, Kitchen, Bathroom, Balcony, Rooftop, Garage, Backyard, Hallway, Elevator |
| City (17) | Town, Street, Highway, Parking, Downtown, Alley, Market, Mall, Gas Station, Bank, Museum, Fire Station, Police Station, Old Town, Suburb, Crosswalk, Bridge |
| Travel (12) | Station, Airport, Metro, Bus Stop, Car Interior, Plane Interior, Train Interior, Bus Interior, Port, Hotel, Hotel Lobby, Hotel Room |
| Food & dates (8) | Cafe, Restaurant, Candlelight Dinner, Food Court, Bakery, Ice Cream Shop, Street Food, Coffee Patio |
| Work & campus (13) | Library, Office, Classroom, Studio, School, College, Hostel, Cafeteria, Meeting Room, Coworking, Reception, Office Plaza, Lab |
| Nature (13) | Park, Forest, Mountain, Lake, Waterfall, Garden, Camping, Snow Valley, Desert, River, Farm, Cabin, Playground |
| Lifestyle (14) | Arcade, Cinema, Gym, Supermarket, Salon, Hospital, Clinic, Shopping Store, Bowling, Gaming Room, Stadium, Amusement Park, Bookstore, Basketball Court |

### World asset sources

- [Kayquer's city kit](https://github.com/kayquer/kit-cidade-lowpoly/tree/4545073dfe82620e6ebaf4173121d79f39f48e3f) supplies 50 CC0 GLB files under `public/worlds`. Original relative paths are listed in `sources.txt` beside the CC0 text. Props load locally on demand.
- The wave shader adapts the [Water Studio octave basis](https://github.com/MalikAhed/water-studio/blob/fd796a9bd9810adff047d1ab0a8386034cc08b3d/src/waves.js). The cone lights adapt [THREEx volumetric spotlight](https://github.com/jeromeetienne/threex.volumetricspotlight/blob/3bf43f2749ff208ef486165954845ee3cc3fbc31/threex.volumetricspotlightmaterial.js). The MIT notices ship as `WATER-MIT.txt` and `LIGHTS-MIT.txt`.
- The KinemIQ sampler now also bakes sprint, crouch, folded arms, reach and pickup curves. The built-in action rigs blend motion samples with procedural gestures and foot placement. Ambience and effects use Web Audio synthesis.

With the local server running, `node tests/worlds.mjs` exercises the picker, local import, draft recall, audio and mute controls in a disposable Chrome profile. Run `node tests/world-render.mjs` for all sets or add `--portrait` for a small 9:16 sample. Use `--actions` to exercise all 51 actions in Clay, Ink and Low poly at three points in each shot. Contact sheets are saved in `.local`. Use `--update` only when intentionally rebuilding the shipped thumbnails.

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

**Wardrobe**

Leave both roles on **Auto** in **Create → Wardrobe**. The built-in cast has 30 outfit presets plus the original character clothes. Auto uses local rules on the planned location, clothing directions and the visible actor. Give each person their own sentence, for example “Boy wears a blue blazer. Girl wears a red evening dress.” The clothing stays with the person on camera during an offscreen reply. Imported GLB files keep their own clothing meshes and materials.

For a fixed look, use **Create** or **Characters** to set an outfit, colors or sunglasses by role. **Scenes → Wardrobe** overrides one shot. Choose **Reel setting** to restore inheritance. A locked shot keeps its selected outfit. The standard Ink, Clay and Low poly renderers share the same outfit choices.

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

The dialogue check uses ReelForge's installed Whisper and a local ordered word comparison. The [Chatterbox short-segment discussion](https://github.com/resemble-ai/chatterbox/issues/97) describes verification of multiple takes. [WhisperX alignment](https://github.com/m-bain/whisperX) provides further background on word timing. Neither requires an additional install for this feature.

## Local components and credits

- **Rhubarb 1.14.0** runs in the local job queue. The Windows setup uses the [official release](https://github.com/DanielSWolf/rhubarb-lip-sync/releases/tag/v1.14.0) and verifies a pinned SHA-256 before installation. The downloaded package and its license stay under `.local/ai`. For an existing setup run `python ai/install_mouth.py` once. Restart the local server after updating ReelForge. The executable is optional.
- **Eleven sampled motion tracks** come from the [KinemIQ CC0 GLB release v1.0](https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0), derived from [Quaternius](https://quaternius.com/packs/universalanimationlibrary.html). Their hip, torso, head and wrist curves guide walk, run, talk, sit, stand, dance, pickup, crouch, sprint, reach and folded-arm motions. The renderer solves contacts for its own body proportions. To reproduce the small bundled data file run `node ai/bake-motion.mjs path/to/KinemIQ_Free_Animations_CC0_GLB.zip`.
- Direction and review techniques draw on [independent actor tracks](https://github.com/jackywest/idea-to-3d), [screen direction](https://github.com/Nagacash/narrative-film-direction), [contact checks](https://github.com/WinkLore/cartoon-shorts-kit), [camera checks](https://github.com/nocodehack/animation-engine), [clip blending](https://github.com/kaiji123/3danimate) and [cast variations](https://github.com/BarakBurger/castfig). These are design references. ReelForge implements the controls in its own renderer.

## Storage

The current workspace draft, audio samples, character files and generated takes use local browser storage on the ReelForge origin. Use the same browser profile and address. **Clear generated dialogue** removes cached takes. Deleting a voice or actor from its library leaves previously rendered projects intact. Keep backups of original media. Models and Python packages live in the ignored `.local` directory.

For automated checks, run `npm test` and `npm run build`. With ReelForge running, `npm run test:browser` exercises the regular editor, and `npm run test:script` uses test responses and real 3D encoding and MP4 export. Use `node tests/script-studio.mjs --live` for real local inference and a test movie under `.local`.

## Personal library

The local server indexes regular OGG, WAV, MP3 and GLB files directly inside `.local/personal/` at startup. Restart after adding files. The directory is ignored by Git and excluded from the build. Only put media intended for use by this editor there.

* **Settings → Personal sound library** lets you audition, search and assign samples to scene effects. You can also assign your own short audio file directly from your computer. The limit is 12 seconds and 4 MB per effect. Mappings are saved in the current browser. Reset cue restores the automatic choice. Use synth selects the built-in sound.
* Scene effects must be enabled. The chosen sample replaces its matching spot sound on a generated opening. An ambience layer may still play. The sample is normalized, mixed under speech and cut at the shot boundary. Each generated project stores only the samples that it uses. Changing preferences affects future generations.
* **Characters → Installed characters** shows installed models in both roles. Select a portrait to audition it. [Library and casting details](MASTER-IMPLEMENTATION-STATUS.md). Use Clay for a 3D actor. The existing rig checks still apply. Multiple variants can depict the same person.
* This PC uses sounds from [Open Game SFX Index](https://github.com/Mcamento8/open-game-sfx-index/blob/main/SOURCES.md) and sample rigs from [TalkingHead](https://github.com/met4citizen/TalkingHead/tree/main/avatars). No third-party media is distributed with this commit. On a fresh installation without the optional packs, procedural audio and regular file imports remain available. Run `node tests/personal.mjs` against the local development server to exercise the installed reference pack.

## Reuse a motion or a set

1. Open Script to Reel → Scenes. Choose a compatible imported humanoid for the shot. Expand **Boy motion** or **Girl motion** for the active role. Use **Motion source** and **Use animation** to borrow an installed clip, for example Robot · Blocky → wave. Open Characters first if clips have not been indexed.
2. Adjust **Motion strength**. Keep **Upper body only** on for a walk or seated performance. Enable **Loop motion** for repeating gestures. A changed action deactivates the previous clip. **Restore automatic motion** clears the override. Check hands, shoulders and feet in preview.
3. Open **Set, lighting & sound**. Add a prop, adjust horizontal position, depth, rotation and scale. Set **Light treatment**, **Effect pan** and **Ambience**. Save a named preset for reuse in this browser. **Apply to this location** copies the set, look, lens, camera move, weather, crowd and mix to unlocked shots there. Speech, cast, gesture and timing stay separate.
4. For a camera instruction try `[scene: Boy | Park | Walk | Wide | Day | No crowd | Move: Follow]`. Other moves include Orbit reveal, Crane down and Dolly zoom. Check fast moves and tall scenery in your selected aspect ratio before export.

In browsers with Web Locks, a second Script to Reel tab waits for the first. Choose **Done** in the first tab to save and hand over. Closing the waiting dialog cancels its request.

## Max Think

Open Script to Reel → Create → **Max Think**. The switch is off until enabled and saved with the local draft. Choose **Generate complete reel** and check Story Review. Approve the story to start production. **Preview scenes** is a separate manual audition which can synthesize speech directly.

- A second local planning pass reconciles the first story read with the brief when a plan is available. Manually specified direction and the story approval still matter.
- Whisper uses at least beam 5. New generated lines with missing or extra words, low confidence or suspect timing can get up to three additional passes. A replacement must improve the score and pass the word check. A cached verified take can be reused. An uploaded recording is never resynthesized. This checks intelligibility, not voice identity or artistic delivery.
- Before a complete 3D render, the app samples up to 30 frames per camera choice. It compares framing, visible blockers, grip, slip, movement and repeated cuts. It keeps the original on a tie. Protected shots, inserts and timed edits can bypass this pass. A single voice retake avoids a full camera search.
- Generated hooks use 1080p at 30 fps. Select the final export resolution separately. An uploaded hook stays as supplied. Last-run counts appear on Create. Processing time varies with the material and hardware. The switch does not force a minimum wait, override thermal limits or prevent Windows sleep. The review and planning steps need the browser tab open. Background rendering starts when the opening reaches the render queue.

## Casting and appearance

Create separates Boy and Girl choices. **Undefined character** auditions unassigned imports, robots and other uncategorized models. Select **Assign to Boy** or **Assign to Girl** to change the draft. The pencil can return unclassified imports to Undefined. Choosing a known avatar in Characters switches to its matching role. Older drafts with an incompatible selection revert that role to its default character. Rendered clips stay intact. Characters → Alternate rigs exposes Brunette T. Character favorites show ★ at the start of the Create list.

Use the pencil above the Boy or Girl selector to edit a clothing print. Choose Shirt (default) or Lower under Print area. Type up to 24 characters, choose a color and select Front, Back or Both. Both means both sides of the chosen area. For short waistbands use a short name and adjust Print height to clear the hem. Ink only shows the front. Clear print removes it. Adjust Print size, Print height and, in 3D, Ink relief. The shader follows the fitted garment and uses scene lighting to give the ink a raised edge. For models without a separate top, it projects onto the torso area without changing the original texture file. Inspect custom models from both sides, especially open outfits or armor. Long hair, jacket panels, straps and hands can obscure lettering. Check both sides before rendering. Prints belong to the selected role and character. Locked shots keep their captured wardrobe.

Body shape is available under the pencil and in Characters. Original, Natural, Defined and Athletic are editable presets. Adjust shoulder width, chest, waist, hip width and seat depth per character. A character used in multiple roles shares the same body shape within the draft. Clay Girl, Nia, Mira, Avaturn, Brunette and VRoid start with Natural. Original restores the base mesh. Changes operate on the render instance and keep the imported file intact. Rigid accessories and highly stylized rigs may limit garment fit. Ink supports the front silhouette with limited changes on long garments.

For several voices, use one identity per tag, for example `[boy: Alex, calm]`, `[boy: Omar, nervous]` and `[girl: Maya, amused]`. Named speakers appear below the role selectors. Assign an existing voice and character or inherit the base role. Additional names can reuse a stage position across cuts. Boy and Girl remain the two simultaneous dialogue positions. Use separate shots for two speakers sharing a position.

## Motion capture and custom sets

Scenes → Boy or Girl motion → Import BVH motion accepts Y-up, named humanoid captures up to 8 MiB, 20 seconds, 2,401 frames and 180,000 joint-frames. The app keeps up to 64 baked captures locally. Reimporting the same name replaces the saved clip. Existing applied clips keep their own data. Root travel, speech and facial timing stay under scene control. Use upper body only for walking. This is file import, not webcam capture.

For imported GLB sets, name upward-facing floor meshes RF_Floor and obstacles RF_Block with optional numeric suffixes. Use RF_Path_00, RF_Path_01 and subsequent numbered nodes for an authored route. World Library → Follow imported floor and path centers the set on the floor. Without a floor it stays a backdrop. The route is centered on the shot travel range and clamps at endpoints. Use a path long enough for the whole walk. Authored paths take precedence over obstacle detours. The root follows sampled height. Feet are not solved independently for every stair. Limits are 25,000 floor triangles, 32 blockers and 64 points.
