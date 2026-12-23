# Global Political Characters — two-model preview

## Scope and review

Open Script to Reel → Characters → Global Political Characters. Either existing speaker slot accepts either portrait. Select one, open Wardrobe and choose an outfit. Use Customize appearance → Customize a copy for a separate editable identity. The portraits stay 3D in Ink mode. The built-in portrait hair silhouette is fixed. The red cap is removed by switching away from its outfit.

Two of seventeen requested identities are implemented from the two user-supplied images. Likeness remains subject to visual approval. No political dialogue or voice imitation is included.

| Stable ID | Character | Default | Alternatives |
| --- | --- | --- | --- |
| rf-putin | Vladimir Putin, Russia | Charcoal suit with sky tie | Black suit with navy tie, navy suit with burgundy tie, zip jacket, black overcoat, white dress shirt |
| rf-trump | Donald Trump, United States | Navy suit with red tie | Navy suit with blue tie, black suit with red tie, navy suit with plain red cap, white polo, dark overcoat |

Pending source material for animated versions of Narendra Modi, Amit Shah, Yogi Adityanath, Rahul Gandhi, Benjamin Netanyahu, Ali Khamenei, Masoud Pezeshkian, Xi Jinping, Kim Jong Un, Volodymyr Zelenskyy, Emmanuel Macron, Keir Starmer, Recep Tayyip Erdogan, Mohammed bin Salman and Shehbaz Sharif. Their wardrobe sets, pairings and visual approvals are outside this delivery.

## Construction

The original procedural surfaces use different skull cross sections, jaw and cheek curves, forehead, nose bridge and tip, eyes, ears, brow, lip and hair shapes. A fitted jaw morph, curved eye patches, moving eyelids, pupil offsets, asymmetrical mouth strips and dynamic brows consume the existing expression and speech signals. The existing hand, foot and prop drivers remain in use. Separate garment panels provide collars, lapels, ties and pocket flaps. Sleeves and trouser sections follow the existing bone proxy transforms. The body proportions remain close to the existing compact rig, about three head heights in the studio view. This is shorter than the initial 3.8–4.8 target. The body and hands are shared designs. This is a stylized interpretation with visible joint seams, simplified side hair, collar edges and eye folds.

Geometry is constructed for active actors. The library uses local WebP thumbnails from the actual default models. No photo textures, remote runtime providers, external meshes or new model weights. The user-supplied image files are not redistributed. No claim of endorsement or third-party likeness rights. The existing local JSON character format stores the portrait key and copy controls. It requires a ReelForge version with these presets. Selected outfits remain draft or shot settings.

## Measurements

One local headless Chrome run using ANGLE on Intel HD Graphics 630, D3D11. The requested GTX 1050 Ti was not the adapter selected by this test. Performance on that adapter and GPU memory in bytes remain unverified.

| Default model | JS construction | Triangles drawn | Draw calls | Geometries | Textures | ms/frame | frames/s equivalent | Thumbnail bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Putin | 60.5 ms | 43,076 | 79 | 54 | 5 | 4.52 | 221 | 18,184 |
| Trump | 35.5 ms | 49,220 | 82 | 57 | 5 | 4.35 | 230 | 20,102 |

The isolated 480 × 600 test uses 24 warmed pose updates, redraws and single-pixel readbacks per default model. Construction excludes shader compilation. The numbers are throughput samples, not export or display frame rates. The renderer reported zero geometries and one texture after cycling all twelve outfits and disposing actors. Eye canvases are 128 × 128 and workshop grain is 256 × 256. The thumbnails are 480 × 600. No standalone GLB files are required.

The Office pair test exercised 18 configurations at 400 × 720 over 144 sampled frames. Stage loading took 56–84 ms per configuration. Most eight-frame averages were 23–28 ms per frame including canvas copy (about 36–43 frames/s). Check phone averaged 132 ms (about 7.6 frames/s). The cause of this outlier is unverified. No sustained, 1080p or thermal benchmark was run.

## Reproduction and limits

With local dev server running on 127.0.0.1:5173, run the following from the repository root with the existing Chrome and Playwright setup.

- `node tests/portrait-preview.mjs --publish` rendered all 12 outfit views, both four-angle sheets and the library thumbnails. Omit --publish to keep thumbnails local. Review .local/sheet.webp, .local/views.webp and .local/looks.webp.
- `node tests/political-cast.mjs` passed both role selections, wardrobe counts, copy selection, JSON round trips and two-character scene draws. Review .local/pair.webp. Samples include Stand, Talk, Walk, Sit, Call, Point, Wave, Run, Clap, Laugh, Shrug, Check phone and Fold arms under warm, day and night lighting. Scene direction can choose different actions for the listener. A sampled frame is not a guarantee of contact or clipping correctness throughout a motion. Audio-driven shapes were exercised with test levels. Real recorded phoneme accuracy, all extreme body edits, all camera directions and all props remain unverified. Very large prints may be covered by foreground lapels or ties.
- `npm test` passed 233 tests. `npm run build` passed. Browser regressions cast.mjs, wardrobe.mjs, cast-bench.mjs and legacy-cards.mjs passed. No long-form final reel was rendered.

## Files

Added src/portraitHead.js (16,288 bytes), src/formalSuit.js (5,617 bytes), src/politicalCast.js (2,971 bytes), public/cast/rf-putin.webp, public/cast/rf-trump.webp, tests/political-cast.mjs, tests/portrait-preview.mjs and this report.

Modified src/CastBench.jsx, src/RoleLibrary.jsx, src/ScriptStudio.jsx, src/ShirtEditor.jsx, src/Wardrobe.jsx, src/castRoles.js, src/characters.js, src/clayStage.js, src/directorRender.js, src/puppet.js, src/script-studio.css, src/wardrobe.js, tests/cast-roles.test.js and tests/cast.mjs.
