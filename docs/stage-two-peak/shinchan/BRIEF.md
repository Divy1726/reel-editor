# Stage-Two PEAK — SHINCHAN trio brief (DO NOT PUSH)

Exact cast only: Shinchan, Nene, Ai-chan. No extras. No git edits, no push.

## Approved reference read
`~/workspace/imagine_media/media-generation-pure-2d-absurd-hand-drawn-cart-0-74289d23-0cc0-4d96-9d94-1d2b5fc77e67.webp`
- The reference itself shows this trio on a Kasukabe street: thick outlines, flat colour, cel shadow, paper-grain feel, big eyes/mouths, detailed street (houses, utility poles + wires, block wall, hedge, bicycle, trees, clouds).
- Shinchan in ref: massive cheek width, black hair cap, huge thick brows, dot-highlight eyes, giant open grin, red tee, yellow shorts, white socks, orange-red shoes, hand-on-hip swagger.
- Nene in ref: auburn hair with side pigtail + red bobble, jagged bangs, angry half-lid eyes, flat frown, clutching white long-ear rabbit plush to chest. (Ref outfit: pink top / yellow skirt. Task spec overrides to yellow top / pink skirt — followed task, flagged here.)
- Ai-chan in ref: waist-length blonde waves, huge red head bow, pink frill dress with red chest bow + white lace hem, hand raised near cheek, smug rich-girl smile, frill socks, red Mary Janes, one leg crossed.

## Research findings (browser.search, 2026-12-25)
### Shinchan (Shinnosuke Nohara)
- Large round flat potato-shaped face, very thick black horizontal eyebrows high on forehead, wide-spaced round black eyes, tiny nose, wide mouth, short black hair, stubby neck, compact chubby body, bright red short-sleeve tee, bright yellow shorts, white socks. Buri-buri (butt) dance = signature pose: forward lean, arms out / hands on hips, knees bent, hip sway — drawn here clothed, front-facing, hands on hips, hips cocked, motion arcs.
- Sources: https://three.ws/m/7aa16bd6-a2ea-4977-98d3-c0a8719836e7 ; https://animepoint.net/products/crayon-shin-chan-shinnosuke-nohara-iconic-buri-buri-dance-premium-head-moving-bobblehead-figure-with-box ; https://www.d4drawing.com/2026/07/shinchan-jumping-with-family-friends.html ; https://brickplan.cn/en/blog/crayon-shinchan-moc ; https://github.com/pranavmujumdar/Shin-Chans-Nightmare (GitHub fan 2D assets, Shinchan+Nene sprites — existence only, no assets copied)

### Nene Sakurada
- Auburn/red hair, twin tails, 5yo, Futaba Kindergarten Sunflower class, only girl in Kasukabe Defense Force. Sweet facade, bossy temper inherited from mother: vents anger by punching/squeezing a stuffed rabbit (Happiness Bunny). Rival of Ai-chan. Design read: angry half-lid eyes, angled brows, jagged bangs, rabbit plush with long ears held front and centre, one fist driving into it with impact star.
- Sources: https://en.wikipedia.org/wiki/List_of_Crayon_Shin-chan_characters ; https://www.absoluteanime.com/crayon_shin-chan/nene ; https://makerworld.com/en/models/2906220-sakurada-nene-ying-tian-nene-sakurada-nene-fully-d?from=search ; https://en.namu.wiki/w/%EC%82%AC%EC%BF%A0%EB%9D%BC%EB%8B%A4%20%EB%84%A4%EB%84%A4
- Reddit search (`site:reddit.com Crayon Shin-chan Nene rabbit Ai-chan design`) returned no results — recorded honestly, nothing invented from it.

### Ai-chan (Ai Suotome)
- Extremely rich family, born New York, enrolled at Futaba Kindergarten after dart landed on Kasukabe; limousine + bodyguard, manipulative, princess manners, rose petals/spotlight entrances, fierce rival of Nene, crush on Shinchan. Design read: long blonde waves to waist, big red bow, pink frill dress, sparkle eyes with lashes, rich-girl laugh hand near mouth, hair-flip arc, sparkles + rose petals, mansion/limo background cues.
- Sources: https://crayonshinchan.fandom.com/wiki/Ai_Suotome ; https://en.wikipedia.org/wiki/List_of_Crayon_Shin-chan_characters ; https://klrvc.com/en/mxgf/3304

### Kasukabe background
- Futaba Kindergarten (Sunflower/Rose/Tulip classes, playground, cat-shaped bus), Nohara two-storey house, narrow residential lanes, utility poles, hedges, bicycles, parks with slides. Varied per card: Shinchan = Nohara house street + poles/wires/wall; Nene = Futaba Kindergarten + slide/fence/sandbox; Ai-chan = mansion gate + roses + limo hint + red-carpet path.
- Sources: https://crayonshinchan.fandom.com/wiki/Futaba_Kindergarten ; https://reflections.live/articles/7472/shinchans-real-life-home-kasukabe-japan-by-kshitij-gharat-25986-mher6pv4.html ; https://en.namu.wiki/w/%ED%81%AC%EB%A0%88%EC%9A%A9%20%EC%8B%A0%EC%A7%B1/%EB%B0%B4%EA%B2%BD

## Anti-template rules applied
- Three different head geometries: Shinchan widest potato/cheek mass; Nene squarer jaw + jagged bangs + twin puffs; Ai-chan narrow oval + pointed-soft chin + hair mass wider than body.
- Three different eyes: Shinchan big black ovals; Nene half-lid angry whites; Ai-chan lashed sparkle eyes.
- Three different mouths: Shinchan giant open grin + tongue; Nene small wavy frown; Ai-chan small open rich laugh.
- Three different bodies/poses: chubby hip-sway hands-on-hips; planted angry stance clutching plush; slim crossed-leg hair-flip.
- Shoulder caps, fingered hands, cel shadow, cloth folds, shoes/socks on every card. Thick outline `#2B1A12`, paper-grain dot pattern overlay.

## Peak redo 2026-12-25 (Peter/Dekisugi standard, render-verified x3, NOT pushed)
- Deleted `nene_vibe()` overlay (pasted 2nd bunny face + rectangle fingers = main dummy-finger source).
- New hand system in generator: open_hand / fist_hand / grip_hand / curled_hand — palm mass, 4 tapered fingers integrated or curling over prop edge, thumb near side.
- Shinchan re-posed: hips cocked, torso counter-lean, head tilt -4deg, left grip on waistband, right open-hand wave, toe-tap leg, shallower buzz hairline, smaller glancing eyes, yellow-orange shoes (canon yellow vs approved-ref orange-red compromise).
- Nene re-posed: torso twist, stomp foot, skirt swirl, drooping twin tails + red bobbles, open angry shout, smaller rabbit low-left, left fingers wrap rabbit cheek, right fist knuckles into dented cheek + impact star.
- Ai-chan re-posed: curtsy laugh, curled hand at mouth, other hand grips/lifts skirt hem, crossed toe-point leg, narrower waist waves, smaller bow. Blonde kept per approved ref (canon dark-brown noted).
- BG peak overlays: Kasukabe lane (vending machine, Action poster, Chocobi box), Futaba (hopscotch, sunflowers, Real House sign), Suotome (spotlight beams, rose arch, gifts, limo/carpet already in base).
- Remaining defects: Ai hair still curtain-straight at sides (wave rhythm weak); Shinchan wave hand overlaps utility pole wires; Nene ahoge crosses FUTABA sign; backgrounds still busy/sign-led; grip fingers horizontal read at small size.
