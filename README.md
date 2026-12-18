# ReelForge

A local, browser-based video editor for a pre-edited hook, full voiceover, animated text, memes and stills. No accounts, API keys, AI models or upload server. Fonts, animation presets, a travel demo and its synthesized instrumental are bundled locally.

## Run

Use Node.js 22.12+ or 24 and desktop Chrome. In this folder run `npm ci` once and `npm run dev`, then open [the local editor](http://127.0.0.1:5173/). On Windows, double-click **Start ReelForge.cmd**. Keep the server running while editing. Once dependencies are installed the editor works offline.

## Make your first cut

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

**Voice activity detection** analyzes 20 ms frames locally using energy, zero crossings and spectrum. **Auto-tune pauses** tests thresholds against the script. Listen to restarts and disable false matches independently in each timing mode. Tonal effects and mixed music can still trigger the detector. The editor never transcribes speech.

**Audio** includes a synthesized music bed, voice ducking, a phone ding and transition sounds. Music mute also silences generated effects. Normalization targets −15 LUFS using 48 kHz K-weighting and gated energy based on [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770/en). The export limiter uses a 4× interpolated peak estimate before encoding. Very dynamic material and codec changes can produce different measured results. Export checks are advisory.

## Timing

In **Script → Auto voice sync**, choose **Pause only** to hold a caption through a pause and advance one line when the voice resumes. Leave **Text starts at (s)** blank to follow the first audible speech, enter an absolute video time, or select **Use playhead**. With separate hook text, this setting pins the first main line. A timestamp or tap mark on that line takes priority.

In **Auto Sync**, adjust **Minimum pause** (80–1000 ms, default 180 ms) and listen to the cue previews. Under **Review restarts**, click a time to skip an unwanted breath or restore it. Extra restarts after the final line are ignored. If any line still needs timing, lower the threshold, add a timestamp, or select **Smart timing** to estimate missing cuts. Build to save the reviewed settings. Use a clean voice track because background music can mask pauses.

Choose **Auto Sync** to review estimated start times on the voiceover waveform. Click any row to hear that section. **Build synced reel** uses the reviewed timings. **Build reel** runs the same analysis without the preview. Fixed timestamps and existing tap marks take priority. Use untimed text for a fresh automatic estimate.

The voiceover sets the generated reel length. The planner estimates speech distribution using 20 ms audio windows, line and word lengths, and pauses. It cannot recognize speech or understand image content. For precise cues, use non-overlapping SRT/VTT, type start times like these, or choose **Tap to sync** and press Space at each new cue.

```text
[00:00.00] Every day looks the same.
[00:02.50] Until you decide to go.
[00:05.00] Take the long way home.
```

The last bracketed line runs to the end of the narration. Plain lines between anchors are estimated. Title mode uses condensed stacked type with a highlighted closing phrase. Captions place the text near the bottom. Change text, colors, animation, position and size in the inspector. Short videos hold their last frame if extended. Hook audio is muted when a voiceover is assigned. Set individual clip volumes in the inspector.

## Keyboard and storage

Space toggles playback. Left/right step by 1/30 second. Shift plus an arrow skips one second. S splits, Delete removes, Ctrl+D duplicates and Ctrl+Z / Ctrl+Shift+Z undo or redo.

The current cut autosaves in IndexedDB. **Save a copy** creates a separate snapshot. Projects and imported media stay in this browser profile at this exact local address. Removing a clip or opening a new cut does not erase stored media. Clearing site data erases all local projects. Keep original files separately. Use short clips to limit browser memory consumption.

MP4 export uses WebCodecs for H.264 and AAC, with Opus as the audio fallback where needed. Support depends on installed browser codecs. Use H.264 MP4, WAV/MP3, JPG/PNG and small GIFs for best results. A large project may exceed available memory.

## Development checks

- `npm test` runs the deterministic timing tests.
- `npm run build` creates the local static build in `dist`.
- With the dev server running, `npm run test:browser` uses disposable Chrome profiles to check editor controls, snapping, the TYP preset, saved projects and four decoded MP4 exports.

## Media credits

The demo uses [Unsplash photographs](https://unsplash.com/license). Each filename under `public/demo` is the original Unsplash CDN photo identifier. Source URLs follow `https://images.unsplash.com/photo-<identifier>`. The local demo score is generated in `src/media.js`.
