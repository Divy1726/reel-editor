# ReelForge desktop verification

The audit covered desktop Chrome on the local GTX 1050 Ti workstation. Phone layouts and changes to responsive breakpoints were excluded. The checks below exercise specific paths and do not guarantee that every possible project will render correctly.

## Defects covered

- Opening AI Studio or Review Studio used to load styles for buttons that were already visible. The main entry now loads those styles on first paint.
- Switching from a character without a rig to a rigged actor could change React hook order and crash the motion panel. The combined scene test switches to AvatarSDK, assigns a motion, edits lighting and sound, and checks persistence.
- A saved scene plan with omitted defaults could be marked stale on reload. Plan keys now use the same default mode, profile and taste as the editor. When the plan is unavailable, wardrobe preview can use the role's initial wardrobe location.
- The draft form used to briefly display empty text while reading IndexedDB. The form now mounts after the read. A failed read leaves a close control. The storage check waits for an enabled form rather than the lock screen's Close button. The observed early blank read did not prove a lost write.
- The model list now distinguishes local files, active work and the last completed or failed task. A failed or cancelled GPU attempt followed by a successful CPU retry should show the CPU result. Cancelled work does not displace the last result. Session history resets on server restart.

## Local runtime checks

Open AI Studio → Settings → Local models. The installation checks inspect local files. They are separate from a successful inference. The session panel shows the last device for each tool group, not a lifetime count.

| Local component | Work exercised |
| --- | --- |
| Qwen3 4B | Two-line direction request returned ordered cues with GPU offload |
| Chatterbox Turbo | CPU load and a default-voice test sentence returned 2.685 seconds of samples |
| Whisper small | Recognized all nine words of that sentence and separately returned five alignment points on a stored sample |
| Rhubarb | Returned 27 mouth cues for the test sentence |
| CLIP and RapidOCR | Reference analysis returned 216 frames, 36 samples and both known cuts. The crop endpoint returned image metrics. A successful call does not establish OCR accuracy |
| Qwen2.5-VL 3B | Visual review returned a note in about 115 seconds under concurrent load, with partial GPU offload |

These were separate local requests. Several browser workflow tests substitute model responses to exercise error handling and editing deterministically. A full new creative reel was not judged for artistic quality.

## Reproduction

Run the dev server on 127.0.0.1 port 5173 and use a separate terminal. The browser checks use disposable browser contexts. The wardrobe and motion checks need the local asset library.

```powershell
npm.cmd test
npm.cmd run build
node tests/desktop-audit.mjs
node tests/draft-lock.mjs
node tests/combined-ui.mjs
npm.cmd run test:browser
npm.cmd run test:script
npm.cmd run test:director
npm.cmd run test:stress
node tests/stress-long.mjs
node tests/background.mjs --freeze
```

The recorder test additionally accepts a local voice fixture of at least ten seconds. It simulates capture and cancellation without opening a real microphone or Chrome share dialog.

The desktop checks covered Create and Editor controls at widths of 1280, 1366, 1440 and 1920 pixels. The export matrix completed 21 exports and 7 requested cancellations. The 15, 30 and 60 second exports passed duration and audio-tail checks. The background test froze the editor page, verified 1080p and 720p outputs, and checked Windows alert submission and guard release. It did not lock Windows or test sleep or hibernation.
