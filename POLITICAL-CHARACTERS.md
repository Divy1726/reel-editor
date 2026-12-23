# Global Political Characters

Implementation revision 555fc73. Base revision f991d89. Status is visual review, with all 17 characters registered.

Open **Script to Reel → Characters → Global Political Characters**. Select either role, choose the character and use Wardrobe to change the outfit. Appearance edits can be made on a copy. The existing shirt print stays opt-in. No names, campaign marks, recordings or new voices are bundled. Keep fictional satire clearly identified as such.

![Roster](docs/portraits/catalog.webp)

[Seven angles per actor](docs/portraits/angles.webp) · [Unlabelled identity check](docs/portraits/views.webp) · [Before and after](docs/portraits/comparison.webp) · [Outfits](docs/portraits/looks.webp) · [Expressions](docs/portraits/expressions.webp) · [Actions](docs/portraits/motions.webp) · [Pairs](docs/portraits/combos.webp)

## Roster

Each row lists the default outfit first. All output images were rendered with the project's Three.js puppet or stage. Rows follow library order. The unlabelled sheet has no name or country on the character.

| Character | Identity and shoulder half-width in rig units | Wardrobe |
|---|---|---|
| Vladimir Putin · Russia | High temples, narrow eyes, compact tapered jaw · 0.305 | **Charcoal suit · sky tie**, Black suit · navy tie, Navy suit · burgundy tie, Zip jacket, Black overcoat, White dress shirt |
| Donald Trump · United States | Blond forelock, broad cheeks and lower face · 0.343 | **Navy suit · red tie**, Navy suit · blue tie, Black suit · red tie, Navy suit · red cap, White polo, Dark overcoat |
| Narendra Modi · India | Silver crown, rimless glasses and rounded white beard · 0.318 | **Beige Nehru jacket**, Saffron waistcoat, Navy Nehru jacket, Sand Nehru on blue, Bandhgala, Saffron shawl |
| Amit Shah · India | Bald dome, wire frames, wide jaw and grey beard · 0.359 | **Navy Nehru**, White kurta, Cream stole, Brown waistcoat, Grey Nehru, Black bandhgala |
| Yogi Adityanath · India | Shaved head, earrings, forehead mark, narrow chin · 0.311 | **Saffron robes**, Deep saffron robes, Apricot robes, Saffron drape |
| Rahul Gandhi · India | Curled hair, heavy brow, salt-and-pepper beard · 0.332 | **White polo**, White kurta, Navy polo, Charcoal waistcoat, Navy formal, Casual jacket |
| Benjamin Netanyahu · Israel | Short silver comb, long nasal bridge and tapered cheeks · 0.349 | **Navy blue tie**, Black blue tie, Navy dark tie, Contrasting tie, Open navy, Dark overcoat |
| Ali Khamenei · Iran | Layered turban, glasses and long white beard · 0.301 | **Black cloak**, Brown cloak, Charcoal cloak, Dark clerical robe |
| Masoud Pezeshkian · Iran | Thin hair, high forehead and short grey growth · 0.317 | **Open charcoal**, Open navy, Open dark jacket, Charcoal formal, Black overcoat |
| Xi Jinping · China | Dark side part, hooded eyes and full cheeks · 0.346 | **Burgundy tie**, Dark red tie, Navy blue tie, Zhongshan, Zip jacket, Charcoal formal |
| Kim Jong Un · North Korea | High undercut, angular glasses, broad jaw · 0.369 | **Mao jacket**, Black collar, Western black, Black overcoat, Charcoal formal |
| Volodymyr Zelenskyy · Ukraine | Close crop, dark beard and straight brows · 0.347 | **Olive crew shirt**, Olive sweatshirt, Field jacket, Black crew, Olive polo, Dark formal |
| Emmanuel Macron · France | Brown wave, narrow chin and prominent bridge · 0.31 | **Navy formal**, Charcoal formal, Navy dark tie, White dress shirt, Black overcoat |
| Keir Starmer · United Kingdom | Grey crest, dark rectangular frames and square chin · 0.334 | **Burgundy tie**, Navy blue tie, Charcoal formal, Black overcoat, Open navy |
| Recep Tayyip Erdogan · Turkey | Receding temples, long nose and moustache · 0.332 | **Burgundy tie**, Dark blue tie, Patterned tie, Dark overcoat, Open navy |
| Mohammed bin Salman · Saudi Arabia | Checked headcloth, agal, strong brow and dark beard · 0.366 | **Black bisht**, Red shemagh, White ghutra, Brown bisht, White thobe |
| Shehbaz Sharif · Pakistan | Pale side part, small eyes, grey moustache · 0.318 | **Navy waistcoat**, Beige waistcoat, Dark waistcoat, Navy formal, Formal jacket |

## Geometry and motion

PortraitCatalog stores hand-authored cross-section widths and depths, spacing, cheek and fold weights, nose bridge, projection, lip width, hair pattern, facial hair, frames and shoulder, torso and waist dimensions. The two original IDs keep their own spline sections. These are artistic coordinates rather than biometric measurements. The renderer builds the skull from interpolated sections and a relief field. Hair uses a shaped scalp shell, directional ridges and separate swept locks where applicable. Beards follow the jaw and leave an opening for the procedural mouth. The eyes, eyelids, brows and speech-driven mouth retain the existing animation inputs. Spectacles and headwear follow the head transform.

The formal rig uses fitted ring surfaces, collar, lapels, tie, pocket details, cuff and shoe geometry. Shared tailored limbs sweep rings through the existing shoulder, elbow, wrist, hip, knee and ankle solutions. Short sleeves use a separate forearm surface. Long garments have a seated hem adjustment. Kurta, waistcoat, high collar, robe, cloak, thobe, bisht, shawl, agal and headdress treatments are procedural. Churidar, pajama and shalwar silhouettes use the common trouser construction. Footwear uses a shared last with color and scale changes. The two existing speaker slots, import/export format and Ink fallback to the 3D portrait are retained.

## Measurements

ANGLE (Intel, Intel(R) HD Graphics 630 (0x0000591B) Direct3D11 vs_5_0 ps_5_0, D3D11). The browser requested high performance. All timings below represent isolated studio renders at 480 × 600, 24 warm draws per character with one pixel of readback, and one construction sample. Tests returned to 0 geometries and 1 renderer texture after disposal. These are resource counts, not VRAM measurements.

| Character | Triangles | Calls | Textures | Geometries | Build ms | Frame ms | WebP bytes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Vladimir Putin | 39660 | 69 | 5 | 52 | 59.6 | 4.90 | 15404 |
| Donald Trump | 43620 | 74 | 5 | 57 | 33.9 | 4.39 | 17434 |
| Narendra Modi | 52416 | 71 | 5 | 48 | 34.0 | 4.45 | 17932 |
| Amit Shah | 52416 | 71 | 5 | 48 | 27.9 | 4.17 | 15836 |
| Yogi Adityanath | 37032 | 59 | 5 | 39 | 21.5 | 4.02 | 16932 |
| Rahul Gandhi | 45264 | 62 | 5 | 45 | 28.6 | 4.25 | 14746 |
| Benjamin Netanyahu | 39660 | 69 | 5 | 52 | 22.8 | 3.88 | 15946 |
| Ali Khamenei | 47968 | 71 | 5 | 47 | 28.2 | 4.10 | 13574 |
| Masoud Pezeshkian | 45784 | 70 | 5 | 53 | 28.3 | 3.82 | 14790 |
| Xi Jinping | 39660 | 69 | 5 | 52 | 22.2 | 4.10 | 16076 |
| Kim Jong Un | 46464 | 68 | 5 | 45 | 23.7 | 4.02 | 13302 |
| Volodymyr Zelenskyy | 44336 | 57 | 5 | 40 | 25.2 | 3.93 | 13164 |
| Emmanuel Macron | 39660 | 69 | 5 | 52 | 26.6 | 3.98 | 15566 |
| Keir Starmer | 40788 | 74 | 5 | 57 | 24.3 | 4.10 | 16208 |
| Recep Tayyip Erdogan | 39900 | 71 | 5 | 54 | 23.0 | 3.95 | 15196 |
| Mohammed bin Salman | 56152 | 62 | 5 | 45 | 33.9 | 4.48 | 19220 |
| Shehbaz Sharif | 45304 | 65 | 5 | 42 | 23.0 | 3.92 | 15968 |

## Verification

With Vite running locally on port 5173, run `npm test`, `npm run build`, then `node tests/portrait-preview.mjs --publish` and `node tests/political-cast.mjs`. The preview script writes local review sheets under .local and replaces library thumbnails with the published option. To reproduce the comparison, place the pre-change studio sheet at .local/before-views.webp first. The saved baseline used the same orthographic framing and lights. The two original IDs are compared in the first two rows.

- 235 unit tests and production build passed. Browser tests cast.mjs, wardrobe.mjs, cast-bench.mjs, legacy-cards.mjs and political-cast.mjs passed. The old cast list assertion was updated to compare against the full registered roster.
- Verified both role selectors, outfit choices, copy customization flow, JSON portrait round trips and rendering. Rendered 91 wardrobe variants, seven view angles and seven expressions per actor. Eight sampled actions per actor had finite transforms across 36 steps each. Additional two-person stage samples cover sitting, walking, phone use, waving, running, clapping, shrugging, laughing and folding arms.
- The pair sheet reads left to right, first row Trump/Putin, Modi/Shah, Modi/Adityanath, Modi/Gandhi, Trump/Netanyahu and Netanyahu/Pezeshkian. Second row Khamenei/Pezeshkian, Xi/Kim, Macron/Zelenskyy, Erdogan/bin Salman, Modi/Sharif and Starmer/Macron.
- Two-character Office scene at 400 × 720, eight frames per shot, first frame included. Most averages were 24–30 ms. Run had one 89 ms average, compared with 27 ms in an earlier run. Check phone dropped from 123 to 26 ms in the sample after retaining the unlit screen and removing its extra point light for portraits. This avoids a scene lighting shader change. A repeat alternating Stand and Check phone with readback gave 18–20 ms warm medians, 183–199 ms first frames. Cold spikes remain. No stable real-time rate is guaranteed.
- Base f991d89 default model cost was 79 calls and 43,076 triangles for Putin and 82 calls and 49,220 triangles for Trump. Both revised models use fewer draw calls and triangles. Individual frame times fluctuate.

## Sources and limitations

The supplied Trump and Putin artwork, labelled photos and ReelForge Political Character Research Pack are the primary visual sources. The pack contains PHOTO-CREDITS.md. No downloaded photographs, third-party models or textures are redistributed. Additional web searches targeted 2025–26. The following Commons records are research pointers. Some had only metadata available or depict earlier appearances. An exact latest-date likeness for every face has not been established.

[Vladimir Putin](https://commons.wikimedia.org/wiki/File%3AState_visit_of_Vladimir_Putin_to_Kyrgyzstan%2C_November_2025_%28G%29.jpg) · [Donald Trump](https://commons.wikimedia.org/wiki/File%3ADonald_Trump_state_visit_to_Saudi_Arabia%2C_2025-05-13_P20250513DT-0803.jpg) · [Narendra Modi](https://commons.wikimedia.org/wiki/File%3APrime_Minister_of_Bharat%2C_Shri_Narendra_Damodardas_Modi_at_Kartavya_Bhavan_3.jpg) · [Amit Shah](https://commons.wikimedia.org/wiki/File%3AThe_Union_Minister_of_Home_Affairs_%26_Cooperation%2C_Shri_Amit_Shah_visits_the_crash_site_of_Air_India_Flight_171.jpg) · [Yogi Adityanath](https://commons.wikimedia.org/wiki/File%3AYogi_Adityanath_2026.jpg) · [Rahul Gandhi](https://commons.wikimedia.org/wiki/File%3ARahul_Gandhi.jpg) · [Benjamin Netanyahu](https://commons.wikimedia.org/wiki/File%3AP20250707DT-0814_President_Donald_J._Trump_Welcomes_Israeli_Prime_Minister_Benjamin_Netanyahu_to_the_White_House.jpg) · [Ali Khamenei](https://commons.wikimedia.org/wiki/File%3AIran%27s_Supreme_Leader_Ali_Khamenei.jpg) · [Masoud Pezeshkian](https://commons.wikimedia.org/wiki/File%3AMasoud_Pezeshkian_20250202.jpg) · [Xi Jinping](https://commons.wikimedia.org/wiki/File%3AXi_Jinping_in_the_Oval_Office_-_2026.jpg) · [Kim Jong Un](https://commons.wikimedia.org/wiki/File%3AKim_Jong-un_at_Diaoyutai_in_Beijing_%282025%29_%28cropped_1%29.jpg) · [Volodymyr Zelenskyy](https://commons.wikimedia.org/wiki/File%3AVolodymyr_Zelenskyy_visit_Norway_March_2025_%281742488581%29.jpg) · [Emmanuel Macron](https://commons.wikimedia.org/wiki/File%3AEmmanuel_Macron_-_June_2025.jpg) · [Keir Starmer](https://commons.wikimedia.org/wiki/File%3AStarmer_visits_Barrow_2025-03-20-12-51.jpg) · [Recep Tayyip Erdogan](https://commons.wikimedia.org/wiki/File%3ARecep_Tayyip_Erdo%C4%9Fan_2025.jpg) · [Mohammed bin Salman](https://commons.wikimedia.org/wiki/File%3ACrown_Prince_of_Saudi_Arabia_Mohammed_bin_Salman_Al_Saud_in_2026.jpg) · [Shehbaz Sharif](https://commons.wikimedia.org/wiki/File%3AShehbaz_Sharif_2026_portrait.jpg)

These stylized sculpts still need human likeness approval. Test poses cover samples of movement. Face proportions, hair, clothing folds, footwear and glasses are simplified. Wide gestures, seated poses, jaw motion, phone grips, layered garments and large prints can show overlap or clipping. The hem adjustment is procedural, without cloth collision simulation. Recorded speech accuracy, all custom body settings, all camera combinations, actual GPU memory allocation, editor playback FPS, long video export and GTX 1050 Ti performance were not measured in this pass.

## Files

- public/cast/rf-erdogan.webp (15196 bytes)
- public/cast/rf-khamenei.webp (13574 bytes)
- public/cast/rf-kim.webp (13302 bytes)
- public/cast/rf-macron.webp (15566 bytes)
- public/cast/rf-mbs.webp (19220 bytes)
- public/cast/rf-modi.webp (17932 bytes)
- public/cast/rf-netanyahu.webp (15946 bytes)
- public/cast/rf-pezeshkian.webp (14790 bytes)
- public/cast/rf-putin.webp (15404 bytes)
- public/cast/rf-rahul.webp (14746 bytes)
- public/cast/rf-shah.webp (15836 bytes)
- public/cast/rf-sharif.webp (15968 bytes)
- public/cast/rf-starmer.webp (16208 bytes)
- public/cast/rf-trump.webp (17434 bytes)
- public/cast/rf-xi.webp (16076 bytes)
- public/cast/rf-yogi.webp (16932 bytes)
- public/cast/rf-zelenskyy.webp (13164 bytes)
- src/formalSuit.js (14764 bytes)
- src/politicalCast.js (3523 bytes)
- src/portraitCatalog.js (16680 bytes)
- src/portraitDesign.js (8752 bytes)
- src/portraitHead.js (20777 bytes)
- src/puppet.js (25516 bytes)
- tests/cast-roles.test.js (2544 bytes)
- tests/cast.mjs (8522 bytes)
- tests/political-cast.mjs (7893 bytes)
- tests/portrait-preview.mjs (12736 bytes)
- tests/portraits.test.js (2021 bytes)
- POLITICAL-CHARACTERS.md and the review sheets under docs/portraits.
