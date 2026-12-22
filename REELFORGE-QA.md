# ReelForge review and regression guide

## Editing a performance

In **Script to Reel → Scenes**, **Next shot with notes** cycles through cuts worth reviewing. Each marker can include existing direction notes, a missing or overlapping interval, a sub-frame cut, an early reveal, a remote cast conflict, inconsistent word timing, repeated framing or a measured contact or camera issue. Repetition is a suggestion. An intentional long conversation may keep the camera still. These checks do not automatically overwrite a manual direction.

**Export shot plan** includes the per-shot notes and the current cut's speaker visibility, timed words and clipped mouth cues when available. This report describes the Script to Reel plan. It does not analyze pixels from an exported MP4 or rebuild the plan from subsequent timeline edits.

In **Ask AI**, use the labels under **Full Reel Director** for precise commands. Start with the time range if the change should only cover part of a shot. Use one line per request and commas between fields.

```text
3–5s On screen: Boy, Action: Call, Expression: Nervous, Camera move: Push in
5–6s Location: Beach Party, Crowd: Off, Weather: Clear
6–7s Dress: Boy, Outfit: hoodie, Outfit color: red
7–8s Acting: Off, Camera move: Auto, Free hand: Auto
```

Use the exact value from a dropdown. A failed value blocks the whole structured note. Separate requests still have independent previews unless their video ranges overlap. Free-form requests remain available. Use the character selectors for named cast changes.

For a linked retake, the replacement PCM drives mouth opening only during the replacement window. This fallback avoids replaying the original phonemes. It does not infer new phonemes from the waveform. Retaking audio alone keeps the picture intact. To review the visuals with a new take, use the matching performance option.

## Engineering review

The working tree inventory covered 395 tracked files at the start of this review. This was a static inventory and targeted code review, not a manual audit of every line or a production load test on every device. The two locally modified Tea examples were excluded from commits.

| Reference | Decision for the local build |
| --- | --- |
| [Dialogue Animator](https://github.com/ozguryrr-design/dialogue-animator/blob/HEAD/docs/QA.md) | Share the same timing and performance checks between the scene list and machine-readable shot plan. Keep rendered review separate. |
| [Synctoon](https://github.com/Automate-Animation/synctoon) | Use validated fields for explicit direction. No GPL code imported. |
| [Flick](https://github.com/Lianhahaha/Flick/blob/HEAD/flick/lipsync.py) | Use the existing local envelope fallback when a new recording invalidates old cues. |
| [ReelMimic](https://github.com/edenfunf/reelmimic) | Keep plan approval and inspectable results. No external agent or reference cloning service added. |
| [Ara](https://github.com/olatunde85/3d-gen/blob/HEAD/src/studio/lipsync.ts) | Preserve a deterministic speech clock across camera cuts. No second speech engine added. |
| [Toonflow](https://github.com/HBAI-Ltd/Toonflow-app) | Validate current scene data at review and export. No provider or canvas migration. |
| [CC Avatar Studio](https://github.com/AliRash3ed/ccavatarstudio/blob/HEAD/src/utils/scriptDirector.ts) | Gate the mouth before the first word and during silence. Keep listeners silent. |
| [Claude SVG](https://github.com/SyedBahjat/claude-svg-skill) | Retain local speech review and independent animation timing. No SVG conversion. |
| [Wawa LipSync](https://github.com/wass08/wawa-lipsync) and [wLipSync](https://github.com/mrxz/wLipSync) | Evaluated as browser alternatives. Keep offline frame sampling so preview and export do not depend on a real-time microphone clock. |

No external implementation, models or assets were bundled. These are design references. Source inspection focused on selected files and documentation.

## Reproduce

Start the local dev server and use a disposable Chrome profile through Playwright. The tests create synthetic projects. Run resource-intensive suites sequentially on small GPUs.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
npm.cmd run test:script
npm.cmd run test:stress
node tests/review-voice.mjs
node tests/full-director.mjs
node tests/full-director.mjs --live
```

The last command requires the local director and Turbo services. It checks the returned take and untouched PCM outside the selection. Pixel comparisons use a short low-resolution generated opening before final MP4 encoding. The separate export stress suite covers multiple resolutions and formats. None of these tests score acting quality, accent or perceived naturalness.
