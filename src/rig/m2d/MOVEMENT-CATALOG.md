# ReelForge 2D Movement Catalog — Clay pair movement language

Studied frame by frame from `TYP-2D-Cafe-Test.mp4` (8.000s, 720x1280, 24fps,
192 frames; frames extracted at 24fps, contact sheets at 8fps + 12fps, key
transitions at 24fps, per-frame motion magnitude measured) and the identity
sheet `CLAY-PAIR-SOURCE-OF-TRUTH.webp`. Implemented in
`src/movement/primitives.js` (68 primitives) + `src/movement/presets.js`
(20 composed beats). Demo: `demo/movement.html`. Tests:
`node tests/movement.test.mjs`.

## The clip, beat by beat (what Divy approved as "perfect — found my taste")

- 0.00-1.67s WIDE. Boy points at Girl, grin/O-mouth talk cycle, gaze locked.
  Girl arms crossed, half lids, smirk: total freeze except breath/blink.
- 1.67-2.12s camera push-in (f40-51, 458ms) + Boy lean-in. Not a character
  move; engine equivalent is lean-in + gaze-lock, camera stays director's.
- 2.12-4.58s MEDIUM. Point held the whole time; acting is mouth cycle
  (grin teeth 2.12-2.25s, O-mouth 2.38s, shout 2.50s), head bob/tilt,
  Girl slow blink 2.54-2.75s. Quietest hold f101-108 (4.21-4.50s):
  frame diff <0.7 = near-frozen readable pose, ~333ms.
- 4.58-4.92s LAUGH. Dip f110-112, eye squeeze + squash f114 (4.75s),
  point retracts with arm smear, knees bend.
- 4.88-6.33s BOAST. Both thumbs to self, chest puff, chin up, grin;
  smug closed-eye savor 5.50-5.88s; Girl slow blink 5.00-5.17s, still crossed.
- 6.38-6.54s WIND-UP. Girl brow slam f153-155, mouth flatline, uncross,
  crouch squeeze f156-157 (height -12%, eyes shut, waist fists): 167ms
  anticipation dip.
- 6.54-6.67s EXPLOSION. f157->158 (1 frame, 42ms): eyes pop ~1.45x,
  mouth O, arms blur up (smear). By f160 (125ms): arms overhead, mouth
  ~0.92x head width x 0.58x head height, body stretch +8-12%.
- 6.67-8.00s SCREAM HOLD 1.33s: arms/head tremble ~3Hz, outline boil
  (frame diff 5-13 vs 0.4 in quiet holds), mouth morphs to teeth-grit
  7.88s. Boy recoils to left edge and freezes in profile 7.00-8.00s.
  Comedy = her chaos against his freeze; earlier, his chaos vs her freeze.

## Timing law (measured, then codified in TIMING)

- Anticipation dip: 83-220ms opposite the move (explosion crouch 167ms,
  laugh dip ~125ms, gesture default 110ms). Bigger dip = bigger pop.
- Snap/pop: apex arrives in 1-2 frames (42-83ms). Eye-pop is 1 frame.
  Full pose (arms+mouth+stretch) lands within 3 frames / 125ms.
- Overshoot: ~+12% past target at apex, relaxes into hold.
- Hold: readable pose held 250ms minimum; signature holds run seconds
  (unimpressed 6.3s, point 4.6s with talk bob, thumbs 1.45s, scream 1.33s).
- Settle: decaying oscillation, 1.5 cycles, 320-520ms; sustained version
  is tremble ~3Hz (scream). Follow-through: arms/hair lag body by 80-160ms.
- Expression builds: mood changes build over ~45% of beat (director.js),
  BUT pops (eye/brow/mouth) snap. Build the feeling, snap the punctuation.
- Mouth: closure snap 35ms, opening ease 75ms, lead voice by 50ms;
  grin<->O talk cycle ~2-3Hz on vocal accents.
- Blink: 70ms close / 50ms hold / 110ms open; slow blink 220/180/300ms
  is the unimpressed listener's only move; double blink = processing.
- Alive under every hold: breath 0.24Hz (inhale 40% / exhale 60%, chest
  +1.8%), weight shift two slow sines, micro head tilt, boiling line 8fps
  (125ms steps; the AI clip boils faster, engine spec stays 8).
- Smear: 1-2 frames only, when a part travels >0.9x its size per frame
  (Girl arms f158). Never face/mouth/eyes. Then a clean held drawing.
- Drawings on twos (12fps) for moves, on ones for pops/snaps, held
  drawings + boil for holds. No frozen pose >3s without alive-motion.
- Political-adult family: same timing, rubber channels (squash, mouth,
  eye scale) damped x0.45. Adult weight, not cartoon rubber.

## Amounts (measured against head size in frame)

- Eye-pop: eye height ~0.18 -> ~0.32 of head height = 1.45x, pupils shrink.
- Boy grin: mouth ~0.68x head width, corners past cheek line, teeth band.
- Girl scream: mouth ~0.92x head width, ~0.58x head height (beyond cheeks).
- Squash crouch: height -12%, width +10% (volume preserved).
- Stretch pop: height +8-12%, width narrows (scaleX = 1/scaleY).
- Head tilt: talk +-6deg, curious 13deg, smug chin-up back 7deg.
- Point: hand at partner chest height, ~0.85 arm-length reach, elbow
  noodle-bowed ~35deg below shoulder-hand line.
- Thumbs-to-self: thumbs at sternum, elbows flared out/down, chest +9%.
- Arms crossed: forearms stacked horizontal, hands grip opposite elbows.
- Arms fly up: hands above head ~1.1 arm-lengths from shoulder, spread.

## Primitives (68)

Channels: rotations rad, translations px@1000 ref height, hand offsets
arm-length units, face/mouth deltas in src/face.js + src/mouth.js units.
Duration = full envelope (anticipation+apex+hold+settle); rest=1 means
pose stays after duration (held poses), rest=0 returns to neutral.


### face (26)

| primitive | dur ms | f@24 | easing | anticip/apex/hold ms | rest | peak channels | observed |
|---|---|---|---|---|---|---|---|
| `eye-pop` | 250 | 6.0 | snap | 42/125/120 | 0 | eyeScale=0.45, eyeOpen=0.35, pupilScale=-0.4, browRaise=16 | clip 6.54-6.62s f157-158 Girl: half-lid to huge round eyes in 1 frame (42ms), held through scream |
| `eye-squint-squeeze` | 420 | 10.1 | easeOutBack | 42/182/180 | 0 | eyeOpen=-0.75, eyeSquint=0.8, browRaise=-4, mouthCorner=0.6 | clip 4.67-4.83s f112-116 Boy laugh squeeze; 6.46-6.54s f155-157 Girl pre-scream squeeze |
| `lid-half-drop` | 600 | 14.4 | easeInOutCubic | 0/200/2400 | 1 | eyeOpen=-0.42, eyeSquint=0.45, browRaise=-3, headTilt=0.06 | clip 0.00-6.33s Girl entire first act: lids at ~55% open, gaze sideways at Boy |
| `pupil-shrink` | 180 | 4.3 | snap | 0/83/300 | 0 | pupilScale=-0.45, eyeOpen=0.15 | clip 6.62s f159 Girl pupils tiny inside popped whites |
| `pupil-dilate` | 500 | 12.0 | easeOutCubic | 0/166/600 | 0 | pupilScale=0.4, eyeOpen=0.08, mouthCorner=0.5 | sheet bottom-right heart-eyes/expression row; not in clip |
| `brow-raise-pop` | 220 | 5.3 | snap | 42/125/200 | 0 | browRaise=18, browAngle=-0.08, eyeOpen=0.18 | clip 6.58s f158 Girl brows jump with eye-pop; Boy talk peaks 0.38s/3.62s |
| `brow-angry-slam` | 260 | 6.2 | snap | 42/125/500 | 1 | browAngle=0.55, browRaise=-9, eyeSquint=0.4 | clip 6.38-6.46s f153-155 Girl brows slam down/in before crouch |
| `brow-one-up` | 380 | 9.1 | easeOutBack | 0/126/900 | 1 | browRaise=7, browAngle=0.14, mouthCorner=0.35, headTilt=-0.07 | sheet Girl expression row 1 (smirk); clip Girl 0-6.3s slight asymmetry |
| `brow-sad-lift` | 700 | 16.8 | easeInOutCubic | 0/220/800 | 1 | browAngle=-0.45, browRaise=5, eyeOpen=-0.2, mouthCorner=-0.7 | sheet Boy shock/sad face row; docs sad mood |
| `blink-normal` | 230 | 5.5 | easeInOutSine | 0/83/50 | 0 | eyeOpen=-1.0 | clip Girl ~2.54-2.75s f61-66 (slow variant); Boy micro-blinks in talk holds |
| `blink-slow` | 700 | 16.8 | easeInOutSine | 0/220/180 | 0 | eyeOpen=-1.0, headTilt=0.04 | clip 5.00-5.17s f120-124 Girl slow blink during Boy thumbs boast |
| `blink-double` | 510 | 12.2 | easeInOutSine | 0/170/40 | 0 | eyeOpen=-1.0 | docs alive.js double pattern; Boy 3.75-3.88s f90-93 processing blink pair |
| `blink-squeeze` | 350 | 8.4 | snap | 0/83/160 | 0 | eyeOpen=-1.0, eyeSquint=0.6, squash=-0.05 | clip 4.75s f114 Boy laugh; 5.50-5.75s f132-138 smug closed-eye hold |
| `gaze-saccade` | 90 | 2.2 | snap | 0/69/400 | 1 | gazeX=0.75, gazeY=0.05 | clip Boy gaze locked on Girl 0-6.3s; Girl side-eye return gaze whole clip |
| `gaze-lock` | 300 | 7.2 | easeOutCubic | 0/100/1500 | 1 | gazeX=0.75, headTilt=0.05, lean=0.05 | clip 0.00-4.58s Boy point+gaze lock on Girl |
| `gaze-avert` | 450 | 10.8 | easeInOutCubic | 0/150/700 | 0 | gazeX=-0.85, gazeY=-0.25, headTilt=-0.1 | sheet Girl side glance; docs look-away-on-lies |
| `mouth-grin-stretch` | 380 | 9.1 | easeOutBack | 42/168/500 | 1 | mouthWidth=1.0, mouthJaw=0.38, mouthCorner=1.0, eyeSquint=0.3 | clip Boy grin 0.00s, 2.12-2.25s f51-54 teeth grin ~0.68x head width, corners past cheek line |
| `mouth-shout-open` | 300 | 7.2 | snap | 42/125/600 | 0 | mouthWidth=0.92, mouthJaw=1.0, headTilt=-0.08, squash=0.08 | clip Girl scream 6.62-7.88s f159-189 mouth ~0.92x head width, ~0.58x head height; Boy O-mouth 0.25s/2.50s |
| `mouth-o-pop` | 240 | 5.8 | snap | 0/83/180 | 0 | mouthWidth=0.38, mouthJaw=0.55, browRaise=10 | clip Boy 0.25s f6, 1.38s f33, 2.38s f57 round O between grins (talk cycle) |
| `mouth-smirk-slide` | 500 | 12.0 | easeInOutCubic | 0/166/1200 | 1 | mouthWidth=0.62, mouthJaw=0.08, mouthCorner=0.7, mouthAsym=0.5 | clip Girl smirk 0-6.33s; Boy smug smile 4.88-5.00s f117-120 |
| `mouth-flatline` | 320 | 7.7 | easeOutCubic | 0/106/900 | 1 | mouthWidth=0.55, mouthJaw=0.02, mouthCorner=-0.25, lipPress=0.7 | clip Girl 6.42s f154 mouth flattens before explosion; sheet Girl flat face |
| `mouth-wobble` | 900 | 21.6 | easeInOutSine | 0/220/0 | 0 | mouthWidth=0.6, mouthJaw=0.16, mouthCorner=-0.8, mouthWobble=1.0 | sheet sad/worried faces; docs wobble mouthBias |
| `jaw-drop` | 420 | 10.1 | easeOutBack | 83/223/500 | 0 | mouthJaw=0.85, mouthWidth=0.55, headY=10, eyeOpen=0.25 | clip Girl 6.58-6.67s f158-160 jaw falls as arms fly up |
| `teeth-grit` | 300 | 7.2 | snap | 42/125/700 | 1 | mouthWidth=0.85, mouthJaw=0.14, teeth=1.0, browAngle=0.4, tremble=0.4 | clip Girl 7.88s f189 scream morphs to gritted teeth; Boy teeth grin 2.25s |
| `tongue-out` | 450 | 10.8 | easeOutBack | 42/192/400 | 0 | mouthJaw=0.5, tongue=1.0, eyeSquint=0.5, headTilt=0.14 | sheet Boy expression row tongue-out face; not in clip |
| `cheek-puff` | 600 | 14.4 | easeInOutCubic | 0/200/500 | 0 | cheekScale=0.35, mouthWidth=0.3, lipPress=0.6, puff=0.3 | docs puff posture; Boy chest puff 4.88-6.25s is body variant |

- `eye-pop` — Eyes balloon past head-socket size, pupils shrink: the shock read. Snap in 1-2 frames, never ease.
- `eye-squint-squeeze` — Eyes crush to slits/arcs. Laugh, emphasis, or the wind-up before an explosion.
- `lid-half-drop` — Unimpressed lids. Slow drop (not a blink), then held for seconds; only blinks/breath move.
- `pupil-shrink` — Fear/shock pupil constriction, 1-frame snap paired with eye-pop.
- `pupil-dilate` — Love/awe dilation, slow swell opposite of pupil-shrink.
- `brow-raise-pop` — Both brows leap up: surprise/question. 2-frame snap, overshoot +12%.
- `brow-angry-slam` — Brows crash into a V in 2 frames and stay: anger locks in before body moves.
- `brow-one-up` — One brow up, one flat: smug/contempt/skepticism. Asymmetric, held.
- `brow-sad-lift` — Inner brow ends lift slowly: sadness builds, never pops.
- `blink-normal` — 70ms close / 50ms hold / 110ms open (src/alive.js). On pauses >250ms and reaction beats.
- `blink-slow` — 220/180/300ms: contempt, sleepy, unimpressed. The listener's only move in a long hold.
- `blink-double` — Two blinks ~320ms apart: surprise/processing. Repeats=2 in envelope keys.
- `blink-squeeze` — Hard shut + hold: laugh, pain, punchline emphasis.
- `gaze-saccade` — Pupils dart in ~45-90ms, head follows 150-250ms later (eyes first, always).
- `gaze-lock` — Confrontation eyeline: pupils + head + lean all commit to partner.
- `gaze-avert` — Look away up-left: lying, guilt, dismissing. Slower than saccade-to-target.
- `mouth-grin-stretch` — Enormous grin: width 1.0 = corners at/past face edge, teeth band shows. Core-six only at full size.
- `mouth-shout-open` — Jaw drops to full open, mouth wider than cheeks: shout/scream. Snap 2 frames.
- `mouth-o-pop` — Small round O: surprise/talk vowel peak. Alternates with grin at ~2-3Hz in excited talk.
- `mouth-smirk-slide` — One corner slides up sideways: smug/contempt. Asymmetry is the read.
- `mouth-flatline` — Mouth presses to a line: suppressed anger, deadpan. Precedes explosions.
- `mouth-wobble` — Trembling lip ~6Hz small amplitude: about to cry. Repeat envelope.
- `jaw-drop` — Whole jaw/head drops with mouth: disbelief. Slower than shout snap, overshoots.
- `teeth-grit` — Teeth clenched wide, jaw shut: rage/effort. Add tremble at high intensity.
- `tongue-out` — Teasing tongue, head tilt, squint. Comedy beat only.
- `cheek-puff` — Cheeks inflate: holding breath/words, suppressed laugh.

### head (10)

| primitive | dur ms | f@24 | easing | anticip/apex/hold ms | rest | peak channels | observed |
|---|---|---|---|---|---|---|---|
| `head-tilt-curious` | 550 | 13.2 | easeOutBack | 0/183/700 | 0 | headTilt=0.22, browRaise=6, gazeX=0.3 | sheet confused tilt; Boy talk tilts 0.62-0.88s +-0.1rad |
| `head-tilt-smug` | 650 | 15.6 | easeInOutCubic | 0/216/1400 | 1 | headTilt=-0.12, headY=-8, chinUp=1.0, eyeOpen=-0.3 | clip Boy 4.88-6.25s chin up, head back during thumbs boast; Girl counter-tilt |
| `head-bob-talk` | 360 | 8.6 | easeInOutSine | 0/120/0 | 0 | headY=9, headTilt=0.05, squash=-0.04 | clip Boy talk bob 0-4.58s, peaks on grin/O alternation ~2.8Hz |
| `head-shake-no` | 720 | 17.3 | easeInOutSine | 0/220/0 | 0 | headTilt=0.16, gazeX=-0.4 | docs head-shake gesture; Girl micro-shake 6.38s f153 |
| `head-nod-yes` | 640 | 15.4 | easeInOutSine | 0/213/0 | 0 | headY=14, headTilt=0.06 | docs nod gesture; Boy affirming nods in talk beats |
| `head-recoil-back` | 280 | 6.7 | snap | 0/83/350 | 0 | headY=-16, headX=-18, headTilt=-0.14, eyeOpen=0.3 | clip Boy exits/recoils left 6.62-7.00s f159-168 as Girl explodes |
| `head-lean-in` | 600 | 14.4 | easeOutCubic | 83/283/800 | 1 | headX=26, headY=6, lean=0.12, gazeX=0.6 | clip Boy leans toward Girl 1.75-2.12s push-in beat f42-51 (camera+lean) |
| `head-drop-sad` | 900 | 21.6 | easeInOutCubic | 0/220/1000 | 1 | headY=24, headTilt=0.14, slump=0.6, eyeOpen=-0.3 | sheet sad faces; docs slump |
| `head-pop-up` | 300 | 7.2 | easeOutBack | 83/183/300 | 0 | headY=-20, squash=0.1, browRaise=12 | clip Girl head snaps up 6.54-6.62s from crouch; Boy grin pops 3.62s f87 |
| `double-take` | 680 | 16.3 | snap | 0/83/220 | 0 | headTilt=0.18, gazeX=0.85, eyeScale=0.3, headX=20 | grammar from clip gaze locks; not isolated in clip |

- `head-tilt-curious` — Big curious tilt ~13deg with brow lift. Question beats.
- `head-tilt-smug` — Chin lifts, head tips back: superiority. Slow in, long hold.
- `head-bob-talk` — Talk bob synced to vocal accents: down on stressed word, up between. Repeat.
- `head-shake-no` — Side-to-side no: 3 swings, amplitude decays. Tilt+turn fake in 2D front view.
- `head-nod-yes` — Two nods, second smaller. Down-stroke faster than up (60/40).
- `head-recoil-back` — Head jerks back/up away from threat in 2-3 frames, then freeze.
- `head-lean-in` — Head+torso invade partner space: confrontation/intimacy. Anticipation dip back first.
- `head-drop-sad` — Head sinks, gaze down: defeat. Slowest head move, no overshoot.
- `head-pop-up` — Idea/startle pop: dip 83ms then stretch up past neutral, settle.
- `double-take` — Look, look away, snap back bigger: two saccades + eye-pop on second.

### hands (14)

| primitive | dur ms | f@24 | easing | anticip/apex/hold ms | rest | peak channels | observed |
|---|---|---|---|---|---|---|---|
| `point-jab` | 520 | 12.5 | snap | 110/193/650 | 1 | handRX=0.85, handRY=-0.55, armBendR=-0.35, lean=0.1, handShapeR=point | clip Boy point at Girl 0.00-4.58s held, jab peaks 0.50s/2.12s/4.00s; sheet hero pose |
| `thumbs-to-self` | 700 | 16.8 | easeOutBack | 110/330/1600 | 1 | handLX=0.42, handLY=-0.5, handRX=-0.42, handRY=-0.5, armBendL=0.55, armBendR=-0.55, puff=0.55, handShapeL=thumbs-up, handShapeR=thumbs-up | clip Boy 4.88-6.33s f117-152 both thumbs at sternum, elbows out, chest puffed |
| `arms-crossed-snap` | 480 | 11.5 | snap | 83/166/3000 | 1 | handLX=0.48, handLY=-0.45, handRX=-0.48, handRY=-0.38, armBendL=0.3, armBendR=-0.3, lean=-0.05, handShapeL=fist, handShapeR=fist | clip Girl arms crossed 0.00-6.38s (6.4s hold), forearms stacked horizontal, hands grip elbows |
| `arms-fly-up` | 340 | 8.2 | snap | 42/125/900 | 1 | handLX=-0.55, handLY=-1.75, handRX=0.55, handRY=-1.75, armBendL=-0.25, armBendR=0.25, squash=0.12, handShapeL=open, handShapeR=open | clip Girl 6.54-6.67s f157-160 arms from waist fists to above head in ~3 frames, held waving to 8.0s |
| `open-palms-present` | 650 | 15.6 | easeOutBack | 110/326/700 | 0 | handLX=-0.5, handLY=-0.55, handRX=0.5, handRY=-0.55, armBendL=-0.4, armBendR=0.4, handShapeL=open, handShapeR=open | sheet hand row open hand; Boy open hand 2.75s f66 |
| `palms-push-away` | 420 | 10.1 | snap | 83/166/400 | 0 | handLX=-0.15, handLY=-0.8, handRX=0.15, handRY=-0.8, lean=-0.14, handShapeL=open, handShapeR=open | docs push-away gesture |
| `fist-pump` | 500 | 12.0 | easeOutBack | 110/276/250 | 0 | handRX=0.35, handRY=-1.1, armBendR=0.6, squash=0.08, handShapeR=fist | Girl waist fists 6.50s f156 are loaded variant; celebration grammar |
| `finger-wag` | 760 | 18.2 | easeInOutSine | 0/220/0 | 0 | handRX=0.55, handRY=-0.85, headTilt=0.08, handShapeR=point | point-jab variant; scolding grammar |
| `hand-wave-off` | 600 | 14.4 | easeInOutSine | 83/283/200 | 0 | handRX=0.75, handRY=-0.9, headTilt=-0.1, gazeX=-0.6, handShapeR=wave | docs wave-off gesture |
| `facepalm-slap` | 380 | 9.1 | snap | 83/166/900 | 1 | handRX=-0.05, handRY=-1.25, headY=16, slump=0.35, handShapeR=facepalm | docs facepalm pose; not in clip |
| `shrug-palms` | 700 | 16.8 | easeOutBack | 83/303/600 | 0 | handLX=-0.7, handLY=-0.45, handRX=0.7, handRY=-0.45, shoulderY=-14, headTilt=0.12, handShapeL=shrug, handShapeR=shrug | docs shrug pose; sheet open-hand row |
| `noodle-arm-bend` | 500 | 12.0 | easeInOutSine | 0/166/0 | 0 | armBendL=0.7, armBendR=-0.7 | clip Boy pointing arm elbow bows ~35deg below shoulder-hand line; Girl scream arms curve outward |
| `arm-swing-followthrough` | 620 | 14.9 | easeOutElastic | 0/206/0 | 0 | armBendR=0.5, handRY=0.25, hairLag=0.4 | clip Girl scream arms wobble 6.67-8.0s; Boy arm settle after point retract 4.67s |
| `counting-fingers` | 900 | 21.6 | snap | 0/83/300 | 0 | handRX=0.4, handRY=-0.75, headY=6, handShapeR=counting | docs count gesture; listing-beat grammar |

- `point-jab` — Index point at partner chest/face height, noodle elbow bowed down. Apex on stressed word, then HOLD.
- `thumbs-to-self` — Both thumbs jab own chest: ME. Elbows flare, puff + chin-up compose the boast.
- `arms-crossed-snap` — Forearms stack across chest in 3-4 frames then freeze for seconds. Listener armor.
- `arms-fly-up` — Both arms rocket overhead, fingers spread: scream/shock/celebration. Smear on the 2 transit frames.
- `open-palms-present` — Palms up/out presenting evidence: TA-DA / look at this. Noodle elbows bow out.
- `palms-push-away` — Palms shove toward partner/camera with body recoil: stop/nope.
- `fist-pump` — Fist yanks down/up: victory. Anticipation raise, snap down.
- `finger-wag` — Point hand wags side-to-side 3x: naughty-naughty. Repeat envelope.
- `hand-wave-off` — Dismissive flick away + gaze avert: whatever, bye.
- `facepalm-slap` — Palm slaps forehead/face, head drops into it, hold. Smear 1 frame.
- `shrug-palms` — Shoulders to ears, palms up, head tilt: dunno. Shoulder rise is the read.
- `noodle-arm-bend` — Arms bend like rubber hose, no hard elbow: curvature channel for IK pole. Sign = bow direction.
- `arm-swing-followthrough` — Loose arm/hair overshoot after body stops: secondary motion, elastic settle ~1.5 cycles.
- `counting-fingers` — Fingers tick off list points, head nod per count. Step envelope.

### body (18)

| primitive | dur ms | f@24 | easing | anticip/apex/hold ms | rest | peak channels | observed |
|---|---|---|---|---|---|---|---|
| `lean-in` | 650 | 15.6 | easeOutCubic | 110/326/900 | 1 | lean=0.16, headX=22, puff=0.2 | clip Boy lean+point 0-4.58s, deepest 3.62-4.00s grin lean |
| `puff-up` | 800 | 19.2 | easeOutBack | 110/330/1800 | 1 | puff=0.65, chestScale=0.09, shoulderY=-10, headY=-8, squash=0.05 | clip Boy 4.88-6.33s chest out, shoulders back, taller during thumbs boast |
| `recoil-body` | 360 | 8.6 | snap | 0/83/500 | 0 | lean=-0.16, hipsY=-12, headX=-24, squash=-0.08, handLX=-0.4, handLY=-0.7, handRX=0.4, handRY=-0.7 | clip Boy recoils/exits left 6.62-7.00s; docs recoil gesture |
| `freeze-hold` | 2000 | 48.0 | hold | 0/220/2000 | 1 | tremble=0.06 | clip Girl unimpressed freeze 0-6.33s; Boy profile freeze 7.00-8.0s f168-191; point hold f101-108 diff<0.7 |
| `anticipation-dip` | 220 | 5.3 | easeInOutSine | 0/83/0 | 0 | squash=-0.14, hipsY=16, headY=10, lean=-0.05 | clip Girl crouch 6.38-6.54s f153-157 height -12% before explosion; Boy dip 4.58-4.67s before laugh |
| `stretch-pop` | 300 | 7.2 | snap | 42/125/250 | 0 | squash=0.22, hipsY=-14, headY=-12 | clip Girl stretch tall 6.58-6.75s f158-162 +8-12% height; Boy grin pops 3.62s |
| `landing-squash` | 420 | 10.1 | easeOutBounce | 0/140/120 | 0 | squash=-0.2, hipsY=18, armBendL=0.4, armBendR=-0.4 | Boy knees-bend squash 4.75s f114 laugh landing; docs squashFromVelocity |
| `slump-deflate` | 1100 | 26.4 | easeInOutCubic | 0/220/1200 | 1 | slump=0.8, puff=-0.35, headY=26, shoulderY=14, squash=-0.07 | sheet sad; inverse of Boy puff-up |
| `twist-turn` | 550 | 13.2 | easeInOutCubic | 83/266/500 | 1 | torsoTwist=0.28, headTilt=0.08, gazeX=0.5 | Boy turns profile-left 6.88-8.0s; Girl turns to camera 6.62s |
| `weight-shift` | 2400 | 57.6 | easeInOutSine | 0/220/0 | 0 | hipX=8, hipTilt=0.025, headTilt=0.02 | clip both sway subtly in holds; docs alive weightShift 0.37rad/s+0.113rad/s |
| `breath-idle` | 4167 | 100.0 | easeInOutSine | 0/220/0 | 0 | chestScale=0.018, shoulderY=-3.2, headY=-2.4 | docs alive breath 0.24Hz inhale40/exhale60; visible Girl chest in crossed hold |
| `boil-line` | 125 | 3.0 | hold | 0/83/0 | 0 | boil=1.0 | clip scream hold outline jitter f160-191 diff 5-13 vs quiet hold 0.4; docs 8fps boil |
| `smear-whip` | 83 | 2.0 | snap | 0/62/0 | 0 | smear=1.0, squash=0.3 | clip Girl arms blur f158 (1 frame); Boy arm morph f112-114; docs SMEAR_RULES |
| `settle-oscillation` | 520 | 12.5 | easeOutElastic | 0/173/0 | 0 | squash=0.09, headTilt=0.05, armBendR=0.35 | clip scream arm/head wobble 6.67-8.0s ~3Hz; docs followThrough 320ms overshoot 0.12 |
| `tremble` | 1000 | 24.0 | easeInOutSine | 0/220/0 | 0 | tremble=1.0, headTilt=0.03 | clip Girl scream tremble 6.75-8.0s arms/head jitter ~3Hz sustained |
| `laugh-bob` | 380 | 9.1 | easeInOutSine | 42/168/0 | 0 | headY=12, squash=-0.09, hipsY=10, eyeOpen=-0.6, mouthJaw=0.6 | clip Boy laugh 4.67-4.92s f112-118 squash+bob, eyes squeezed |
| `angry-stomp-lean` | 450 | 10.8 | snap | 110/193/600 | 1 | lean=0.2, hipsY=8, squash=-0.06, browAngle=0.5 | docs shout lean 0.2; Girl pre-explosion plant 6.50s |
| `jump-startle` | 520 | 12.5 | easeOutBack | 110/283/200 | 0 | hipsY=-34, squash=0.18, handLX=-0.5, handLY=-1.4, handRX=0.5, handRY=-1.4 | docs react-shock pose hipsY-10 scaled up; Girl explosion is grounded variant |

- `lean-in` — Torso tips toward partner ~9deg: pressure. Pair with point/gaze-lock.
- `puff-up` — Chest inflates, shoulders roll back, +5% height: pride. Build 300ms, hold seconds.
- `recoil-body` — Whole body jerks away, hands up guard. 2-3 frame snap, freeze after.
- `freeze-hold` — Held pose: NO pose change, only alive-motion (breath/blink/boil). Comedy is in the stillness vs partner chaos.
- `anticipation-dip` — Crouch/squash opposite the coming move, 110-220ms. Bigger dip = bigger pop. Never skip.
- `stretch-pop` — Volume-preserving stretch tall on pop apex, scaleX=1/scaleY. Overshoot then settle.
- `landing-squash` — Squash wide on landing/emphasis, bounce settle 1.5 cycles.
- `slump-deflate` — Air leaves: chest caves, shoulders drop, -7% height. Slow, no bounce.
- `twist-turn` — Torso twists toward/away, head leads by ~80ms, hips follow.
- `weight-shift` — Slow hip sway in holds so freeze never reads dead. Two incommensurate sines.
- `breath-idle` — Breath: chest +1.8%, shoulders/head bob. Asymmetric inhale/exhale + occasional sigh.
- `boil-line` — Outline redraw wobble on holds at 8fps (125ms steps). AI clip boils faster; engine spec stays 8.
- `smear-whip` — 1-2 frame stretch/ghost along velocity when part travels >0.9x own size/frame. Never face/mouth.
- `settle-oscillation` — Decaying wobble after apex: overshoot 12%, 1.5 cycles, ~320-520ms. Sustained = tremble.
- `tremble` — High-frequency small shake: rage/fear/effort. Amplitude scales with intensity, not decaying.
- `laugh-bob` — Repeated squash-bob per laugh syllable ~2.6Hz, eyes squeeze, head back then forward.
- `angry-stomp-lean` — Plant feet, lean in low: threat posture before shout/point.
- `jump-startle` — Whole body leaves ground, arms fly: startle. Dip, stretch airborne, landing-squash.

## Presets (20 composed beats, presets.js)

Offsets are ms relative to the vocal accent (stressed word = 0); negative
starts anticipation early so apex lands ON the accent. `presetForBeat`
maps director mood/gesture/pose + stressedWordTime to a preset.

- `boast-point` (joy/speaker) — Boy 0.00-4.58s point talk.
- `puff-up-thumbs` (smug/speaker) — Boy 4.88-6.33s thumbs boast.
- `unimpressed-hold` (contempt/listener) — Girl 0.00-6.33s crossed freeze.
- `shock-pop` (shock) — 1-frame eye/brow/jaw pop + freeze.
- `scream-explode` (shout/speaker) — Girl 6.38-8.00s full explosion.
- `recoil` (fear/listener) — Boy 6.62-8.00s recoil + profile freeze.
- `laugh-burst` (laugh) — Boy 4.58-4.92s.
- `angry-point` (anger) — brow slam + stomp lean + jab + grit.
- `smug-chin-up` (smug) — Boy 5.50-5.88s closed-eye savor.
- `sad-deflate`, `confused-head-tilt`, `love-eyes`, `talk-beat`,
  `listener-reaction`, `freeze-stare`, `double-take`, `shrug-whatever`,
  `facepalm`, `present-evidence`, `count-off` — director mood/gesture
  coverage from sheet expressions + docs grammar where clip has no example
  (marked per-primitive above; nothing extrapolated is claimed as observed).

## Honest limits

- The reference is an AI-generated morphing video, not held drawings:
  transitions morph continuously, outlines boil at up to 24fps, and the
  camera pushes in twice. Timings above are measured from frame diffs +
  visual reads and then snapped to clean animation values (42/83/110/167ms)
  for the deterministic engine; amounts are estimates vs head size (+-15%).
- Primitives marked sheet/docs were not in the 8s clip; they complete the
  vocabulary the sheet expressions and master prompt require.
- Demo characters are procedural shapes in Clay colors/proportions, not
  traced identity art (same caveat as demo/index.html).
