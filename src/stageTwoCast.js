import { identityFor } from "./pure2d/stageTwoPerformance.js";
import { peakFor, stageTwoPeakCards } from "./stageTwoPeak.js";
// Stage-two cast (Divy exact list, 17 characters, 6 shows). Pure 2D,
// universal engine auto-wire (M2D/Toon/Ink), real props normal proportion,
// signature real-show animation per character. Additive; defaults preserved.
export const stageTwoShows = ["Friends", "Doraemon", "Shinchan", "Family Guy", "Johnny Bravo", "Popeye"];
export const stageTwoCast = [
 {
  "id": "joey",
  "slug": "joey",
  "name": "Joey",
  "show": "Friends",
  "group": "Friends",
  "collection": "Friends",
  "role": "Boy",
  "kind": "adult",
  "adult": true,
  "skin": "#e8b08a",
  "hair": "#2b1a12",
  "hairStyle": "spiky",
  "top": "#31556e",
  "bottoms": "#3a4a63",
  "shoes": "#f3ead9",
  "prop": "normal sandwich",
  "signatureAnimation": "sandwich-protect + how-you-doin head tilt",
  "buildPx": 112,
  "belly": 0.25,
  "notes": "Cheerful food lover, big grin",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#31556e",
    "bottoms": "#3a4a63",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "rachel",
  "slug": "rachel",
  "name": "Rachel",
  "show": "Friends",
  "group": "Friends",
  "collection": "Friends",
  "role": "Girl",
  "kind": "adult",
  "adult": true,
  "skin": "#efb995",
  "hair": "#8a5a2e",
  "hairStyle": "layered",
  "top": "#f2ede4",
  "bottoms": "#2e2e38",
  "shoes": "#1c1c22",
  "prop": "handbag",
  "signatureAnimation": "hair flip + handbag swing",
  "buildPx": 100,
  "belly": 0.1,
  "notes": "Ralph Lauren shirt, fashion",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f2ede4",
    "bottoms": "#2e2e38",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "monica",
  "slug": "monica",
  "name": "Monica",
  "show": "Friends",
  "group": "Friends",
  "collection": "Friends",
  "role": "Girl",
  "kind": "adult",
  "adult": true,
  "skin": "#eec39e",
  "hair": "#241611",
  "hairStyle": "long-dark",
  "top": "#7a2e35",
  "bottoms": "#2c2c34",
  "shoes": "#f3ead9",
  "prop": "spatula",
  "signatureAnimation": "spatula point + competitive bounce",
  "buildPx": 102,
  "belly": 0.12,
  "notes": "Chef, neat, competitive",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#7a2e35",
    "bottoms": "#2c2c34",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "dekisugi",
  "slug": "dekisugi",
  "name": "Dekisugi",
  "show": "Doraemon",
  "group": "Doraemon",
  "collection": "Doraemon",
  "role": "Boy",
  "kind": "kid",
  "adult": false,
  "skin": "#f0c39a",
  "hair": "#1d1714",
  "hairStyle": "swept-kid",
  "top": "#7db8d9",
  "bottoms": "#315b7d",
  "shoes": "#3a7bd5",
  "prop": "book",
  "signatureAnimation": "book open + smart nod",
  "buildPx": 96,
  "belly": 0.08,
  "notes": "Smart, calm",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#7db8d9",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "shizuka",
  "slug": "shizuka",
  "name": "Shizuka",
  "show": "Doraemon",
  "group": "Doraemon",
  "collection": "Doraemon",
  "role": "Girl",
  "kind": "kid",
  "adult": false,
  "skin": "#f3c6a5",
  "hair": "#4a2a1a",
  "hairStyle": "bob-bow",
  "top": "#f2a7bb",
  "bottoms": "#e4657a",
  "shoes": "#d94f6a",
  "prop": "violin",
  "signatureAnimation": "violin bow sway",
  "buildPx": 92,
  "belly": 0.06,
  "notes": "Sweet, pink dress",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f2a7bb",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "nobita",
  "slug": "nobita",
  "name": "Nobita",
  "show": "Doraemon",
  "group": "Doraemon",
  "collection": "Doraemon",
  "role": "Boy",
  "kind": "kid",
  "adult": false,
  "skin": "#eec39e",
  "hair": "#1d1714",
  "hairStyle": "messy-kid",
  "top": "#f2c531",
  "bottoms": "#315b7d",
  "shoes": "#3a7bd5",
  "prop": "glasses",
  "signatureAnimation": "cry fountain + begging hands",
  "buildPx": 94,
  "belly": 0.12,
  "notes": "Round glasses, yellow shirt",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f2c531",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "shinchan",
  "slug": "shinchan",
  "name": "Shinchan",
  "show": "Shinchan",
  "group": "Shinchan",
  "collection": "Shinchan",
  "role": "Boy",
  "kind": "kid",
  "adult": false,
  "skin": "#f0bd93",
  "hair": "#14100c",
  "hairStyle": "shinchan",
  "top": "#d9382e",
  "bottoms": "#f2d13c",
  "shoes": "#e8e2d4",
  "prop": "none",
  "signatureAnimation": "butt dance + cheeky grin",
  "buildPx": 98,
  "belly": 0.18,
  "notes": "Red shirt yellow shorts",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#d9382e",
    "bottoms": "#f2d13c",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "nene",
  "slug": "nene",
  "name": "Nene",
  "show": "Shinchan",
  "group": "Shinchan",
  "collection": "Shinchan",
  "role": "Girl",
  "kind": "kid",
  "adult": false,
  "skin": "#f3c6a5",
  "hair": "#8a4a2a",
  "hairStyle": "twin-puffs",
  "top": "#f2c531",
  "bottoms": "#e4657a",
  "shoes": "#d94f6a",
  "prop": "rabbit plush",
  "signatureAnimation": "rabbit punch",
  "buildPx": 92,
  "belly": 0.1,
  "notes": "Rabbit plush",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f2c531",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "ai-chan",
  "slug": "ai-chan",
  "name": "Ai-chan",
  "show": "Shinchan",
  "group": "Shinchan",
  "collection": "Shinchan",
  "role": "Girl",
  "kind": "kid",
  "adult": false,
  "skin": "#f6cfae",
  "hair": "#e8c85a",
  "hairStyle": "long-blonde",
  "top": "#f6b8cc",
  "bottoms": "#e4657a",
  "shoes": "#d94f6a",
  "prop": "none",
  "signatureAnimation": "hair flip + rich laugh sparkle",
  "buildPx": 94,
  "belly": 0.06,
  "notes": "Rich girl, pink frill",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f6b8cc",
    "bottoms": "#e4657a",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "peter",
  "slug": "peter",
  "name": "Peter",
  "show": "Family Guy",
  "group": "Family Guy",
  "collection": "Family Guy",
  "role": "Boy",
  "kind": "adult",
  "adult": true,
  "skin": "#f0c39a",
  "hair": "#5a3a22",
  "hairStyle": "peter",
  "top": "#f4f1ea",
  "bottoms": "#3f6b4f",
  "shoes": "#5a4232",
  "prop": "none",
  "signatureAnimation": "belly laugh shake",
  "buildPx": 138,
  "belly": 0.8,
  "notes": "Glasses, big belly, white shirt",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f4f1ea",
    "bottoms": "#3f6b4f",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "lois",
  "slug": "lois",
  "name": "Lois",
  "show": "Family Guy",
  "group": "Family Guy",
  "collection": "Family Guy",
  "role": "Girl",
  "kind": "adult",
  "adult": true,
  "skin": "#f3c6a5",
  "hair": "#c1442e",
  "hairStyle": "lois",
  "top": "#2f8f83",
  "bottoms": "#c9b896",
  "shoes": "#7a2e35",
  "prop": "none",
  "signatureAnimation": "hands-on-hips scold",
  "buildPx": 100,
  "belly": 0.15,
  "notes": "Red hair, teal shirt",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#2f8f83",
    "bottoms": "#c9b896",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "brian",
  "slug": "brian",
  "name": "Brian",
  "show": "Family Guy",
  "group": "Family Guy",
  "collection": "Family Guy",
  "role": "Boy",
  "kind": "dog",
  "adult": false,
  "skin": "#f4f1ea",
  "hair": "#f4f1ea",
  "hairStyle": "dog-ears",
  "top": "#f4f1ea",
  "bottoms": "#f4f1ea",
  "shoes": "#f4f1ea",
  "prop": "martini glass",
  "signatureAnimation": "martini sip + deadpan blink",
  "buildPx": 90,
  "belly": 0.2,
  "notes": "White dog, red collar",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#f4f1ea",
    "bottoms": "#f4f1ea",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "johnny-bravo",
  "slug": "johnny-bravo",
  "name": "Johnny Bravo",
  "show": "Johnny Bravo",
  "group": "Johnny Bravo",
  "collection": "Johnny Bravo",
  "role": "Boy",
  "kind": "adult",
  "adult": true,
  "skin": "#eec39e",
  "hair": "#e8c85a",
  "hairStyle": "pompadour",
  "top": "#1c1c22",
  "bottoms": "#315b7d",
  "shoes": "#14100c",
  "prop": "sunglasses",
  "signatureAnimation": "flex + karate chop",
  "buildPx": 128,
  "belly": 0.1,
  "notes": "Black tee, sunglasses, huge chest",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#1c1c22",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "mitzi",
  "slug": "mitzi",
  "name": "Mitzi",
  "show": "Johnny Bravo",
  "group": "Johnny Bravo",
  "collection": "Johnny Bravo",
  "role": "Girl",
  "kind": "adult",
  "adult": true,
  "skin": "#e8b08a",
  "hair": "#3a241c",
  "hairStyle": "mitzi",
  "top": "#e4657a",
  "bottoms": "#315b7d",
  "shoes": "#f3ead9",
  "prop": "none",
  "signatureAnimation": "eye-roll + hair toss",
  "buildPx": 100,
  "belly": 0.1,
  "notes": "Sassy",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#e4657a",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "popeye",
  "slug": "popeye",
  "name": "Popeye",
  "show": "Popeye",
  "group": "Popeye",
  "collection": "Popeye",
  "role": "Boy",
  "kind": "adult",
  "adult": true,
  "skin": "#e8b08a",
  "hair": "#241611",
  "hairStyle": "sailor-cap",
  "top": "#1f2c3f",
  "bottoms": "#315b7d",
  "shoes": "#5a4232",
  "prop": "spinach can",
  "signatureAnimation": "spinach muscle pop",
  "buildPx": 118,
  "belly": 0.2,
  "notes": "Sailor, huge forearms, anchor tattoo",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#1f2c3f",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 },
 {
  "id": "olive",
  "slug": "olive",
  "name": "Olive",
  "show": "Popeye",
  "group": "Popeye",
  "collection": "Popeye",
  "role": "Girl",
  "kind": "adult",
  "adult": true,
  "skin": "#f3c6a5",
  "hair": "#1d1714",
  "hairStyle": "olive-bun",
  "top": "#c1272d",
  "bottoms": "#1c1c22",
  "shoes": "#14100c",
  "prop": "none",
  "signatureAnimation": "noodle arms wave",
  "buildPx": 86,
  "belly": 0.02,
  "notes": "Tall thin, red top",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#c1272d",
    "bottoms": "#1c1c22",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Girl"
 },
 {
  "id": "mean-man",
  "slug": "mean-man",
  "name": "Mean man",
  "show": "Popeye",
  "group": "Popeye",
  "collection": "Popeye",
  "role": "Boy",
  "kind": "adult",
  "adult": true,
  "skin": "#d99a72",
  "hair": "#14100c",
  "hairStyle": "beard",
  "top": "#232323",
  "bottoms": "#315b7d",
  "shoes": "#3a2a1c",
  "prop": "none",
  "signatureAnimation": "angry stomp + beard shake",
  "buildPx": 140,
  "belly": 0.45,
  "notes": "Bluto, big beard, mean",
  "looks": [
   {
    "id": "look-1",
    "name": "Signature",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-2",
    "name": "Casual",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-3",
    "name": "Party",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-4",
    "name": "Home",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-5",
    "name": "Outdoor",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   },
   {
    "id": "look-6",
    "name": "Formal",
    "top": "#232323",
    "bottoms": "#315b7d",
    "accent": "#f3ead9"
   }
  ],
  "expressions": [
   "neutral",
   "grin",
   "shock",
   "angry",
   "cry",
   "love",
   "smug",
   "sleepy"
  ],
  "styles": [
   "M2D",
   "Toon",
   "Ink"
  ],
  "voiceRole": "Boy"
 }
];
export const stageTwoByShow = (show) => stageTwoCast.filter((c) => c.show === show);
export const stageTwoForRole = (role) => stageTwoCast.filter((c) => c.role === role);
export function signatureTrack(c, t = 0) {
  // Deterministic signature-animation deltas sampled on the shared clock.
  const profile = c?.peak?.character;
  const motion = profile?.signatureAnimation || profile?.signature_animation;
  const ms = motion?.timingMs?.loop || motion?.timing_ms || motion?.[0]?.timingMs || 1600;
  const cycle = Math.max(.65, ms / 1000);
  const ph = (t % cycle) / cycle, pop = Math.sin(ph * Math.PI);
  const base = { squash: 0, stretch: 0, lean: 0, armRaise: 0, propLift: 0, sparkle: 0, shake: 0 };
  switch (c?.id) {
    case "popeye": return { ...base, squash: -0.18 * pop, armRaise: pop, propLift: pop };
    case "olive": return { ...base, lean: 0.22 * Math.sin(ph * Math.PI * 2), armRaise: 0.6 * pop };
    case "mean-man": return { ...base, shake: pop, squash: 0.1 * pop };
    case "joey": return { ...base, lean: 0.14 * pop, propLift: 0.7 * pop };
    case "rachel": case "ai-chan": return { ...base, lean: -0.16 * pop, sparkle: pop };
    case "monica": return { ...base, armRaise: pop, squash: -0.06 * pop };
    case "nobita": return { ...base, shake: 0.5 * pop, squash: 0.12 * pop };
    case "shinchan": return { ...base, lean: 0.25 * Math.sin(ph * Math.PI * 4), squash: 0.08 * pop };
    case "nene": return { ...base, armRaise: pop, shake: 0.4 * pop };
    case "peter": return { ...base, squash: 0.14 * Math.abs(Math.sin(ph * Math.PI * 3)) };
    case "brian": return { ...base, propLift: 0.8 * pop, lean: 0.05 * pop };
    case "johnny-bravo": return { ...base, stretch: 0.1 * pop, armRaise: pop };
    case "shizuka": return { ...base, lean: .12 * Math.sin(ph * Math.PI * 2), propLift: .52 * pop };
    case "dekisugi": return { ...base, lean: .04 * pop, propLift: .74 * pop };
    case "lois": return { ...base, lean: .08 * pop, armRaise: .7 * pop };
    case "mitzi": return { ...base, lean: -.11 * pop };
    default: return { ...base, lean: 0.06 * pop };
  }
}

// ---- Maximum detail layer: show worlds, vibe, sarcasm, relationships ----
export const stageTwoWorlds = {
  Friends: { set: "Central Perk cafe", background: "orange couch, brick wall, coffee counter, framed art, plants", vibe: "warm sitcom, sarcastic one-liners, couch banter", sarcasm: "dry, quick, affectionate roast", relationships: "Joey-Rachel-Monica: chosen family, food vs fashion vs control" },
  Doraemon: { set: "Nobita street / school", background: "Japanese lane, houses, bicycle, flowers, school gate", vibe: "sweet childhood, homework panic, gadget hope", sarcasm: "gentle teasing, Dekisugi perfect vs Nobita zero", relationships: "Dekisugi-Shizuka-Nobita: triangle of smart, sweet, struggler" },
  Shinchan: { set: "Kasukabe street / kindergarten", background: "suburb lane, fences, houses, bicycle, summer sky", vibe: "naughty chaos, adult jokes in kid voice", sarcasm: "Shinchan blunt truth, Nene anger, Ai rich show-off", relationships: "Shinchan-Nene-Ai-chan: mischief vs discipline vs money" },
  "Family Guy": { set: "Griffin living room", background: "couch, TV, stairs, kitchen doorway, family photos", vibe: "cutaway gag, deadpan, absurd", sarcasm: "Brian dry intellectual, Peter dumb confidence, Lois exhausted", relationships: "Peter-Lois-Brian: husband-wife-dog triangle" },
  "Johnny Bravo": { set: "beach / gym", background: "sand, palm, gym mirrors, dumbbells, sunglasses glint", vibe: "macho flex, rejection comedy", sarcasm: "Johnny overconfidence vs Mitzi eye-roll", relationships: "Johnny-Mitzi: flirt vs sass" },
  Popeye: { set: "dock / harbour", background: "boat, barrels, ropes, seagulls, lighthouse, sunset sea", vibe: "classic cartoon fight, spinach power-up", sarcasm: "Popeye mumble, Olive drama, Mean man menace", relationships: "Popeye-Olive-Mean man: hero, love, villain" },
};
export const characterDetail = {
  joey: { background: "actor, food lover", likes: "sandwich, pizza, acting", catchphraseGesture: "how-you-doin tilt + sandwich protect" },
  rachel: { background: "fashion, Ralph Lauren", likes: "handbag, shopping, coffee", catchphraseGesture: "hair flip + handbag swing" },
  monica: { background: "chef, neat freak", likes: "cooking, cleaning, winning", catchphraseGesture: "spatula point + competitive bounce" },
  dekisugi: { background: "topper, perfect kid", likes: "books, violin duet, Shizuka", catchphraseGesture: "book open + smart nod" },
  shizuka: { background: "sweet, kind", likes: "violin, bath, sweet potato", catchphraseGesture: "violin bow sway" },
  nobita: { background: "lazy, zero marks, big heart", likes: "sleep, comics, Shizuka", catchphraseGesture: "cry fountain + begging" },
  shinchan: { background: "5-year-old chaos", likes: "Chocobi, Action Kamen, pretty girls", catchphraseGesture: "butt dance + cheeky grin" },
  nene: { background: "disciplined, rabbit punch anger", likes: "rabbit plush, playing house", catchphraseGesture: "rabbit punch" },
  "ai-chan": { background: "rich girl", likes: "luxury, Shinchan, showing off", catchphraseGesture: "hair flip + rich laugh" },
  peter: { background: "dumb dad", likes: "beer, TV, chicken fight", catchphraseGesture: "belly laugh shake" },
  lois: { background: "exhausted mom", likes: "piano, order, wine", catchphraseGesture: "hands-on-hips scold" },
  brian: { background: "talking dog, writer", likes: "martini, novels, Lois", catchphraseGesture: "martini sip + deadpan" },
  "johnny-bravo": { background: "macho mama boy", likes: "flexing, girls, karate", catchphraseGesture: "flex + karate chop + hair comb" },
  mitzi: { background: "sassy neighbour", likes: "teasing Johnny", catchphraseGesture: "eye-roll + hair toss" },
  popeye: { background: "sailor hero", likes: "spinach, Olive", catchphraseGesture: "spinach muscle pop + pipe mumble" },
  olive: { background: "dramatic love", likes: "Popeye, drama", catchphraseGesture: "noodle arms + swoon" },
  "mean-man": { background: "Bluto villain", likes: "Olive, bullying", catchphraseGesture: "angry stomp + beard shake" },
};
for (const c of stageTwoCast) Object.assign(c, characterDetail[c.id] || {}, { world: stageTwoWorlds[c.show] });

// ---- Deep detail pass 2026-12-25: face geometry, body shaping, hair, outfit, expression sheet, timing ----
export const stageTwoDeepDetail = {
 "joey": {
  "face": {
   "eye": "almond, heavy upper lid",
   "eye_spacing": 0.42,
   "nose": "straight medium, rounded tip",
   "mouth": "wide grin, upper teeth row",
   "brow": "thick straight, low",
   "jaw": "square-soft, strong chin",
   "cheek": "full, dimple left"
  },
  "body": {
   "head_body": "1:3.4",
   "height_cm": 178,
   "shoulder": "broad 112px",
   "torso": "athletic, slight belly 0.25",
   "limbs": "upper arm thick, forearm normal"
  },
  "hair": "dark brown side-part, forehead lock falling, strand layers, volume top",
  "outfit": "leather jacket option, fitted tee, blue jeans, boots; sandwich normal 18cm two-hand grip",
  "expr": [
   "how-you-doin smirk",
   "food protect glare",
   "confused squint",
   "big grin",
   "puppy eyes"
  ],
  "timing": "tilt 180ms, hold 600ms, sandwich raise on stress"
 },
 "rachel": {
  "face": {
   "eye": "large almond, lashes, blue-green iris",
   "eye_spacing": 0.44,
   "nose": "small straight",
   "mouth": "full lips, glossy",
   "brow": "arched thin",
   "jaw": "soft oval, pointed chin",
   "cheek": "high cheekbone blush"
  },
  "body": {
   "head_body": "1:3.6",
   "height_cm": 165,
   "shoulder": "narrow 92px",
   "torso": "slim hourglass",
   "limbs": "long slender arms, handbag on forearm"
  },
  "hair": "The Rachel layered dirty-blonde, face-framing layers, blowout volume, strand highlights",
  "outfit": "Ralph Lauren shirt tucked, handbag structured, skirt/jeans, boots",
  "expr": [
   "hair flip smile",
   "shopping shock",
   "eye roll",
   "pout",
   "fashion proud"
  ],
  "timing": "hair flip 240ms arc, handbag swing lag 120ms"
 },
 "monica": {
  "face": {
   "eye": "sharp almond, blue iris",
   "eye_spacing": 0.43,
   "nose": "straight defined",
   "mouth": "thin lips, tight competitive smile",
   "brow": "strong arched",
   "jaw": "defined angular",
   "cheek": "lean, high bone"
  },
  "body": {
   "head_body": "1:3.6",
   "height_cm": 163,
   "shoulder": "medium 96px, posture straight",
   "torso": "slim athletic chef",
   "limbs": "quick precise arms, spatula wrist flick"
  },
  "hair": "dark brown long layered, centre part, sometimes ponytail, strand shine",
  "outfit": "chef apron over turtleneck/cardigan, jeans, spatula normal size",
  "expr": [
   "competitive glare",
   "cleaning panic",
   "proud chef",
   "annoyed squint",
   "victory grin"
  ],
  "timing": "spatula point snap 90ms, bounce 2 beats"
 },
 "dekisugi": {
  "face": {
   "eye": "round neat, calm",
   "eye_spacing": 0.4,
   "nose": "small button",
   "mouth": "gentle closed smile",
   "brow": "soft straight",
   "jaw": "round kid, small chin",
   "cheek": "smooth, light blush"
  },
  "body": {
   "head_body": "1:2.6",
   "height_cm": 140,
   "shoulder": "kid narrow 78px",
   "torso": "neat slim, posture perfect",
   "limbs": "tidy arms, book held chest"
  },
  "hair": "black neat side sweep, pointed fringe tuft, clean strands",
  "outfit": "light blue polo, navy shorts, white socks, blue shoes, book prop",
  "expr": [
   "smart nod",
   "gentle smile",
   "surprised polite",
   "focused study"
  ],
  "timing": "nod 200ms, page turn 300ms"
 },
 "shizuka": {
  "face": {
   "eye": "large round sparkle, lashes",
   "eye_spacing": 0.42,
   "nose": "tiny dot",
   "mouth": "small sweet smile",
   "brow": "thin soft arc",
   "jaw": "round soft",
   "cheek": "pink blush circles"
  },
  "body": {
   "head_body": "1:2.6",
   "height_cm": 140,
   "shoulder": "kid narrow 74px",
   "torso": "pink dress A-line",
   "limbs": "graceful arms, violin bow arm long"
  },
  "hair": "dark brown twin low pigtails, pink bows, fringe, strand shine",
  "outfit": "pink dress white bow collar, white socks, pink shoes, violin",
  "expr": [
   "sweet smile",
   "violin focus",
   "shy blush",
   "surprised O mouth"
  ],
  "timing": "bow sway 800ms loop, blink soft"
 },
 "nobita": {
  "face": {
   "eye": "big round behind glasses, dot pupils",
   "eye_spacing": 0.46,
   "nose": "small round",
   "mouth": "wide cry open / small wobble",
   "brow": "worried raised inner",
   "jaw": "round, weak chin",
   "cheek": "chubby kid"
  },
  "body": {
   "head_body": "1:2.5",
   "height_cm": 140,
   "shoulder": "slumped 80px",
   "torso": "soft kid, posture droop",
   "limbs": "thin arms, begging hands clasp"
  },
  "hair": "straight black, straight bangs, cowlick strands",
  "outfit": "yellow polo white collar, navy shorts, white socks, blue shoes, big round glasses black frame",
  "expr": [
   "cry fountain",
   "begging puppy",
   "zero-marks shock",
   "sleepy",
   "determined rare"
  ],
  "timing": "cry shake 120ms, tears arc, beg bounce"
 },
 "shinchan": {
  "face": {
   "eye": "oval black dot, thick brow above",
   "eye_spacing": 0.38,
   "nose": "tiny bump",
   "mouth": "huge open grin, cheek bulge",
   "brow": "very thick black arcs",
   "jaw": "wide round potato head",
   "cheek": "massive round cheeks"
  },
  "body": {
   "head_body": "1:2.2",
   "height_cm": 105,
   "shoulder": "tiny 70px",
   "torso": "pot belly kid",
   "limbs": "short stubby, butt dance hips"
  },
  "hair": "black buzz sides, thick brow hairline, few top strands",
  "outfit": "red tee, yellow shorts, white socks, orange shoes",
  "expr": [
   "cheeky grin",
   "puppy flirt",
   "Action Kamen serious",
   "butt dance joy",
   "blank stare"
  ],
  "timing": "hip wiggle 4 beats 160ms, grin hold"
 },
 "nene": {
  "face": {
   "eye": "round, angry half-lid variant",
   "eye_spacing": 0.4,
   "nose": "small",
   "mouth": "pout / angry flat",
   "brow": "angled when angry",
   "jaw": "round kid",
   "cheek": "full"
  },
  "body": {
   "head_body": "1:2.3",
   "height_cm": 105,
   "shoulder": "kid 72px",
   "torso": "dress straight",
   "limbs": "rabbit punch arm fast"
  },
  "hair": "auburn twin pigtails, fringe, red ties, strand clumps",
  "outfit": "yellow top pink skirt / orange dress, red shoes, rabbit plush large",
  "expr": [
   "sweet fake smile",
   "rabbit punch rage",
   "bossy point",
   "pout"
  ],
  "timing": "punch 3 hits 110ms, rabbit squash"
 },
 "ai-chan": {
  "face": {
   "eye": "large glam lashes, wink",
   "eye_spacing": 0.44,
   "nose": "small pointed",
   "mouth": "rich laugh open, glossy lips",
   "brow": "thin high arc",
   "jaw": "pointed pretty",
   "cheek": "blush + sparkle"
  },
  "body": {
   "head_body": "1:2.4",
   "height_cm": 108,
   "shoulder": "kid 72px, pose S-curve",
   "torso": "frill dress",
   "limbs": "hair flip arm sweep"
  },
  "hair": "long blonde waves to waist, big red bow, strand layers, shine bands",
  "outfit": "pink frill dress red bow, white socks, pink shoes",
  "expr": [
   "rich laugh",
   "hair flip smug",
   "flirt wink",
   "rival glare"
  ],
  "timing": "hair flip 300ms, sparkle pop"
 },
 "peter": {
  "face": {
   "eye": "round glasses same size as eyeballs, dot pupils",
   "eye_spacing": 0.48,
   "nose": "round ball",
   "mouth": "wide, double chin cleft below",
   "brow": "barely visible",
   "jaw": "huge cleft chin two lobes, head-neck merge",
   "cheek": "massive round"
  },
  "body": {
   "head_body": "1:4 heads tall total, pear teardrop",
   "height_cm": 183,
   "shoulder": "wide 130px sloped",
   "torso": "huge belly, belt under gut",
   "limbs": "thin tube legs, small stubby 4-finger hands, sleeves above elbow"
  },
  "hair": "short red-brown, receding, side tufts",
  "outfit": "white dress shirt stretched buttons, green pants, black belt gold buckle, brown shoes",
  "expr": [
   "belly laugh",
   "dumb blank",
   "gasp",
   "grin teeth",
   "pain shin hold"
  ],
  "timing": "laugh squash 3 beats, chin wobble lag"
 },
 "lois": {
  "face": {
   "eye": "almond, lashes, half-lid tired",
   "eye_spacing": 0.44,
   "nose": "pointed medium",
   "mouth": "thin lips, scold open",
   "brow": "arched",
   "jaw": "long oval, pointed chin",
   "cheek": "lean"
  },
  "body": {
   "head_body": "1:3.8",
   "height_cm": 173,
   "shoulder": "medium 94px",
   "torso": "slim, hands on hips",
   "limbs": "long arms, piano fingers"
  },
  "hair": "red-orange bob flip ends, side part, strand shine",
  "outfit": "teal shirt, beige pants, earrings",
  "expr": [
   "scold",
   "exhausted eye roll",
   "sweet fake",
   "shock"
  ],
  "timing": "hip hands snap, head shake"
 },
 "brian": {
  "face": {
   "eye": "half-lid deadpan, dot pupils",
   "eye_spacing": 0.36,
   "nose": "black dog nose oval",
   "mouth": "long muzzle, flat line / smirk",
   "brow": "raised one brow",
   "jaw": "dog muzzle, chin small",
   "cheek": "white fur, ear flop"
  },
  "body": {
   "head_body": "1:2.8 dog upright",
   "height_cm": 90,
   "shoulder": "dog narrow 68px",
   "torso": "white barrel, belly",
   "limbs": "dog arms, paw fingers, tail wag slow, hind legs"
  },
  "hair": "white fur, floppy ears",
  "outfit": "red collar gold tag, martini glass prop",
  "expr": [
   "deadpan",
   "martini smug",
   "writer serious",
   "eye roll"
  ],
  "timing": "sip 400ms, ear lag, tail 600ms"
 },
 "johnny-bravo": {
  "face": {
   "eye": "hidden black sunglasses rectangular",
   "eye_spacing": 0.46,
   "nose": "strong straight",
   "mouth": "smirk / frown chin",
   "brow": "hidden under shades",
   "jaw": "massive square jaw",
   "cheek": "angular"
  },
  "body": {
   "head_body": "inverted triangle, huge upper tiny legs",
   "height_cm": 188,
   "shoulder": "extreme 150px",
   "torso": "V taper, tiny waist",
   "limbs": "massive biceps, toothpick legs"
  },
  "hair": "towering blonde pompadour flat-top wall, height = head, slick sides, comb lines",
  "outfit": "tight black tee high bicep sleeves tucked, blue jeans, black boots, pocket comb",
  "expr": [
   "flex smirk",
   "karate chop",
   "rejected shock",
   "comb hair proud"
  ],
  "timing": "flex pop 150ms, chop whoosh, hair bounce"
 },
 "mitzi": {
  "face": {
   "eye": "almond sassy lashes",
   "eye_spacing": 0.44,
   "nose": "small",
   "mouth": "smirk glossy",
   "brow": "high arc",
   "jaw": "soft pointed",
   "cheek": "blush"
  },
  "body": {
   "head_body": "1:3.6",
   "height_cm": 165,
   "shoulder": "narrow 90px",
   "torso": "curvy slim",
   "limbs": "hair toss arm"
  },
  "hair": "dark long waves, volume",
  "outfit": "fitted top, jeans/skirt, heels",
  "expr": [
   "eye roll",
   "sassy smirk",
   "laugh at Johnny"
  ],
  "timing": "eye roll 250ms, hair toss"
 },
 "popeye": {
  "face": {
   "eye": "one squint closed, one dot",
   "eye_spacing": 0.4,
   "nose": "bulbous round",
   "mouth": "pipe in corner, grin, cleft chin prominent",
   "brow": "thick raised",
   "jaw": "huge cleft chin",
   "cheek": "round sailor"
  },
  "body": {
   "head_body": "1:3.0",
   "height_cm": 160,
   "shoulder": "medium 105px",
   "torso": "sailor shirt loose slightly wrinkled not scalloped",
   "limbs": "ENORMOUS forearms anchor tattoos, thin upper arms, big shoes"
  },
  "hair": "bald under sailor cap, few strands",
  "outfit": "black sailor shirt red collar gold buttons, blue pants, brown shoes, corncob pipe, spinach can green label",
  "expr": [
   "squint grin",
   "spinach power",
   "mumble",
   "fight determined"
  ],
  "timing": "spinach gulp, muscle pop 200ms overshoot, pipe bob"
 },
 "olive": {
  "face": {
   "eye": "large round lashes, dot pupils",
   "eye_spacing": 0.42,
   "nose": "long pointed",
   "mouth": "small O / dramatic open",
   "brow": "thin high",
   "jaw": "long narrow, small chin",
   "cheek": "hollow thin"
  },
  "body": {
   "head_body": "1:4.2 tall thin",
   "height_cm": 175,
   "shoulder": "very narrow 70px",
   "torso": "stick thin, red top",
   "limbs": "noodle arms/legs, huge feet shoes"
  },
  "hair": "black bun tight, centre part, strand lines",
  "outfit": "red long-sleeve top white collar, long black skirt, big brown/black shoes",
  "expr": [
   "swoon",
   "dramatic shock",
   "angry point",
   "love eyes"
  ],
  "timing": "noodle sway sine, swoon lean 500ms"
 },
 "mean-man": {
  "face": {
   "eye": "small angry under heavy brow",
   "eye_spacing": 0.38,
   "nose": "big bulbous",
   "mouth": "gritted teeth in beard",
   "brow": "thick low V",
   "jaw": "protruding jaw, neck wider than head, thick bull neck",
   "cheek": "beard mass"
  },
  "body": {
   "head_body": "1:3.2 bulky, waist halfway shoulders-feet",
   "height_cm": 190,
   "shoulder": "huge 145px",
   "torso": "barrel chest, belly",
   "limbs": "massive arms, big fists"
  },
  "hair": "black thick beard full, short hair, beard texture strokes white gaps",
  "outfit": "black/blue shirt, blue/brown pants, belt, brown boots",
  "expr": [
   "menace glare",
   "gritted grin",
   "stomp rage",
   "shock spinach"
  ],
  "timing": "stomp shake 180ms, beard shake lag"
 }
};
for (const c of stageTwoCast) Object.assign(c, { deepDetail: stageTwoDeepDetail[c.id] });

// Peak detailing layer (Divy approved): card + researched params per character.
for (const c of stageTwoCast) Object.assign(c, { peak: peakFor(c.id), card: stageTwoPeakCards[c.id], performance: identityFor(c) });

// Adapter for the editor, wardrobe and shared character renderer.
const styles = {
  joey: "curly", rachel: "bob", monica: "ponytail", dekisugi: "swept",
  shizuka: "bob", nobita: "swept", shinchan: "fade", nene: "bun",
  "ai-chan": "ponytail", peter: "swept", lois: "bob", brian: "fade",
  "johnny-bravo": "swept", mitzi: "bob", popeye: "cap", olive: "bun",
  "mean-man": "fade",
};
const previewWorld = {
  Friends: "Cafe", Doraemon: "School", Shinchan: "Street",
  "Family Guy": "Home", "Johnny Bravo": "Beach", Popeye: "Port",
};
for (const c of stageTwoCast) {
  const profile = c.peak.character;
  const palette = profile.palette || profile.colors || {};
  const color = (...keys) => keys.map(key => palette[key]).find(v => /^#[0-9a-f]{6}/i.test(v))?.slice(0,7);
  const top = color("jacket","shirt","blouse","dress","turtleneck","top","tee","cap_shirt","fur") || c.top;
  const pants = color("pants","shorts","skirt","jeans","fur","dress") || c.bottoms;
  Object.assign(c, {
    previewPlace: previewWorld[c.show], style: styles[c.id], stageTwo: true,
    skin: color("skin","skin_bronze","fur") || c.skin,
    hair: color("hair","hair_beard","hair_bun","hairBrows","fur") || c.hair,
    top, jacket: top, shirt: color("tee") || top, pants, bottoms: pants,
    shoes: color("shoes","sneakers","boots","heels","flats","fur") || c.shoes,
    stubble: c.id === "mean-man",
  });
  Object.assign(c.looks[0], {top, bottoms: pants});
}
