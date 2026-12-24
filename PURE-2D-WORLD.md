# Pure-2D World — preloaded, additive

Focus: pure 2D only. Nothing existing deleted or changed in behaviour;
`performancePose` gains one additive field (`pure2d`), opt out per shot
with `shot.pure2d = false`. Core cast full absurd; political/adult rubber
channels damped ×0.28, never childish. New characters and places auto-wire.

## Character layer (`src/pure2d/`)
- `locomotion.js` — walk/side-step/enter/exit/slide/hop/run, smear legs,
  planted feet (no skating), bob, arm swing, parallax speeds, turn flip.
- `contact.js` — hand-hold clasp solve, hug silhouette, push recoil,
  prop pass, shoulder tap, contact shadows.
- `turnaround.js` — front/¾/side/back sheets for any character params,
  continuous view interpolation, head-leads turn.
- `clothHair.js` — braid/jacket/skirt/dupatta/hair, seek-safe closed form.
- `faceDepth.js` — cheek, nose scrunch, asymmetric lip, eyelid, pupil.
- `voiceDrive.js` — gesture size from the actual voice take envelope.
- `emotionArcs.js` — suppress → explode → recover, memory across shots.
- `crowd.js` — reacting background silhouettes, staggered ripple.
- `evidence.js` — phone text (exact words), map route, photo insert specs.
- `effects.js` — impact frames, speed lines, emotion weather (flames, rain
  cloud, flowers, sparkles, darkness, hearts), chibi inset, thought bubble,
  flashback frame, split-screen duet, cartoon SFX words, transitions.
- `presets.js` — 47 named animation/expression presets, composable.
- `consume.js` — edit/SFX/color/background/camera cues → compile plan.
- `taste.js` — approve/reject learning, weighted preset/gesture picks.
- `abHarness.js` — blind old-vs-new A/B, 8/10 ship gate.

## Open-world places (`places.js`, `placeRender.js`)
68 preloaded detailed 2D places, 14 categories: city street, market, mall,
metro, airport, railway, bus stop, park, garden, beach shack, rooftop,
balcony, kitchen, bathroom mirror, bedroom, living room, office cabin,
meeting room, classroom, college corridor, library aisle, cafe counter,
restaurant, dhaba, tea stall, club, concert, wedding hall, mandir, mosque
exterior, church, hospital corridor, gym, salon, barber, auto rickshaw, car
interior, bike ride, train compartment, flight cabin, village, farm,
mountain, riverbank, waterfall, desert, snow, rain street, night bazaar,
mela, cricket ground, stadium, cinema, gaming room, studio, courtroom,
police station exterior, press conference, parliament hall, palace, fort,
haveli, apartment corridor, lift, staircase, terrace party, poolside,
yacht deck.
Each: FG/MG/BG layers (1,372 elements), prop anchors, floor line, safe
acting area, day/evening/night palettes, ambient life, weather variants,
parallax scroll for walk scenes, connected-place transitions (267 links).
Religious places exterior-only and respectful. `getPlace("cafe")` fuzzy;
`registerPlace()` auto-wires new places; `drawPlace(ctx, ...)` renders the
M2D look (thick ink, flat colour, cel shadow, paper grain).

## Tests
`node tests/pure2d/locomotion.test.mjs`
`node tests/pure2d/effects.test.mjs`
`node --test tests/pure2d/places.test.mjs` (7/7)
Existing repo code was not executed here; run `npm test` + renders on the
production PC before merging PR #2.
