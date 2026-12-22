# Local shot direction and render options

For a 4 GB GTX 1050 Ti, start with **Script to Reel → Settings → 3D hook resolution → 720p**. The final editor export has a separate resolution. The existing project and render resolution remain unchanged. No extra inference service starts with the editor.

## Direct an opening

1. In **Create**, paste the voiceover. Keep staging inside the scene tag so only dialogue goes to speech.
2. In **Scenes**, adjust **Eye line**, **Camera move** or **Acting intensity**. Auto allows the existing director to choose. Specialized vehicle and cutaway cameras retain their own framing. A held device takes priority over a free-hand gesture.
3. In **Generate complete reel**, approve the story and open **Animation**. Set the range, play it, then **Apply range**. A range takes precedence over base shot settings. Undo restores the preceding edit. Keep a copy of the original footage when switching projects.
4. **Scenes → Export shot plan** writes a local inspection JSON with the cut times, speaker, words, voice selection, visible actors, wardrobe, action, expression, camera, environment, effects and available quality measurements. It contains script text and clip filenames. It excludes voice samples, model files and video bytes. Keep the local draft for further edits.

```text
[hook]
[scene: Boy | Hallway | Call | Close | Gaze: Away | Move: Arc right | Energy: Subtle]
[girl, suspicious]
Was that the elevator?
[scene: Boy | Hallway | Call | Close | Gaze: Camera | Gesture: Halt | Move: Push in | Energy: Expressive]
[boy, nervous]
Give me one second.
[/hook]
```

For an existing rendered opening, regenerate from **Script to Reel** to see rig changes. An old MP4 already contains its own pixels.

## Optional inputs

- **Characters** accepts embedded VRM 1.0 humanoids under 32 MB alongside the existing GLB, JSON and ZIP paths. Choose a lightweight avatar you can use. The core loader maps normalized bones and available expression presets. Body poses, eyelids, fingers and vowel support depend on the rig. MToon styling, spring physics, VRM 0.x and photo rigging are outside this adapter. Use embedded PNG/JPEG textures and standard materials. VRM limits are 64 images, 4096 pixels per edge, 16 megapixels total and 256 mesh primitives. The ZIP round trip preserves the source bytes. Imported actors keep their own clothing.
- **Animation → Local clip** replaces only the marked time span. Choose a file, review it, then apply. The first video frame starts at the selection. Splitting the selection preserves source time. Clips are center cropped, muted and trimmed. Keep the source at least as long as the selection. Use browser-decodable MP4 or WebM up to 64 MB, 1920 pixels on the long edge and 2,073,600 pixels overall. Clips stay in the local draft and use disk space. A longer voice retake can require a longer clip. Shorten the selection, replace it, or restore animation.
- Local clips are an interchange path for externally prepared shots. No diffusion checkpoint, cloud API, avatar pack, motion model, third-party script or local server is installed by this feature.

## Render checks

The 30 fps hook renderer samples voice time, stages each cut separately and caches complete encoded shots with a 64 MiB budget. Camera adjustments and hand/foot checks cover the generated ranges. External frames contribute to the decoded frame count only. The report counts the final encoder guard frame as well. Checks cannot establish the semantic correctness of an animation.

Run `npm test` and `npm run build`. With the dev server on port 5173, run `npm run test:script`, `npm run test:browser` and `npm run test:stress` sequentially. Browser integration tests use disposable projects and fixture responses for AI. The shot-source test creates a synthetic VRM and verifies real H.264 encode, decoded frames, clip length checks, draft storage, cancellation and cache reuse.

## Decisions for all 66 catalog entries

Numbers match the supplied catalog. External tools are possible content sources only. The table records the chosen integration scope. It does not imply a benchmark, installation or license clearance of those projects.

| Catalog entries | Status | ReelForge path |
|---|---|---|
| [1. Three.js](https://github.com/mrdoob/three.js) | Active | Existing renderer. Added palm-space finger motion, instanced joints, camera paths and range checks. |
| [3. three-vrm](https://github.com/pixiv/three-vrm) | New, lazy | VRM 1.0 humanoids through @pixiv/three-vrm-core. The actor supplies its own mesh, rig and textures. |
| [4. TalkingHead](https://github.com/met4citizen/TalkingHead) | Reference | Use existing facial keyframes and normalized vowel shapes. No vendor avatar or second talking-avatar runtime. |
| [2. React Three Fiber](https://github.com/pmndrs/react-three-fiber), [5. Rive Web runtime](https://github.com/rive-app/rive-wasm), [6. PixiJS](https://github.com/pixijs/pixijs), [7. Motion Canvas](https://github.com/motion-canvas/motion-canvas), [8. Remotion](https://github.com/remotion-dev/remotion), [9. Motion](https://github.com/motiondivision/motion), [10. Lottie-web](https://github.com/airbnb/lottie-web), [11. Theatre.js](https://github.com/theatre-js/theatre), [12. GSAP](https://github.com/greensock/GSAP), [13. Manim Community](https://github.com/ManimCommunity/manim) | Alternative | The existing Three.js and Canvas paths already share the export clock. A parallel runtime would add another clock or duplicate the scene graph. |
| [14. Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Existing option | Rhubarb cues remain usable alongside the existing local speech fallback. |
| [15. Kalidokit](https://github.com/yeemachine/kalidokit), [16. HY-Motion 1.0](https://github.com/Tencent-Hunyuan/HY-Motion-1.0), [17. FlowHMR](https://github.com/flowhmr/flowhmr), [18. UniRig](https://github.com/VAST-AI-Research/UniRig), [19. CharAI](https://github.com/riponcm/CharAI), [20. synctoon](https://github.com/Automate-Animation/synctoon), [21. AnimatedDrawings](https://github.com/facebookresearch/AnimatedDrawings) | External tools | Tracking, rig creation and motion models are separate workflows. Import a compatible finished rig or clip. Raw mocap and checkpoints cannot be loaded. |
| [22. Wan-Animate-2](https://github.com/Wan-Video/Wan-Animate-2), [23. Wan2.2](https://github.com/Wan-Video/Wan2.2), [24. LTX-2 / LTX-2.5](https://github.com/Lightricks/LTX-2), [25. HunyuanVideo 1.5](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5), [26. FramePack](https://github.com/lllyasviel/FramePack), [27. ToonCrafter](https://github.com/Doubiiu/ToonCrafter), [28. MimicMotion](https://github.com/Tencent/MimicMotion), [29. ComfyUI](https://github.com/Comfy-Org/ComfyUI), [30. DiffSynth-Studio](https://github.com/modelscope/DiffSynth-Studio), [31. Diffusers](https://github.com/huggingface/diffusers) | External video | Render independently if resources permit. Only a local MP4 or WebM is accepted. No model service, workflow graph or Python node is started. |
| [32. LivePortrait](https://github.com/KlingAIResearch/LivePortrait), [33. MuseTalk](https://github.com/TMElyralab/MuseTalk), [34. LatentSync](https://github.com/bytedance/LatentSync), [35. EchoMimicV3](https://github.com/antgroup/echomimic_v3), [36. MultiTalk](https://github.com/MeiGen-AI/MultiTalk) | External video | A pre-rendered face shot can replace a selected range. Character animation remains available on undo. |
| [37. Qwen-Image](https://github.com/QwenLM/Qwen-Image), [38. Qwen-Image-2.1](https://github.com/QwenLM/Qwen-Image-2.1), [39. PhotoMaker](https://github.com/TencentARC/PhotoMaker), [40. IP-Adapter](https://github.com/tencent-ailab/IP-Adapter) | External artwork | Use finished art through existing image import. No identity embeddings, image models or training. |
| [41. Blender](https://github.com/blender/blender) | External authoring | Use a local clip, embedded rigged GLB or a compatible VRM export. |
| [42. Infinigen](https://github.com/princeton-vl/infinigen), [43. HY-World 2.0](https://github.com/Tencent-Hunyuan/HY-World-2.0), [44. TRELLIS.2](https://github.com/microsoft/TRELLIS.2), [45. Godot](https://github.com/godotengine/godot) | External worlds | Use pre-rendered footage. No project execution or 3D world synthesis. |
| [46. React Three Rapier](https://github.com/pmndrs/react-three-rapier), [47. postprocessing](https://github.com/pmndrs/postprocessing) | Alternative | Retain deterministic joint constraints and existing lighting. No new physics or postprocessing runtime. |
| [48. Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), [49. Kokoro](https://github.com/hexgrad/kokoro), [50. IndexTTS](https://github.com/index-tts/index-tts), [51. CosyVoice](https://github.com/QwenAudio/CosyVoice) | Alternative voices | Use a finished voice track in Settings. No second voice engine or checkpoint installed. |
| [52. ACE-Step](https://github.com/ACE-Music/ACE-Step), [53. ACE Music V1 Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash), [55. ThinkSound](https://github.com/QwenAudio/ThinkSound) | External audio | Existing music and sound layers stay independent of shot replacements. No generative music or Foley model. |
| [54. Chatterbox](https://github.com/resemble-ai/chatterbox) | Existing option | Keep the configured local Turbo voice path. |
| [56. ViMax](https://github.com/HKUDS/ViMax), [57. Castcut](https://github.com/doodersrage/castcut), [58. LocalVid Studio](https://github.com/Anil-Rasuri/localvid-studio), [59. MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo), [60. Short Video Maker](https://github.com/gyoridavid/short-video-maker) | Workflow reference | Use the story gate, per-range previews, take review and inspectable JSON. No external agent or credentials. |
| [61. Mediabunny](https://github.com/Vanilagy/mediabunny) | New, lazy | Mediabunny decodes local source frames. Retain the existing WebCodecs H.264 output and MP4 muxer for compatibility. |
| [62. FFmpeg](https://github.com/FFmpeg/FFmpeg) | External option | An external transcode can prepare a supported clip. No extra FFmpeg binary installed. |
| [63. WhisperX](https://github.com/m-bain/whisperX) | Alternative alignment | Keep the existing local alignment path. No extra alignment or diarization weights. |
| [64. Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN), [65. RIFE](https://github.com/hzwer/ECCV2022-RIFE), [66. rembg](https://github.com/danielgatis/rembg) | External polish | Optional preprocessing outside the editor. Avoid background GPU upscaling, interpolation and matting jobs. |

### Runtime dependencies

- [three-vrm-core 3.7.0](https://github.com/pixiv/three-vrm/tree/v3.7.0/packages/three-vrm-core) uses the MIT license. Avatar permissions belong to the supplied asset.
- [Mediabunny 1.66.8](https://www.npmjs.com/package/mediabunny/v/1.66.8) is used unmodified under [MPL 2.0](https://www.mozilla.org/en-US/MPL/2.0/). [Package source](https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz) is available separately. No change to the existing output muxer is required.
