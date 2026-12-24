# ReelForge Director | A practical guide

Open Script to Reel → Create. Type what is true in Creative brief. Type only the dialogue, narration, and supported tags in Full script. Performance vibe is optional. Start with Auto when the script already contains clear emotion tags.

## Example for a phone scene

**Creative brief**

```text
A playful misunderstanding. Boy is at a beach party, pretending to be at home.
Girl is at Home. Keep her off screen on the phone until the reveal.
Reveal after “How did you know?”
He smiles at first. The smile disappears when he hears the question.
@2: Keep the phone at his ear. Let the eyes move before the head.
@4: Cut to her living room. No party crowd.
```

**Full script**

```text
[hook]
[scene: Boy | Beach Party | Call | Medium | Night | Party crowd]
[boy, happy]
Quiet night at home.
[scene: Boy | Beach Party | Call | Close | Night | Party crowd]
[girl, sarcastic]
Does your sofa take song requests?
[boy, nervous]
How did you know?
[scene: Girl | Home | Call | Medium | Warm | No crowd]
[girl, deadpan]
Your DJ just followed me.
[/hook]
[narrator]
Some nights explain themselves.
```

Use one-based spoken line numbers. Blank lines and standalone tags do not consume a number. A scene tag names the subject on camera. The following voice tag owns the audio. Keep reveal quotes unique. Do not ask the same character to be permanently in two locations.

## Review before generating

1. Pick **Dry sarcasm** for understated delivery, **Playful romance** for lighter reactions, **Quiet confession** for held movement, **Suspense** for pressure, **Punchy comedy** for stronger accents or **Confident explainer** for clearer presentation. Explicit delivery tags take priority. Uploaded recordings keep their own performance.
2. **Generate complete reel** opens the review. The shot plan diagrams estimate who will be visible. Grey means silent. Coral indicates a visible speaker. Timing, framing and motion are refined after approval.
3. Expand **Brief notes**. Scoped instructions have a line, quote or time range. Context informs the director. Review and Unsupported need attention. A label indicates how a note was parsed. Confirm what the resulting shot actually does. **Show in brief** selects the source sentence.
4. Resolve conflicting reveal times under **Fine-tune the plan → First reveal**. Edit conflicting locations in the original brief. Choose **Update summary**, then **Approve & generate**. A suggested time range does not force speech to fit a particular duration.
5. In **Animation**, inspect the planned intent, stressed word, adjustments and measured framing penalties. Max Think samples the rendered poses around speech and compares up to three eligible camera choices. It does not override explicit lenses or locked shots. Manual checks still matter, especially for custom skeletons.
6. **Export shot plan** includes the director version, source offsets, visible roles, voice ownership, camera trials and shot diagnostics. This JSON can contain dialogue. Keep it private when working on an unpublished script.

## References and profile memory

Under **Visual reference & memory**, a local video is sampled in the browser at up to 96 positions. Rough brightness and frame differences estimate lighting, motion and edit pace. Fast camera motion can resemble cuts.

**Find lighting** sends the displayed catalogue setting to Wikimedia Commons and compares up to three public video posters. **Search videos** sends the entered search phrase. Selecting a video attempts to sample six JPEG previews from its opening seconds. The poster supplies lighting if timed previews are unavailable. This requires an internet connection. Searches are manual and the topic is public. Network requests expose normal connection metadata. No script, private clip, reference audio or voice profile is sent to Commons. No external soundtrack or video is inserted.

With a custom AI Studio profile, choose **Remember & learn edits**. The browser remembers the selected vibe, visual measurements and subsequent lens, motion and energy choices. Switch back to that profile to recall them. **Forget preferences** removes its local direction memory. Default never learns these choices. This is preference memory, without model weight updates. **Classic performance** pauses the new performance layer while retaining shared fixes and export checks.

## Retakes and delivery

Ask AI aligns replacement speech where a visible performance or eligible word-timed caption depends on it. It uses local timing and mouth tools when available. A failed alignment falls back to the new audio envelope. Matching single-line captions can refresh word highlights without moving clip boundaries or changing text. A changed word count or a manually locked caption requires visual review. Speech recognition cannot certify pronunciation.

MP4 export checks dimensions, track duration, representative decoded frames and the decoded soundtrack against the mixed envelope. A silent source file cannot supply missing voice. A background track can mask a missing voice, so listen to the final mix. Check the opening, the quietest line, the reveal and the end slate.

## Repeatable checks

Run `npm.cmd test` and `npm.cmd run build`. With the local dev server on port 5173 and Chrome available, run `npm.cmd run test:director`. The browser suite includes controlled model responses so that timing, selection, undo and export are reproducible. It is not a human evaluation of synthetic voices.

Run `node tests/acting-review.mjs` to render ten randomized silent A/B pairs into `.local/acting-review/index.html`. The test holds cast, timing and framing constant. Compare acting without knowing which version is which. Results appear after ten choices. Save the results before closing the page. A suggested creative target is at least eight Director preferences out of ten. Technical tests do not count as viewer votes.
