# Master implementation evidence

Compared the supplied baseline bf98d4d with the script-to-reel branch at 02d001e plus this change. See [RF-001 through RF-047](REELFORGE-AUDIT-STATUS.md) for the previous register. The partial entries remain partial unless qualified here. A passing render does not establish good acting or physical contact.

## Character workflow

Open Script to Reel → Characters. Boy and Girl each show the same installed library. Built-in choices and individually imported profiles retain their original roles. Choose a tile to load that actor, drag the preview to rotate, and switch between Full body and Close-up. A character's name, roles and avatar source are separate. Favorites and Recent live in this browser. Use Import pack for multiple GLB or VRM 1.0 files, up to 32 MiB each. Duplicate bytes are skipped. Use Refresh to rescan the local folder. New character remains available for user profiles and ReelForge JSON/ZIP files.

By default the server reads .local/personal. REELFORGE_ASSET_ROOT may point to a dedicated folder before launch. The server uses regular immediate files only. Use a folder containing only intended editor assets. Rebuild the optional private portrait sheet and catalog with `node tests/catalog.mjs` against the local Vite server. Files under .local stay out of Git and dist. Browser imports remain in IndexedDB. Changing Chrome profiles does not transfer IndexedDB. Local assets are still present in editable draft/render data. Do not share raw project files containing private assets.

The app applies solid apparel materials at render time for recognized separate clothing meshes. No texture change is written into original GLBs. Use the wardrobe color field where supported. Printed fabric inside shared skin or accessory textures needs manual inspection. Uploaded models may have no compatible face shapes. The motion list describes native clips and estimated fallback paths, not guaranteed visual quality.

Scenes can override a role for that shot. Selecting Reel cast restores inheritance. A supporting actor has independent pose, side and mood and stays silent. Use Wide. Props and scenery can obstruct an actor. Fox is a separate time-based Survey, Walk or Run animation on this PC. Credits for [Fox](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) are PixelMannen for the model, tomkranis for rigging and animation, and Asobo Studio and scurest for conversion. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Include attribution for uses of the animation. It is staged with a scene-relative path.

## Evidence and remaining scope

- RF-009–013, 039, 043. GLB clip selection now prefers forward loops, stable seat poses and separate transitions. Shirt tint is instance-specific. 22 imported definitions include two Brunette versions and a hooded Rogue variant. No claim of 22 unrelated people. Catalog and installed-render tests exercise the local roster. Tests do not establish every action on each asset, all rig types, or arbitrary garment transfer.
- RF-014/038. Two speaking roles retain the previous voice mapping. Per-shot recasts and a silent extra extend this. Open work includes arbitrary named speaking actors, text-driven blocking and general inter-actor contact.
- RF-024. Model preflight covers buffer views, accessor sizes, index bounds, skin joints, cyclic hierarchy and animation references. This is a subset of glTF validation.
- RF-001/029. Updated renderer keys. Content hashes identify prepared files. Model selection checks the file hash again. No general durable render-cache migration.
- RF-036 remains excluded by owner request. No backup changes or automatic persistent cleanup.
- Open items include general pathfinding, connected editable environments, prop state across arbitrary transitions, motion capture, full retarget parity, large-scale resource profiling, source archive conversion and model quality evaluation. No new inference model.
- Verification commands include `npm test`, `npm run build`, `npm run test:stress`, `npm run test:browser`, `npm run test:script`, `node tests/personal.mjs`, `node tests/catalog.mjs` and `node tests/installed-render.mjs`. The last three use this machine's optional prepared assets. The render test samples Walk or Wave and repeats a seek, not every frame. The target NVIDIA device reports GTX 1050 Ti 4096 MiB and driver 581.80. This is hardware inventory, not evidence of hardware acceleration during every browser test.

## Candidate register

Source links are from the supplied research. Reference means no package was added or runtime suitability verified. Local files are managed separately from Git.

| Source | Integration decision |
|---|---|
| [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) | Reference only. No new dependency or benchmark. |
| [Universal Animation Library 2](https://quaternius.itch.io/universal-animation-library-2) | Reference only. No new dependency or benchmark. |
| [Quaternius licensing and availability](https://quaternius.com/faq) | Open. No additional verified source pack installed for this entry. |
| [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) | Open. No additional verified source pack installed for this entry. |
| [Quaternius Ultimate Modular Men Pack](https://quaternius.com/packs/ultimatemodularcharacters.html) | Open. No additional verified source pack installed for this entry. |
| [MakeHuman](https://github.com/makehumancommunity/makehuman) | Reference only. No new dependency or benchmark. |
| [MPFB2](https://github.com/makehumancommunity/mpfb2) | Reference only. No new dependency or benchmark. |
| [Blender](https://www.blender.org/) | Reference only. No new dependency or benchmark. |
| [Three-VRM](https://github.com/pixiv/three-vrm) | Existing runtime in src/rig or Three.js stage. |
| [Three.js SkeletonUtils](https://threejs.org/docs/pages/module-SkeletonUtils) | Reference only. No new dependency or benchmark. |
| [Three.js AnimationAction](https://threejs.org/docs/pages/AnimationAction.html) | Existing runtime in src/rig or Three.js stage. |
| [Three.js CCDIKSolver](https://threejs.org/docs/pages/CCDIKSolver.html) | Reference only. No new dependency or benchmark. |
| [Ossos](https://github.com/sketchpunklabs/ossos) | Reference only. No new dependency or benchmark. |
| [VRM Mixamo Retargeter](https://github.com/saori-eth/vrm-mixamo-retargeter) | Reference only. No new dependency or benchmark. |
| [Three-Ws Retarget](https://github.com/nirholas/three-ws-retarget) | Reference only. No new dependency or benchmark. |
| [Three-Ws Motion](https://github.com/nirholas/three-ws-motion) | Reference only. No new dependency or benchmark. |
| [BVH to Mixamo retarget preview](https://github.com/Swandive1/three-bvh-mixamo-retarget-v1) | Reference only. No new dependency or benchmark. |
| [Three.js retargeting issue](https://github.com/mrdoob/three.js/issues/25751) | Reference only. No new dependency or benchmark. |
| [VRM Game Starter](https://github.com/norio/vrm-game-starter) | Reference only. No new dependency or benchmark. |
| [Anime Game starter](https://github.com/freeway-hub/anime-game) | Reference only. No new dependency or benchmark. |
| [BVH acceleration](https://github.com/gkjohnson/three-mesh-bvh) | Reference only. No new dependency or benchmark. |
| [CMU Motion Capture Database](https://mocap.cs.cmu.edu/) | Reference only. No new dependency or benchmark. |
| [MediaPipe](https://github.com/google-ai-edge/mediapipe) | Reference only. No new dependency or benchmark. |
| [MediaPipe Web examples](https://github.com/google-ai-edge/mediapipe-samples-web) | Reference only. No new dependency or benchmark. |
| [Mixamo](https://www.mixamo.com/) | Open. No additional verified source pack installed for this entry. |
| [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Existing optional local speech integration. |
| [MediaPipe Face Landmarker](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/web/vision/face_landmarker/face_landmarker.ts) | Reference only. No new dependency or benchmark. |
| [MediaPipe face sample](https://github.com/google-ai-edge/mediapipe-samples-web/blob/main/src/tasks/face-landmarker.ts) | Reference only. No new dependency or benchmark. |
| [Camera Controls](https://github.com/yomotsu/camera-controls) | Reference only. No new dependency or benchmark. |
| [Camera Controls collision example](https://github.com/yomotsu/camera-controls/blob/dev/examples/collision.html) | Reference only. No new dependency or benchmark. |
| [Three.js](https://github.com/mrdoob/three.js) | Existing runtime in src/rig or Three.js stage. |
| [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) | Existing runtime in src/rig or Three.js stage. |
| [MeshToonMaterial](https://threejs.org/docs/pages/MeshToonMaterial.html) | Reference only. No new dependency or benchmark. |
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | Reference only. No new dependency or benchmark. |
| [N8AO](https://github.com/N8python/n8ao) | Reference only. No new dependency or benchmark. |
| [Poly Haven](https://polyhaven.com/) | Open. No additional verified source pack installed for this entry. |
| [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) | Existing runtime in src/rig or Three.js stage. |
| [Quaternius Downtown City MegaKit](https://quaternius.com/packs/downtowncitymegakit.html) | Open. No additional verified source pack installed for this entry. |
| [Ultimate House Interior Pack](https://quaternius.com/packs/ultimatehomeinterior.html) | Open. No additional verified source pack installed for this entry. |
| [Quaternius Furniture Pack](https://quaternius.com/packs/furniture.html) | Open. No additional verified source pack installed for this entry. |
| [Ultimate Furniture Pack](https://quaternius.com/packs/ultimatefurniture.html) | Open. No additional verified source pack installed for this entry. |
| [Kenney Furniture Kit](https://kenney.nl/assets/furniture-kit) | Open. No additional verified source pack installed for this entry. |
| [Ultimate Buildings Pack](https://quaternius.com/packs/ultimatetexturedbuildings.html) | Open. No additional verified source pack installed for this entry. |
| [Medieval Village MegaKit](https://quaternius.com/packs/medievalvillagemegakit.html) | Open. No additional verified source pack installed for this entry. |
| [Modular Sci-Fi MegaKit](https://quaternius.com/packs/modularscifimegakit.html) | Open. No additional verified source pack installed for this entry. |
| [Kenney catalog](https://kenney.nl/assets) | Open. No additional verified source pack installed for this entry. |
| [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) | Fox local fixture. See src/animal.js. |
| [Three-Pathfinding](https://github.com/donmccurdy/three-pathfinding) | Reference only. No new dependency or benchmark. |
| [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) | Reference only. No new dependency or benchmark. |
| [Navcat](https://github.com/isaac-mason/navcat) | Reference only. No new dependency or benchmark. |
| [glTF-Transform](https://github.com/donmccurdy/glTF-Transform) | Local preparation tools for imported avatars. |
| [Meshoptimizer](https://github.com/zeux/meshoptimizer) | Local preparation tools for imported avatars. |
| [gltfpack](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md) | Reference only. No new dependency or benchmark. |
| [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Reference only. No new dependency or benchmark. |
| [Three-stdlib](https://github.com/pmndrs/three-stdlib) | Reference only. No new dependency or benchmark. |
| [Drei](https://github.com/pmndrs/drei) | Reference only. No new dependency or benchmark. |
| [CH-03](https://quaternius.com/packs/ultimatemodularwomen.html) | Open. No additional verified source pack installed for this entry. |
| [CH-04](https://quaternius.com/packs/animatedmen.html) | Open. No additional verified source pack installed for this entry. |
| [CH-05](https://quaternius.com/packs/animatedwomen.html) | Open. No additional verified source pack installed for this entry. |
| [CH-06](https://quaternius.com/packs/ultimatedanimatedcharacter.html) | Open. No additional verified source pack installed for this entry. |
| [CH-07](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) | Open. No additional verified source pack installed for this entry. |
| [CH-08](https://github.com/polygonalmind/100Avatars) | Open. No additional verified source pack installed for this entry. |
| [CH-09](https://github.com/Vuena/free-low-poly-characters-cc0) | Local models. See tests/catalog.mjs and tests/installed-render.mjs. |
| [CH-10](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) | Local models. See tests/catalog.mjs and tests/installed-render.mjs. |
| [CH-11](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0) | Local models. See tests/catalog.mjs and tests/installed-render.mjs. |
| [CH-12](https://vroid.pixiv.net/) | Open. No additional verified source pack installed for this entry. |
| [CH-15](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/CesiumMan/README.md) | Open. No additional verified source pack installed for this entry. |
| [CH-16](https://poly.pizza/explore/People-and-Characters) | Open. No additional verified source pack installed for this entry. |
| [CH-17](https://www.patreon.com/quaternius/posts/ultimate-animals-53427821) | Open. No additional verified source pack installed for this entry. |
| [CH-18](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) | Fox local fixture. See src/animal.js. |
| [memoriesrohit/avatar-studio](https://github.com/memoriesrohit/avatar-studio) | Reference only. No new dependency or benchmark. |
| [theatre-js/theatre](https://github.com/theatre-js/theatre) | Reference only. No new dependency or benchmark. |
| [pmndrs/ecctrl](https://github.com/pmndrs/ecctrl) | Reference only. No new dependency or benchmark. |

## Verification on the local checkout

- 222 Node tests, six Python speech tests and production build passed. The stress suite ran 1,000 timelines, 60 storyboards, 21 export combinations, seven cancellations, 108 world and 153 action samples. The latter world sweep preceded the final secondary-cast changes.
- Browser and Script to Reel suites passed after restoring the locked seated audition. Additional tests following the supporting actor work covered direct casting, a saved per-shot override and a silent actor with the fox, 22 rendered roster samples with repeated seek comparison, and a decoded 540 × 960, 30 fps hook. Run `node tests/scene-library.mjs` and `node tests/character-reel.mjs` for the last two workflows. Demo clip is silent and includes the existing end guard frame.
- Long test was synthetic kinetic type plus audio. 15, 30 and 60 s clips decoded with both streams. This is not a long 3D workload, a thermal stability run or a live AI quality evaluation.
- Imported scene roles remain tied to explicit scene selections. Poses are estimates on unnamed or unusual rigs. No claim of unrestricted choreography, general semantic understanding, automatic logo detection on future imports, or exact equality of every model's face and hand controls.

## Combined master specification and Learn Anything guide

This pass builds on the RF register and the local character library. No external runtime, inference service or model was added.

| Area | Implemented here | Boundary |
| --- | --- | --- |
| Shared motion, RF-009–013 | Three.js mixer samples arm and leg directions at 30 Hz. A quaternion correction fits those directions to the target skeleton. Clip data travels with the shot. Weight, looping and upper-body masking are per role. | Both chains need recognized joints. Source motions up to 20 s. No root translation, finger, face, cloth or precise hand contact transfer. Prop actions keep the existing controller. |
| Camera and performance, RF-015–018 | Follow, Orbit reveal, Crane down and Dolly zoom use the shot clock. Five light treatments adjust the scene's existing lighting. Motion across cuts uses the gait clock. | Special camera branches can override cinematic controls. The lane samples distance and approximate clearance around placed decor. Built-in structures, terrain, dynamic actors and a connected navmesh remain outside this solver. |
| Modular sets and sound | Up to eight catalog pieces per shot. Local presets and location reuse. Adjustable effect pan and ambience gain in preview and mix. | Intentional placement can block the lens. Pan is for scene cues. Narration and beds remain independent. |
| Resource control | Bounded compressed world file cache (32 MiB) alongside the existing geometry cache (24 MiB). Existing lazy model bank and render worker. | Cache sizes do not cap live GPU resources or the browser's total memory. No thermal or long-session VRAM certification. |
| Draft protection, RF-037 | A queued Web Lock guards Script to Reel. The next tab mounts the editor after release and reads the saved data. | Applies within one browser profile and origin where Web Locks are available. No cross-device synchronization, merge or automatic backup. |

Selected techniques use the existing Three.js scene graph, GLB and VRM bindings, Web Audio, IndexedDB and local assets. No Ossos code, extra motion engine, new asset pack or third-party footage bundled here. Blender authoring, glTF Transform or meshoptimizer preprocessing, RenderDoc profiling and additional world packs remain separate work. Motion Canvas, path tracing and neural video generation are outside this runtime. See the open RF items above for multi-speaker staging and validation limits.

Reproduce with the local dev server and the installed character catalog. Use `node tests/combined-ui.mjs` for motion selection, preset persistence, location reuse and stereo channel energy. Use `node tests/cinematic-reel.mjs` for motion transfer, seeks, packed data and MP4 decode, and `node tests/draft-lock.mjs` for two-tab handover. The cinematic fixture is silent. Director tests use mock model responses. These checks exercise the editing pipeline and do not grade live acting or narration.

## Follow-up implementation — Max Think and character controls

See SCRIPT-TO-REEL.md for the controls, accepted files and limits. This update adds optional second-pass planning, scored speech retakes, sampled camera review and 1080p hook rendering. It also adds named casting, separate Boy, Girl and Undefined lists, favorite markers, alternate rig filtering, per-character shape, clothing prints, local BVH playback and optional GLB floor, obstacle and route markers. No training or additional model installation is required.

Verification includes the browser, stress and script suites, tests/body-shape.mjs for 28 rig entries including variants, tests/shirt.mjs for casting and appearance persistence and tests/script-studio.mjs --max for a short local production with audio. These checks do not certify arbitrary imported rigs or long unattended runs.

Remaining constraints include two simultaneous dialogue positions, file-based motion input, authored navigation surfaces and limited fit on rigid accessories. No webcam pipeline, universal garment simulation or independent stair contact solver is included.
