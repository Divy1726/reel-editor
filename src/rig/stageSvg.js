import { limbSkin, fillStrip } from "./m2d/limbSkin.js";
import { renderPlate } from "./plate.js";
import { fabricKey, fitCardOutfit } from "./stageClothes.js";
import { printText } from "../shirtPrint.js";
// Drawing order and pivots in the supplied 600 x 900 SVGs (m2d be4391a).
// Ranges are inclusive element indices, ignoring comments and whitespace.
// Nested selectors preserve the parent transforms, styles and clip paths.
const sheets = {
  // bottom, neck, face width, mouth [x,y,r], eye line, ordered body layers, mouth, eyes
  joey: [
    852,
    293,
    170,
    [303, 251, 39],
    188,
    "l1838-1852 b1853-1865 a1866-1874 r1875-1892 h1893",
    "1893.29-30",
    "1893.11-24",
  ],
  rachel: [
    875,
    279,
    161,
    [298, 244, 23],
    181,
    "h1838-1852 l1853-1875 b1876-1886 a1887-1900 r1901-1927 h1928",
    "1928.35-37",
    "1928.10-31",
  ],
  monica: [
    853,
    281,
    154,
    [301, 247, 23],
    183,
    "h1838-1850 l1851-1865 b1866-1890 a1891-1906 r1907-1926 h1927",
    "1927.35-37",
    "1927.10-31",
  ],
  dekisugi: [
    847,
    312,
    218,
    [301, 278, 26],
    222,
    "l372-393 b394-396 a397-403 r404-408 h409-410 b411-415 h416 l417 h418-420",
    "409.20-21 416",
    "409.12-17",
  ],
  nobita: [
    840,
    404,
    225,
    [300, 393, 39],
    335,
    "l151-170 b171-180 a181 r182 b183-189 h190 e191-195",
    "190.12-13",
    "",
  ],
  shizuka: [
    852,
    363,
    197,
    [316, 324, 22],
    271,
    "l438-454 b455-462 a463-464 r465-466 b467-469 h470 b471-491",
    "470.24-25",
    "470.13-20",
  ],
  shinchan: [
    838,
    441,
    308,
    [312, 406, 85],
    332,
    "l116-130 a131-132 r133-135 b136-140 a141-142 r143 h144-145 b146-149 l150",
    "144.15-17",
    "144.9-12",
  ],
  nene: [
    840,
    427,
    240,
    [307, 424, 34],
    373,
    "l91-104 b105-108 h109-116 b117-142 h143-144 b145-150 l151",
    "116.19-20",
    "116.11-16",
  ],
  "ai-chan": [
    838,
    430,
    225,
    [310, 393, 28],
    333,
    "b93-100 l101-108 b109-121 h122 b123-124 h125-126 b127-130 l131",
    "122.22-24",
    "122.11-18",
  ],
  peter: [
    850,
    344,
    219,
    [300, 257, 48],
    168,
    "l269 a270.0 r270.1 b270.2 b271.0-9 a271.10 r271.11 b271.12 b272 h273-274 b276",
    "274.3.1-3",
    "274.2.0-5",
  ],
  brian: [
    850,
    421,
    255,
    [383, 349, 57],
    195,
    "a262-263 h264 l265-268 b269-271 h272-286 b287-292 a293-296 r297-305",
    "278",
    "280-285",
  ],
  lois: [
    850,
    322,
    159,
    [300, 300, 29],
    212,
    "l262-272 r273-277 b278-289 a290-293 b294-295 h296-326",
    "321-324",
    "312-317",
  ],
  "johnny-bravo": [
    860,
    339,
    159,
    [301, 325, 51],
    263,
    "l46-48 b49-58 b64-65 h66-83 b84 h85 a60 r61",
    "81-82",
    "",
  ],
  mitzi: [
    858,
    278,
    143,
    [305, 251, 23],
    196,
    "b52-62 l63-66 a67-73 h74-94 b95-96 h97 b98-99",
    "89-91",
    "82-86",
  ],
  popeye: [
    851,
    429,
    204,
    [300, 383, 53],
    286,
    "l226-228 b229-302 h303-319 b320",
    "313-314 317",
    "307-309",
  ],
  olive: [
    865,
    308,
    132,
    [306, 276, 15],
    191,
    "l226-229 b230 a231-238 h239-242 b243-246 h247-251 b252-253",
    "250-251",
    "",
  ],
  "mean-man": [
    855,
    364,
    218,
    [301, 311, 38],
    239,
    "l231-237 b238-243 h244-272 b273",
    "260-263",
    "266-270",
  ],
};
// Hip and shoulder sockets, separated garment art, and a rear layer for long hair.
// Use these for re-posed arms without leaving the original hand or prop behind.
const tailoring = {
  joey: [552, 98, 332, "1853-1865"],
  rachel: [491, 66, 332, "1876-1886", "1838-1852"],
  monica: [554, 70, 328, "1866-1888", "1838-1850"],
  dekisugi: [508, 71, 349, "394-396 402-403 411-412"],
  nobita: [559, 91, 456, "171-178"],
  shizuka: [552, 64, 404, "455-462"],
  shinchan: [607, 116, 477, "136-140 146-149"],
  nene: [564, 78, 464, "105-108", "109-115"],
  "ai-chan": [588, 76, 469, "100 109-115", "93-99"],
  peter: [698, 138, 427, "271.0-9 272"],
  brian: [716, 88, 491, "269-271 287-292"],
  lois: [591, 78, 387, "278-289 294-295"],
  "johnny-bravo": [585, 170, 382, "52-58 64-65"],
  mitzi: [548, 62, 341, "54-62"],
  popeye: [635, 88, 474, "229-233"],
  olive: [488, 38, 365, "230"],
  "mean-man": [568, 161, 357, "238"],
};
// Original shoe groups, movable lower garment, leg width in SVG units,
// arm width and exposed leg/sock treatment. Keep the designed silhouettes
// when switching from an illustrated pose to a moving skeleton.
const cuts = {
  joey: ["1848-1850", "1851-1852", "", 58, 43],
  rachel: ["1860-1862", "1863-1865", "1866-1875", 35, 37, "bare"],
  monica: ["1860-1862", "1863-1865", "", 55, 39],
  dekisugi: ["387", "388", "391-393", 34, 38, "sock"],
  shizuka: ["453", "454", "", 31, 34, "sock"],
  nobita: ["166", "167", "168-170", 36, 31, "sock"],
  shinchan: ["124", "125", "127-130", 50, 45, "sock"],
  nene: ["97", "98", "101-104", 40, 38, "sock"],
  "ai-chan": ["105", "106", "", 38, 36, "sock"],
  peter: ["269.5", "269.6", "", 40, 39],
  brian: ["266", "267", "", 60, 38],
  lois: ["268", "269", "", 65, 38],
  "johnny-bravo": ["48.0", "48.1", "", 41, 77],
  mitzi: ["66", "63.2-3", "", 31, 36, "bare"],
  popeye: ["227", "228", "", 92, 56],
  olive: ["228.0-1", "228.2-3", "229", 27, 29, "bare"],
  "mean-man": ["232", "232", "", 90, 80],
};
const cache = new Map();
function elements(root, selector) {
  const out = [];
  for (const path of selector.split(" ").filter(Boolean)) {
    const chain = path.split(".");
    const [start, end = start] = chain.pop().split("-").map(Number);
    const parent = chain.reduce((e, i) => e.children[i], root);
    for (let i = start; i <= end; i++) {
      const node = parent.children[i];
      if (!node) throw Error("Card artwork changed at layer " + path);
      out.push(node);
    }
  }
  return out;
}

async function decode(root, defs, nodes) {
  const svg = root.cloneNode(false);
  svg.append(...defs.map((d) => d.cloneNode(true)));
  for (const el of nodes) {
    let node = el.cloneNode(true);
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) {
      const wrapper = p.cloneNode(false);
      wrapper.append(node);
      node = wrapper;
    }
    svg.append(node);
  }
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // Rasterize once, never rebuild SVG paths in the frame loop.
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 900;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, 600, 900).data;
    let left = 600,
      right = 0,
      top = 900,
      bottom = 0;
    for (let i = 3; i < pixels.length; i += 4)
      if (pixels[i]) {
        const x = (i >> 2) % 600,
          y = Math.floor(i / 2400);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    if (right < left) return null;
    const bitmap = await createImageBitmap(
      canvas,
      left,
      top,
      right - left + 1,
      bottom - top + 1,
    );
    return { bitmap, left, top };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadSheet(c) {
  const { id } = c;
  const response = await fetch("/cast/M2D/stage-two/" + id + ".svg");
  if (!response.ok) throw Error("Missing character drawing for " + id);
  const root = new DOMParser().parseFromString(
    await response.text(),
    "image/svg+xml",
  ).documentElement;
  if (root.localName !== "svg") throw Error("Invalid SVG drawing for " + id);
  const [floor, neck, width, oldMouth, oldEye, parts, lipIds, eyeIds] =
    sheets[id];
  const overlay = root.querySelector("#replica-face-pass");
  // The original head already has a swept hair silhouette, separate lenses,
  // temples, nose and a removable grin. The later patch paints a second face.
  if (id === "johnny-bravo") {
    overlay?.remove();
    // Preserve the source crest and separate shades. Leave chin clearance
    // below the teeth even when the neck tilts towards a raised shoulder.
    root.children[68].setAttribute(
      "d",
      "M238 196H362L372 280L361 328Q359 339 348 340H252Q241 339 239 328L228 280Z",
    );
    root.children[69].setAttribute(
      "d",
      "M332 196H362L372 280L361 328Q359 339 348 340H331Q350 271 332 196Z",
    );
    for (const part of elements(root, "81-82"))
      part.setAttribute("transform", "translate(0 47) scale(1 .83)");
  }
  if (id === "joey") {
    for (const eye of overlay?.querySelectorAll('[data-part="eyes"]') || []) {
      const cx = Number(eye.getAttribute("cx")) < 300 ? 272 : 328;
      eye.setAttribute(
        "transform",
        "translate(" +
          cx +
          " 178) scale(1.12 1.24) translate(" +
          -cx +
          " -178)",
      );
    }
  }
  if (id === "shinchan") {
    // Hide the original smile corners and eyebrows with the baked mouth.
    // Retain the continuous skin fill beneath the animated features.
    for (const path of elements(root, "144.7-8 144.18"))
      path.setAttribute("display", "none");
  }
  const mouth =
    {
      joey: [300, 241, 37],
      rachel: [300, 254, 29],
      monica: [300, 254, 28],
      lois: [300, 288, 27],
      mitzi: [302, 256, 20],
      brian: [379, 332, 50],
      "johnny-bravo": [300, 318, 47],
      shinchan: [308, 402, 63],
      olive: [300, 282, 13],
    }[id] || oldMouth;
  const eye =
    {
      joey: 178,
      rachel: 186,
      monica: 186,
      mitzi: 192,
      brian: 214,
      nene: 372,
      "ai-chan": 328,
    }[id] || oldEye;

  const layers = parts
    .split(" ")
    .map((part) => [part[0], elements(root, part.slice(1))]);
  // Pivot the raised hand and forearm together, even when the shirt
  // sits between them in SVG painter order.
  if (overlay?.parentNode) layers.push(["h", [overlay]]);
  // Match the newer authored wardrobe on the old separated SVG pieces.
  const original = fabricKey(c) === id;
  const palette =
    original &&
    {
      shizuka: { "#ff8fb2": "#ffda7c", "#ef6f97": "#e8ac54" },
      dekisugi: {
        "#b9ecd9": "#89cee3",
        "#7fd3b4": "#66acc4",
        "#1f6f78": "#164173",
        "#17545c": "#123057",
      },
      nene: {
        "#ff6fa5": "#ffadb3",
        "#ff8fb2": "#ffadb3",
        "#d94f83": "#da717a",
        "#e8a90e": "#da717a",
      },
      shinchan: { "#ffd21f": "#ef3624", "#ffc93c": "#ca201c" },
      popeye: { "#1673c8": "#103651", "#0f5da6": "#09273d" },
      "mean-man": {
        "#1d6fbc": "#eeb332",
        "#175a9e": "#c78524",
        "#0f4a86": "#a46716",
      },
    }[id];
  if (palette)
    for (const node of root.querySelectorAll("[fill]")) {
      const color = palette[node.getAttribute("fill").toLowerCase()];
      if (color) node.setAttribute("fill", color);
    }
  fitCardOutfit(root, layers, c, neck, tailoring[id][0], tailoring[id][1]);
  const defs = Array.from(root.children).filter((e) =>
    ["defs", "style"].includes(e.localName),
  );
  // The new face must travel with the head, without a second mouth or
  // painted-on pupils showing through the active speech and blink tracks.
  const feature = (key, fallback) => {
    const nodes = Array.from(
      root.querySelectorAll('[data-part="' + key + '"]'),
    );
    const old = elements(root, fallback);
    if (!nodes.length) return old;
    for (const n of old) n.setAttribute("display", "none");
    return nodes;
  };
  const lips = feature("lip", lipIds),
    eyes = feature("eyes", eyeIds),
    brows = feature("brows", "");
  // Indices within each authored eye group. Highlights must follow the iris,
  // while glasses, eyelashes and sclera stay anchored to the head.
  const indices = {
    "ai-chan": "all",
    shinchan: "all",
    nobita: "all",
    brian: [3, 4],
    dekisugi: [2, 3, 4, 5],
    joey: [1, 2, 3, 5, 6, 7],
    lois: [2, 3],
    "mean-man": [1, 2],
    mitzi: [1],
    monica: [1, 2, 3, 6, 7, 8],
    rachel: [1, 2, 3, 6, 7, 8],
    nene: [2, 3],
    peter: [4, 5],
    popeye: [1],
    shizuka: [2, 3, 4, 5, 6, 7],
  }[id];
  const pupils = eyes.filter(
    (_, i) => indices === "all" || indices?.includes(i),
  );
  const fixed = eyes.filter((n) => !pupils.includes(n));
  const [lip, eyesLayer, pupilLayer, browLayer] = await Promise.all([
    decode(root, defs, lips),
    fixed.length && decode(root, defs, fixed),
    pupils.length && decode(root, defs, pupils),
    brows.length && decode(root, defs, brows),
  ]);
  for (const node of [...lips, ...eyes, ...brows])
    node.setAttribute("display", "none");
  const drawings = [];
  for (const [kind, nodes] of layers) {
    const layer = await decode(root, defs, nodes);
    if (layer) drawings.push({ kind, ...layer });
  }
  const [hip, shoulder, shoulderY, shirt, back] = tailoring[id];
  const garment = await decode(
    root,
    defs,
    shirt.split(" ").flatMap((part) => elements(root, part)),
  );
  const [left, right, hem, legWidth, armWidth, legStyle] = cuts[id];
  const [shoeL, shoeR, skirt] = await Promise.all(
    [left, right, hem].map((ids) =>
      ids ? decode(root, defs, elements(root, ids)) : null,
    ),
  );
  if (!shoeL || !shoeR) throw Error("Missing shoe artwork for " + id);
  const rear = back && (await decode(root, defs, elements(root, back)));
  if (!lip || !garment || !drawings.length)
    throw Error("Incomplete character layers for " + id);
  return {
    id,
    floor,
    neck,
    width,
    mouth,
    eye,
    drawings,
    lip,
    eyesLayer,
    pupilLayer,
    browLayer,
    hip,
    shoulder,
    shoulderY,
    garment,
    shoes: [shoeL, shoeR],
    skirt,
    legWidth,
    armWidth,
    legStyle,
    trouser: original && { popeye: "#103651", "mean-man": "#eeb332" }[id],
    rear,
    scale: Math.min(2.77 / floor, 0.00338),
  };
}
// Retain a bounded working set. Eviction drops cache ownership only:
// an already loaded stage may still be drawing one of the same bitmaps.
function decodedBytes(art) {
  const parts = [
    ...art.drawings,
    ...art.shoes,
    art.lip,
    art.eyesLayer,
    art.pupilLayer,
    art.browLayer,
    art.garment,
    art.skirt,
    art.rear,
  ];
  return parts.reduce(
    (n, p) => n + (p?.bitmap ? 4 * p.bitmap.width * p.bitmap.height : 0),
    0,
  );
}
export function loadStageSheet(c) {
  if (!c.stageTwo || !Object.hasOwn(sheets, c.id)) return;
  const key = fabricKey(c);
  let entry = cache.get(key);
  if (entry) {
    cache.delete(key);
    cache.set(key, entry);
    return entry.promise;
  }
  entry = { bytes: 0 };
  entry.promise = loadSheet(c)
    .then((art) => {
      entry.bytes = decodedBytes(art);
      let total = [...cache.values()].reduce((n, v) => n + v.bytes, 0);
      for (const [id, item] of cache) {
        if (total <= 48 * 1024 * 1024 && cache.size <= 6) break;
        if (item.bytes && item !== entry) {
          cache.delete(id);
          total -= item.bytes;
        }
      }
      return art;
    })
    .catch((error) => {
      if (cache.get(key) === entry) cache.delete(key);
      throw error;
    });
  cache.set(key, entry);
  return entry.promise;
}

function pivot(ctx, x, y, angle, sx = 1, sy = 1) {
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(sx, sy);
  ctx.translate(-x, -y);
}
function paint(ctx, part) {
  if (part) ctx.drawImage(part.bitmap, part.left, part.top);
}
function features(ctx, art, frame) {
  drawFeatures(ctx, art, frame);
  if (frame.overlay) {
    ctx.save();
    ctx.translate(300, art.eye);
    ctx.scale(art.width / 0.92, art.width / 0.92);
    frame.overlay();
    ctx.restore();
  }
}
function drawFeatures(ctx, art, frame) {
  const { speech, blink = 0, mood, acting, expression } = frame;
  const motion = acting && frame.beat?.m2d;
  const squint = Math.min(0.5, Math.max(0, acting?.squint || 0));
  const wide = Math.min(0.26, Math.max(0, expression?.wide || 0));
  const [x, y, r] = art.mouth;
  const face = frame.performance?.face;
  ctx.save();
  if (frame.yaw) {
    const profile = Math.sin(frame.yaw * Math.PI);
    ctx.beginPath();
    ctx.rect(300 - art.width * (0.65 - 0.74 * profile ** 4), 0, 600, 900);
    ctx.clip();
  }
  if (art.browLayer) {
    ctx.save();
    ctx.translate(
      0,
      -(face?.brow || 0) * 5 -
        Math.max(-7, Math.min(7, (acting?.brow || 0) * art.width)),
    );
    paint(ctx, art.browLayer);
    ctx.restore();
  }
  if (art.eyesLayer || art.pupilLayer) {
    ctx.save();
    const pop = face ? 1 + face.eyePop - frame.performance.identity.eyes : 1;
    pivot(
      ctx,
      300,
      art.eye,
      0,
      1 + (pop - 1) * 0.28,
      pop *
        Math.max(0.46, Math.min(1.29, (motion?.open ?? 1) + wide - squint)) *
        (1 - 0.95 * Math.min(1, blink)),
    );
    if (art.eyesLayer) paint(ctx, art.eyesLayer);
    if (art.pupilLayer) {
      ctx.translate(
        Math.max(-5, Math.min(5, (frame.gaze || 0) * art.width * 0.38)),
        Math.max(-3, Math.min(3, (acting?.lower || 0) * art.width * 0.12)),
      );
      paint(ctx, art.pupilLayer);
    }
    ctx.restore();
  }
  ctx.restore();
  if (frame.sunglasses && art.id !== "johnny-bravo") {
    ctx.save();
    ctx.translate(300, art.eye);
    ctx.scale(art.width, art.width);
    ctx.fillStyle = "#182538";
    ctx.strokeStyle = "#101119";
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(-0.42, -0.065);
    ctx.lineTo(0.42, -0.065);
    ctx.stroke();
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(sign * 0.176 - 0.155, -0.09, 0.31, 0.19, 0.074);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  drawMouth(ctx, art, frame, [x, y, r]);
}
function drawMouth(ctx, art, frame, [x, y, r], plate = false) {
  const { speech, mood, acting, expression } = frame;
  const motion = acting && frame.beat?.m2d;
  const face = frame.performance?.face;
  const open =
    !frame.speaking || speech.shape === "A" || speech.shape === "X"
      ? 0
      : Math.min(1, speech.volume || 0);
  const round = Math.min(1, speech.round || 0);
  const shape = frame.speaking ? speech.shape : "X";
  if (
    !plate &&
    !open &&
    !frame.speaking &&
    !/Sad|Angry|Nervous|Shocked|Confused|Embarrassed|Deadpan|Suspicious|Smirk|Scared|Worried|Frustrated/.test(
      mood,
    )
  ) {
    paint(ctx, art.lip);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (shape === "A") ctx.scale(0.84, 1);
  const intent = frame.intent;
  if (intent && open > 0) {
    const emphasis = Math.min(1, open * intent.face);
    const snout = art.id === "brian";
    const slant = /Smirk|Sarcastic|Disgust/.test(intent.mood) ? -0.14 * emphasis : 0;
    ctx.transform(1 + (snout ? .28 : .13 * intent.arc) * emphasis, slant, 0,
      1 + (snout ? .32 : /Furious|Shocked|Laugh/.test(intent.mood) ? .21 : .06) * emphasis, 0, 0);
  }
  const emotion = Math.min(1.3, Math.max(0, expression?.gain ?? 1));
  // Keep reactions readable behind dark glasses. Silent reactions never
  // consume the other speaker's vowel envelope.
  if (plate && !frame.speaking) {
    const width =
      {
        Shocked: 0.42,
        Sad: 0.84,
        Angry: 1.04,
        Smirk: 0.86,
        Confused: 0.65,
        Suspicious: 0.72,
        Worried: 0.68,
      }[mood] ?? 1;
    ctx.scale(1 + (width - 1) * emotion, 1);
    ctx.rotate(
      ({ Smirk: -0.22, Confused: 0.18, Suspicious: -0.09, Worried: 0.08 }[
        mood
      ] || 0) * emotion,
    );
  }
  const mouthGain = face && open ? Math.min(1.32, face.mouthScale) : 1;
  // Respect the short jaw clearance of the fitted portraits, including /aa/.
  if(plate && open && ["joey","rachel","monica"].includes(art.id)){
    ctx.translate(0,-r*.072*open)
    ctx.scale(1-.085*open,1-.22*open)
  }
  ctx.scale(
    r *
      (1 +
        Math.max(
          -0.1,
          Math.min(0.13, (motion?.channels.mouthWidth || 0) * 0.17),
        )) *
      (1 - 0.44 * round) *
      (1 + (mouthGain - 1) * 0.42),
    r * mouthGain,
  );
  ctx.lineWidth = plate ? 0.087 : Math.max(0.045, 2.7 / r);
  ctx.lineCap = "round";
  ctx.strokeStyle = plate && ["monica","rachel"].includes(art.id) ? (art.id==="monica"?"#88132a":"#91424e") : "#251519";
  ctx.fillStyle = "#591e2b";
  ctx.beginPath();
  const smile =
    (motion?.frame.corner || 0) +
    (expression?.gain ?? 1) *
      (/Happy|Smirk|Laugh/.test(mood)
        ? 0.21
        : /Sad|Angry|Nervous|Worried|Frustrated/.test(mood)
          ? -0.16
          : 0);
  const h = open > 0.03 ? 0.09 + open * 0.52 : 0;
  if (plate && !frame.speaking) {
    const curve =
      ({
        Happy: 0.47, Laugh: 0.58, Calm: 0.08, Embarrassed: 0.16, Deadpan: 0,
        Sad: -0.42,
        Angry: -0.25,
        Shocked: 0.38,
        Confused: -0.14,
        Smirk: 0.42,
        Worried: -0.33,
        Suspicious: 0.07,
      }[mood] ?? -0.03) * emotion;
    // A held intake of breath has no speech envelope or syllable pulses.
    if (/Shocked|Scared/.test(mood) && emotion>.1) {
      ctx.ellipse(0,0,.72*emotion,.29*emotion,0,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.moveTo(-0.87, 0);
    ctx.quadraticCurveTo(-0.12, curve, 0.87, 0);
    if (/Happy|Laugh/.test(mood) && emotion>.1) {
      ctx.quadraticCurveTo(0,curve*1.72,-.87,0);
      ctx.fillStyle="#fff7e4";
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.moveTo(-0.9, 0);
  ctx.quadraticCurveTo(0, smile - h, 0.9, -(expression?.asymmetry || 0) * 5);
  if (h) {
    ctx.quadraticCurveTo(0, smile + 1.75 * h, -0.9, 0);
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = "#ea7479";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.86, 0.59, h * 0.41, 0, 0, Math.PI * 2);
    ctx.fill();
    if (round < 0.65) {
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(-0.84, -1, 1.68, 1 + smile * 0.5 - h * 0.17);
    }
    if (shape === "G" || shape === "B") {
      ctx.fillStyle = "#fff8e8";
      ctx.fillRect(-1, -0.38, 2, shape === "G" ? 0.42 : 0.65);
      ctx.fillStyle = "#8b5148";
      ctx.fillRect(-1, 0.02, 2, 0.045);
    } else if (shape === "H") {
      ctx.fillStyle = "#f68788";
      ctx.beginPath();
      ctx.ellipse(0, 0.13, 0.32, 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else ctx.stroke();
  ctx.restore();
}
// Cache derived reverse silhouettes per decoded sheet, never per animation frame.
function reverseLayer(art, head, color) {
  const key = head ? "reverseHead" : "reverseCoat";
  if (art[key]) return art[key];
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (head) {
    for (const part of art.drawings) if (part.kind === "h") paint(ctx, part);
  } else paint(ctx, art.garment);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color || "#393031";
  ctx.fillRect(0, 0, 600, 900);
  ctx.globalCompositeOperation = "source-atop";
  ctx.strokeStyle = "rgba(18,12,13,.24)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (head) {
    for (const x of [-0.25, -0.13, 0.13, 0.25]) {
      ctx.moveTo(300 + x * art.width, art.eye - art.width * 0.43);
      ctx.quadraticCurveTo(
        300 + x * art.width * 1.4,
        art.eye,
        300 + x * art.width * 0.7,
        art.neck,
      );
    }
  } else {
    ctx.moveTo(300, art.neck);
    ctx.lineTo(300, art.hip);
    ctx.moveTo(300 - art.shoulder, art.shoulderY);
    ctx.quadraticCurveTo(
      300,
      art.shoulderY + 50,
      300 + art.shoulder,
      art.shoulderY,
    );
  }
  ctx.stroke();
  art[key] = canvas;
  return canvas;
}
function paintContact(ctx, step, width) {
  const weight = Math.exp(-step.lift * 12);
  ctx.save();
  ctx.fillStyle = "rgba(39,17,35," + 0.16 * weight + ")";
  ctx.beginPath();
  ctx.ellipse(
    step.x,
    -step.depth,
    Math.max(0.142, width * 0.68),
    0.023,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();
}
export function drawStageLeg(
  ctx,
  art,
  c,
  q,
  g,
  leg,
  hip,
  seat,
  dance,
  boot,
  step,
) {
  const scale = art.scale;
  const { ankle, knee } = leg;
  const angle = step?.angle ?? leg.angle;
  const width = art.legWidth * scale;
  const stride = Math.min(1, -hip / 0.85);
  const spread = art.stance
    ? Math.max(width * 0.56, art.stance * scale, seat * 0.19)
    : Math.max(
        width * 0.59,
        Math.min(0.17, art.shoulder * scale * 0.5),
        seat * 0.205,
      );
  const pelvis = art.stance
    ? Math.min(spread, art.shoulder * scale * 0.57)
    : spread;
  const sx = step?.sx ?? q * pelvis * (g.moving ? 0.74 : 1);
  const strideX = g.moving
    ? sx * 0.54 + ankle.z * stride
    : q * spread + (dance ? ankle.z * 0.26 : 0);
  const x = step?.x ?? strideX + seat * 0.068;
  const sole = step?.sole ?? -(ankle.y - 0.093) * stride;
  const y = step
    ? step.y
    : sole -
      (art.boot
        ? art.unit * scale * (art.id === "johnny-bravo" ? 9 : 17)
        : 0.078);
  const kx = step
    ? step.kx
    : g.moving
      ? knee.z * stride + sx * 0.36
      : (sx + x) * 0.5 + 0.19 * seat + (art.sheet ? q * 0.012 : 0);
  const ky =
    step?.ky ?? hip * (g.moving ? knee.y / g.height : 0.52) - seat * 0.075;
  if (step) paintContact(ctx, step, width);
  const color = art.trouser || (art.legStyle ? c.skin : c.pants || c.bottoms);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  const rings = limbSkin(sx,hip-(art.sheet?.049:.026),kx,ky,x,y+(art.sheet?.024:0),width*.5,width*.46,width*.05);
  const stroke = (ink, w, from = 0) => {
    if (!from && w >= width) {
      fillStrip(ctx,rings,ink,(w-width)*.5,0,!!art.sheet);
      return;
    }
    ctx.beginPath();
    if (from) ctx.moveTo(kx + (x - kx) * from, ky + (y - ky) * from);
    else {
      ctx.moveTo(sx,hip);
      for(const [px,py] of rings.slice(1,-1))ctx.lineTo(px,py);
    }
    // Keep the knee round, with a flat cuff tucked inside the upper shoe.
    ctx.lineCap = art.sheet ? "butt" : "round";
    const inset = art.sheet ? Math.min(0.094, width * 0.21) : 0;
    const cuff = art.sheet ? Math.min(0.05, width * 0.28) : 0;
    ctx.lineTo(x + (kx - x) * inset, y + (art.sheet ? 0.024 - cuff : 0));
    if (art.sheet) ctx.lineTo(x, y + 0.024);
    ctx.lineWidth = w;
    ctx.strokeStyle = ink;
    ctx.stroke();
  };
  stroke("#211919", width + 0.028);
  stroke(color, width);
  stroke("rgba(55,27,28,.12)", width * 0.48);
  if (art.boot && (art.id === "mean-man" || art.id === "johnny-bravo")) {
    // The cuff follows both end points of the shin.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(kx - x, y - ky));
    ctx.lineWidth = 0.014;
    ctx.strokeStyle = "#311f29";
    ctx.fillStyle = art.trouser;
    ctx.beginPath();
    ctx.roundRect(
      -width * 0.56,
      -width * 0.36,
      width * 1.12,
      width * 0.31,
      0.023,
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if (
    art.legStyle === "sock" ||
    (art.boot && ["shinchan", "nobita"].includes(art.id))
  ) {
    stroke("#302021", width + 0.029, 0.62);
    stroke("#fffaf0", width, 0.62);
  }
  if (art.boot) {
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(0, sole - y);
    boot(ctx, art, q, 0);
    ctx.restore();
    return;
  }
  const shoe = art.shoes[q < 0 ? 0 : 1];
  const ratio = Math.min(scale, 0.44 / shoe.bitmap.width);
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(0, 0.078);
  ctx.scale(art.id === "mean-man" && q > 0 ? -ratio : ratio, ratio);
  ctx.drawImage(shoe.bitmap, -shoe.bitmap.width * 0.5, -shoe.bitmap.height);
  ctx.restore();
}
export function drawTailoring(
  ctx,
  art,
  legs,
  yaw = 0,
  jacket,
  movingLegs = false,
) {
  ctx.save();
  ctx.scale(art.scale, art.scale);
  ctx.translate(-300, legs ? -art.floor : -art.hip);
  if (legs) {
    for (const part of art.drawings) if (part.kind === "l") paint(ctx, part);
  } else {
    paint(ctx, art.rear);
    if (art.id === "mitzi" && movingLegs) {
      // Bend the lower skirt at the waist. Keep the neckline on the rig.
      const waist = art.hip;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 600, waist + 1);
      ctx.clip();
      paint(ctx, art.garment);
      ctx.restore();
      ctx.save();
      ctx.translate(0, waist);
      ctx.scale(
        1,
        Math.max(0.24, Math.min(0.94, (movingLegs / art.scale - 58) / 245)),
      );
      ctx.translate(0, -waist);
      ctx.beginPath();
      ctx.rect(0, waist, 600, 900 - waist);
      ctx.clip();
      paint(ctx, art.garment);
      ctx.restore();
      ctx.restore();
      return;
    }
    if (movingLegs && art.skirt) {
      ctx.save();
      pivot(
        ctx,
        300,
        art.hip,
        0,
        1,
        Math.min(1, movingLegs / ((art.floor - art.hip) * art.scale)),
      );
      paint(ctx, art.skirt);
      ctx.restore();
    }
    if (yaw > 0.55) ctx.drawImage(reverseLayer(art, false, jacket), 0, 0);
    else paint(ctx, art.garment);
  }
  ctx.restore();
}
export function drawSheetHead(ctx, art, frame) {
  ctx.save();
  const yaw = frame.yaw || 0;
  const profile = Math.sin(yaw * Math.PI);
  ctx.translate(0.085 * profile, 0);
  ctx.scale(1 - 0.13 * profile, 1);
  if (renderPlate(ctx, art, frame, drawMouth, true)) {
    ctx.restore();
    return;
  }
  const scale = 0.92 / art.width;
  ctx.scale(scale, scale);
  ctx.translate(-300, -art.eye);
  if (yaw > 0.55) {
    const reverse = reverseLayer(
      art,
      true,
      art.id === "brian" ? frame.skin : frame.hair,
    );
    ctx.save();
    ctx.shadowColor = "#211715";
    ctx.shadowBlur = 3;
    ctx.drawImage(reverse, 0, 0);
    ctx.restore();
    ctx.restore();
    return;
  }
  if (art.id === "brian") {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 600, 423);
    ctx.clip();
    paint(ctx, art.garment);
    ctx.restore();
  }
  for (const part of art.drawings)
    if (part.kind === "h" && !(art.rear && part === art.drawings[0]))
      paint(ctx, part);
  if (profile > 0) {
    ctx.translate(300 + art.width * 0.085 * profile, 0);
    ctx.scale(1 - 0.19 * profile, 1);
    ctx.translate(-300, 0);
  }
  features(ctx, art, frame);
  ctx.restore();
}
export function drawSheetActor(ctx, art, frame) {
  if (renderPlate(ctx, art, frame, drawMouth)) return;
  const { tilt, t, beat, signature } = frame;
  const motion = frame.performance;
  const scale = art.scale;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-300, -art.floor);
  const hip = art.hip;
  if (motion) {
    const { scaleX, scaleY, translateY } = motion.sheet;
    // Feet stay planted. Absorb the beat displacement above the ground.
    pivot(
      ctx,
      300,
      art.floor,
      0,
      scaleX,
      Math.min(1.095, scaleY - translateY / art.floor),
    );
  }
  const strength = Math.min(1, beat.energy * beat.build);
  const breathe = Math.sin(t * 3.3) * 0.006;
  const lean =
    Math.max(-0.09, Math.min(0.09, (beat.m2d?.lean || 0) * 0.56)) +
    (motion?.sheet.lean || 0) +
    (signature?.shake || 0) * 0.018 * strength * Math.sin(t * 31) +
    (signature?.lean || 0) * 0.21 * strength +
    0.009 * Math.sin(t * 2.8);
  const flex =
    Math.max(-0.055, Math.min(0.055, -(beat.m2d?.squash || 0) * 0.35)) +
    ((signature?.stretch || 0) - (signature?.squash || 0)) * 0.29 * strength;
  const headScale = motion ? 1 + motion.head.scale - motion.identity.head : 1;
  const head = () =>
    pivot(
      ctx,
      300,
      art.neck,
      Math.max(
        -0.18,
        Math.min(
          0.18,
          tilt +
            (art.pupilLayer ? 0 : (frame.gaze || 0) * 0.75) +
            (motion?.head.tilt || 0),
        ),
      ) +
        0.012 * Math.sin(t * 2.3),
      headScale,
      headScale,
    );
  const spine = () =>
    pivot(
      ctx,
      300,
      hip,
      lean,
      1 - flex * 0.3 + (beat.m2d?.puff || 0) * 0.035,
      1 + breathe + flex,
    );
  for (const part of art.drawings) {
    ctx.save();
    if (part.kind === "e" && !frame.preview && !/Sad|Cry/.test(frame.mood)) {
      ctx.restore();
      continue;
    }
    if (part.kind !== "l") spine();
    if (part.kind === "h" || part.kind === "e") head();
    if (part.kind === "a" || part.kind === "r") {
      const side = part.kind === "a" ? -1 : 1;
      const hand = side < 0 ? beat.m2d?.handL : beat.m2d?.handR;
      const lift = (signature?.armRaise || 0) + (signature?.propLift || 0);
      pivot(
        ctx,
        300 + side * art.shoulder,
        art.shoulderY,
        side *
          (Math.max(
            -0.22,
            Math.min(
              0.22,
              (hand?.x || 0) * side * 0.45 - (hand?.y || 0) * 0.65,
            ),
          ) +
            0.024 * Math.sin(t * 4) +
            (motion
              ? 0.5 * motion.arms.swing - 0.46 * motion.arms.followThrough
              : 0) +
            0.09 * strength * lift +
            0.05 * (beat.hand || 0)),
      );
    }
    paint(ctx, part);
    ctx.restore();
  }
  if (frame.print?.text?.trim()) {
    ctx.save();
    const lower = frame.print.area === "Lower";
    if (!lower) spine();
    ctx.translate(
      300,
      lower ? hip + 24 : art.shoulderY + (hip - art.shoulderY) * 0.37,
    );
    ctx.scale(frame.side || 1, 1);
    printText(
      ctx,
      frame.print,
      0,
      0,
      Math.min(160, art.shoulder * (lower ? 0.68 : 1.12)),
    );
    ctx.restore();
  }
  ctx.save();
  spine();
  head();
  features(ctx, art, frame);
  ctx.restore();
  ctx.restore();
}
