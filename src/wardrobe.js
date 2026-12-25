import { stageTwoCast } from "./stageTwoCast.js";
const stageTwoIds = new Set(stageTwoCast.map(c => c.id));
import { locationsIn } from "./worldCatalog.js";
import { sections } from "./shotSchedule.js";

// Each outfit shares a cut across both procedural rigs. Palettes are jacket,
// inner layer, trim, trousers. The source character always stays untouched.
import {suitFor} from "./politicalCast.js";
import {eveningFor, fittedLook} from "./eveningLooks.js";
const styles = [
  // id, label, cut, pattern, boy palette, girl palette, explicit direction.
  [
    "original",
    "Character original",
    "original",
    "",
    "",
    "",
    /original (?:clothes|outfit)|default outfit/,
  ],
  [
    "tropical",
    "Tropical shirt",
    "open",
    "palm",
    "008079 ffe1a8 88e0c5 334661",
    "c54966 fff2d3 ffc957 4c3252",
    /(?:holiday|hawaiian|tropical|beach|vacation|aloha|palm|floral) (?:shirt|outfit|clothes|wear)|beachwear/,
  ],
  [
    "linen",
    "Resort linen",
    "polo",
    "buttons",
    "f4d9a6 fff7e0 865436 906449",
    "fff3d2 dda679 985736 935764",
    /linen|resort wear|resort shirt/,
  ],
  [
    "tee",
    "Striped tee",
    "tee",
    "stripes",
    "25538a fff2de ffc97a 3d4967",
    "ae477f fff0ce ffa37d 41436b",
    /striped (?:tee|shirt|t shirt|top)|sailor shirt/,
  ],
  [
    "plain",
    "Classic tee",
    "tee",
    "",
    "bb4841 fbe9d8 f9ae64 364262",
    "8551ba ffe1bc ef9e76 37314d",
    /t shirt|tee|casual (?:shirt|clothes|outfit)|short sleeve(?:d)? shirt/,
  ],
  [
    "denim",
    "Denim jacket",
    "open",
    "denim",
    "3268a1 f7e6cb 91cbde 2f3456",
    "6497c4 ffe9c3 254585 4e375b",
    /denim|jean jacket/,
  ],
  [
    "flannel",
    "Plaid overshirt",
    "open",
    "check",
    "9f343a ffdfb1 481d32 363853",
    "27645e ffe2cd 91d9bb 46364f",
    /plaid|flannel|check(?:ed|ered)? (?:shirt|overshirt)/,
  ],
  [
    "hoodie",
    "Street hoodie",
    "hood",
    "pocket",
    "734bad f2d1b4 f7b744 29273d",
    "d16872 ffd4bc fff6d1 493853",
    /hoodie|hooded sweatshirt|streetwear/,
  ],
  [
    "varsity",
    "Varsity jacket",
    "open",
    "varsity",
    "9d3049 ffe8ca f7ba56 253554",
    "285992 fff1dc e67666 363653",
    /varsity|letterman/,
  ],
  [
    "knit",
    "Cable knit",
    "crew",
    "knit",
    "2d7768 f3edbc ead490 304454",
    "dfa45f fff5da 864328 643e4b",
    /knit(?:wear|ted)?|sweater|jumper/,
  ],
  [
    "lounge",
    "Soft cardigan",
    "open",
    "hearts",
    "5662a3 ffefd2 f79b75 363650",
    "30796f fff2d4 f4a57c 343754",
    /cardigan|loungewear|cozy (?:outfit|clothes)/,
  ],
  [
    "sleep",
    "Piped pajamas",
    "polo",
    "moon",
    "35417d 5960a1 fcd897 45538c",
    "974077 bd629b ffe2ae 883970",
    /p[ay]jamas?|pjs|night(?:wear| suit| clothes)|sleepwear/,
  ],
  [
    "formal",
    "Tailored suit",
    "suit",
    "tie",
    "253353 fff2df a83138 25283e",
    "52264c fff2d6 e89360 37203a",
    /(?<!track |night |snow )suit|formal(?:wear| attire| clothes| outfit)?|business attire/,
  ],
  [
    "blazer",
    "Smart blazer",
    "suit",
    "pocket",
    "465779 f4d5a8 f4af4c 303959",
    "8a3850 ffe6c4 ffad62 4c304c",
    /blazer|office wear|smart casual|business casual/,
  ],
  [
    "tux",
    "Black tie",
    "suit",
    "bow",
    "171d2c fffff2 9c1933 1e1b31",
    "5f1639 fff5db f8a75e 301d2c",
    /tux(?:edo)?|bow tie|black tie|groom/,
  ],
  [
    "festive",
    "Festive kurta",
    "long",
    "gold",
    "8c2342 ffe8c6 f4b649 efe2c8",
    "0c6a65 ffedd0 facd64 ebc5ac",
    /sherwani|kurta|kurti|festive (?:clothes|wear)|traditional (?:outfit|dress|clothes)/,
  ],
  [
    "dress",
    "Evening dress",
    "dress",
    "sparkle",
    "3b3374 d8c5ff ffd578 272139",
    "b02a56 ffc4a6 ffd55c 532543",
    /(?:cocktail |evening |party |silk )?dress|gown/,
  ],
  [
    "club",
    "Neon bomber",
    "open",
    "neon",
    "422185 ff799b 6bfff3 211537",
    "7f236a fdb0dd 85ffcb 421642",
    /clubwear|party (?:clothes|wear|outfit)|neon (?:outfit|jacket|bomber)|bomber jacket/,
  ],
  [
    "biker",
    "Moto jacket",
    "open",
    "zip",
    "282635 874454 efa038 242037",
    "5e2544 272433 ffb359 3a2038",
    /leather (?:coat|jacket)|biker|moto jacket/,
  ],
  [
    "gym",
    "Training top",
    "tank",
    "sport",
    "156b83 ffe999 bfff6d 253550",
    "763a9c f7ccff 95ffe2 402356",
    /gym (?:clothes|wear|outfit)|training top|tank top|workout (?:gear|clothes)|sportswear|activewear/,
  ],
  [
    "jersey",
    "Team jersey",
    "tee",
    "sport",
    "258260 f6ecbd ffc65e 143e45",
    "3546af f1e4db ffae61 2b325b",
    /jersey|football kit|soccer kit/,
  ],
  [
    "track",
    "Track suit",
    "crew",
    "sport",
    "b83f28 322841 f9fadb 23233d",
    "197576 183553 fff672 1e3849",
    /track ?suit|running (?:gear|clothes)|jogging (?:suit|outfit)/,
  ],
  [
    "snow",
    "Quilted parka",
    "coat",
    "quilt",
    "cf542c 273352 fff0c8 263048",
    "7450a5 483669 fff0c8 363552",
    /parka|puffer|winter (?:coat|clothes|outfit|jacket)|down jacket|snow suit/,
  ],
  [
    "rain",
    "Rain slicker",
    "coat",
    "rain",
    "f3ad26 273f57 fff4bc 283751",
    "e84949 752435 fff096 492742",
    /rain ?(?:coat|jacket|gear)|slicker|waterproof (?:coat|jacket)/,
  ],
  [
    "trail",
    "Field jacket",
    "coat",
    "cargo",
    "787e3c f4cd94 393e25 554533",
    "23746c fde5a4 133f3c 494431",
    /field jacket|safari|hiking (?:gear|clothes|outfit)|cargo jacket/,
  ],
  [
    "apron",
    "Cafe apron",
    "tee",
    "apron",
    "fff0cd 8b452c f4bd67 3f3550",
    "fee4bf 386f63 ffd297 3d3546",
    /apron|chef uniform|barista uniform/,
  ],
  [
    "scrubs",
    "Medical scrubs",
    "tee",
    "pocket",
    "24738d b9eef1 96e4e6 205a77",
    "236a73 8de5d9 b3fbef 1d5360",
    /scrubs|nurse uniform/,
  ],
  [
    "lab",
    "Lab coat",
    "suit",
    "badge",
    "eeeef1 335793 33a6a4 29435c",
    "fff6ea 176357 3492ab 273853",
    /lab coat|doctor(?:'s)? coat|white coat/,
  ],
  [
    "polo",
    "Polo shirt",
    "polo",
    "buttons",
    "185c47 f4e4bd ffa346 5c4838",
    "e57b59 ffeaab 703144 463245",
    /polo(?: shirt)?|button down|collared shirt/,
  ],
  [
    "everyday",
    "Casual jacket",
    "open",
    "",
    "cc4b38 fce0b9 ffba5e 333657",
    "6352ac ffdaba ffadac 352b53",
    /jacket|overshirt|casual/,
  ],
  [
    "shirt",
    "Button-up shirt",
    "polo",
    "buttons",
    "f8efdb 8bc2da 33486e 374465",
    "fbc5af ffead6 934655 512648",
    /shirt|blouse/,
  ],
];
export const outfits = styles.map(
  ([id, name, cut, pattern, boy, girl, re]) => ({
    id,
    name,
    cut,
    pattern,
    Boy: boy.split(" "),
    Girl: girl.split(" "),
    test: new RegExp("\\b(?:" + re.source + ")\\b", "i"),
  }),
);
const byId = Object.fromEntries(outfits.map((o) => [o.id, o]));
export const colors = {
  red: "#d43740",
  black: "#1f1d29",
  white: "#fff8ee",
  blue: "#2e5cb7",
  navy: "#1e304e",
  purple: "#8244bf",
  lavender: "#b794e6",
  pink: "#e86191",
  maroon: "#821f38",
  peach: "#f4a482",
  green: "#268453",
  mint: "#60d7ad",
  teal: "#008079",
  turquoise: "#20baba",
  yellow: "#fcc038",
  gold: "#e8ac3b",
  golden: "#e8ac3b",
  orange: "#f57527",
  brown: "#75412d",
  beige: "#dab78c",
  cream: "#ffe4b4",
  grey: "#656572",
  gray: "#656572",
  silver: "#b3bdce",
  olive: "#68753b",
  burgundy: "#842a47",
  cyan: "#3fd2e2",
  coral: "#ed675a",
  indigo: "#413e91",
};
const paletteWord = new RegExp(
  "\\b(" + Object.keys(colors).join("|") + ")\\b",
  "gi",
);
const parts =
  /[.;!?\n]+|[,|]\s*(?=(?:while )?(?:boy|girl|man|woman|he|she|both|they)\b)|\s+(?:while|and|but)\s+(?=(?:the )?(?:boy|girl|man|woman|he|she|both|they)\b)/i;
const roleWord =
  /\b(boy|girl|he|she|man|woman|both|they|boyfriend|girlfriend|husband|wife)\b/i;
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
function person(t) {
  const token = t.match(roleWord)?.[1]?.toLowerCase();
  return !token
    ? null
    : /^(?:they|both)$/.test(token)
      ? "Both"
      : /^(?:boy|boyfriend|man|he|husband)$/.test(token)
        ? "Boy"
        : "Girl";
}
export function clothing(t) {
  const clean = norm(t)
    .replace(
      /\b(?:adjusts?|straightens?|tugs? (?:at|on)|smooths?|zips? up|brushes? off) (?:his |her |their |the )?(?:leather |denim )?(?:jacket|shirt|coat|dress|tie)\b/g,
      "",
    )
    .replace(/\bdress code\b/g, "")
    .replace(
      /\b(?:without|no|never|not|avoid|don't|do not)\s+(?:a |the |any )?(?:\w+ ){0,2}(?:shirt|clothes|suit|hoodie|dress|kurta|jacket|coat|outfit|sunglasses)\b/g,
      "",
    );
  const item = outfits.find((o) => o.test.test(clean));
  const shades =
    /\b(?:without|no|never|not|avoid|remove|take off|takes off) (?:his |her |their |any |the )?(?:sun ?glasses|shades)\b/.test(
      norm(t),
    )
      ? "Off"
      : /\b(?:sun ?glasses|shades)\b/.test(clean)
        ? "On"
        : null;
  if (!item && !shades) return;
  let color;
  if (item) {
    const before = clean
      .slice(0, clean.search(item.test))
      .split(/[,:|]/)
      .at(-1);
    const found = [...before.matchAll(paletteWord)].at(-1);
    if (found && before.slice(found.index).trim().split(" ").length <= 3)
      color = colors[found[1]];
  }
  return {
    ...(item && { style: item.id, color }),
    ...(shades && { glasses: shades }),
  };
}
function cuesIn(text, actor = null) {
  const rules = [];
  // Dialogue, reported speech and typography are not costume directions.
  const visual = text.replace(/["“][^"”]*["”]/g, "");
  for (const piece of visual.split(parts)) {
    if (
      /\b(?:mentions?|describes?|refers? to|about|asks? about|talks? about|emphasize|highlight|caption|punchline)\b/i.test(
        piece,
      ) &&
      !/\b(?:changes? into|puts? on)\b/i.test(piece)
    )
      continue;
    // A reference to a different person in the previous sentence must
    // not assign the lead's clothing to that person.
    if (/\b(?:main character|protagonist|lead character)\b/i.test(piece))
      actor = null;
    actor = person(piece) || actor;
    const cues = clothing(piece);
    if (!cues) continue;
    // Ignore a set mentioned only as the name of a garment, e.g. "lab coat".
    const places = /\b(?:at|in|outside|inside|on|by|from)\b/i.test(piece)
      ? locationsIn(
          norm(piece).replace(
            /\b(?:beach|office|party|gym|lab|school|club|wedding|cafe) (?:shirt|outfit|clothes|wear|jacket|dress|suit|gear|uniform|apron|coat)\b/g,
            "",
          ),
        )
      : [];
    rules.push({ role: actor, places, cues });
  }
  return rules;
}
export function readWardrobe(brief = "", plan = {}, shots = []) {
  const { general, rows } = sections(brief || "");
  const rules = cuesIn(general);
  for (const row of rows) {
    // Only visual instructions affect clothing. Dialogue like "I'm wearing a
    // suit" can be a lie, even when written inside a timed production brief.
    const anchor = plan?.timed?.find(
      (t) => t.start === row.start && t.end === row.end,
    );
    const setup =
      row.start === 0 &&
      !/\bonly (?:this|for)|this shot only/i.test(row.visual);
    for (const rule of cuesIn(row.visual, anchor?.fields?.actor)) {
      const visible = shots.find((s) => !s.focus || s.focus === "Performance");
      if (
        setup &&
        visible?.place &&
        !rule.places.length &&
        accepts(rule.role, visible.actor)
      )
        rule.places = [visible.place];
      rules.push({
        ...rule,
        range: [row.start, setup ? Infinity : row.end],
        lines:
          anchor?.first != null
            ? [anchor.first, setup ? Infinity : anchor.last]
            : null,
      });
    }
  }
  return rules;
}
// Scene directions and narrator actions carry forward on the same set.
export function wardrobePlan(d) {
  const rules = readWardrobe(d.brief, d.analysis?.plan, d.shots);
  for (const s of d.shots || []) {
    const text =
      s.who === "Narrator" && wearVerb.test(s.text || "") ? s.text : "";
    for (const line of [text, s.direction]) {
      if (!line) continue;
      for (const clue of cuesIn(line)) {
        rules.push({
          ...clue,
          role: clue.role || s.actor,
          places: [s.place],
          range: [s.start, Infinity],
        });
      }
    }
  }
  return rules;
}
const wearVerb =
  /\b(?:wears?|wearing|wore|dressed|puts? on|putting on|changes? into|changed into)\b/i;
const places = {
  tropical: ["Beach", "Beach Party", "Island", "Sunset Beach", "Beach Cafe"],
  linen: [
    "Pier",
    "Resort",
    "Yacht",
    "Boardwalk",
    "Pool",
    "Pool Party",
    "Marina",
    "Desert",
  ],
  festive: ["Wedding"],
  club: ["Nightclub", "Concert", "House Party", "Rooftop Party", "Arcade"],
  biker: ["Bar", "Garage", "Studio"],
  blazer: ["Lounge", "Hotel Lobby", "Restaurant"],
  varsity: [
    "College",
    "Classroom",
    "Cafeteria",
    "School",
    "Library",
    "Playground",
  ],
  formal: ["Office", "Office Plaza", "Meeting Room"],
  hoodie: [
    "Airport",
    "Station",
    "Metro",
    "Bus Stop",
    "Plane Interior",
    "Train Interior",
    "Bus Interior",
    "Cinema",
    "Hotel Room",
  ],
  trail: [
    "Mountain",
    "Forest",
    "Camping",
    "Waterfall",
    "Lake",
    "River",
    "Cabin",
    "Farm",
  ],
  sleep: ["Bedroom"],
  lounge: ["Home", "Balcony", "Backyard", "Kitchen", "Bathroom"],
  gym: ["Gym"],
  jersey: ["Stadium", "Basketball Court"],
  snow: ["Snow Valley"],
  tee: ["Amusement Park", "Street Food", "Market", "Garden"],
  denim: [
    "Cafe",
    "Coffee Patio",
    "Mall",
    "Downtown",
    "Park",
    "Street",
    "Old Town",
    "Shopping Store",
  ],
};
const locationStyle = Object.fromEntries(
  Object.entries(places).flatMap(([id, locations]) =>
    locations.map((p) => [p, id]),
  ),
);
function automatic(s, role) {
  const place = s.customWorld?.name || s.place;
  if (s.weather === "Snow" || place === "Snow Valley") return "snow";
  if (
    s.weather === "Rain" &&
    ![
      "Home",
      "Office",
      "Bedroom",
      "Classroom",
      "Library",
      "Cafe",
      "Kitchen",
      "Restaurant",
    ].includes(place)
  )
    return "rain";
  if (place === "Candlelight Dinner") return role === "Girl" ? "dress" : "tux";
  if (s.action === "Swim") return "gym";
  if (place === "Park" && ["Run", "Sprint"].includes(s.action)) return "track";

  return locationStyle[place] || "original";
}
function accepts(owner, role) {
  return !owner || owner === "Both" || owner === role;
}
function directed(t, role) {
  let actor = null;
  let pick = {};
  for (const part of String(t || "").split(parts)) {
    actor = person(part) || actor;
    if (accepts(actor, role)) Object.assign(pick, clothing(part));
  }
  return pick;
}
export const validColor = (c) => /^#[0-9a-f]{6}$/i.test(c);
// Card characters have their own silhouettes. An unrelated saved role outfit
// would replace their bodies with the standard cutout torso and legs.
export function wardrobeKey(role, actor) {
  const id = actor?.id || actor;
  return stageTwoIds.has(id) ? role + ":" + id : role;
}
export function resolveOutfit(s, role, d = {}, rules = wardrobePlan(d)) {
  const actorKey = wardrobeKey(role, s.roleCast?.[role] || d.cast?.[role]);
  const per = s.wardrobe?.[role],
    base = d.wardrobe?.[actorKey];
  const local =
    per?.style && per.style !== "Inherit"
      ? per
      : per?.color
        ? { ...base, color: per.color }
        : base;
  const place = s.customWorld?.name || s.place;
  const lead =
    d.analysis?.plan?.lead ||
    s.context?.lead ||
    (s.actor === "Girl" ? "Girl" : "Boy");
  if (s.locked) {
    // Shots locked before the wardrobe existed retain their original palette.
    return (
      s.lockedOutfits?.[role] || {
        style: s.vacation ? "tropical" : "original",
        sunglasses: !!s.sunglasses,
      }
    );
  }
  const hints = {};
  for (const rule of rules) {
    if (!accepts(rule.role || lead, role)) continue;
    if (
      rule.places.length &&
      !rule.places.includes(place) &&
      !rule.places.includes(s.place) &&
      !(rule.places.includes("Beach") && /Beach/.test(place))
    )
      continue;
    if (rule.lines && Number.isInteger(s.line)) {
      if (s.line < rule.lines[0] || s.line > rule.lines[1]) continue;
    } else if (
      rule.range &&
      ((s.motionWindow?.start ?? s.start ?? 0) < rule.range[0] || (s.motionWindow?.start ?? s.start ?? 0) >= rule.range[1])
    )
      continue;
    Object.assign(hints, rule.cues);
  }
  const narration =
    s.who === "Narrator" && wearVerb.test(s.text || "") ? s.text : "";
  Object.assign(
    hints,
    directed(narration, role),
    directed(s.cue, role),
    directed(s.direction, role),
    directed(s.note, role),
  );
  const manual = Object.hasOwn(byId, local?.style) || (role==="Girl" && !!eveningFor(local?.style));
  const selected = s.roleCast?.[role] || d.cast?.[role];
  const signature = selected?.stageTwo || stageTwoIds.has(selected?.id || selected);
  const style = manual ? local.style : hints.style || (signature ? "original" : automatic(s, role));
  const glasses =
    local?.glasses && local.glasses !== "Auto" ? local.glasses : hints.glasses;
  return {
    style,
    ...(eveningFor(style) && {bottom:local?.bottom || (base?.style===style ? base.bottom : undefined)}),
    ...(local?.signature ? { signature: local.signature } : {}),
    color: validColor(local?.color)
      ? local.color
      : manual
        ? undefined
        : hints.color,
    accent: validColor(local?.accent) ? local.accent : undefined,
    sunglasses: glasses
      ? glasses === "On"
      : !!s.sunglasses && role === lead && !rules.some((r) => r.cues.glasses),
  };
}
export function dressShot(s, d, rules = wardrobePlan(d)) {
  const costumes = Object.fromEntries(
    ["Boy", "Girl"].map((role) => [role, resolveOutfit(s, role, d, rules)]),
  );
  for (const role of ["Boy", "Girl"]) {
    const chosen = s.roleCast?.[role] || d.cast?.[role];
    const print = d.prints?.[role + ":" + (chosen?.id || chosen)];
    const shape = d.fits?.[chosen?.id || chosen];
    if (!s.locked && shape)
      costumes[role] = { ...costumes[role], bodyShape: shape };
    if (!s.locked && print?.text?.trim())
      costumes[role] = { ...costumes[role], print };
  }
  if (s.extra?.person && d.fits?.[s.extra.person.id])
    s = {
      ...s,
      extra: {
        ...s.extra,
        person: { ...s.extra.person, bodyShape: d.fits[s.extra.person.id] },
      },
    };
  if(s.discussion){
    const discussion=s.discussion.map(member=>{
      const {role,person}=member;
      const outfit=resolveOutfit({...s,place:member.place||s.place,roleCast:{...s.roleCast,[role]:person}},role,d,rules);
      const print=d.prints?.[role+":"+person.id];
      const bodyShape=d.fits?.[person.id];
      return {...member,outfit:{...outfit,...(!s.locked&&print?.text?.trim()?{print}:{}),...(!s.locked&&bodyShape?{bodyShape}:{})}};
    });
    return {...s,discussion,costumes};
  }
  return { ...s, costumes };
}
export function wear(c, look, role) {
  if (look?.bodyShape) c = { ...c, bodyShape: look.bodyShape };
  if (look?.print)
    c = { ...c, print: look.print };
  if(c.portrait)return suitFor(c,look);
  const fitted=fittedLook(c,look,role);
  if(fitted)return fitted;
  if(eveningFor(look?.style))return c;
  if (c.model && (c.plainShirt || /^(AvatarSDK|Avaturn)$/i.test(c.name) || (c.plainShirt == null && validColor(look?.color)))) {
    const palette = byId[look?.style]?.[role];
    const tint = validColor(look?.color)
      ? look.color
      : palette?.[0]
        ? "#" + palette[0]
        : undefined;
    if (tint)
      return {
        ...c,
        shirtTint: tint,
        cut: byId[look?.style]?.cut,
        pattern: byId[look?.style]?.pattern,
        inner: palette?.[1] ? "#" + palette[1] : tint,
        trim: look?.accent || (palette?.[2] ? "#" + palette[2] : tint),
        pantsTint: palette?.[3] ? "#" + palette[3] : undefined,
      };
  }
  if (c.model || !look) return c;
  const item = Object.hasOwn(byId, look.style)
    ? byId[look.style]
    : byId.original;
  const [main, inner, trim, pants] = item[role];
  return {
    ...c,
    jacket: look.color || (main ? "#" + main : c.jacket),
    shirt: inner ? "#" + inner : c.shirt,
    trim: look.accent || (trim ? "#" + trim : undefined),
    pants: pants ? "#" + pants : c.stageTwo ? c.bottoms : undefined,
    cut: item.cut,
    pattern: item.pattern,
    outfit: item.id,
    ...(c.stageTwo && validColor(look.color) ? {fabricOverride:true} : {}),
  };
}
