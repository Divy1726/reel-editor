## ReelForge integration through m2d be4391a

The import notes below describe the source branch. Use Script to Reel > Characters to
select a cast member by role. Selecting one from 3D switches the project to M2D.
Pure 2D stays selected when already active. The new cards are SVG illustrations.
In M2D and Pure 2D the live actor loads layers from the same SVG. Auto with
no costume direction keeps the illustrated outfit. Ordinary dialogue keeps
the card pose with moving head, torso, mouth and available eye and arm layers.
Actions like walking and phone calls use the illustrated head and garment
with articulated limbs. Outfits use the original fabric outlines, with
card-specific colors, patterns and tailoring details. A saved Boy or Girl
outfit no longer replaces a card body. Pick any override again for that
specific character. Auto follows explicit reel directions during generation.
Choose Character original to lock the original style. The Characters tab
auditions the actor independently of the current scene and brief.
The scene supplies the background. When re-exporting card art, update the
element ranges in src/rig/stageSvg.js and fabric masks in src/rig/stageClothes.js.
Run node tests/stage-two.mjs and node tests/stage-clothes.mjs. Explicit scenes override preview locations.
The performance layer follows the shared stress timestamp and overlapping word
beats. Expressive acting controls the extra motion. The neutral card audition
keeps the original pose. The 15 updated SVGs use a replica-face-pass group
with data-part keys for animated features. Peter and Dekisugi retain their
existing card faces. The upstream study generator is reference code. Its raw
overlays lack these bindings and should not overwrite the integrated cards.

Existing projects retain their chosen actors and must be regenerated for new frames.

The source mentions a PNG proof that is not present in the Git tree. Generate
current proof sheets locally in PowerShell with the dev server running.

    node tests/stage-two.mjs
    $env:M2D="1"
    node tests/cartoon-gallery.mjs stage-two
    $env:STAGE_TWO="1"
    node tests/script-studio.mjs

# Stage Two Cast — 17 characters, 6 shows
Friends: Joey (normal sandwich), Rachel (Ralph Lauren shirt + handbag), Monica (spatula) — Central Perk cafe
Doraemon: Dekisugi (book), Shizuka (violin), Nobita (glasses, cry) — street/school. NO Doraemon character.
Shinchan: Shinchan (butt dance), Nene (rabbit punch), Ai-chan (hair flip) — Kasukabe
Family Guy: Peter (belly laugh), Lois (scold), Brian (martini) — Griffin living room
Johnny Bravo: Johnny (flex/karate), Mitzi (eye-roll) — beach/gym
Popeye: Popeye (spinach muscle pop), Olive (noodle arms), Mean man (stomp) — dock
All pure 2D, universal M2D/Toon/Ink auto-wire, body table, 6 looks, expressions, signature animation, props normal proportion, show worlds/vibe/sarcasm/relationships in src/stageTwoCast.js. Cards: public/cast/M2D/stage-two/*.svg

## Deep detail pass 2026-12-25
Per character added: face geometry (eye shape/spacing, nose, mouth, brow, jaw, cheek), body shaping (head-body ratio, height, shoulder, torso, limbs), hair strand/shape detail, outfit construction, expression sheet variants, signature animation timing. In src/stageTwoCast.js `stageTwoDeepDetail`, each character JSON (`face_geometry`, `body_shaping`, `hair_detail`, `outfit_construction`, `expression_sheet`, `animation_timing`), and card captions.
Highlights: Popeye enormous forearms/anchor tattoos/squint/cleft chin, Olive tall-thin noodle limbs, Mean man neck wider than head + protruding jaw (Fleischer model sheet notes); Johnny inverted-triangle, pompadour height = head, shades; Peter pear body, glasses = eyeball size, two-lobe cleft chin, ~4 heads; Nobita big round glasses/yellow polo, Shizuka pink/twin pigtails, Dekisugi neat topper; Shinchan potato head/thick brows, Nene auburn pigtails/rabbit punch, Ai blonde waves/red bow; Joey forehead lock/leather jacket, Rachel layered Rachel cut/Ralph Lauren, Monica dark layers/red turtleneck/apron spatula.

## Sources
- Fleischer Popeye model sheets: https://www.instagram.com/p/DMY22ZVSsW6/ and https://www.facebook.com/FleischerCartoons/posts/pfbid02Q6t3Uu6au328efX8e5FTL9PUqdfKR54Mrusb1HYE6FBzJjs2f2DQSGWLxXhYspiXl
- Smithsonian Popeye assets: https://americanhistory.si.edu/collections/object/nmah_2043434
- Johnny Bravo design/proportions: https://wearecosplay.com/johnny-bravo-diy-costume-guide/ ; https://www.gazette-drouot.com/en/lots/34267693-johnny-bravo-serie-televisee----
- Peter Griffin appearance/proportions: https://cartoon-characters.fandom.com/wiki/Peter_Griffin ; http://papai.org.br/draw-peter-griffin
- Nobita/Shizuka/Dekisugi: https://doraemon.fandom.com/wiki/Nobita_Nobi ; https://kiwi.itspektar.net/content/wikipedia_en_all_maxi/A/List_of_Doraemon_characters
- Shinchan/Nene/Ai-chan: https://hungama.fandom.com/wiki/Crayon_Shin-Chan_(Shinchan) ; https://www.absoluteanime.com/crayon_shin-chan/nene
- Friends fashion/hair: https://indianexpress.com/article/lifestyle/fashion/5-iconic-fashion-moments-from-f-r-i-e-n-d-s-that-are-still-etched-on-our-minds-10141774/ ; https://screenrant.com/friends-main-characters-first-last-outfits/
- GitHub character-sheet structure (turnaround/expression/proportion guide): https://github.com/Saeyeon-developer/character-design-sheet ; https://github.com/seeapi/awesome-gpt-image-2.5-prompts/blob/HEAD/cases/p104-production-character-reference-sheet.md

## Peak detailing pass 2026-12-25 (Divy approved)
Generic-template cards replaced with unique peak-detail 600x900 pure-2D cards:
instant-recognition face/body/outfit/prop + real show backgrounds
(Central Perk orange sofa, Nobita room/school/street, Kasukabe/Futaba/Suotome,
Griffin living room, Aron Beach/Gym, Popeye dock/ship).
Cards: public/cast/M2D/stage-two/*.svg, montage.png, proofs/ (one-per-show + all-17 + show strips).
Params wired: src/stageTwoPeak.js (stageTwoPeakParams/Cards, peakFor),
stageTwoCast c.peak + c.card, each character JSON `peak` field. Defaults preserved.
Briefs/sources/generators: docs/stage-two-peak/ (README + per-show BRIEF.md/params.json).
Honest defects listed in docs/stage-two-peak/README.md. PC npm test + render check pending.

## Depth pass (2026-12-25)
- Sofa main detailing: Central Perk + Griffin sofas cushions, seams, piping, diamond tufting, buttons, wear, cast shadow.
- All 6 show backgrounds layered FG/MG/BG: texture, props, lighting, shadows.
- Characters: cel shadow, rim light, paper grain, clothing folds, hair strands, face depth, contact shadow, depth separation.
- Proof: public/cast/M2D/stage-two/proofs/ALL-17-DEPTH-MONTAGE.png
- Honest: still flat vector forms; depth is layered shading/texture, not painterly. Centre cushions partly hidden behind characters.

## Identity pass (2026-12-25)
- Har character dekhte hi pehchan: facial + body structure alag, label-independent, sab pure 2D.
- Friends separate actor caricature heads, Johnny true inverted triangle, Peter pear/chin lobes, Shinchan potato/brow bars, Popeye squint/cleft/forearms, Nobita huge glasses slump.
- Proof: public/cast/M2D/stage-two/proofs/ALL-17-IDENTITY-MONTAGE.png
- Honest: caricature recognition, not photographic portrait; Mitzi minor character cue-based.
