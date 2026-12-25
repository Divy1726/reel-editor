// Stage-two peak detailing (Divy approved 2026-12-25). Researched per show;
// unique 600x900 pure-2D cards, real show backgrounds, props normal size.
// Additive: defaults preserved, peak params layered on existing cast.
export const stageTwoPeakCards = {
 "joey": "cast/M2D/stage-two/joey.svg",
 "rachel": "cast/M2D/stage-two/rachel.svg",
 "monica": "cast/M2D/stage-two/monica.svg",
 "dekisugi": "cast/M2D/stage-two/dekisugi.svg",
 "shizuka": "cast/M2D/stage-two/shizuka.svg",
 "nobita": "cast/M2D/stage-two/nobita.svg",
 "shinchan": "cast/M2D/stage-two/shinchan.svg",
 "nene": "cast/M2D/stage-two/nene.svg",
 "ai-chan": "cast/M2D/stage-two/ai-chan.svg",
 "peter": "cast/M2D/stage-two/peter.svg",
 "lois": "cast/M2D/stage-two/lois.svg",
 "brian": "cast/M2D/stage-two/brian.svg",
 "johnny-bravo": "cast/M2D/stage-two/johnny-bravo.svg",
 "mitzi": "cast/M2D/stage-two/mitzi.svg",
 "popeye": "cast/M2D/stage-two/popeye.svg",
 "olive": "cast/M2D/stage-two/olive.svg",
 "mean-man": "cast/M2D/stage-two/mean-man.svg"
};
export const stageTwoPeakShow = {
 "joey": "friends",
 "rachel": "friends",
 "monica": "friends",
 "dekisugi": "doraemon-show",
 "shizuka": "doraemon-show",
 "nobita": "doraemon-show",
 "shinchan": "shinchan",
 "nene": "shinchan",
 "ai-chan": "shinchan",
 "peter": "family-guy",
 "lois": "family-guy",
 "brian": "family-guy",
 "johnny-bravo": "johnny-bravo",
 "mitzi": "johnny-bravo",
 "popeye": "popeye",
 "olive": "popeye",
 "mean-man": "popeye"
};
export const stageTwoPeakParams = {
 "doraemon-show": {
  "show": "doraemon-show",
  "cast_exact": [
   "dekisugi",
   "shizuka",
   "nobita"
  ],
  "excluded": "Doraemon character — nowhere in any card",
  "canvas": {
   "w": 600,
   "h": 900,
   "style": "pure-2d thick-outline flat-color cel-shadow"
  },
  "outline": "#2b2118",
  "characters": {
   "dekisugi": {
    "proportions": "TALLEST: head top ~100, narrow oval head 144w, slim tapered torso, long legs, side-sweep diagonal fringe, almond half-lidded eyes, index-up smart pose, book tucked under arm",
    "palette": {
     "hair": "#26221f",
     "skin": "#ffd9b0",
     "shirt": "#8fd8f2",
     "shorts": "#3d5a80",
     "shoes": "#2e9be6",
     "book": "#1d4e9e"
    },
    "face": "calm smart oval eyes, highlights, gentle brows, confident smile, NO glasses",
    "hair": "neat side-swept, pointed cowlick flick, strand lines",
    "body": "upright torso, shoulder caps, arms bent to chest",
    "outfit": "light-blue collared shirt, slate shorts, white socks, blue lace sneakers",
    "prop": "thick navy book to chest, cream page block, red 100 on cover, fingers gripping edge + supporting hand",
    "signature_animation": "smart nod: head dips 4deg, blink, book locked to chest, sparkle at hair flick",
    "bg": "school: classroom building window grid + clock, school gate + nameplate pillar, pole/wires, tree",
    "bg_anchors": {
     "classroom": [
      0,
      238,
      228,
      630
     ],
     "gate_pillar": [
      420,
      368,
      470,
      742
     ],
     "pole": [
      548,
      110
     ],
     "ground_y": 742
    }
   },
   "shizuka": {
    "proportions": "MID: head top ~150, round face 172w wide low cheeks, SHORT twin bunches flaring at ear level + big pink bows outside silhouette, A-line dress wide hem",
    "palette": {
     "hair": "#6b3f24",
     "skin": "#ffd9b0",
     "dress": "#ff8fb2",
     "dress_shadow": "#ef6f97",
     "bows": "#ff5d8f",
     "shoes": "#ff6f9c",
     "violin": "#b45f24"
    },
    "face": "big sparkle brown eyes, lashes, blush, open smile",
    "hair": "brown twin pigtails, pink bows at ties, scalloped bangs, strand lines",
    "body": "puff shoulder caps, left arm up to violin neck, right arm out with bow",
    "outfit": "pink dress, white Peter-Pan collar, white chest bow, white hem band, pleats, white socks, pink Mary Janes",
    "prop": "violin under chin: figure-8 body, f-holes, bridge, 4 strings, neck, scroll, chin rest; bow stick+hair across strings; music notes",
    "signature_animation": "violin sway: torso/head sway +-3deg, bow saws, pigtails and hem lag, notes pop",
    "bg": "street: Japanese houses both sides, pole/wires, picket fence, flowering bushes, petals",
    "bg_anchors": {
     "house_left": [
      -66,
      330,
      130,
      546
     ],
     "house_right": [
      368,
      300,
      612,
      546
     ],
     "fence": [
      372,
      640,
      582,
      726
     ],
     "pole": [
      84,
      104
     ],
     "ground_y": 742
    }
   },
   "nobita": {
    "proportions": "SHORTEST/slumped: head top ~182, huge head 208w, glasses r56 with bridge gap wider than cheeks, straight flat bangs, drooped shoulders, limp arms past shorts, knock-knees, splayed shoes",
    "palette": {
     "hair": "#26221f",
     "skin": "#ffd9b0",
     "shirt": "#ffd21f",
     "shorts": "#274b9f",
     "shoes": "#e23b3b",
     "tears": "#5ec8f2"
    },
    "face": "HUGE round glasses r=60 dominating face, worried raised brows, pupils up, wavy cry mouth, tear streaks + flying tears",
    "hair": "straight black bangs, top spikes, strand lines",
    "body": "drooped shoulder caps, limp hanging arms, loose fingers",
    "outfit": "yellow polo white collar + buttons, blue shorts, white socks, red-white sneakers",
    "prop": "big round glasses",
    "signature_animation": "cry fountain: head shakes, tears arc both sides, glasses bounce/fog, shoulders heave, mouth wails",
    "bg": "Nobita room: window+curtains, study desk green lamp/books/paper, futon+pillow, bookshelf, clock, calendar, tatami",
    "bg_anchors": {
     "window": [
      392,
      140,
      568,
      356
     ],
     "desk": [
      420,
      506,
      588,
      732
     ],
     "futon": [
      4,
      646,
      228,
      762
     ],
     "bookshelf": [
      18,
      300,
      136,
      600
     ],
     "ground_y": 742
    }
   }
  }
 },
 "family-guy": {
  "background": "Griffin living room peak: wide green 3-seat sofa (cushions, rolled arms, pillows, remote) behind character, solid staircase with handrail/spindles/carpet one side, TV+stand opposite, Mount Quahog picture, window+red curtains, lamp+side table, striped wallpaper, wood floor, oval green rug; mirrored per card",
  "canvas": {
   "h": 900,
   "w": 600
  },
  "characters": {
   "brian": {
    "palette": {
     "collar": "#d92323",
     "fur": "#fbf9f2",
     "fur_shadow": "#ddd6c4",
     "glass": "#cfeef7",
     "martini": "#f2d06b",
     "nose": "#161616",
     "olive": "#5d7a2e",
     "tag": "#f2c230"
    },
    "pose": "smug martini hold: elbow down, forearm up, paw mitt cradles stem (fingertip bumps wrap front, thumb opposite, stem visible above/below), heavy lids, smirk",
    "proportions": {
     "collar": "thin curved red band y388-420 + gold tag r25",
     "ears_len": 300,
     "feet": "ovals rx66",
     "muzzle": "x278-476 y238-350 soft brick, nose (450,274)",
     "torso_w": 216,
     "martini_grip": "stem x502 visible 424-446 + 514-518, paw mitt cx500 cy470"
    },
    "signature_animation": {
     "ear_lag_ms": 120,
     "ear_swing_deg": 6,
     "glass_raise_px": 26,
     "head_tilt_back_deg": 7,
     "lid_blink_slow": true,
     "loop_ms": 1600,
     "name": "martini_sip_ear_lag",
     "olive_bob_px": 3,
     "tail_wag_deg": [
      -5,
      5
     ]
    },
    "silhouette": "upright white dog, kidney-bean torso no neck, muzzle brick protruding 3/4, floppy ears to shoulders, tail out left",
    "generator": "build_family_guy.py brian()"
   },
   "lois": {
    "palette": {
     "blouse": "#2aa198",
     "blouse_shadow": "#1d7a72",
     "earrings": "#24407a",
     "flats": "#b03072",
     "hair": "#d94f1e",
     "hair_shadow": "#b83e14",
     "lipstick": "#c2183a",
     "pants": "#cbb287",
     "skin": "#f8cfa8"
    },
    "pose": "scold re-pose: hip cocked, left elbow out + palm planted on hip fingers down, right arm raised index wag curled fingers, angry brows, open scolding mouth",
    "proportions": {
     "hair": "orange bell bob dome y50, bell sides, flip-out tips x146/454 y316, centre-dip fringe y142",
     "head_h": 276,
     "waist_w": 114,
     "leg_len": 230
    },
    "signature_animation": {
     "brow_pulse": true,
     "finger_wag_deg": [
      -8,
      8,
      -8
     ],
     "hair_flip_lag_ms": 80,
     "head_tilt_deg": [
      -3,
      3
     ],
     "hip_shift_px": 6,
     "loop_ms": 900,
     "name": "scold"
    },
    "silhouette": "tall slim hourglass, long oval face pointed chin, bell bob wider than shoulders at flip",
    "generator": "build_family_guy.py lois()"
   },
   "peter": {
    "palette": {
     "belt": "#1c1c1c",
     "buckle": "#f2c230",
     "hair": "#6b3f22",
     "pants": "#3f6b35",
     "shirt": "#ffffff",
     "shirt_shadow": "#dfe6ea",
     "shoes": "#5a3a22",
     "skin": "#f6c9a0"
    },
    "pose": "belly laugh: mouth wide open teeth+tongue, left hand up fingers splayed, right hand on gut",
    "proportions": {
     "chin_lobes": "2 compact rounded lobes x224-380 y280-366, centre notch (300,341), cleft crease 310-341 under mouth",
     "glasses": "r43 circles = eyeball r40, tiny bridge, temple arms to ears",
     "gut_w": 364,
     "gut_y": [
      300,
      688
     ],
     "head_w": 240,
     "leg_w": 48,
     "hair": "short brown flat top y50-152, side part x246, swept hairline, sideburns to y184"
    },
    "signature_animation": {
     "chin_lobe_lag_ms": 60,
     "gut_scale_x": [
      1.0,
      0.98,
      1.03,
      1.0
     ],
     "gut_scale_y": [
      1.0,
      1.04,
      0.98,
      1.0
     ],
     "head_bob_px": 8,
     "loop_ms": 600,
     "mouth_open_hold": true,
     "name": "belly_laugh_shake",
     "shoulders_shake_px": 5
    },
    "silhouette": "giant pear/teardrop gut on two thin tube legs, head merged into neck, ~4 heads tall",
    "status": "APPROVED / identity-locked - not regenerated by build_family_guy.py"
   }
  },
  "show": "Family Guy",
  "style": "pure 2D, thick outline 6px, flat colour + cel shadow, detailed Griffin living room varied per card"
 },
 "friends": {
  "background": {
   "anchors": {
    "joey": {
     "coffeeTable": [
      414,
      730
     ],
     "counter": [
      398,
      300,
      178
     ],
     "sign": [
      14,
      30
     ],
     "sofa": [
      24,
      492,
      552
     ],
     "window": [
      18,
      104,
      218,
      292
     ]
    },
    "monica": {
     "coffeeTable": [
      418,
      730
     ],
     "counter": [
      404,
      286,
      176
     ],
     "sign": [
      14,
      30
     ],
     "sofa": [
      24,
      492,
      552
     ],
     "window": [
      18,
      104,
      196,
      272
     ]
    },
    "rachel": {
     "coffeeTable": [
      22,
      730
     ],
     "counter": [
      20,
      300,
      178
     ],
     "sign": [
      374,
      30
     ],
     "sofa": [
      24,
      492,
      552
     ],
     "window": [
      364,
      104,
      218,
      292
     ]
    }
   },
   "requiredEveryCard": [
    "orange sofa",
    "coffee table with steaming mug",
    "service counter with espresso machine + menu board",
    "big dark-green window with PERK lettering",
    "brick wall",
    "CENTRAL PERK sign",
    "hanging lamps",
    "rug",
    "floor boards"
   ],
   "set": "Central Perk"
  },
  "canvas": {
   "celShadowSide": "right",
   "height": 900,
   "outline": "#211712",
   "outlineWidth": 6,
   "paperGrain": true,
   "style": "pure-2d",
   "width": 600
  },
  "characters": {
   "joey": {
    "body": "stockiest/broadest silhouette, wide jacket+arms+stance, olive-tan skin",
    "face": "Matt LeBlanc caricature: heavy tapered brows low over droopy-lidded brown almond eyes, broad nose, square jaw + flat chin, asymmetric how-you-doin smirk, jaw stubble, thick neck, forehead lock",
    "hair": "dark swept mass, forehead lock, sideburns, strand highlights",
    "outfit": "open worn leather jacket (lapels, zip teeth, stitching, pockets, sheen), white tee, jeans with stitching/cuffs, belt buckle, laced boots",
    "palette": {
     "boots": "#4a3220",
     "hair": "#2a1e18",
     "jacket": "#3b2e29",
     "jacketShadow": "#261c18",
     "jeans": "#31517d",
     "skin": "#eab086",
     "tee": "#f4efe4"
    },
    "prop": {
     "grip": "fingers wrapped over front, palm under",
     "layers": [
      "square bread+crust",
      "meat",
      "cheese drip",
      "tomato",
      "lettuce frill"
     ],
     "name": "deli sandwich",
     "realSizeNote": "normal hand-and-a-half sandwich, NOT oversized/plate/burger dome",
     "sizePx": [
      112,
      106
     ]
    },
    "proportions": {
     "faceShape": "square-soft jaw, broad chin",
     "headUnits": 3.8,
     "shoulderWidth": 212,
     "waistWidth": 172
    },
    "signatureAnimation": {
     "name": "how-you-doin grin + sandwich raise",
     "timingMs": {
      "browRaise": 180,
      "headTiltDeg": 6,
      "hold": 900,
      "loop": 2400,
      "sandwichRaisePx": 18
     }
    },
    "vibe": "food-proud golden retriever; Joey doesn't share food"
   },
   "monica": {
    "body": "shortest, slim athletic tapered waist, upright boss posture",
    "face": "Courteney Cox caricature: angular face widest at cheekbones, strong defined jaw, intense BLUE almond eyes, defined dark brows, straight nose, structured red lips, palest skin",
    "hair": "sleek dark centre-part, flat crown (shortest silhouette), wavy panels to chest, tucked behind one ear",
    "outfit": "red ribbed turtleneck (rib lines, fold collar) + cream chef apron (neck strap, waist ties, pocket with utensil, stitching), jeans, sneakers",
    "palette": {
     "apron": "#f2e8d5",
     "hair": "#332016",
     "hairHighlight": "#5d4030",
     "jeans": "#2c3e63",
     "skin": "#f3c6a5",
     "sneakers": "#f4efe4",
     "turtleneck": "#c1272d",
     "turtleneckShadow": "#8f1d22"
    },
    "prop": {
     "detail": [
      "3 slots",
      "metal neck",
      "highlight"
     ],
     "grip": "fingers wrapped around dark handle, thumb over",
     "name": "slotted metal spatula",
     "sizePx": [
      80,
      224
     ]
    },
    "proportions": {
     "faceShape": "defined jaw, sculpted cheekbones",
     "headUnits": 3.8,
     "shoulderWidth": 148,
     "waistWidth": 126
    },
    "signatureAnimation": {
     "name": "spatula wrist-flick conductor point",
     "timingMs": {
      "hold": 700,
      "loop": 2200,
      "motionArcs": true,
      "raise": 220,
      "wristFlickDeg": 28
     }
    },
    "vibe": "competitive perfectionist chef, I KNOW energy"
   },
   "rachel": {
    "body": "tallest, slim waist curve, long slim legs, heels, warm tan skin",
    "face": "Jennifer Aniston caricature: heart-oval face, small chin, GREEN almond eyes, soft arched light-brown brows, small nose, full natural lips",
    "hair": "The Rachel: side part, crown volume (tallest silhouette), stepped face-framing layers, choppy collarbone flip ends, dark roots + blonde ribbons",
    "outfit": "white Ralph Lauren button shirt (point collar, placket, 4 buttons, small navy pony logo, cuff buttons), navy pleated skirt, pointed heels",
    "palette": {
     "bag": "#8a5a34",
     "hair": "#a97c46",
     "hairHighlight": "#e3c188",
     "hairRoot": "#7d5a30",
     "heels": "#211712",
     "shirt": "#faf6ec",
     "skin": "#f0c09a",
     "skirt": "#26355c"
    },
    "prop": {
     "carry": "twin straps on forearm",
     "detail": [
      "flap",
      "gold clasp",
      "gold rings",
      "stitching",
      "side gusset shadow"
     ],
     "name": "structured handbag",
     "sizePx": [
      150,
      124
     ]
    },
    "proportions": {
     "faceShape": "oval, soft pointed chin",
     "headUnits": 3.8,
     "shoulderWidth": 150,
     "waistWidth": 128
    },
    "signatureAnimation": {
     "name": "hair flip",
     "timingMs": {
      "bagSwayDeg": 5,
      "flipArcDeg": 24,
      "hairSettle": 520,
      "handToHair": 260,
      "loop": 2800
     }
    },
    "vibe": "fashion-girl confidence, Ralph Lauren polish"
   }
  }
 },
 "johnny-bravo": {
  "canvas": {
   "height": 900,
   "style": "pure 2D, thick outline, flat colour, cel shadow, paper grain",
   "width": 600
  },
  "characters": [
   {
    "background": "Aron Beach: palm, sun, sea with waves + buoy, Aron Beach sign, cooler, beach ball, starfish, barbell + dumbbell on sand",
    "file": "johnny-bravo.svg",
    "id": "johnny-bravo",
    "identity_lock": [
     "swept pompadour taller than face: quiff crest, front-roll hairline, diagonal sweep strands, slick tapered sides, sideburns (never blocky helmet)",
     "black angular sunglasses, eyes never shown, diagonal glare",
     "square jaw, wide tooth grin, chin line",
     "tight black tee, rolled shoulder-cap sleeves high on bicep, pec + stretch folds, cel shadow right side",
     "black belt, gold buckle, comb in pocket",
     "hip-hugging blue jeans, orange stitch, cuffs, narrow legs",
     "black boots, toes out",
     "left bicep flexed up, natural tapered curled fingers pinky-to-index + thumb lock; right karate-chop blade, finger separations"
    ],
    "palette": {
     "boots": "#1c1c22",
     "hair": "#ffd21f",
     "hair_shadow": "#e79a06",
     "jeans": "#3f8fe0/#1d5fae",
     "outline": "#16120e",
     "skin": "#ffc79a/#f49b62",
     "tee": "#191920"
    },
    "proportions_px": {
     "ankle_leg_width": 34,
     "face_height": 146,
     "hair_height": 178,
     "hair_to_face_ratio": 1.22,
     "hips_jeans": 144,
     "rule": "Extreme inverted triangle. Shoulders ~3x waist/hips, toothpick legs. Never normalise toward a generic body template.",
     "shoulder_outer_deltoid_to_deltoid": 424,
     "shoulder_to_hip_ratio": 2.94,
     "shoulder_to_waist_ratio": 3.03,
     "waist": 140
    },
    "signature_animation": [
     {
      "desc": "Whip-crack snap into flex: chest out, butt out, bicep scales 1.0->1.18 in 4 frames, hold, sparkle. Grunt 'Hyah!'",
      "name": "flex_pop"
     },
     {
      "desc": "Pose-to-pose chop chain: blade hand chops down-right, motion arcs, torso twists, pompadour stays rigid (hair never flops).",
      "name": "karate_chop"
     },
     {
      "desc": "Comb from pocket, one slick through pompadour, tooth grin, shades glare sweep.",
      "name": "comb_slick"
     },
     {
      "desc": "Tiny legs strut under immovable massive torso; shoulders sway, waist stays locked narrow.",
      "name": "hey_baby_strut"
     }
    ]
   },
   {
    "background": "Aron City Gym: arched mirror with reflected palm/sea, dumbbell rack, barbell rack, kettlebell, bench + towel, water bottle, FLEX poster, window to sea/palm, hanging lamps, wood floor, purple mat",
    "canon_note": "Canon spelling Mitzy, 'The Johnny Bravo Affair' cat burglar. Evening look used; alt look = black catsuit + blue gloves + blue utility belt.",
    "file": "mitzi.svg",
    "id": "mitzi",
    "identity_lock": [
     "bronze skin",
     "reddish-brown mid-back hair covering her right eye (viewer left), tossed strand to raised hand",
     "visible eye rolled up, heavy lashes, purple eyeshadow, arched brow",
     "pink lipstick smirk, beauty mark, gold hoop earring",
     "long strapless purple dress, sweetheart neckline, waist sash + zirconium gem, slit showing leg",
     "purple opera gloves, fingered hands: one hair-toss, one hand-on-hip",
     "purple heels, gem necklace"
    ],
    "palette": {
     "dress": "#6d239e/#9b4dca",
     "dress_shadow": "#3d0a5c",
     "hair": "#7c2d16/#a44a24",
     "lipstick": "#f25c8a",
     "outline": "#16120e",
     "skin_bronze": "#d18a52/#a85a2e"
    },
    "proportions_px": {
     "bust": 164,
     "hair_mass_height": 384,
     "hips_dress": 208,
     "rule": "Curvaceous hourglass, narrow cinched waist with sash, hip flare. Never Johnny's triangle, never generic straight column.",
     "shoulder_dress_top": 164,
     "waist": 96,
     "waist_to_hip_ratio": 0.46
    },
    "signature_animation": [
     {
      "desc": "Visible pupil rolls up-side under heavy lashes, brow arches, head tilts away. 8 frames, hold unimpressed.",
      "name": "eye_roll"
     },
     {
      "desc": "Gloved hand flicks hair strand in an arc, hair mass waves with follow-through, sparkle, 'hmph'.",
      "name": "hair_toss"
     },
     {
      "desc": "Hip cocks out, hand plants on hip, weight shift, chin up. The rejection beat after Johnny's flex.",
      "name": "hand_on_hip_reject"
     },
     {
      "desc": "Slit leg steps out first, dress folds sway, gem glints (alt catsuit variant uses same timing).",
      "name": "cat_burglar_slink"
     }
    ]
   }
  ],
  "pairing_beat": "Johnny flex_pop + karate_chop toward Mitzi -> Mitzi eye_roll + hair_toss + hand_on_hip_reject. Comedy is silhouette contrast: his 3:1 triangle vs her hourglass.",
  "show": "Johnny Bravo",
  "status": "local peak redraw, render-verified, DO NOT PUSH",
  "verification": "Rendered with ffmpeg (librsvg) to PNG and visually inspected; iterated 3 rounds (hair wedge, fist/chop hands, background visibility, Mitzi waist/hip hand/heels)."
 },
 "popeye": {
  "background_rule": "dock/ship only per card, no generic plant/picture; varied: tug (popeye), sailboat+anchor sail (olive), mast+anchor sail+rigging (mean-man)",
  "canvas": {
   "format": "svg",
   "height": 900,
   "render": "ffmpeg -i <name>.svg <name>.png",
   "width": 600
  },
  "characters": {
   "mean-man": {
    "file": "mean-man.svg",
    "palette": {
     "boots": "#8a4a1c",
     "buckle": "#ffcf3f",
     "hair_beard": "#0d0d10",
     "jeans": "#175a9e",
     "shirt": "#14161a",
     "skin": "#f4b183"
    },
    "proportions": {
     "chest_width_px": 392,
     "fist_width_px": 130,
     "heads_tall": 3.0,
     "neck_vs_head": "neck 204px (198-402, traps to 182-418) vs head 112px (244-356); beard 124px narrower than neck",
     "silhouette": "bull: huge chest/arms, short legs"
    },
    "signature": [
     "neck wider than head, bull traps",
     "V angry brows, glaring eyes",
     "wide textured black beard, gritted teeth",
     "massive fists",
     "stomping boot sole to viewer, cracked planks"
    ],
    "signature_animation": {
     "beats": [
      "raise stomping boot, body coil",
      "slam down, plank crack lines pop",
      "camera/dock shake 6px decay",
      "beard + chest jiggle",
      "steam puffs, brows press lower"
     ],
     "easing": "anticipation slow, slam fast, shake decay",
     "name": "stomp shake",
     "timing_ms": 700
    }
   },
   "olive": {
    "file": "olive.svg",
    "palette": {
     "collar": "#fff6df",
     "hair_bun": "#111111",
     "hem": "#c9a227",
     "shoes": "#17181c",
     "skin": "#f8cdb0",
     "skirt": "#17181c",
     "top": "#e01e2b"
    },
    "proportions": {
     "heads_tall": 4.2,
     "limb_width_px": 17,
     "shoe_length_px": 150,
     "silhouette": "tall-thin noodle, narrow waist",
     "skirt_width_px": 140
    },
    "signature": [
     "black bun + pin",
     "long pointed nose",
     "half-lid swoon eyes + lashes, O mouth",
     "noodle S-curve arms",
     "oversized black heeled shoes"
    ],
    "signature_animation": {
     "beats": [
      "whole body sway +-4deg from ankles",
      "waving noodle arm lag/follow-through",
      "bun bounce delayed",
      "skirt hem wave",
      "eyelid flutter, O mouth pulse"
     ],
     "easing": "sine sway, overlapping action",
     "name": "swoon sway",
     "timing_ms": 1600
    }
   },
   "popeye": {
    "file": "popeye.svg",
    "palette": {
     "anchor_tattoo": "#14508c",
     "buttons_buckle": "#ffcf3f",
     "cap_shirt": "#15181d",
     "collar": "#c81f2e",
     "pants": "#1673c8",
     "shoes": "#9a551f",
     "skin": "#f6b98a",
     "spinach_can": "#1e9e4a"
    },
    "proportions": {
     "forearm_to_upper_arm": "3:1",
     "forearm_width_px": 175,
     "head_width_px": 184,
     "heads_tall": 2.6,
     "silhouette": "squat wide stance, bowed legs"
    },
    "signature": [
     "squint one eye / popped other",
     "cleft chin grin teeth",
     "corncob pipe + smoke curl",
     "anchor tattoos both forearms",
     "open spinach can squeezed, SPINACH label"
    ],
    "signature_animation": {
     "beats": [
      "squeeze can, lid pops",
      "spinach mound bounce",
      "forearms scale 1.0->1.18 with overshoot",
      "anchor tattoos stretch",
      "pipe smoke puff + squint tighten",
      "chest pop, grin widen"
     ],
     "easing": "back-out overshoot, squash-and-stretch",
     "name": "spinach muscle pop",
     "timing_ms": 900
    }
   }
  },
  "group": "popeye",
  "identity_lock": "~/workspace/imagine_media/media-generation-pure-2d-absurd-hand-drawn-cart-0-3d144620-c31e-446c-88f3-027bf5d089b8.webp",
  "proof": "popeye-proof.png (1800x900 strip, ffmpeg-rendered PNGs)",
  "pushed": false,
  "shared_style": {
   "cel_shadow": "offset darker tone per form",
   "dock": "#d98e3f",
   "outline": "#1a120b",
   "outline_px": "5-7",
   "sea": "#1d6f8e",
   "sky": [
    "#57b8b2",
    "#f9d976",
    "#f7b267"
   ]
  },
  "depth_detail_pass": {
   "date": "2026-12-25",
   "pushed": false,
   "layers": "BG hills/town chimneys+lit windows/palm, sun glow, cloud cel shade; MG textured barrel/crate/bollard/rope (shadow side, highlight, grain, nails); FG cropped bucket+fish / 3D crate / sack corners",
   "water": "sun glitter column, harbour-house + hull wavy reflections, foam at dock edge",
   "dock": "alternating plank tone bands, wood grain strokes, seams/cracks/nails, light pool + edge shade",
   "characters": "cel shadow + warm rim light, clothing folds/creases/cuff stitch, hair+beard strands, face depth (brow/cheek/nose/chin/neck shadow), knuckle light, shoe shine; Popeye forearms/anchors/spinach can+label preserved untouched",
   "finish": "feTurbulence paper grain + speckles/fibres, warm wash, vignette, blurred cast+contact shadow, warm backlight halo for separation",
   "render": "python3 build_popeye.py; ffmpeg -i <name>.svg <name>.png; hstack -> popeye-proof.png (1800x900)",
   "defects": [
    "still flat vector forms vs approved painterly rendering (grain/cel added, forms unchanged)",
    "Popeye peeled spinach lid reads as grey blob on shoulder",
    "Mean beard strands still slightly rain-like; chest fold lines faintly gridded",
    "Olive sleeve crease ticks read as small red scratches; FG sack reads vase-like",
    "contact shadow under Popeye/Mean partly hidden by FG props + label; faint halo arc still visible in sky"
   ]
  },
  "identity_pass": {
   "date": "2026-12-25",
   "pushed": false,
   "scope": "Popeye/Olive/Mean man only, depth layers kept",
   "popeye": "wide squat head, flat sailor cap, squint-shut > eye vs popped eye, protruding cleft chin under grin, corncob pipe, thin upper arms vs huge tapered forearms, bigger anchors, spinach leaves + peeled lid disc, bowed legs",
   "olive": "thinner noodle arms/legs/waist/skirt, separated slender fingers, bigger bun, slim long pointed nose",
   "mean-man": "head narrowed to 112px, bull neck 204px visible both sides of narrower beard, shirt trap wedges, smaller heavy-lid glaring eyes",
   "iterations": 3,
   "render": "python3 build_popeye.py; ffmpeg svg->png; hstack popeye-proof.png; visually read each iteration",
   "defects": [
    "forearms still oval-leaning though tapered/anchored",
    "cleft chin modest at proof scale",
    "beard strands still slightly vertical/rain-like",
    "flat vector vs painterly approved"
   ]
  }
 },
 "shinchan": {
  "canvas": {
   "height": 900,
   "viewBox": "0 0 600 900",
   "width": 600
  },
  "characters": {
   "ai-chan": {
    "background": "Suotome mansion in Kasukabe: SUOTOME plaque, columns with gold capitals, arched windows, gold gate, rose hedges, black limousine, red-carpet path",
    "file": "ai-chan.svg",
    "identity": "Ai Suotome (Ai-chan) — waist blonde waves, huge red bow, rich-girl laugh",
    "palette": {
     "bow": "#E7263A",
     "dress": "#FF9EC7",
     "dressShadow": "#E56AA0",
     "eyes": "#2E7FC2",
     "hair": "#FFD93B",
     "hairShadow": "#E8A90E",
     "lace": "#FFF3F8",
     "shoes": "#D7261E",
     "skin": "#FFE3C2"
    },
    "pose": "crossed-leg elegant step, left fingered hand near laughing mouth, right hand flipping hair curl, sparkles + rose petals",
    "proportions": {
     "hairMass": "wider than body, waves to y=716 (waist/hip), separate hair-flip curl arc right",
     "headHeightPx": 276,
     "headToBody": "approx 1:1.7, narrow oval, soft pointed chin",
     "headWidthPx": 188
    },
    "signatureAnimation": [
     {
      "loop": false,
      "motion": "right hand + hair curl arc sweep rotate -18deg..+10deg, dashed arc trail fades, sparkles pop staggered 90ms",
      "name": "hair flip",
      "timingMs": 900
     },
     {
      "loop": true,
      "motion": "head tilt back 3deg, shoulders bounce 4px x3, hand near mouth trembles 2px, mouth open scaleY 1.0..1.12",
      "name": "rich laugh",
      "timingMs": 720
     },
     {
      "loop": true,
      "motion": "rose petals fall 60px with sway rotate +-24deg",
      "name": "petal drift",
      "timingMs": 2400
     }
    ]
   },
   "nene": {
    "background": "Futaba Kindergarten: FUTABA roof sign, sunflower emblem, classroom windows with curtains, door, picket fence, red slide + ladder, sandbox, balls, trees",
    "file": "nene.svg",
    "identity": "Nene Sakurada — auburn twin puffs, angry half-lid eyes, rabbit plush punching bag",
    "outfitNote": "yellow top / pink skirt per task spec; approved reference shows pink top / yellow skirt — flagged in BRIEF.md",
    "palette": {
     "hair": "#C65A1E",
     "hairShadow": "#96400F",
     "rabbit": "#FFFDF7",
     "rabbitInnerEar": "#FFB7D5",
     "shoes": "#D7261E",
     "skin": "#FFD9B3",
     "skirt": "#FF6FA5",
     "skirtShadow": "#D94F83",
     "top": "#FFD93B"
    },
    "pose": "feet planted apart, rabbit plush squeezed front-centre, left hand gripping, right fist punching rabbit cheek with impact star, anger vein at temple",
    "proportions": {
     "hair": "bob + jagged bangs + twin side puffs with red bobbles, right puff flying up",
     "headHeightPx": 282,
     "headToBody": "approx 1:1.5, squarer jaw than Shinchan",
     "headWidthPx": 242
    },
    "signatureAnimation": [
     {
      "loop": true,
      "motion": "right fist drives 18px into rabbit cheek on beat, rabbit head squash scaleX 1.0..0.92, impact star scale 0.6..1.15, ears lag-flop 120ms",
      "name": "rabbit punch",
      "timingMs": 560
     },
     {
      "loop": true,
      "motion": "whole body translateX jitter +-2px, anger vein pulse scale 1.0..1.25",
      "name": "anger tremble",
      "timingMs": 140
     },
     {
      "loop": true,
      "motion": "puffs rotate +-6deg opposite phase",
      "name": "pigtail bounce",
      "timingMs": 560
     }
    ]
   },
   "shinchan": {
    "background": "Kasukabe street: Nohara two-storey house (NOHARA plate, windows, door, AC, laundry), block wall + hedge, utility poles + wires, KASUKABE street sign, road, cone, bucket",
    "file": "shinchan.svg",
    "identity": "Shinnosuke Nohara — potato head, massive cheeks, caterpillar brows",
    "palette": {
     "hairBrows": "#17120F",
     "shoes": "#F04E23",
     "shorts": "#FFE135",
     "shortsShadow": "#E8B90E",
     "skin": "#FFD2A1",
     "skinShadow": "#F0A868",
     "socks": "#FFFDF4",
     "tee": "#ED1C24",
     "teeShadow": "#B80F18"
    },
    "pose": "clothed butt-dance-ready: hands gripping hips, elbows out, hips cocked, knees bent opposite, dashed hip-sway motion arcs",
    "proportions": {
     "cheekBulge": "widest at y=330-400, flat wide chin",
     "headHeightPx": 306,
     "headToBody": "approx 1:1.35, chubby 5yo",
     "headWidthPx": 348,
     "neck": "none visible, head sits on tee collar"
    },
    "signatureAnimation": [
     {
      "loop": true,
      "motion": "hips translateX -14px..+14px, torso rotate -4deg..+4deg around (300,620), knees counter-bend, head bob 6px lagging 80ms",
      "name": "buri-buri hip sway",
      "timingMs": 480
     },
     {
      "loop": true,
      "motion": "brows translateY alternate -5px/+3px, grin scaleX 1.0..1.04",
      "name": "brow waggle",
      "timingMs": 960
     },
     {
      "loop": true,
      "motion": "cheek ellipses scale 1.0..1.08 synced to hip hit",
      "name": "cheek squash",
      "timingMs": 480
     }
    ]
   }
  },
  "depthPass": {
   "character": "second cel tone, rim light, hair strands+sheen, clothing folds+stitch hems, face core shade/brow-eye AO/blush hatch/ear depth, shoe gloss, rabbit fur/stitch/hand AO",
   "iterations": 3,
   "layers": "BG atmospheric haze+hills/far rooftops+birds -> MG textured place+props+cast shadows -> under-character contact/cast shadow+light rays -> character -> cel/rim/AO detail -> FG blurred framing (leaves, hedge/rose/picket corners, grass/flowers, petals) -> paper finish (weave+fibre+grain+halftone shade+warm wash+vignette)",
   "lighting": "Shinchan sun top-right (rim right, cast left); Nene/Ai sun top-left (rim left, cast right); sun glow + faint rays; AO under chin/collar/arms/skirt/hands",
   "places": "Kasukabe: siding/roof tiles/curtains/mailbox/pots/hedge+wall/manhole/drain/cracks; Futaba: bunting/shoe cubbies/notice board/flower bed/stepping stones/sand toys/fence shadow stripes; Suotome: stone joints/marble steps/lamps/topiary/carpet pattern/gate shadows/limo shadow+reflection",
   "pushed": false
  },
  "render": {
   "gitEdited": false,
   "iterations": 6,
   "proof": "shinchan-proof.png (1800x900 hstack)",
   "pushed": false,
   "tool": "ffmpeg librsvg"
  },
  "set": "stage-two-peak/shinchan",
  "style": {
   "antiTemplate": "unique head geometry, eyes, mouth, body and pose per character; no shared body path",
   "fill": "flat colour + one cel-shadow shape per major form",
   "grain": "26px dot pattern overlay, black 4-5% / white 14%",
   "outline": "#2B1A12",
   "outlineWidthPx": [
    3.5,
    6
   ],
   "reference": "~/workspace/imagine_media/media-generation-pure-2d-absurd-hand-drawn-cart-0-74289d23-0cc0-4d96-9d94-1d2b5fc77e67.webp"
  }
 }
};
export function peakFor(id) {
  for (const show of Object.values(stageTwoPeakParams)) {
    const chars = show && show.characters;
    if (Array.isArray(chars)) { const hit = chars.find((c) => c.id === id); if (hit) return { show, character: hit, card: stageTwoPeakCards[id] }; }
    else if (chars && chars[id]) return { show, character: chars[id], card: stageTwoPeakCards[id] };
  }
  return { show: null, character: null, card: stageTwoPeakCards[id] || null };
}
