# Stage-Two Peak — Doraemon Show (Dekisugi / Shizuka / Nobita only)

No Doraemon character anywhere. Exact cast: Dekisugi, Shizuka, Nobita.
Approved reference read: `~/workspace/imagine_media/media-generation-pure-2d-absurd-hand-drawn-cart-0-4fcb1183-0f3a-4b2e-bde2-9db661f9a8c7.webp`
— warm hand-drawn 2D, thick outlines, flat colour + cel shadow, Japanese residential
street: utility pole + wires, tiled house roofs, picket fence, flowering bushes,
potted flowers, bicycle, big cumulus clouds, falling petals. Identity feel matched:
light-blue/book boy, pink-dress girl, yellow-shirt/huge-glasses boy.

## Dekisugi (Hidetoshi Dekisugi)
- Canon: black hair with a cowlick/pointed sweep, facial features like Shizuka's
  (calm oval eyes, NO glasses — that is Nobita's marker), most handsome boy in class,
  perfect 100s, all-rounder, modest gentleman, astronomy/philosophy.
- Drawn: neat side-swept hair with pointed flick + strand lines, calm smart oval eyes
  with highlights, gentle brows, confident small smile, head slightly tilted (nod pose).
- Outfit (per task/reference): light-blue collared shirt, slate-blue shorts, white socks,
  blue sneakers with laces. Thick navy book held to chest, cream page block, "100" on
  cover, fingers gripping front edge + supporting hand under bottom edge.
- Signature animation: smart nod — head dips 4°, eyes blink-close, book stays locked
  to chest, small sparkle at hair flick.
- Sources: https://doraemon.fandom.com/wiki/Hidetoshi_Dekisugi
  https://doraemon2014.fandom.com/wiki/Ace_Goody
  https://simulacra.ink/worlds/doraemon/characters/dekisugi

## Shizuka (Shizuka Minamoto)
- Canon: slim, light skin, dark hair tied in short twin pigtails (brown in 1979 anime,
  black in manga/2005), signature colour pink, pink dress with white hem stripe,
  white socks, buckle shoes. Loves violin (famously badly), skilled piano, kind/smart.
- Drawn: brown twin pigtails with pink bows, scalloped bangs, big sparkle brown eyes
  with lashes, blush, open smile. Pink dress, white Peter-Pan collar, white chest bow,
  puff shoulder caps, A-line skirt, white hem band, pleat lines.
- Prop: violin under chin — figure-8 body, f-holes, bridge, 4 strings, neck, pegbox,
  scroll, chin rest; left fingers on neck, right hand gripping bow (stick + hair)
  drawn across strings; floating music notes.
- Signature animation: violin sway — torso/head sway ±3°, bow saws across strings,
  pigtails + skirt hem lag, notes pop in sequence.
- Sources: https://doraemon.fandom.com/wiki/Shizuka_Minamoto
  https://hero.fandom.com/wiki/Shizuka_Minamoto
  https://anibase.net/en/character/46EBQ/Shizuka-Minamoto

## Nobita (Nobita Nobi)
- Canon: average height, light skin, straight black hair with bangs, black eyes,
  BIG round glasses dominating the face, yellow polo with white collar, navy/blue
  shorts, white socks. Lazy, unlucky, crybaby, jealous of Dekisugi.
- Drawn: straight fringe + top spikes, HUGE round black-rim glasses (lenses wider
  than cheeks), worried raised brows, pupils glancing up, wavy open cry mouth,
  tear drops flying + cheek tear streaks, slumped drooped shoulders, hunched torso,
  limp hanging arms, knock-kneed legs, red-white sneakers (reference).
- Signature animation: cry fountain — head shakes, tears arc from both eyes,
  glasses fog/bounce, shoulders heave, mouth wails open-close.
- Sources: https://doraemon.fandom.com/wiki/Nobita_Nobi?file=NobiGlowingEyes.png
  https://hero.fandom.com/wiki/Nobita_Nobi
  https://simulacra.ink/worlds/doraemon/characters/nobita

## Backgrounds (varied per character, never plain)
Japanese street grammar: utility pole + sagging wires, tiled roofs, vending machine,
school gate, picket/stone fence, trees, road markings/crosswalk, cumulus clouds,
flowering bushes, potted plants, petals.
- Dekisugi: SCHOOL — classroom building (window grid, wall clock, roof), school gate
  + nameplate pillar, utility pole/wires, tree, flowering bushes.
- Shizuka: STREET — Japanese houses both sides (tiled roofs, doors, windows),
  utility pole/wires, white picket fence, flowering bushes, petals, potted flowers.
- Nobita: HIS ROOM — window with curtains + sun/hills view, study desk with green
  lamp/books/paper/drawer, futon + pillow, bookshelf, wall clock, calendar, tatami floor.
- Sources: https://rinkaillust.com/prompt-library/guide/sunset-city-prompts/?lang=en
  https://www.fab.com/listings/0a5f5b8e-7f26-4039-bb8a-ca0a985abfb8

## Style lock
Pure 2D, 600x900, thick dark-brown outlines, flat colour, one cel-shadow tone per
surface, kid proportions (~3.2 heads), shoulder caps with arms emerging under caps,
fingers on props, hair strand lines, sock/shoe detail. Each body drawn uniquely:
upright-confident (Dekisugi), sway-pose (Shizuka), slumped (Nobita).

## Depth/detail pass (2026-12-25)
Layered FG/MG/BG added in make.py (identity/props/geometry unchanged):
- BG plane: sky gradient, sun glow + rays, pale distant hills/rooftops, birds, haze
  (atmospheric perspective) over outdoor scenes; cloud underside shading.
- MG: cast shadows (pole/gate/tree/bushes/fence/houses), window reflections, roof-tile
  pattern, wall side shading, grass-blade + speckle texture, pavement slab shading.
- Room: wallpaper dots, wall/ceiling gradients, window light shaft + tatami sun patch,
  lamp glow, tatami weave, furniture contact shadows, curtain/futon folds.
- Character: soft back-halo + drop silhouette (separation), two-layer contact shadows
  under shoes, rim light (sun/window side), extra cel shadow (chin/cheek/ear/under-cap),
  clothing folds + stitching, hair strands, prop shadows (book/violin/glasses), sock ribs,
  shoe highlight/shadow.
- FG plane: blurred corner leaves, dark cropped foreground bushes + soft petals (outdoor);
  cropped futon edge + floor book stack (room); vignette + paper grain over whole card.

## Identity pass (2026-12-25)
- Distinct heights/silhouettes, depth backgrounds kept: Dekisugi tallest/slim/narrow oval face/side-sweep diagonal fringe/almond eyes/index-up + tucked 100 book; Shizuka mid/round face/short twin bunches + big pink bows/A-line dress/violin; Nobita shortest/huge head + huge glasses with bridge gap/straight bangs/slumped drooped shoulders/limp arms/knock-knees/cry tears.
- Proof regenerated and visually iterated (book visibility, slump, bunch length, sock/shoe joins). No Doraemon. No push.
