# ReelForge

## Background rendering on Windows

Keep **Start ReelForge.cmd** running. In the editor, open **Export → Export in background**. Wait for the job to appear in **Queue** before closing the editor. Each job uses a local snapshot of the current timeline and media. Edits made later do not change the queued job. Return to **Queue → Download MP4** when it finishes. The separate **Export MP4** button is the original foreground download.

**Queue** beside the preview shows progress, policy and the graphics adapter reported by the worker. It supports cancel, retry after failure and removal. Up to ten pending or running jobs are accepted. One worker runs at a time. Keep enough free space for the snapshot, checkpoints and output. Snapshots must be under 2 GB. Local files in `.local/renders-dev` survive browser restarts. Remove finished or failed jobs to clear their files. The preview build uses a separate queue.

Script to Reel sends 3D openings to the worker by default. The Queue checkbox switches back to foreground opening rendering. A completed opening contains only the silent 3D clip. Keep the editor open for story approval, voice and scene orchestration, the final timeline handoff and any Ask AI edits. Those stages can wait while Chrome suspends the editor. Reopening the same unchanged opening request can reuse its completed render.

The worker runs a separate local Chrome instance. No settings are changed in the user's Chrome profile. Smart Auto leaves graphics memory for rendering and moves new AI work to CPU under pressure. A power request inhibits automatic idle sleep only during active jobs. It does not block screen locking, manual sleep, hibernation or shutdown. GPU drivers, power policy, competing work and temperature can affect speed during a locked session. Windows notification settings can hide or delay popups. The queue is the persistent record.

Use **Stop ReelForge.cmd** to stop the server. Restart it to continue queued jobs from saved checkpoints. The worker saves complete 3D shots and four-second MP4 video segments. Final audio mixing and assembly start again on resume. Cancelling a job intentionally clears its progress.

### Background checks

With the local server running, run `node tests/background.mjs --freeze` to pause the disposable editor's JavaScript while an export completes, close that editor and check output, cancellation and the Windows helper. Run `npm run build` followed by `node tests/background-resume.mjs` for a separate loopback preview restart test. These tests do not lock the Windows session.

Make an editable reel from a full narration, its script and an opening clip. Create and the timeline editor share the same local storage, preview and MP4 renderer. No account, paid inference API or cloud upload is required.

For a generated 3D opening, open **Script to Reel**. Use **Creative brief** for silent story and emotion notes and **Voiceover script** for the spoken lines. See the [two-field example, setup and character guide](SCRIPT-TO-REEL.md).

For a concept-only workflow, paste the [ReelForge Master Prompt V2](REELFORGE-MASTER-PROMPT.md) into ChatGPT once, then send a reel idea. Copy the two returned blocks into Script to Reel. To try a matched example directly, use the [creative brief](examples/TYP-Tea-Brief.txt) and [voiceover script](examples/TYP-Tea-Script.txt).

## Start on Windows

Use Node.js 24 and desktop Chrome. Double-click **Start ReelForge.cmd** and keep the window open. The first run installs project dependencies. The equivalent commands are `npm ci` and `npm run dev`. Use [127.0.0.1:5173](http://127.0.0.1:5173/) so your browser finds the same autosave.

Double-click **Stop ReelForge.cmd** in the same folder to stop the local launcher and cancel active or queued AI jobs. Wait for **Saved locally** and finish any MP4 export first. The editor tries to save pending edits and close a fresh tab. If the browser keeps the tab open, close it normally. Running Stop again is safe. Use **Start ReelForge.cmd** to reopen the editor.

### Optional local AI installation

On Windows x64 with Python 3.11+ and pip, run **Install Local AI.cmd** once before using AI Powered. The installer downloads a portable Python 3.12 runtime, [faster-whisper](https://github.com/SYSTRAN/faster-whisper), [Whisper Small](https://huggingface.co/Systran/faster-whisper-small), [node-llama-cpp](https://github.com/withcatai/node-llama-cpp) and [Qwen3 4B Q4_K_M](https://huggingface.co/Qwen/Qwen3-4B-GGUF). The installer also sets up OpenCV, CLIP and RapidOCR for AI Studio. Rerun it when upgrading an earlier installation. Allow about 7 GB free for setup. Reopen the installer to resume an interrupted download. Weights are checked against the pinned releases. Restart the local server if it was running before this upgrade.

After installation local inference works offline. Only the local Vite launcher or Vite preview hosts the local inference workers. Serving static dist files alone supports the non-AI workflow. The model files and private reference media stay outside Git. Keep the server bound to loopback.

### Optional GPU acceleration on Windows

Run **Install GPU Acceleration.cmd** after installing Local AI. For the visual reviewer also install Review Vision. The GPU installer verifies pinned Vulkan runtimes for node-llama-cpp 3.22.4 and llama.cpp b8400. It reuses all existing GGUF models. The two runtimes add about 162 MB on disk. Allow 500 MB during installation. No CUDA toolkit or system driver changes are required. Restart ReelForge after setup.

Use **AI Studio → Settings → Performance**. This browser preference applies across profiles and to new requests. Hardware counters describe the whole computer. Recent tasks lists actual local jobs and resets when the launcher restarts.

- **Smart Auto** is the default. On AC power with sufficient free resources, the first eligible voice generation or Director job runs a short fixed benchmark. Retest from Settings when the machine is idle. Inference times exclude loading and warmup. Results in `.local/ai/performance.json` are specific to the adapter and driver. The benchmark decides the Director preference. Vision uses its own memory budget.
- **CPU Only** runs models sequentially and requests software encoding.
- **GPU Preferred** favors the detected NVIDIA Vulkan adapter for Director and Vision, even if CPU won the benchmark.
- **Maximum Performance** allows more CPU threads and a larger GPU memory budget. All modes retain battery, temperature and memory checks.

Whisper, CLIP, OCR and audio analysis stay on CPU. Director can preload during speech matching. In Deep and Maximum reviews the visual reviewer can run alongside the voice check after frames are ready. The scheduler allows one GPU job and one independent CPU job, subject to available resources. The two Qwen models take turns. On battery, new tasks run sequentially with reduced CPU threads. Without compatible hardware or runtime files ReelForge uses CPU.

A GPU job that fails or hits the resource guard restarts once from the same input on CPU. The scheduler pauses further GPU attempts for one minute. Cancellation does not trigger a retry. The browser selects the actual video encoder and may use integrated graphics or software. Encoding retries without the acceleration preference on encoder failure.

## Motion and sound

In **Create reel**, choose **Voiceover** to align captions to your recording, or **Text + SFX** for a script without narration. Try the sample script on an empty text-only project. Each line is one beat. Text-only playback starts after the muted opening hook. Reading length, pauses and timestamps determine the cut points. A timestamp such as `[00:06.00]` is absolute, including the hook. The voice file stays available if you switch back.

Open **Options** to set **Background music**, **Sound effects** and **Effects volume** independently. New voiceover reels start at 55% effects gain. Text-only reels start at 100% with music off. Auto SFX follows caption starts, highlighted words, hook cuts, counters and verdicts. It uses local synthesized sounds. In the editor, use **Audio** to adjust the mix. The export master normalizes the full mix, so the slider sets relative level before mastering.

In **AI Studio → Director → Creative direction**, turn on **Maximum Quality** to generate five motion cuts. Choose **This reel only** or **Remember in profile**. Changing the protected Default creates a custom profile. Return to Create and generate. The first Qwen pass picks roles, emphasis and scene ideas. ReelForge builds five treatments with shared script and timings. A second local Qwen pass reviews the storyboards and checks, picks a cut and suggests swaps. It reads scene data, not rendered frames. Locked actions and tags take priority. If no body scenes are eligible, the review pass is skipped. Compare the results under **Cut review**. When Maximum Quality is off, the original profile cut count applies.

**Create reel → Options → Automatic visual effects** controls full-screen motion scenes for this project. Standard caption entrances (including Glitch, Impact, Typewriter and Wipe), grouped captions and Game answer boxes keep their original behavior. Switch it off for standard captions or open **Customize** to allow individual effects. The switches apply to all generated cuts, including script tags and review suggestions. Regenerate to apply changes. Turning the master switch back on restores your selections. Manual timeline edits, voice matching and sound settings remain independent.

Text-only and Maximum Quality recognize common patterns such as `Match rate 63%`, a question followed by `Green.`, or `Yes.` followed by `Wrong!`. The script supplies the verdict and final number. To specify a treatment, enable **Process tags** and prefix a line with one of these tags.

| Action | Tags |
| --- | --- |
| Cross out the previous line, reply or stamp it | `[strike]` `[translate]` `[stamp]` |
| Animate a percentage, quiz or verdict | `[rate]` `[quiz]` `[verdict]` `[split]` `[choice]` `[confidence]` |
| Use a case number, score table or scanner | `[file]` `[score]` `[scan]` |
| Change typography or screen color | `[build]` `[impact]` `[editorial]` `[type]` `[glitch]` `[wipe]` `[red]` `[paper]` |

Select a body caption in the editor and open its animation controls to change **Motion scene**. Choose **Standard text** for manual styling. Full-screen treatments leave hooks, inserts, timestamps, logos and store cards to their existing layouts.

## AI Studio

**Default** runs the original AI Powered workflow. It uses Whisper and Qwen for one cut, with no Studio reference mix, creative brief, edit learning or alternate cuts. Select **TYP Original** to use the local TYP reference library. Existing custom profiles are preserved. Switching profiles affects the next generation and leaves the current timeline in place.

The top-right selector on every Studio page includes **+ New profile**. Editing creative direction, applying a reference or changing a learning switch while Default is active creates and selects a separate **My style** profile. Rename it under **Style profiles**. **This reel only** stores overrides with this project for the selected profile. **Remember in profile** saves the profile’s reusable preferences. Switching tabs shows the other set of values and does not transfer text between them.


Open **AI Studio** next to **AI Powered**. Enable AI Powered for generation and edit learning. Return to Create and click **Generate reel** or **Regenerate reel** to apply changes. Opening Studio leaves the current cut in place.

- **Director** accepts a free-form brief in English or Hinglish. Try “Slow build, red kam, center align, no underline”. **This reel only** stays with the current project, including saved copies. **Remember in profile** sets a default for future reels. Clear overrides before reusing the same project for another brief. Use **New project** for a clean start.
- **Style profiles** keep instructions, reference assignments, creative freedom and edit history separate. The active profile applies to the next generation. The learning target of an existing cut stays tied to the profile that created it.
- **Reference library** accepts multiple MP4, WebM or MOV videos, up to 512 MiB, 5 minutes, 36,000 frames and 4K each. The local worker reads the whole video for cuts, samples composition around every 240 ms and at cuts, and uses [CLIP ViT-B/32](https://huggingface.co/Xenova/clip-vit-base-patch32) and the PP-OCRv4 recognizer from [RapidOCR](https://github.com/RapidAI/RapidOCR) on selected scenes. It estimates title blocks, placement, accent colors, camera motion, cadence, flashes, reaction moments and audio attacks. Up to eight thumbnails illustrate each analysis. OCR, scene labels, tempo and effects are estimates. Use **This profile** to see saved or assigned references and **All references** to browse the shared catalog. Removing a reference from a profile leaves other profiles and the source file intact. An upload alone does not apply a style. The analyzer does not recover an original editing project or isolate music stems.
- **Apply style** mixes typography, animation, transitions, editing pace, music timing and meme placement. Choose multiple references to combine traits. Reel selections take priority for those traits. Studio can match references locally using the script, format and recognized words. Reference titles, transcripts and source notes stay out of the director prompt. The script supplies the captions and the voiceover supplies timing. Personal notes belong to the selected profile. Put editing instructions in **Creative direction**. Music accents use relative timings from the reference on your selected bed. Memes must be supplied by you. Pinned lines and After hook stay fixed.
- **My Style** draws on a wider set of examples. **Balanced** keeps modest variation. **Creative** and **Director’s Choice** allow more variation. **Reference** narrows profile matching to the closest example per trait. The freedom slider influences sampling and variation. Qwen chooses a constrained edit plan, then the renderer builds up to three treatment variants on the same voice alignment. **Cut review** shows caption samples and heuristic scores for readability, pace, overlaps, uncertain timing, visual variety and basic brand checks. Switching cuts replaces current timeline edits and supports Undo.
- **Learning history** compares the selected generated cut with edits you keep via Save a copy, successful export or Learn current edits. Examples include font, relative emphasis, layout, motion, transition and insert placement. Repeated saves of one generation replace the example. A recency-weighted vote learns defaults by scene role. This is local preference learning and example retrieval. Model weights stay fixed. Automatic project autosaves do not teach the director. Review and undo examples or disable learning in Settings.
- **Settings** checks local models and controls CPU threads, Whisper beam, alternate cuts and learning. Export memory as JSON to keep profiles, edit examples, thumbnails and reference measurements. Import replaces Studio memory after confirmation. The JSONL dataset contains before/after style examples for edited scenes. Store backups privately. Original video files are not included.

Studio uses IndexedDB on the current browser origin. A private optional `.local/studio-seed.json` array of reference summaries initializes the TYP catalog. The one-time catalog upgrade repairs missing starter references and maps reviewed alternate export IDs in each entry’s optional `variants` array to the retained edit. Re-uploading a known export reuses that analysis. Removing an example in the browser leaves the original file and any local seed on disk. Other machines start with an empty reference library unless you transfer a backup. The local endpoint accepts video bytes, uses temporary storage during analysis and discards the temporary video afterward. AI Powered off keeps Create on pause sync. Reference analysis is a separate explicit local action.

## Review studio

Open **Ask AI** beside Preview. The player pauses at the current time. Step through frames, choose a timestamp or set an end time. Use **Box**, **Crop**, **Pen** or **Text** to point at a detail. Crop attaches a region to the note and leaves the actual video framing intact.

1. Write one concrete request per note. Try “Overlay WRONG here”, “SFX kam karo”, “Move this caption up” or “Underline the last word”.
2. Choose the scope and press **Add to chat**. Queue up to 12 notes. A range targets intersecting clips on the same track. Similar scenes use the same clip role.
3. **Apply all changes** prepares a draft. Compare **Before** and **After**, uncheck or reject edits, then accept the ones you want. A batch is one timeline undo step. Unsaved notes are temporary. Commands are limited to supported edits. Review suggestions before accepting.
4. **Remember in profile** stores reusable operations for matching roles in future generations on an editable AI profile. Timing, region-specific stamps and placement resets stay local to the edit. Remove remembered rules under **AI Studio → Review studio**. Undoing the timeline edit leaves saved rules intact.

Choose **Review → Run review** for a manual scan. To run it after generation, set **AI Studio → Review studio → Review after generation**. The default is **Off**. Scans require the local runtime from **Install Local AI.cmd** and use a temporary 720p, 30 fps MP4 of the active timeline. The final export remains a separate action.

- **Quick** checks every decoded frame for blank runs and abrupt flashes, checks caption layout and timing, and measures audio levels, length and possible missed cues. With AI Powered off, only this mode and local edit commands are available.
- **Deep** adds local Whisper matching on the rendered narration, CLIP and OCR on up to 80 caption samples, and Qwen3 creative suggestions for up to 16 scenes. Optional Qwen2.5-VL reviews a sheet of up to six samples or selected crops. Warnings are estimates. Music can mask voice and effects, and intentional flashes can be flagged.
- **Maximum** also renders one more preview if there are actionable technical repairs. Rechecked means the issue cleared and the total technical issue count dropped in the combined preview. Inspect individual changes when accepting only part of a batch.

For optional visual reasoning on Windows x64 run **Install Review Vision.cmd** after the base installation. Allow about 5 GB of temporary disk space. The installer verifies the pinned Qwen2.5-VL 3B weights, projection and llama.cpp CPU runtime in `.local/ai/review`. All review inference runs locally. Raw video, model weights and review crops stay out of git.

## Create a reel

1. Use **AI Powered** next to the save status. On uses local models. Off uses the existing pause detector and the TYP preset. A missing model shows a setup message. Changing mode leaves the last edit intact until generation.
2. Drop your clean full voiceover and opening hook into the two slots. The hook is muted and defaults to its original duration. Shorten it in **Options** if you loaded a longer clip. An image defaults to three seconds. Leave it empty for a type-only opening.
3. Paste the full spoken script, including the hook. Put each caption on its own line. Directions in brackets are processed without printing them. **Options** also controls hook captions, music, ending and AI style.
4. Optionally add images or memes. AI placement uses filenames and story context. Use descriptive names, for example `wine-glasses-reaction.gif`. Visual recognition is available on separately uploaded Studio references. Choose **After hook** to put the first insert at the actual cut.
5. Click **Generate reel**. After review, use **Export** for an MP4. **Editor → Scenes** lets you correct lines. Click a review warning to open the first uncertain line. Every caption remains editable. Regeneration replaces timeline adjustments. Undo or save a project copy before rebuilding.

### How it works

- The recording is downmixed to mono 16 kHz for transcription. Playback and export keep the original continuous voice. The multilingual speech model runs on CPU INT8 and the aligner matches words in order without rewriting your script. Repeated words, compound words, silent directions and manual time anchors are handled separately. Uncertain lines receive a second script-guided alignment when a suitable audio window is available. Unclear timing stays marked for review. Clean English narration generally matches better than mixed music or a transcript in a different writing system.
- The local director chooses Story, Meme, Game or Product and a role and focus word for each line. Its output is constrained to valid choices from the supplied script and media. The renderer applies timed white and red emphasis, varying sizes, caption bands, transitions, sound effects and the original bundled TYP logo. There is no training step. It uses the supplied hook and assets and does not synthesize new video.
- The default store ending uses the final availability cue or appends one card. Disable it in Options. Upload another logo in Options or customize placement in the editor.
- Limits for AI generation are 80 spoken lines, 10,000 characters, 25 inserts and 10 minutes. A very dense script can exceed the 8,192-token context. Preview before exporting. Word timing and creative choices can be imperfect.

## Manual editing

Click **Editor** for the original timeline and **Create** to return. Script in the editor always uses manual controls and signal-based timing. The AI Powered switch controls the Create workflow.

1. Click the project name and choose **New project**. Rename the cut in the same menu.
2. Open **Script**. Use the plus buttons for the full voiceover and opening hook. Set **Hook voiceover ends (s)** to the exact end of the opening narration and enable **Text after hook** to keep the opening clear.
3. Paste your script. Select **Full voiceover script** if it includes the hook, or **Separate hook & main text** to enter **Hook voiceover text** and **After-hook text** separately. Each non-empty spoken line produces one caption in source order. Only a line break starts another caption. Long lines can wrap visually within that same clip. Imported SRT and VTT retain their timed blocks. Import TXT, SRT or VTT via the folder button.
4. Add images, GIFs or video memes in **Memes & images**. Choose **Immediately after hook** for a cut at the exact hook boundary. Extra images follow in order. Choose **Spread across narration** for distributed placement, or pin a specific line. **Hide text on insert** lets the meme fill that cue. Select music if needed.
5. Click **Build reel**. This replaces timeline edits, keeping the library. Undo restores the previous cut. Save a copy first if you want to keep both versions.
6. Select a clip in the timeline. Drag its body to move it and either edge to trim it. Use **Timing** for precise times. Drag a thumbnail onto the timeline for a manual overlay. The most recently added visual or title takes priority during overlaps.
7. Set the ratio from the top bar. Choose **Export** for a local 720p or 1080p MP4 at 30 or 60 fps. Check the preview after changing ratio.

## TYP Signature

1. Choose **Script → Reel style → TYP Signature** before building. Use **Separate hook & main text** for two script fields and one continuous voice track. Keep **Text after hook** off for visible hook captions. The opening uses short phrase reveals inside each original clip, a full-width feathered band and a push-in with a red sweep.
2. **Hook styling** offers Frosted, Solid, Gradient, Accent or None. Edit height, shade, blur, stroke and vertical position. Turn off **Full width** to move a fitted band horizontally with the text.
3. Write each spoken beat on its own line. Adjacent lines stack until a blank line, speaker change, sentence end, clear tag or five-line limit. Uppercase words suggest accents. Tag-only lines supply directions and never consume a caption when **Process tags** is enabled.
4. In **Brand & ending**, upload a logo, choose an accent and enable **iOS + Android ending**. Use **Black to transparent** only for a logo on black. A final spoken availability line becomes the store card. Otherwise the editor appends the card and can add a separate tagline. A logo requires the uploaded image. Save reusable settings under **My templates**.
5. Build the reel. Select a text clip and turn on **Move on canvas** in the right inspector. Pink guides snap at the center, edges, thirds and 8% margins. Hold Alt to bypass. Turn on **Move only selected line** for one line of a stack. Pick **Accent words** or **Underline words** and click any words. Set the project progress bar to Top, Bottom or Off. Choose **Ending element** on the last card to move the store boxes, logo, heading or platform lines separately. **Use this ending on rebuild** saves the layout.
6. **Scenes** follows playback. Click a row to seek. **Fix this line** adjusts the start and the adjoining caption boundary on the cut and pins the script cue on rebuild. Arrows swap caption contents between timeline slots. **Build reel** replaces timeline-only changes including reordering and manual word styling. Export directly after editing or save a copy before rebuilding.

Example main script

~~~text
But relationship
LANDMINES
don't come with warning signs.

[phone notification — 11:47 PM]
[boy] I just reached home.
[girl] Why do I hear a CAFÉ?

[logo] Share a moment.
[underline] Discover what you miss.
[outro] Available on iOS and Android.
~~~

## Text placement

**Text after hook** applies on Build reel. Full voiceover mode uses the original timeline and clips any caption that crosses the hook boundary. Separate mode times each section independently. The main text field uses timestamps and tap marks relative to the end of the hook. Turn **Text after hook** off to include the hook captions. The voice track always starts at zero.

When the video is shorter than its narration, choose a filler in Script or use **Add image or meme** after building. **Keep gap empty** leaves a dashed timeline button for later. Filling the gap keeps other clips in place.

**Black background** applies to preview and export. Turn it on for solid black behind text after the hook. Inserts set to **Hide text on insert** still show their media. Turn it off for text over the current image or video. The optional background image fills text scenes without timeline media. Without an image or video the canvas stays dark.

## Tagged scripts

Under **Script → Voiceover text**, leave **Process tags** on to hide square-bracketed directions in captions. For example, “[calm] Hello [short pause] there” creates one caption reading “Hello there”. Short pauses, long pauses, pauses and beats guide estimated pacing without modifying the audio. Speaker names and sound directions are hidden. With dialogue tags enabled, a phone notification can trigger a synthesized ding.

Turn processing off to keep bracketed text visible. Numeric time anchors still control timing. Use **Caption preview** to check the result before selecting **Build reel**. Recheck manually selected insert lines if the number of cues changes. Tap timings for tagged scripts are stored separately for the selected mode and reset when you edit the source.

## Audio and review

**Voice activity detection** analyzes 20 ms frames locally using energy, zero crossings and spectrum. **Auto-tune pauses** tests thresholds against the script. Listen to restarts and disable false matches independently in each timing mode. Tonal effects and mixed music can still trigger the detector. The manual sync tool does not transcribe speech.

**Audio** includes a synthesized music bed, voice ducking, a phone ding and transition sounds. Music mute also silences generated effects. Normalization targets −15 LUFS using 48 kHz K-weighting and gated energy based on [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770/en). The export limiter uses a 4× interpolated peak estimate before encoding. Very dynamic material and codec changes can produce different measured results. Export checks are advisory.

## Timing

In **Script → Auto voice sync**, choose **Pause only** to hold a caption through a pause and advance one line when the voice resumes. Leave **Text starts at (s)** blank to follow the first audible speech, enter an absolute video time, or select **Use playhead**. With separate hook text, this setting pins the first main line. A timestamp or tap mark on that line takes priority.

In **Auto Sync**, adjust **Minimum pause** (80–1000 ms, default 180 ms) and listen to the cue previews. Under **Review restarts**, click a time to skip an unwanted breath or restore it. Extra restarts after the final line are ignored. If any line still needs timing, lower the threshold, add a timestamp, or select **Smart timing** to estimate missing cuts. Build to save the reviewed settings. Use a clean voice track because background music can mask pauses.

Choose **Auto Sync** to review estimated start times on the voiceover waveform. Click any row to hear that section. **Build synced reel** uses the reviewed timings. **Build reel** runs the same analysis without the preview. Fixed timestamps and existing tap marks take priority. Use untimed text for a fresh automatic estimate.

The voiceover sets the generated reel length. The planner estimates speech distribution using 20 ms audio windows, line and word lengths, and pauses. Manual timing does not recognize speech or image content. For precise cues, use non-overlapping SRT/VTT, type start times like these, or choose **Tap to sync** and press Space at each new cue.

```text
[00:00.00] Every day looks the same.
[00:02.50] Until you decide to go.
[00:05.00] Take the long way home.
```

The last bracketed line runs to the end of the narration. Plain lines between anchors are estimated. Title mode uses condensed stacked type with a highlighted closing phrase. Captions place the text near the bottom. Change text, colors, animation, position and size in the inspector. Short videos hold their last frame if extended. Hook audio is muted when a voiceover is assigned. Set individual clip volumes in the inspector.

## Keyboard and storage

Space toggles playback. Left/right step by 1/30 second. Shift plus an arrow skips one second. S splits, Delete removes, Ctrl+D duplicates and Ctrl+Z / Ctrl+Shift+Z undo or redo.

The current cut autosaves in IndexedDB. **Save a copy** creates a separate snapshot. The trash button in **Project → Saved projects** deletes only the chosen snapshot after confirmation. Your current timeline and shared media remain available. Projects and imported media stay in this browser profile at this exact local address. Removing a clip or opening a new cut does not erase stored media. Clearing site data erases all local projects. Keep original files separately. Use short clips to limit browser memory consumption.

MP4 export uses WebCodecs for H.264 and AAC, with Opus as the audio fallback where needed. Support depends on installed browser codecs. Use H.264 MP4, WAV/MP3, JPG/PNG and small GIFs for best results. A large project may exceed available memory.

## Development checks

- `npm test` runs the JavaScript unit and regression tests.
- `npm run build` creates the local static build in `dist`.
- With the dev server running, `npm run test:browser` uses disposable Chrome profiles to check editor controls, snapping, the TYP preset, saved projects Create in both modes, deletion and decoded MP4 exports. The AI interface test supplies fixed responses so it also works without weights.

- With the dev server running, `npm run test:script` checks casting, wardrobe, speech retries, Script to Reel and audio timing over a minute. It uses simulated model responses.
- `npm run test:stress` runs 1,000 seeded timelines and 60 storyboards. It then uses disposable Chrome profiles to check rapid reloads, concurrent and corrupt media loads, MP4 encoding, cancellation, locations and character actions. Start `npm run dev` first and keep it running at `http://127.0.0.1:5173`.
- With the local models and dev server running, `node tests/script-studio.mjs --live` generates a short reel using real inference, decodes the export and saves it to `.local/Script-to-Reel-test.mp4`. This can take several minutes.

## Media credits

The demo uses [Unsplash photographs](https://unsplash.com/license). Each filename under `public/demo` is the original Unsplash CDN photo identifier. Source URLs follow `https://images.unsplash.com/photo-<identifier>`. The local demo score is generated in `src/media.js`.
