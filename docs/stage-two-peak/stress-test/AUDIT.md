# ReelForge prop-contact stress test — audit

Date: 2026-12-25 ~12:02 IST. Snapshot only: all six show generators were being
edited live during the test (mtimes 06:30–06:32 UTC), so NO generator/repo file
was touched. Fixes are in this folder for parent to merge. No commit/push.

## Coverage
- Cast: 23 (17 stage-two exact list + core six Clay Boy/Girl, Arlo, Nia, Kian, Mira)
- Scenarios: 22 (Divy's 17 + phone-look/selfie, glasses/hair-touch, eat-drink tilt,
  place-swap background, two-character contact — found by me, not asked one by one)
- Matrix: 506 cells in matrix.csv / matrix.json
- Result today: **0 PASS / 138 WARN / 138 FAIL / 230 UNSUPPORTED**
- Sheets: sheet1 replica CURRENT, sheet2 replica FIXED, sheet3 all-23 real cards,
  sheet4 head/hands crop, sheet5 prop-zone crop. All visually audited by me.

## Measured universal failures (replica = rig.js/poses.js/engine.js coordinates)
1. **Identical skeleton for all 23.** Character JSON proportions carry only style
   strings; buildDefaultRig branches only on family=political-adult. Peter, Lois,
   Olive, Johnny, Brian, kids, core — all headR150/torso230/leg210/arm255.
   Johnny card shoulders 424px vs rig ±117; Peter belly half-width ~150 vs walk
   hand x=64 (hands inside belly/torso).
2. **Phone-ear: 58px gap** phone edge to ear, centre 106px away. Hand target is a
   fixed arm-unit constant, never solved to the ear. Ear part z38 sits BEHIND
   head z40 and hair z60; no ear anchor is even exported.
3. **Coffee-sip: mug rim 160px from mouth** (centre 195px) — mug floats beside
   cheek. Same fixed-target cause. PROPS.offset is dead data: engine.js reads
   only rotation.
4. **One prop part, 90x160, parented to right hand, z70 above hand z67** — every
   prop is phone-sized (coffee mug = phone) and always pasted OVER fingers, so
   grip wrap is impossible. No left-hand prop, no two-hand props.
5. **PROPS has only phone/coffee/laptop/map.** Book, violin+bow, sandwich,
   spatula, handbag, rabbit, martini, spinach, comb, pipe: unsupported in engine
   even where the static card draws them well.
6. **Left arm z15–17 behind torso z20** — any left-hand contact in front of body
   is occluded (violin neck hand, book left hand, rabbit left hand).
7. **Sit-sofa FAIL:** hipsY=150 fixed for all leg lengths, no seat-height anchor,
   feet float/penetrate, shin-bend sign wrong for sitting.
8. **Hug FAIL:** arms out sideways in air; no partner shoulder/back contact, no
   height-mismatch solve (kid–adult, Brian–human). No inter-character contact
   solver at all (handshake, hand-on-shoulder, push, carry).
9. **No flex pose** (Johnny/Popeye signature), no cry pose (tears overlay only,
   origin is overlayFx not eye anchors), scold = forward point only (Lois native
   is finger-up), no hair-toss/glasses-push/comb (Mitzi/Nobita/Johnny signatures).
10. **Walk-carry WARN:** hand x fixed ±0.25 inside wide bodies, no foot-plant,
    prop swings unstably with hand.
11. **Place-swap WARN:** engine has cafe/home/beach/bedroom/club/library/office/
    street x3, but no show sets (Central Perk, dock, gym, school, Kasukabe);
    floor line exists per set but character scale/seat anchors not re-solved.
    Core-six preview cards are plain cream — no detailed background at all.
12. **Brian special:** muzzle mouth, floppy top-side ear, paw not hand, tail
    missing from rig. Every human anchor is wrong for him.
13. **Hair-over-ear cast** (Rachel, Monica, Lois, Mitzi, Ai-chan, Nene, Shizuka,
    Clay Girl, Mira): phone/hand at ear needs hair-tuck layer swap, else phone
    floats over hair mass. Lois earring hangs below bob = ear anchor conflict.
14. **Chin/mouth collisions:** mouth part h=0.72*headR reaches past chin;
    Popeye pipe already in mouth corner (sip props collide), Mean-Man beard over
    mouth edge, Olive long nose crosses sip path, Peter cleft double chin.

## Real-card visual audit (snapshot, generators still moving)
Good native grips: Joey sandwich fingers front/under, normal size; Monica
spatula handle wrap; Dekisugi book fingers on front edge; Nene rabbit two-hand
squeeze; Popeye spinach two-hand can grip between forearms; Mira phone two-hand;
Rachel handbag fingers over handle (bag at hip, strap short).
Defects on cards:
- Shizuka violin body at chest/shoulder, **chin not on chin-rest**; bow crosses
  near face/hair; bow-hand grip weak.
- Brian martini rim at snout, paw low on stem — sip read ok, stem grip weak.
- Ai-chan fist-to-mouth fingers merged; Mitzi glove fingers merged on hip.
- Peter stub arms, hand-on-belly; Johnny flex good but hair flat-top block.
- Monica hair stringy over ears/shoulders, face long; Rachel outfit reads
  school-uniform-ish despite adult shirt.
- Core six plain background; ears prominent (phone anchor must sit on ear, not hair).

## Fix delivered here (re-render loop)
- prop-contact-anchors.json — per-character ear/mouth/chin/body-width/hand-type
  anchors for all 23 + per-prop size/grip/contact + global rig fixes.
- poses-prop-contact.patch.js — drop-in HANDS/PROPS/POSES additions with
  contact-solving contract for engine.js (apply offset, anchor-solve hand
  target, propBack/fingerWrap z-split, propL, seat/partner anchors).
- sheet2 replica FIXED: phone overlaps ear (gap -27px = contact), mug rim 21px
  from mouth centre (rim at lip edge), per-prop mug size. Geometry loop clean.
- Honest ceiling: replica proves anchor math only. Real proof needs engine
  changes applied + per-character numeric proportions in JSON + rendered reels
  per character; static SVG cards cannot prove animation contact. Brian paw,
  Popeye forearm, Peter belly, Johnny shoulders each need their anchor row
  verified on render, not assumed.

## Conflicts / coordination
- friends/generate.py, doraemon-show/make.py, johnny-bravo/build_svg.py,
  family-guy/depth_detail_pass.py, popeye/build_popeye.py,
  shinchan/build_shinchan.py all modified 06:30–06:32 UTC during test.
- Therefore zero edits to show generators or reel-editor-latest; all output in
  stage-two-peak/stress-test/. Parent merges patch + pushes.
- Card findings may already be fixed by those teams after snapshot time.
