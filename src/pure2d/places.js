// Open-world 2D places library (M2D style: thick outlines, flat colour,
// cel shadow, paper grain, detailed backgrounds — never plain).
//
// Pure data + pure functions. No DOM, no canvas, no imports. The canvas
// draw-spec generator lives in ./placeRender.js and consumes placeFrame().
//
// Coordinate system: a normalised 1000 x 1000 stage (x right, y down).
// Walk scenes are wider than the stage: `scrollWidth` is the full world
// width and placeFrame(place, t, { scrollX }) pans a 1000-wide window
// across it with per-layer parallax. Static interiors have scrollWidth 1000.
//
// Every preloaded place carries: id, name, aliases, category, palette
// (day/evening/night), layers { bg, mg, fg } of detailed elements,
// propAnchors, floorLine, safeActingArea, ambientLife cues, weather
// variants, parallax factors, scrollWidth, and connections to other place
// ids (doorway / street / stairs continuity for open-world walks).
// Religious places are exterior-only, architectural, no caricature, no
// deity figures, no fake sacred script used as decoration.

export const STAGE = Object.freeze({ width: 1000, height: 1000 });
export const TIMES_OF_DAY = Object.freeze(['day', 'evening', 'night']);
export const WEATHERS = Object.freeze([
  'clear', 'rain', 'fog', 'wind', 'heat', 'snow', 'window-rain', 'golden-hour',
]);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slug = (s) => norm(s).replace(/ /g, '-');
const human = (s) => String(s).replace(/-/g, ' ');

// Deterministic 0..1 hash — same input, same layout, every render.
function hash01(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}
const jitter = (seed, amt) => (hash01(seed) - 0.5) * 2 * amt;

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// ---------------------------------------------------------------- palettes
// Per-category day/evening/night palettes. Roles: sky (backdrop), wall,
// floor, accent (signs/hero colour), foliage, glow (windows/lamps), water,
// paper (cards/posters), ink (thick outline), shadow (cel shade).
const P = (sky, wall, floor, accent, foliage, glow, water, paper) => ({
  day:     { sky, wall, floor, accent, foliage, glow, water, paper, ink: '#26221f', shadow: 'rgba(38,34,31,0.18)' },
  evening: { sky: '#f2a65a', wall, floor, accent, foliage, glow: '#ffd98a', water, paper, ink: '#2b2018', shadow: 'rgba(43,32,24,0.26)' },
  night:   { sky: '#232946', wall: '#3a3f5c', floor: '#2e3248', accent, foliage: '#2f4a3a', glow: '#ffe9a8', water: '#2c4a6b', paper: '#cfc7b4', ink: '#14161f', shadow: 'rgba(10,12,20,0.4)' },
});

export const CATEGORIES = {
  urban:       { label: 'Urban outdoors', indoor: false, scrollWidth: 2600, floorY: 845, palette: P('#aee2ff', '#f4c98b', '#8d8578', '#e4572e', '#5da85f', '#fff3b0', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'rain', 'fog', 'wind', 'heat'], ambient: ['crowd-bob', 'vehicle-pass', 'sign-flicker', 'pigeon-flutter'],
                 base: { bg: 'skyline distant-buildings water-tank billboard', mg: 'street-lamp shopfront-awning road-markings planter', fg: 'kerb-edge hanging-wires foreground-leaf' } },
  transit:     { label: 'Transit hub', indoor: true, scrollWidth: 2200, floorY: 850, palette: P('#cfe8f5', '#e8e2d4', '#9aa3ad', '#1d6fb8', '#6aae6f', '#fff3b0', '#7fc8d8', '#ffffff'),
                 weather: ['clear', 'window-rain', 'fog'], ambient: ['announcement-board-flip', 'crowd-bob', 'rolling-suitcase', 'clock-tick'],
                 base: { bg: 'departure-board big-windows ceiling-beams wall-clock', mg: 'bench sign-pillar planter queue-railing', fg: 'floor-reflection foreground-sign-edge luggage-wheel' } },
  nature:      { label: 'Nature', indoor: false, scrollWidth: 2400, floorY: 855, palette: P('#aee2ff', '#cfe3b8', '#7fae5a', '#e4572e', '#3e8e4f', '#fff3b0', '#5fb8d8', '#fff8e7'),
                 weather: ['clear', 'rain', 'fog', 'wind', 'heat'], ambient: ['leaf-sway', 'bird-cross', 'grass-wave', 'cloud-drift'],
                 base: { bg: 'distant-hills cloud-band tree-line birds', mg: 'big-tree bush-cluster path-edge rocks', fg: 'grass-tufts foreground-leaf fallen-petals' } },
  home:        { label: 'Home interior', indoor: true, scrollWidth: 1000, floorY: 860, palette: P('#f7e3c3', '#f2d5b8', '#b07d4f', '#d96c47', '#6aae6f', '#ffe9a8', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'window-rain', 'golden-hour'], ambient: ['curtain-sway', 'ceiling-fan-spin', 'steam-rise', 'wall-clock-tick'],
                 base: { bg: 'wall-pictures window-with-curtains wall-shelf skirting-board', mg: 'rug plant-pot floor-lamp side-table', fg: 'foreground-doorframe hanging-plant-edge floor-shadow' } },
  work:        { label: 'Workplace', indoor: true, scrollWidth: 1400, floorY: 855, palette: P('#d8ecf7', '#e6e9ee', '#8b93a1', '#2a7f9e', '#6aae6f', '#fff3b0', '#7fc8d8', '#ffffff'),
                 weather: ['clear', 'window-rain', 'golden-hour'], ambient: ['monitor-glow-pulse', 'ac-vent-ribbon', 'phone-ring-shiver', 'blind-slat-light'],
                 base: { bg: 'glass-partition window-blinds notice-board ceiling-lights', mg: 'desk-row office-chair plant-pot whiteboard', fg: 'desk-edge foreground-monitor-corner cable-curve' } },
  education:   { label: 'Education', indoor: true, scrollWidth: 1800, floorY: 855, palette: P('#d8ecf7', '#f0e0bc', '#a98a5f', '#38618c', '#6aae6f', '#fff3b0', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'window-rain', 'golden-hour'], ambient: ['ceiling-fan-spin', 'paper-flutter', 'distant-bell-sway', 'dust-motes'],
                 base: { bg: 'notice-board tall-windows wall-clock bunting', mg: 'bench-row bookshelf plant-pot dustbin', fg: 'desk-edge foreground-book-stack floor-shadow' } },
  food:        { label: 'Food & drink', indoor: true, scrollWidth: 1400, floorY: 855, palette: P('#ffe3b3', '#f4d8a8', '#a9713f', '#c0392b', '#6aae6f', '#ffd98a', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'window-rain', 'golden-hour'], ambient: ['steam-rise', 'hanging-lamp-sway', 'cup-clink-sparkle', 'menu-board-flicker'],
                 base: { bg: 'menu-board hanging-lamps framed-posters shelf-jars', mg: 'counter-front table-set plant-pot chalkboard', fg: 'foreground-table-edge steam-wisp menu-card' } },
  celebration: { label: 'Celebration & nightlife', indoor: true, scrollWidth: 1800, floorY: 850, palette: P('#3b2d5c', '#5c3d7a', '#3a2c50', '#f2c14e', '#4a7a5a', '#ffd98a', '#4a6b9e', '#fff3d6'),
                 weather: ['clear', 'golden-hour'], ambient: ['string-light-twinkle', 'confetti-drift', 'speaker-pulse', 'crowd-bob'],
                 base: { bg: 'string-lights backdrop-drapes light-rig banner', mg: 'stage-edge speaker-stack planter photo-booth-frame', fg: 'confetti-foreground foreground-light-bokeh crowd-hands' } },
  sacred:      { label: 'Sacred exterior (respectful)', indoor: false, scrollWidth: 1600, floorY: 850, palette: P('#bfe3f2', '#f2e4c4', '#c9b18a', '#d98a2b', '#5da85f', '#ffe9a8', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'rain', 'fog', 'golden-hour'], ambient: ['leaf-sway', 'lamp-glow-steady', 'bird-cross', 'flag-gentle-wave'],
                 base: { bg: 'tree-line distant-rooftops cloud-band birds', mg: 'courtyard-wall entrance-gate lamp-post notice-board-blank', fg: 'stone-path-edge foreground-leaf fallen-petals' } },
  care:        { label: 'Care, health & grooming', indoor: true, scrollWidth: 1400, floorY: 855, palette: P('#dff2ee', '#eef4f2', '#a8bcb8', '#2a9d8f', '#6aae6f', '#fff3b0', '#7fc8d8', '#ffffff'),
                 weather: ['clear', 'window-rain'], ambient: ['wall-clock-tick', 'plant-leaf-sway', 'soft-light-pulse', 'curtain-sway'],
                 base: { bg: 'info-posters wall-clock window-blinds ceiling-lights', mg: 'waiting-bench plant-pot reception-counter sign-pillar', fg: 'floor-reflection foreground-doorframe hand-sanitiser-stand' } },
  vehicle:     { label: 'Vehicle interior / ride', indoor: true, scrollWidth: 1000, floorY: 880, palette: P('#aee2ff', '#4a4a55', '#33333d', '#f2c14e', '#5da85f', '#fff3b0', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'rain', 'fog', 'golden-hour'], ambient: ['passing-scenery', 'mirror-vibration', 'hanging-charm-sway', 'speed-line-pulse'],
                 base: { bg: 'passing-buildings passing-trees road-ahead sky-band', mg: 'dashboard-edge seat-back mirror hanging-charm', fg: 'foreground-seat-corner window-frame-edge speed-lines' } },
  civic:       { label: 'Civic & institutional', indoor: true, scrollWidth: 1600, floorY: 850, palette: P('#d8ecf7', '#e8ddc8', '#9a8a6d', '#7a3b2e', '#5da85f', '#fff3b0', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'window-rain', 'golden-hour'], ambient: ['flag-gentle-wave', 'wall-clock-tick', 'paper-flutter', 'dust-motes'],
                 base: { bg: 'tall-windows wall-panels emblem-plaque-blank ceiling-lights', mg: 'long-desk chair-row plant-pot flag-stand', fg: 'desk-edge foreground-paper-stack floor-shadow' } },
  leisure:     { label: 'Leisure & sport', indoor: false, scrollWidth: 2000, floorY: 855, palette: P('#aee2ff', '#cfe3b8', '#6fae5a', '#e4572e', '#3e8e4f', '#fff3b0', '#5fb8d8', '#fff8e7'),
                 weather: ['clear', 'rain', 'wind', 'golden-hour'], ambient: ['crowd-bob', 'flag-gentle-wave', 'leaf-sway', 'cloud-drift'],
                 base: { bg: 'distant-stands floodlight-masts tree-line cloud-band', mg: 'railing bench-row planter sign-board', fg: 'grass-tufts foreground-railing-edge fallen-petals' } },
  heritage:    { label: 'Heritage', indoor: false, scrollWidth: 2000, floorY: 850, palette: P('#bfe3f2', '#e8cf9e', '#b89a68', '#b3541e', '#5da85f', '#ffe9a8', '#7fc8d8', '#fff8e7'),
                 weather: ['clear', 'fog', 'golden-hour', 'rain'], ambient: ['bird-cross', 'leaf-sway', 'flag-gentle-wave', 'dust-motes'],
                 base: { bg: 'distant-hills tree-line cloud-band birds', mg: 'stone-wall arched-gateway lamp-post planter', fg: 'stone-path-edge foreground-leaf grass-tufts' } },
};

// ---------------------------------------------------------- element builder
// Shared builders per kind-family + per-place token lists keep the data
// compact while every layer stays detailed (signs, props, furniture,
// plants, windows, texture). An element is a plain draw-spec seed:
// { id, kind, layer, shape, x, y, w, h, fillRole, label?, detail, z, repeat? }
// x/y/w/h are in world units (see STAGE); placeFrame applies parallax.

const SHAPE_RULES = [
  [/dome|minaret|spire|shikhara|turret|gopuram/, 'dome'],
  [/arch|gateway|doorway|entrance|alcove|niche/, 'arch'],
  [/window|mirror|screen|monitor|tv|poster|picture|painting|board|sign|banner|billboard|menu|plaque|frame|photo|clock|chart|map|panel|glass/, 'rect'],
  [/tree|plant|bush|leaf|grass|flower|hedge|palm|vine|fern|crop|wheat|rice/, 'plant'],
  [/lamp|light|lantern|diya|candle|bulb|floodlight|neon|string-lights|fairy/, 'lamp'],
  [/table|desk|counter|bench|sofa|bed|chair|stool|shelf|rack|stand|stall|cart|kiosk|podium|lectern/, 'furniture'],
  [/cloud|smoke|steam|mist|fog-band|bokeh/, 'cloud'],
  [/hill|mountain|dune|roof|tent|umbrella|awning|canopy|peak/, 'triangle'],
  [/water|river|pool|sea|wave|fountain|lake|puddle|waterfall|stream/, 'wave'],
  [/road|path|floor|kerb|track|pitch|platform|corridor-floor|steps|stair|bridge|deck|runway/, 'band'],
  [/wire|cable|rope|railing|fence|queue|line|rail|pole|pillar|column|mast|post/, 'line'],
  [/wheel|tyre|ball|globe|plate|thali|tray|pot|jar|cup|bucket|drum/, 'circle'],
  [/building|skyline|house|hut|shopfront|wall|tower|block|facade|stand-row|seats|row|stack|pile|crate|box/, 'block'],
];
const FILL_RULES = [
  [/tree|plant|bush|leaf|grass|flower|hedge|palm|vine|fern|crop|wheat|rice|garden|lawn|pitch|field/, 'foliage'],
  [/water|river|pool|sea|wave|fountain|lake|puddle|waterfall|stream|sky|cloud/, 'water'],
  [/lamp|light|lantern|diya|candle|bulb|window|glow|neon|screen|monitor/, 'glow'],
  [/sign|banner|billboard|menu|poster|awning|umbrella|flag|bunting|curtain|drape|sofa|bedding|carpet|rug/, 'accent'],
  [/road|path|floor|kerb|platform|steps|stair|deck|ground|sand|stone|rock/, 'floor'],
  [/paper|book|card|notice|chart|map|photo|picture|plate|thali/, 'paper'],
];
const SIZE_RULES = [ // [regex, w, h] in stage units, before layer scaling
  [/skyline|distant|tree-line|cloud-band|hills|stands|sky-band/, 900, 260],
  [/building|facade|shopfront|house|tower|block|wall|gateway|entrance/, 340, 420],
  [/tree|palm|pillar|column|mast|pole|lamp-post|floodlight/, 90, 380],
  [/window|mirror|screen|board|billboard|banner|poster|picture|painting|menu/, 220, 180],
  [/table|desk|counter|bench|sofa|bed|stall|cart|kiosk/, 300, 130],
  [/chair|stool|plant-pot|dustbin|bucket|crate|box|stack|pile/, 110, 150],
  [/sign|plaque|clock|frame|photo|card|book/, 130, 110],
  [/grass|petals|tufts|rocks|puddle|markings|reflection|shadow|edge/, 260, 60],
  [/lamp|lantern|diya|candle|bulb|charm/, 70, 110],
  [/bush|hedge|plant|flower|fern/, 180, 140],
];
function classify(kind) {
  const shape = (SHAPE_RULES.find(([re]) => re.test(kind)) || [, 'block'])[1];
  const fillRole = (FILL_RULES.find(([re]) => re.test(kind)) || [, 'wall'])[1];
  const [, w, h] = SIZE_RULES.find(([re]) => re.test(kind)) || [, 200, 180];
  return { shape, fillRole, w, h };
}

const LAYER_BAND = { // y-centre band + scale per layer; FG frames the edges
  bg: { yLo: 90, yHi: 470, scale: 0.92, z: 0 },
  mg: { yLo: 400, yHi: 760, scale: 1.0, z: 10 },
  fg: { yLo: 700, yHi: 960, scale: 1.18, z: 30 },
};

function buildElements(placeId, layer, kinds, scrollWidth, signText) {
  const band = LAYER_BAND[layer];
  const n = Math.max(1, kinds.length);
  let signPlaced = false;
  return kinds.map((kind, i) => {
    const c = classify(kind);
    const w = Math.round(c.w * band.scale * (0.85 + hash01(`${placeId}:${kind}:w`) * 0.4));
    const h = Math.round(c.h * band.scale * (0.85 + hash01(`${placeId}:${kind}:h`) * 0.35));
    // Spread across the scrollable world; FG hugs left/right edges so the
    // safe acting area in the middle stays readable.
    let x;
    if (layer === 'fg') {
      const side = i % 2 === 0 ? 0 : 1;
      const tile = Math.floor(i / 2);
      x = tile * STAGE.width + (side ? STAGE.width - w * 0.72 : -w * 0.28) + jitter(`${placeId}:${kind}:x`, 36);
    } else {
      x = ((i + 0.5) / n) * scrollWidth - w / 2 + jitter(`${placeId}:${kind}:x`, 60);
    }
    const y = clamp(
      band.yLo + ((i * 0.618) % 1) * (band.yHi - band.yLo) + jitter(`${placeId}:${kind}:y`, 34) - h / 2,
      -40, STAGE.height - 30,
    );
    const isSign = /sign|board|banner|billboard|menu|plaque|nameplate/.test(kind);
    if (isSign && !signPlaced && layer !== 'fg') { x = clamp(x, 60, 620); signPlaced = true; }
    return {
      id: `${placeId}-${layer}-${i}-${kind}`,
      kind, layer, shape: c.shape, fillRole: c.fillRole,
      x: Math.round(x), y: Math.round(y), w, h,
      label: isSign && signText ? signText : undefined,
      detail: `${human(kind)} — flat colour, thick ink outline, cel shadow, paper-grain texture`,
      z: band.z + i,
      repeat: scrollWidth > STAGE.width && layer !== 'fg' ? Math.ceil(scrollWidth / STAGE.width) : 1,
    };
  });
}

const tokens = (s) => (Array.isArray(s) ? s : String(s ?? '').split(/[\s,]+/).filter(Boolean));
const uniq = (arr) => [...new Set(arr)];

function buildAmbient(placeId, kinds) {
  return uniq(kinds).map((kind, i) => ({
    id: `${placeId}-ambient-${kind}`,
    kind,
    description: `${human(kind)} (ambient life cue)`,
    period: 2.4 + hash01(`${placeId}:${kind}:p`) * 5.6, // seconds per cycle
    phase: hash01(`${placeId}:${kind}:ph`),
    amplitude: 0.35 + hash01(`${placeId}:${kind}:a`) * 0.65,
    layer: /crowd|vehicle|rolling|passing/.test(kind) ? 'mg' : i % 3 === 0 ? 'fg' : 'bg',
  }));
}

function buildWeather(placeId, variants) {
  return uniq(variants).map((id) => ({
    id,
    overlay: { clear: 'none', rain: 'rain-streaks', 'window-rain': 'glass-droplets', fog: 'fog-band',
               wind: 'leaf-drift', heat: 'heat-shimmer', snow: 'snowfall', 'golden-hour': 'warm-wash' }[id] ?? 'none',
    particles: { rain: 90, 'window-rain': 40, snow: 70, wind: 26, fog: 8, heat: 0, clear: 0, 'golden-hour': 14 }[id] ?? 0,
    lightDelta: { clear: 0, rain: -0.18, 'window-rain': -0.1, fog: -0.22, wind: -0.05,
                  heat: 0.12, snow: 0.08, 'golden-hour': 0.16 }[id] ?? 0,
    seed: Math.round(hash01(`${placeId}:weather:${id}`) * 1e6),
  }));
}

function buildAnchors(placeId, props, safe, floorY) {
  const spots = [
    { id: 'actor-left', x: safe.x + 60, y: floorY, surface: 'floor', holdable: false },
    { id: 'actor-centre', x: 500, y: floorY, surface: 'floor', holdable: false },
    { id: 'actor-right', x: safe.x + safe.w - 60, y: floorY, surface: 'floor', holdable: false },
    { id: 'table-height', x: 500, y: floorY - 210, surface: 'table', holdable: true },
    { id: 'hand-height', x: 560, y: floorY - 300, surface: 'hand', holdable: true },
    { id: 'overhead-sign', x: 500, y: 150, surface: 'wall', holdable: false },
  ];
  const propAnchors = props.map((prop, i) => ({
    id: `${placeId}-prop-${prop}`,
    prop,
    x: Math.round(140 + ((i + 0.5) / Math.max(1, props.length)) * 720),
    y: Math.round(floorY - 120 - hash01(`${placeId}:${prop}:ay`) * 190),
    surface: /cup|phone|book|bag|plate|umbrella|ball|mic|file|ticket/.test(prop) ? 'hand' : 'set',
    holdable: /cup|phone|book|bag|plate|umbrella|ball|mic|file|ticket|flower|diary/.test(prop),
    scale: 0.8 + hash01(`${placeId}:${prop}:as`) * 0.5,
  }));
  return [...spots.map((s) => ({ ...s, prop: null, scale: 1 })), ...propAnchors];
}

const VIA_BY_PAIR = (from, to) => {
  if (from.category === 'sacred' || to?.category === 'sacred') return 'courtyard-gate';
  if (from.category === 'home' && to?.category === 'home') return 'doorway';
  if (from.category === 'vehicle' || to?.category === 'vehicle') return 'vehicle-door';
  if (from.category === 'transit' || to?.category === 'transit') return 'platform-walk';
  if (from.category === 'education' && to?.category === 'education') return 'corridor';
  if (!from.indoor && to && !to.indoor) return 'street';
  return 'doorway';
};

// ------------------------------------------------------------- place specs
// Compact per-place overrides on top of the shared category builders:
// sign text, hero BG/MG/FG element tokens, hero props, extra ambient cues,
// connections (continuity to other place ids) and small overrides.
// b/m/f = background/midground/foreground tokens, p = props, a = ambient,
// c = connections, x = extra overrides (scroll, floorY, accent, weather…).
const S = (id, name, category, sign, b, m, f, p, a, c, x = {}) =>
  ({ id, name, category, sign, b, m, f, p, a, c, ...x });

const SPECS = [
  // ---- urban / transit -------------------------------------------------
  S('city-street', 'City Street', 'urban', 'MG ROAD',
    'skyline billboard shopfront-row traffic-signal-building', 'shopfront-awning bus-shelter street-lamp parked-scooter-row crossing-stripes',
    'kerb-edge manhole-cover foreground-leaf', 'phone shopping-bag umbrella newspaper',
    'traffic-light-cycle horn-ripple banner-flutter', 'market cafe-counter bus-stop rain-street apartment-corridor'),
  S('market', 'Market', 'urban', 'SABZI MANDI',
    'shopfront-row hanging-banner tarpaulin-roofs', 'vegetable-stall fruit-crates weighing-scale vendor-umbrella hanging-garlands',
    'crate-stack foreground-leaf jute-sack', 'shopping-bag vegetable-basket flower-garland coins',
    'vendor-call-bob tarpaulin-flap scale-needle-sway', 'city-street tea-stall night-bazaar mandir'),
  S('mall', 'Mall', 'urban', 'CITY CENTRE MALL',
    'glass-facade atrium-balconies escalator-bridge store-signs', 'escalator kiosk fountain-basin bench-row',
    'planter-edge glass-railing shopping-bag-cluster', 'shopping-bag coffee-cup phone',
    'escalator-flow fountain-sparkle sign-flicker', 'city-street cafe-counter cinema gaming-room lift',
    { indoor: true, scroll: 2000, weather: ['clear', 'window-rain'] }),
  S('metro', 'Metro Station', 'transit', 'METRO • PLATFORM 2',
    'route-map-panel tunnel-arch train-windows-row', 'platform-edge train-doors token-gate bench-row',
    'yellow-line-edge foreground-sign-edge luggage-wheel', 'metro-card phone backpack ticket',
    'train-arrival-whoosh door-chime-blink crowd-bob', 'city-street railway-station mall college-corridor'),
  S('airport', 'Airport', 'transit', 'DEPARTURES',
    'glass-facade control-tower-view departure-board plane-tail-view', 'check-in-counter queue-railing luggage-trolley bench-row',
    'suitcase-cluster floor-reflection foreground-sign-edge', 'passport boarding-pass suitcase coffee-cup',
    'announcement-board-flip trolley-roll plane-taxi-drift', 'city-street flight-cabin car-interior cafe-counter'),
  S('railway-station', 'Railway Station', 'transit', 'PLATFORM 1',
    'station-roof-truss departure-board footbridge', 'train-coach-row platform-bench tea-vendor-cart luggage-stack',
    'platform-edge-line suitcase-cluster foreground-pillar-edge', 'ticket chai-cup suitcase newspaper',
    'train-arrival-whoosh vendor-call-bob announcement-board-flip', 'city-street train-compartment tea-stall bus-stop',
    { aliases: 'railway train station' }),
  S('bus-stop', 'Bus Stop', 'transit', 'BUS STOP',
    'shopfront-row billboard tree-canopy', 'bus-shelter route-sign bench parked-bus-edge',
    'kerb-edge puddle foreground-leaf', 'phone umbrella backpack ticket',
    'bus-arrival-brake banner-flutter pigeon-flutter', 'city-street college-corridor market rain-street',
    { indoor: false, scroll: 1400, weather: ['clear', 'rain', 'fog', 'heat'] }),
  // ---- nature ----------------------------------------------------------
  S('park', 'Park', 'nature', 'CENTRAL PARK',
    'tree-line distant-skyline fountain-spray', 'big-tree park-bench lamp-post flower-bed jogging-path',
    'grass-tufts fallen-petals foreground-leaf', 'book picnic-basket ball phone',
    'leaf-sway jogger-pass fountain-sparkle', 'city-street garden cricket-ground cafe-counter'),
  S('garden', 'Garden', 'nature', 'ROSE GARDEN',
    'hedge-wall pergola tree-line', 'flower-beds stone-path bird-bath garden-bench watering-can',
    'foreground-flower-cluster grass-tufts fallen-petals', 'flower watering-can book teacup',
    'butterfly-loop leaf-sway bird-cross', 'park haveli balcony terrace-party'),
  S('beach-shack', 'Beach Shack', 'nature', 'BEACH SHACK',
    'sea-horizon palm-tree-line fishing-boats', 'shack-counter thatch-roof string-lights plastic-chairs surfboard-rack',
    'sand-edge foreground-palm-leaf coconut-pile', 'coconut coffee-cup sunglasses phone',
    'wave-roll string-light-twinkle palm-sway', 'rooftop poolside yacht-deck city-street',
    { weather: ['clear', 'wind', 'rain', 'golden-hour', 'heat'] }),
  S('village', 'Village', 'nature', 'GRAM PANCHAYAT',
    'distant-hills tree-line temple-spire-distant', 'mud-house-row well-structure bullock-cart haystack panchayat-board',
    'dirt-path-edge grass-tufts earthen-pots', 'earthen-pot bicycle-basket letter phone',
    'leaf-sway distant-bell-sway smoke-curl', 'farm dhaba mandir bus-stop riverbank'),
  S('farm', 'Farm', 'nature', 'KHET',
    'distant-hills tree-line tube-well-shed', 'crop-rows scarecrow tractor-edge irrigation-channel hay-bales',
    'crop-foreground-edge mud-path-edge grass-tufts', 'sickle-bundle basket water-bottle phone',
    'crop-wave bird-cross cloud-drift', 'village riverbank dhaba mountain'),
  S('mountain', 'Mountain', 'nature', 'HILL POINT',
    'snow-peaks cloud-band pine-tree-line', 'rocky-path pine-trees prayer-flag-line-plain wooden-signpost tea-hut',
    'foreground-rock grass-tufts fallen-petals', 'backpack thermos camera walking-stick',
    'cloud-drift flag-gentle-wave bird-cross', 'waterfall tea-stall village snow',
    { weather: ['clear', 'fog', 'wind', 'snow', 'golden-hour'] }),
  S('riverbank', 'Riverbank', 'nature', 'GHAT STEPS',
    'far-bank-tree-line bridge-silhouette cloud-band', 'ghat-steps moored-boat lamp-post banyan-tree',
    'water-edge-wave foreground-leaf stone-path-edge', 'flower-basket book phone diya-lamp',
    'wave-roll boat-bob lamp-glow-steady', 'village mandir farm city-street'),
  S('waterfall', 'Waterfall', 'nature', 'WATERFALL POINT',
    'cliff-face mist-band forest-tree-line', 'waterfall-stream plunge-pool viewing-railing wet-rocks',
    'mist-foreground foreground-leaf wet-stone-edge', 'camera umbrella backpack towel',
    'mist-drift wave-roll leaf-sway', 'mountain riverbank park',
    { weather: ['clear', 'rain', 'fog', 'wind'] }),
  S('desert', 'Desert', 'nature', 'DUNE CAMP',
    'dune-ridge-line distant-fort-silhouette sun-disc', 'camel-cart-edge camp-tents thorn-tree water-pots',
    'sand-ripple-edge foreground-grass-tuft scarf-edge', 'water-bottle scarf camera phone',
    'heat-shimmer wind-sand-drift flag-gentle-wave', 'fort village mountain night-bazaar',
    { weather: ['clear', 'heat', 'wind', 'golden-hour'] }),
  S('snow', 'Snow', 'nature', 'SNOW POINT',
    'snow-peaks pine-tree-line cloud-band', 'snow-cabin sled-track snowman pine-trees lamp-post',
    'snowdrift-edge foreground-pine-branch footprint-trail', 'thermos gloves camera snowball',
    'snowfall-drift breath-puff cloud-drift', 'mountain tea-stall village',
    { weather: ['snow', 'clear', 'fog', 'wind'] }),
  // ---- home ------------------------------------------------------------
  S('rooftop', 'Rooftop', 'home', 'TERRACE',
    'city-skyline water-tanks distant-billboard', 'parapet-wall clothesline potted-plants plastic-chair-row string-lights',
    'foreground-parapet-edge hanging-plant-edge floor-shadow', 'chai-cup phone book kite',
    'clothesline-flutter string-light-twinkle pigeon-flutter', 'staircase terrace-party balcony city-street',
    { indoor: false, scroll: 1600, weather: ['clear', 'rain', 'wind', 'golden-hour'] }),
  S('balcony', 'Balcony', 'home', 'BALCONY',
    'neighbour-balconies tree-canopy street-below', 'railing potted-plants swing-chair drying-clothes-line',
    'foreground-railing-edge hanging-plant-edge floor-shadow', 'chai-cup book phone watering-can',
    'curtain-sway leaf-sway distant-traffic-drift', 'living-room rooftop garden city-street',
    { indoor: false, weather: ['clear', 'rain', 'wind', 'golden-hour'] }),
  S('kitchen', 'Kitchen', 'home', 'KITCHEN',
    'window-with-curtains shelf-jars tile-backsplash wall-clock', 'counter-front stove-pots fridge-edge dining-chair spice-box-rack',
    'foreground-table-edge steam-wisp menu-card', 'chai-cup plate phone recipe-book',
    'steam-rise pressure-cooker-whistle-puff tap-drip', 'living-room restaurant balcony'),
  S('bathroom-mirror', 'Bathroom Mirror', 'home', 'MIRROR',
    'tiled-wall mirror-cabinet window-frosted towel-rail', 'wash-basin mirror-frame shelf-bottles plant-pot',
    'foreground-tap-edge towel-edge floor-shadow', 'toothbrush phone towel hairbrush',
    'tap-drip mirror-fog-clear soft-light-pulse', 'bedroom living-room salon',
    { safe: { x: 300, y: 380, w: 400, h: 470 } }),
  S('bedroom', 'Bedroom', 'home', 'BEDROOM',
    'window-with-curtains wall-pictures wardrobe-doors fairy-lights', 'bed-frame bedside-table lamp study-desk rug',
    'foreground-bed-edge hanging-plant-edge floor-shadow', 'phone book diary alarm-clock',
    'curtain-sway fairy-light-twinkle ceiling-fan-spin', 'bathroom-mirror living-room balcony gaming-room'),
  S('living-room', 'Living Room', 'home', 'LIVING ROOM',
    'tv-wall window-with-curtains wall-pictures bookshelf', 'sofa-set coffee-table rug plant-pot floor-lamp',
    'foreground-sofa-arm hanging-plant-edge floor-shadow', 'remote chai-cup phone cushion',
    'tv-glow-pulse curtain-sway ceiling-fan-spin', 'kitchen bedroom balcony apartment-corridor'),
  S('apartment-corridor', 'Apartment Corridor', 'home', 'BLOCK B • 3RD FLOOR',
    'flat-doors-row nameplates lift-indicator notice-board', 'corridor-railing plant-pot shoe-rack doormat-row',
    'foreground-doorframe floor-shadow hanging-plant-edge', 'keys shopping-bag phone parcel-box',
    'lift-indicator-blink distant-door-creak soft-light-pulse', 'lift staircase living-room city-street',
    { scroll: 1800 }),
  S('lift', 'Lift', 'home', 'LIFT',
    'steel-panel-wall floor-indicator mirror-strip poster-frame', 'lift-doors button-panel handrail ceiling-light-panel',
    'foreground-door-edge floor-reflection handrail-edge', 'phone shopping-bag keys file',
    'floor-indicator-count soft-light-pulse mirror-vibration', 'apartment-corridor staircase mall office-cabin',
    { safe: { x: 320, y: 400, w: 360, h: 460 }, scroll: 1000 }),
  S('staircase', 'Staircase', 'home', 'STAIRS',
    'stairwell-window wall-pictures railing-zigzag', 'stair-steps landing-plant-pot notice-board shoe-rack',
    'foreground-railing-edge step-edge floor-shadow', 'phone shopping-bag book keys',
    'dust-motes curtain-sway distant-footstep-echo', 'apartment-corridor rooftop lift college-corridor',
    { scroll: 1400 }),
  // ---- work / education --------------------------------------------------
  S('office-cabin', 'Office Cabin', 'work', 'MANAGER CABIN',
    'glass-partition window-blinds framed-certificates bookshelf', 'executive-desk office-chair visitor-chairs plant-pot whiteboard',
    'desk-edge foreground-monitor-corner cable-curve', 'laptop file coffee-cup phone',
    'monitor-glow-pulse blind-slat-light ac-vent-ribbon', 'meeting-room lift cafe-counter apartment-corridor'),
  S('meeting-room', 'Meeting Room', 'work', 'MEETING ROOM 2',
    'presentation-screen glass-partition window-blinds wall-clock', 'conference-table chair-row water-glasses whiteboard',
    'table-edge foreground-laptop-corner paper-stack', 'laptop file marker coffee-cup',
    'screen-slide-flip ac-vent-ribbon phone-ring-shiver', 'office-cabin press-conference cafe-counter lift'),
  S('classroom', 'Classroom', 'education', 'CLASS 10-B',
    'blackboard tall-windows wall-chart bunting', 'bench-row teacher-desk globe-stand bookshelf',
    'desk-edge foreground-book-stack floor-shadow', 'book notebook chalk phone',
    'ceiling-fan-spin paper-flutter chalk-dust-drift', 'college-corridor library-aisle cafe-counter'),
  S('college-corridor', 'College Corridor', 'education', 'BLOCK A',
    'notice-board classroom-doors tall-windows banner', 'bench-row water-cooler plant-pot dustbin poster-wall',
    'foreground-pillar-edge floor-reflection book-stack', 'backpack book phone coffee-cup',
    'crowd-bob paper-flutter distant-bell-sway', 'classroom library-aisle cafe-counter bus-stop',
    { scroll: 2200 }),
  S('library-aisle', 'Library Aisle', 'education', 'SILENCE PLEASE',
    'tall-bookshelves arched-windows reading-lamps-row', 'bookshelf-aisle reading-table ladder-rail book-trolley',
    'foreground-bookshelf-edge book-stack floor-shadow', 'book diary phone bookmark',
    'dust-motes page-turn-flutter lamp-glow-steady', 'college-corridor classroom cafe-counter'),
  S('studio', 'Studio', 'work', 'RECORDING STUDIO',
    'acoustic-panel-wall on-air-sign glass-booth-window', 'mic-stand mixing-desk monitor-speakers stool-row',
    'foreground-mic-edge cable-curve floor-shadow', 'mic headphones script-pages phone',
    'on-air-sign-glow speaker-pulse monitor-glow-pulse', 'press-conference gaming-room office-cabin concert'),
  // ---- food --------------------------------------------------------------
  S('cafe-counter', 'Cafe Counter', 'food', 'CAFÉ AROMA',
    'menu-board hanging-lamps framed-posters shelf-jars', 'cafe-counter pastry-case table-set plant-pot chalkboard',
    'foreground-table-edge steam-wisp menu-card', 'coffee-cup croissant-plate laptop phone',
    'steam-rise cup-clink-sparkle hanging-lamp-sway', 'city-street college-corridor library-aisle mall',
    { aliases: 'cafe coffee shop' }),
  S('restaurant', 'Restaurant', 'food', 'RESTAURANT',
    'framed-posters hanging-lamps window-with-curtains shelf-jars', 'table-set booth-seating counter-front plant-pot',
    'foreground-table-edge menu-card steam-wisp', 'menu-card plate wine-glass-plain phone',
    'steam-rise cup-clink-sparkle hanging-lamp-sway', 'city-street kitchen wedding-hall mall'),
  S('dhaba', 'Dhaba', 'food', 'PUNJABI DHABA',
    'highway-signboard truck-silhouette tree-canopy', 'charpai-row tandoor-counter plastic-chairs string-lights water-drum',
    'foreground-charpai-edge earthen-cup-cluster dust-path-edge', 'chai-cup thali phone towel',
    'steam-rise string-light-twinkle truck-pass-drift', 'village farm city-street tea-stall',
    { indoor: false, scroll: 1600, weather: ['clear', 'rain', 'heat', 'golden-hour'] }),
  S('tea-stall', 'Tea Stall', 'food', 'CHAI POINT',
    'shopfront-row tree-canopy hanging-banner', 'tea-stall-counter kettle-row bench biscuit-jars cycle-rickshaw-edge',
    'foreground-bench-edge steam-wisp crate-stack', 'chai-cup biscuit-plate newspaper phone',
    'steam-rise kettle-whistle-puff vendor-call-bob', 'city-street railway-station college-corridor market',
    { indoor: false, scroll: 1400, weather: ['clear', 'rain', 'fog', 'heat'] }),
  // ---- celebration / sacred ---------------------------------------------
  S('club', 'Club', 'celebration', 'CLUB NEON',
    'neon-sign-wall light-rig backdrop-drapes dj-booth-screen', 'dj-booth speaker-stack dance-floor-edge bar-counter-plain',
    'confetti-foreground foreground-light-bokeh crowd-hands', 'phone drink-glass-plain sunglasses',
    'speaker-pulse neon-flicker crowd-bob', 'city-street concert terrace-party auto-rickshaw'),
  S('concert', 'Concert', 'celebration', 'LIVE CONCERT',
    'stage-light-rig big-screen backdrop-banner speaker-towers', 'stage-edge mic-stand-row crowd-barrier confetti-cannon',
    'crowd-hands foreground-light-bokeh confetti-foreground', 'phone light-stick ticket banner-card',
    'speaker-pulse confetti-drift crowd-bob', 'stadium club mela studio',
    { indoor: false, scroll: 2200, weather: ['clear', 'golden-hour', 'wind'] }),
  S('wedding-hall', 'Wedding Hall', 'celebration', 'SHUBH VIVAH',
    'floral-backdrop drapes-arch string-lights chandelier-row', 'stage-sofa flower-stands buffet-counter chair-row',
    'foreground-flower-cluster confetti-foreground floor-reflection', 'flower-garland gift-box phone sweet-box',
    'string-light-twinkle confetti-drift hanging-lamp-sway', 'mandir restaurant terrace-party city-street'),
  // Religious places: exterior architecture only, respectful, no caricature,
  // no deity figures, no fake sacred script as decoration. Blank/generic
  // notice boards, quiet courtyard cues, distant optional silhouettes.
  S('mandir', 'Mandir (Temple Exterior)', 'sacred', 'MANDIR',
    'shikhara-tower temple-roofline tree-line distant-rooftops', 'courtyard-wall entrance-gate lamp-post bell-arch-plain flower-stall-outside',
    'stone-path-edge foreground-leaf fallen-petals', 'flower-basket diya-lamp sweet-box phone',
    'lamp-glow-steady leaf-sway distant-bell-sway', 'market village riverbank wedding-hall',
    { aliases: 'temple mandir exterior', respectful: true }),
  S('mosque-exterior', 'Mosque Exterior', 'sacred', 'WELCOME',
    'dome-silhouette minaret-pair tree-line distant-rooftops', 'courtyard-wall arched-gateway lamp-post notice-board-blank ablution-fountain-plain',
    'stone-path-edge foreground-leaf fallen-petals', 'book phone water-bottle cap-plain',
    'lamp-glow-steady leaf-sway bird-cross', 'city-street market night-bazaar village',
    { aliases: 'mosque masjid exterior', respectful: true }),
  S('church', 'Church Exterior', 'sacred', 'WELCOME',
    'steeple-tower stained-glass-abstract tree-line distant-rooftops', 'arched-gateway courtyard-wall lamp-post notice-board-blank garden-bench',
    'stone-path-edge foreground-leaf fallen-petals', 'book phone flower-basket candle-plain',
    'lamp-glow-steady leaf-sway bird-cross', 'city-street garden village wedding-hall',
    { aliases: 'church exterior chapel', respectful: true }),
  // ---- care / grooming ----------------------------------------------------
  S('hospital-corridor', 'Hospital Corridor', 'care', 'OPD • WARD 3',
    'info-posters corridor-doors wall-clock ceiling-lights', 'waiting-bench reception-counter wheelchair-parked plant-pot',
    'floor-reflection foreground-doorframe hand-sanitiser-stand', 'file water-bottle phone medicine-bag',
    'wall-clock-tick soft-light-pulse distant-trolley-roll', 'city-street lift market',
    { scroll: 2000 }),
  S('gym', 'Gym', 'care', 'FITNESS CLUB',
    'mirror-wall poster-wall window-blinds ceiling-lights', 'treadmill-row dumbbell-rack bench-press water-cooler',
    'foreground-dumbbell-edge mat-edge floor-reflection', 'water-bottle towel phone dumbbell',
    'treadmill-belt-flow mirror-glow-pulse fan-spin', 'city-street salon park apartment-corridor'),
  S('salon', 'Salon', 'care', 'GLOW SALON',
    'mirror-wall shelf-bottles framed-posters hanging-lamps', 'salon-chairs counter-front plant-pot waiting-sofa',
    'foreground-chair-edge steam-wisp menu-card', 'phone magazine hairbrush coffee-cup',
    'hanging-lamp-sway soft-light-pulse curtain-sway', 'city-street mall barber bathroom-mirror'),
  S('barber', 'Barber Shop', 'care', 'BARBER SHOP',
    'mirror-wall price-board framed-posters ceiling-fan', 'barber-chairs counter-front bench waiting-chairs',
    'foreground-chair-edge newspaper-stack floor-shadow', 'newspaper phone towel comb',
    'ceiling-fan-spin wall-clock-tick soft-light-pulse', 'city-street tea-stall market salon'),
  // ---- vehicles ------------------------------------------------------------
  S('auto-rickshaw', 'Auto Rickshaw', 'vehicle', 'AUTO',
    'passing-shopfronts passing-trees road-ahead sky-band', 'auto-canopy-frame driver-seat-back meter-box hanging-charm',
    'foreground-seat-corner window-frame-edge speed-lines', 'phone bag coins umbrella',
    'passing-scenery mirror-vibration hanging-charm-sway', 'city-street market railway-station club',
    { aliases: 'auto rickshaw tuk tuk' }),
  S('car-interior', 'Car Interior', 'vehicle', 'CAR',
    'passing-buildings passing-trees road-ahead sky-band', 'dashboard-edge steering-wheel-edge rearview-mirror hanging-charm',
    'foreground-seat-corner window-frame-edge speed-lines', 'phone coffee-cup sunglasses bag',
    'passing-scenery mirror-vibration speed-line-pulse', 'city-street airport dhaba poolside'),
  S('bike-ride', 'Bike Ride', 'vehicle', 'BIKE RIDE',
    'passing-tree-line distant-hills road-ahead sky-band', 'handlebar-edge mirror-pair fuel-tank-edge roadside-stalls-passing',
    'foreground-helmet-edge speed-lines scarf-edge', 'helmet phone backpack sunglasses',
    'passing-scenery scarf-flutter speed-line-pulse', 'city-street mountain dhaba village',
    { indoor: false, weather: ['clear', 'rain', 'fog', 'golden-hour', 'wind'] }),
  S('train-compartment', 'Train Compartment', 'vehicle', 'COACH B4',
    'passing-fields window-row luggage-rack ceiling-fans', 'berth-seats side-table chai-vendor-edge bag-rack',
    'foreground-seat-corner window-frame-edge floor-shadow', 'ticket chai-cup book suitcase',
    'passing-scenery fan-spin vendor-call-bob', 'railway-station tea-stall village city-street'),
  S('flight-cabin', 'Flight Cabin', 'vehicle', 'FLIGHT CABIN',
    'cloud-band oval-windows-row cabin-ceiling-panels', 'seat-row tray-tables aisle-edge overhead-bins',
    'foreground-seat-corner window-frame-edge floor-shadow', 'boarding-pass book headphones coffee-cup',
    'cloud-drift cabin-light-pulse seatbelt-sign-blink', 'airport car-interior city-street'),
  // ---- urban weather / festive ---------------------------------------------
  S('rain-street', 'Rain Street', 'urban', 'MONSOON STREET',
    'skyline rain-cloud-band shopfront-row', 'shopfront-awning puddle-row parked-scooter-row street-lamp',
    'kerb-edge puddle foreground-leaf', 'umbrella phone shopping-bag chai-cup',
    'rain-streak-fall puddle-ripple awning-drip', 'city-street tea-stall bus-stop balcony',
    { weather: ['rain', 'clear', 'fog', 'wind'] }),
  S('night-bazaar', 'Night Bazaar', 'urban', 'NIGHT BAZAAR',
    'shopfront-row hanging-banner string-lights skyline', 'stall-row lantern-row food-cart crowd-lane',
    'crate-stack foreground-light-bokeh hanging-garlands', 'shopping-bag snack-plate phone lantern',
    'string-light-twinkle crowd-bob steam-rise', 'market mosque-exterior mela tea-stall',
    { weather: ['clear', 'golden-hour', 'wind'] }),
  S('mela', 'Mela (Fair)', 'celebration', 'MELA',
    'ferris-wheel string-lights tent-row distant-skyline', 'game-stalls food-cart balloon-stand crowd-lane',
    'confetti-foreground foreground-light-bokeh crate-stack', 'balloon snack-plate toy phone',
    'ferris-wheel-turn string-light-twinkle crowd-bob', 'night-bazaar village concert cricket-ground',
    { indoor: false, scroll: 2400, weather: ['clear', 'golden-hour', 'wind'] }),
  // ---- leisure / sport --------------------------------------------------------
  S('cricket-ground', 'Cricket Ground', 'leisure', 'CRICKET GROUND',
    'tree-line distant-stands floodlight-masts scoreboard', 'cricket-pitch stumps-set boundary-rope sight-screen',
    'grass-tufts foreground-railing-edge fallen-petals', 'cricket-bat ball helmet water-bottle',
    'crowd-bob flag-gentle-wave grass-wave', 'park stadium mela college-corridor'),
  S('stadium', 'Stadium', 'leisure', 'STADIUM',
    'stadium-stands floodlight-masts big-screen banner-row', 'pitch-edge railing bench-row tunnel-entrance',
    'foreground-railing-edge confetti-foreground grass-tufts', 'ticket banner-card phone snack-box',
    'crowd-bob confetti-drift flag-gentle-wave', 'cricket-ground concert city-street metro'),
  S('cinema', 'Cinema', 'leisure', 'CINEMA • SCREEN 2',
    'big-screen wall-panels exit-sign-plain ceiling-lights', 'seat-row aisle-steps popcorn-counter-edge poster-wall',
    'foreground-seat-corner floor-shadow popcorn-bucket-edge', 'popcorn-bucket ticket phone drink-cup',
    'screen-glow-pulse dust-motes soft-light-pulse', 'mall city-street cafe-counter gaming-room',
    { indoor: true, scroll: 1400, weather: ['clear', 'window-rain'] }),
  S('gaming-room', 'Gaming Room', 'leisure', 'GAMING ROOM',
    'poster-wall led-strip-wall shelf-figures window-blinds', 'gaming-desk monitor-row gaming-chair console-shelf',
    'desk-edge foreground-monitor-corner cable-curve', 'controller headphones snack-bowl phone',
    'monitor-glow-pulse led-colour-cycle fan-spin', 'bedroom living-room mall studio',
    { indoor: true, scroll: 1000, weather: ['clear', 'window-rain'] }),
  // ---- civic ------------------------------------------------------------------
  S('courtroom', 'Courtroom', 'civic', 'COURT ROOM 4',
    'wood-panel-wall tall-windows emblem-plaque-blank wall-clock', 'judge-bench-long witness-box chair-row long-desk',
    'desk-edge foreground-paper-stack floor-shadow', 'file book pen phone',
    'wall-clock-tick paper-flutter dust-motes', 'police-station-exterior press-conference office-cabin city-street'),
  S('police-station-exterior', 'Police Station Exterior', 'civic', 'POLICE STATION',
    'station-facade flag-pole tree-line distant-rooftops', 'entrance-gate notice-board-blank parked-jeep-edge lamp-post',
    'stone-path-edge foreground-leaf kerb-edge', 'file phone water-bottle cap-plain',
    'flag-gentle-wave leaf-sway distant-traffic-drift', 'city-street courtroom press-conference market',
    { indoor: false, scroll: 1600, weather: ['clear', 'rain', 'fog', 'heat'] }),
  S('press-conference', 'Press Conference', 'civic', 'PRESS CONFERENCE',
    'backdrop-banner logo-wall-plain light-rig flag-stand', 'podium mic-cluster chair-row camera-tripods',
    'foreground-camera-edge mic-edge floor-shadow', 'mic file phone notebook',
    'camera-flash-pop mic-tap-ripple banner-flutter', 'parliament-hall studio courtroom office-cabin'),
  S('parliament-hall', 'Parliament Hall', 'civic', 'PARLIAMENT HALL',
    'domed-ceiling tall-columns gallery-balcony emblem-plaque-blank', 'curved-desk-rows podium chair-row flag-stand',
    'desk-edge foreground-paper-stack floor-shadow', 'file mic book phone',
    'dust-motes paper-flutter wall-clock-tick', 'press-conference courtroom palace city-street',
    { scroll: 2000 }),
  // ---- heritage ------------------------------------------------------------------
  S('palace', 'Palace', 'heritage', 'PALACE',
    'palace-facade domes-row distant-hills tree-line', 'arched-gateway courtyard-fountain lamp-post manicured-hedges',
    'stone-path-edge foreground-flower-cluster fallen-petals', 'camera guide-book phone flower',
    'fountain-sparkle bird-cross flag-gentle-wave', 'fort haveli garden city-street'),
  S('fort', 'Fort', 'heritage', 'FORT',
    'fort-ramparts watch-tower distant-hills cloud-band', 'arched-gateway stone-wall cannon-plain lamp-post',
    'stone-path-edge grass-tufts foreground-rock', 'camera water-bottle backpack guide-book',
    'flag-gentle-wave bird-cross dust-motes', 'palace desert mountain village'),
  S('haveli', 'Haveli', 'heritage', 'HAVELI',
    'haveli-facade jharokha-windows painted-wall-panels tree-line', 'courtyard-arches carved-doorway lamp-post planter-row',
    'stone-path-edge foreground-leaf fallen-petals', 'camera book chai-cup phone',
    'leaf-sway bird-cross lamp-glow-steady', 'palace garden night-bazaar village'),
  // ---- celebration / leisure finales ----------------------------------------------
  S('terrace-party', 'Terrace Party', 'celebration', 'TERRACE PARTY',
    'city-skyline string-lights distant-billboard', 'parapet-wall buffet-table speaker-stack planter-row',
    'confetti-foreground foreground-light-bokeh hanging-plant-edge', 'drink-glass-plain phone snack-plate balloon',
    'string-light-twinkle confetti-drift crowd-bob', 'rooftop staircase wedding-hall club',
    { indoor: false, scroll: 1800, weather: ['clear', 'golden-hour', 'wind'] }),
  S('poolside', 'Poolside', 'leisure', 'POOL SIDE',
    'palm-tree-line resort-facade cloud-band', 'pool-water deck-chairs umbrella-row lifeguard-stand',
    'pool-edge-wave foreground-palm-leaf towel-edge', 'towel sunglasses drink-glass-plain phone',
    'wave-roll palm-sway fountain-sparkle', 'beach-shack yacht-deck mall car-interior',
    { weather: ['clear', 'heat', 'golden-hour', 'wind'] }),
  S('yacht-deck', 'Yacht Deck', 'leisure', 'YACHT DECK',
    'sea-horizon distant-coastline cloud-band', 'deck-railing cabin-door life-ring mast-rigging',
    'deck-edge foreground-rope-coil water-edge-wave', 'sunglasses drink-glass-plain camera phone',
    'wave-roll boat-bob flag-gentle-wave', 'poolside beach-shack airport city-street',
    { scroll: 1400, weather: ['clear', 'wind', 'golden-hour', 'fog'] }),
];

// ------------------------------------------------------------ place builder
function makePlace(spec) {
  const cat = CATEGORIES[spec.category];
  if (!cat) throw new Error(`places: unknown category "${spec.category}" for "${spec.id}"`);
  const id = slug(spec.id);
  const indoor = spec.indoor ?? cat.indoor;
  const scrollWidth = spec.scroll ?? spec.scrollWidth ?? cat.scrollWidth;
  const floorY = spec.floorY ?? cat.floorY;
  const safeActingArea = spec.safe ?? spec.safeActingArea ??
    { x: 250, y: 420, w: 500, h: Math.max(300, floorY - 420) };
  const palette = structuredClone(cat.palette);
  if (spec.accent) for (const t of TIMES_OF_DAY) palette[t].accent = spec.accent;
  if (spec.palette) for (const t of TIMES_OF_DAY) Object.assign(palette[t], spec.palette[t] ?? {});

  const layers = {};
  for (const layer of ['bg', 'mg', 'fg']) {
    const own = tokens(spec[layer] ?? spec[{ bg: 'b', mg: 'm', fg: 'f' }[layer]]);
    const PAD = { bg: 'backdrop-texture-patches distant-silhouette-row hanging-detail-line',
                  mg: 'midground-detail-cluster floor-texture-marks prop-cluster',
                  fg: 'foreground-texture-edge foreground-prop-silhouette foreground-shadow-shape' };
    const MIN = { bg: 7, mg: 7, fg: 5 }[layer];
    const kinds = uniq([...own, ...tokens(cat.base[layer])]);
    for (const extra of tokens(PAD[layer])) { if (kinds.length >= MIN) break; kinds.push(extra); }
    layers[layer] = buildElements(id, layer, kinds, scrollWidth, spec.sign);
  }
  const place = {
    id,
    name: spec.name ?? human(id),
    aliases: uniq([id, slug(spec.name ?? id), ...tokens(spec.aliases).map(slug),
                   ...norm(spec.name ?? id).split(' ')]).filter(Boolean),
    category: spec.category,
    categoryLabel: cat.label,
    indoor,
    signText: spec.sign ?? (spec.name ?? human(id)).toUpperCase(),
    palette,
    layers,
    propAnchors: buildAnchors(id, tokens(spec.p ?? spec.props), safeActingArea, floorY),
    floorLine: { y: floorY, horizonY: Math.round(floorY - 300), vanishingX: 500 },
    safeActingArea,
    ambientLife: buildAmbient(id, [...tokens(spec.a ?? spec.ambient), ...cat.ambient]),
    weatherVariants: buildWeather(id, spec.weather ?? cat.weather),
    parallax: spec.parallax ?? { bg: 0.18, mg: 0.52, fg: 1.0 },
    scrollWidth,
    walkable: scrollWidth > STAGE.width,
    connections: [], // wired below, once every place exists
    _connIds: tokens(spec.c ?? spec.connections),
    respectful: spec.respectful
      ? { exteriorOnly: true, noCaricature: true, noDeityFigures: true,
          noFakeSacredScript: true, quietCues: true,
          note: 'Exterior architecture only; generic welcome signage; distant optional silhouettes, never caricature.' }
      : null,
  };
  return place;
}

const registry = new Map();
export const PLACES = [];

function wireConnections(place) {
  const dirs = ['right', 'left', 'back', 'right', 'left'];
  place.connections = uniq(place._connIds).filter((to) => to !== place.id).map((to, i) => ({
    to,
    via: VIA_BY_PAIR(place, registry.get(to)),
    direction: dirs[i % dirs.length],
    // Exit anchor on stage: where a character walks out / the next place begins.
    exit: { x: dirs[i % dirs.length] === 'left' ? 40 : dirs[i % dirs.length] === 'right' ? 960 : 500,
            y: place.floorLine.y },
  }));
}

for (const spec of SPECS) {
  const place = makePlace(spec);
  if (registry.has(place.id)) throw new Error(`places: duplicate id "${place.id}"`);
  registry.set(place.id, place);
  PLACES.push(place);
}
for (const place of PLACES) wireConnections(place);

/** All category names that currently have at least one place. */
export const placeCategories = () => uniq(PLACES.map((p) => p.category));

/**
 * placesByCategory('food') -> Place[]; placesByCategory() -> { food: Place[], … }
 */
export function placesByCategory(category) {
  if (category == null) {
    const grouped = {};
    for (const p of PLACES) (grouped[p.category] ??= []).push(p);
    return grouped;
  }
  const key = slug(category);
  return PLACES.filter((p) => p.category === key || slug(p.categoryLabel) === key);
}

/**
 * Fuzzy lookup by id, name or alias: getPlace('cafe'), getPlace('Railway
 * Station'), getPlace('temple'), getPlace('auto') all resolve. Returns the
 * place or null. Accepts a place object and returns it unchanged.
 */
export function getPlace(idOrName) {
  if (idOrName && typeof idOrName === 'object' && registry.get(idOrName.id) === idOrName) return idOrName;
  if (idOrName && typeof idOrName === 'object' && idOrName.id) return registry.get(slug(idOrName.id)) ?? null;
  const q = slug(idOrName);
  if (!q) return null;
  if (registry.has(q)) return registry.get(q);
  const qNorm = norm(idOrName);
  let best = null, bestScore = 0;
  for (const p of PLACES) {
    for (const cand of [p.id, slug(p.name), ...p.aliases]) {
      let score = 0;
      if (cand === q) score = 100;
      else if (cand.startsWith(q) || q.startsWith(cand)) score = 80 - Math.abs(cand.length - q.length);
      else if (cand.includes(q) || q.includes(cand)) score = 60;
      else {
        const shared = qNorm.split(' ').filter((w) => w.length > 2 && norm(cand).includes(w)).length;
        score = shared * 18 - levenshtein(q, cand);
      }
      if (score > bestScore) { bestScore = score; best = p; }
    }
  }
  return bestScore >= 25 ? best : null;
}

/**
 * Register a brand-new place at runtime and auto-wire it into the world:
 * missing fields are filled from its category builders, connections are
 * inferred from same-category neighbours + any named connections, and
 * reciprocal links are added back to those neighbours.
 *   registerPlace({ id:'food-truck', name:'Food Truck', category:'food',
 *                   sign:'FOOD TRUCK', connections:['city-street'] })
 */
export function registerPlace(def) {
  if (!def?.id) throw new Error('registerPlace: def.id is required');
  const id = slug(def.id);
  if (registry.has(id)) throw new Error(`registerPlace: "${id}" already exists`);
  const category = def.category && CATEGORIES[def.category] ? def.category : 'urban';
  const named = tokens(def.connections ?? def.c).map(slug).filter((c) => registry.has(c));
  const neighbours = placesByCategory(category).slice(0, 3).map((p) => p.id);
  const place = makePlace({ ...def, id, category, c: uniq([...named, ...neighbours]) });
  registry.set(id, place);
  PLACES.push(place);
  wireConnections(place);
  for (const conn of place.connections) { // reciprocal continuity
    const other = registry.get(conn.to);
    if (other && !other.connections.some((c) => c.to === id)) {
      other._connIds = uniq([...other._connIds, id]);
      wireConnections(other);
    }
  }
  return place;
}

/** Remove a runtime-registered place and its reciprocal links. */
export function unregisterPlace(idOrName) {
  const place = getPlace(idOrName);
  if (!place) return false;
  registry.delete(place.id);
  PLACES.splice(PLACES.indexOf(place), 1);
  for (const other of PLACES) {
    if (other.connections.some((c) => c.to === place.id)) {
      other._connIds = other._connIds.filter((c) => c !== place.id);
      wireConnections(other);
    }
  }
  return true;
}

// ---------------------------------------------------------------- placeFrame
const TIME_ALIASES = { morning: 'day', noon: 'day', afternoon: 'day', dusk: 'evening',
                       sunset: 'evening', golden: 'evening', midnight: 'night' };

function weatherParticles(place, weather, t) {
  const variant = place.weatherVariants.find((v) => v.id === weather) ??
    buildWeather(place.id, [weather])[0];
  const out = [];
  for (let i = 0; i < variant.particles; i++) {
    const seed = `${place.id}:${weather}:${i}`;
    const speed = weather === 'snow' ? 55 : weather === 'wind' ? 130 : 340;
    const fall = (hash01(`${seed}:y`) * STAGE.height + t * speed) % STAGE.height;
    out.push({
      id: `${place.id}-weather-${i}`, kind: variant.overlay, layer: 'fg',
      shape: weather === 'fog' ? 'cloud' : weather === 'wind' || weather === 'golden-hour' ? 'leaf' : 'streak',
      x: Math.round((hash01(`${seed}:x`) * STAGE.width + t * (weather === 'wind' ? 90 : 18)) % STAGE.width),
      y: Math.round(weather === 'window-rain' ? hash01(`${seed}:y`) * STAGE.height : fall),
      w: weather === 'fog' ? 420 : 10, h: weather === 'rain' ? 46 : weather === 'fog' ? 90 : 12,
      fillRole: weather === 'golden-hour' ? 'glow' : 'water',
      alpha: weather === 'fog' ? 0.28 : 0.55, z: 60 + i,
    });
  }
  return { variant, particles: out };
}

/**
 * Layered draw list for one moment in a place. Deterministic: identical
 * (place, t, options) always returns an identical frame.
 *   placeFrame('cafe-counter', 1.25, { timeOfDay:'evening', weather:'rain', scrollX:300 })
 * -> { placeId, t, timeOfDay, weather, palette, floorLine, safeActingArea,
 *      scrollX, parallax:{bg,mg,fg} (pixel offsets), layers:{bg,mg,fg},
 *      drawList (bg->fg, z-sorted, screen coords), ambient:[cue states],
 *      exits:[visible connections] }
 * Element x is already parallax-shifted into screen space; elements fully
 * outside the 1000-wide window are culled (flagged via `culled` count).
 */
export function placeFrame(placeOrId, t = 0, options = {}) {
  const place = getPlace(placeOrId);
  if (!place) throw new Error(`placeFrame: unknown place "${placeOrId}"`);
  const timeOfDay = TIMES_OF_DAY.includes(options.timeOfDay)
    ? options.timeOfDay : (TIME_ALIASES[slug(options.timeOfDay)] ?? 'day');
  const weather = WEATHERS.includes(options.weather) ? options.weather : 'clear';
  const maxScroll = Math.max(0, place.scrollWidth - STAGE.width);
  const scrollX = clamp(Number(options.scrollX) || 0, 0, maxScroll);
  const palette = place.palette[timeOfDay];
  const parallax = {
    bg: -Math.round(scrollX * place.parallax.bg),
    mg: -Math.round(scrollX * place.parallax.mg),
    fg: -Math.round(scrollX * place.parallax.fg),
  };

  const layers = {};
  let culled = 0;
  for (const layer of ['bg', 'mg', 'fg']) {
    layers[layer] = [];
    for (const el of place.layers[layer]) {
      const x = el.x + parallax[layer];
      if (x + el.w < -80 || x > STAGE.width + 80) { culled++; continue; }
      layers[layer].push({
        ...el, x, screenX: x, worldX: el.x,
        fill: palette[el.fillRole] ?? palette.wall,
        ink: palette.ink, shadow: palette.shadow,
      });
    }
  }
  // Backdrop + floor bands anchor every frame (detailed, never plain):
  // sky/wall wash, floor with horizon line, and a cel-shadow pool under actors.
  const backdrop = [
    { id: `${place.id}-backdrop`, kind: 'backdrop', layer: 'bg', shape: 'band', z: -2,
      x: 0, y: 0, w: STAGE.width, h: place.floorLine.horizonY + 120,
      fill: palette.sky, ink: palette.ink, shadow: palette.shadow, fillRole: 'sky' },
    { id: `${place.id}-floor`, kind: 'floor', layer: 'mg', shape: 'band', z: 5,
      x: 0, y: place.floorLine.horizonY + 120, w: STAGE.width,
      h: STAGE.height - place.floorLine.horizonY - 120,
      fill: palette.floor, ink: palette.ink, shadow: palette.shadow, fillRole: 'floor' },
    { id: `${place.id}-actor-shadow`, kind: 'actor-shadow-pool', layer: 'mg', shape: 'ellipse', z: 9,
      x: place.safeActingArea.x, y: place.floorLine.y - 26,
      w: place.safeActingArea.w, h: 52, fill: palette.shadow, ink: palette.ink, fillRole: 'shadow' },
  ];
  layers.bg.unshift(backdrop[0]);
  layers.mg.unshift(backdrop[1], backdrop[2]);

  const { variant, particles } = weatherParticles(place, weather, t);
  if (particles.length) layers.fg.push(...particles.map((p) => ({
    ...p, fill: palette[p.fillRole] ?? palette.water, ink: palette.ink, shadow: palette.shadow,
  })));
  if (timeOfDay !== 'day' || variant.lightDelta !== 0) {
    layers.fg.push({ id: `${place.id}-light-wash`, kind: 'light-wash', layer: 'fg', shape: 'band', z: 90,
      x: 0, y: 0, w: STAGE.width, h: STAGE.height,
      fill: timeOfDay === 'night' ? 'rgba(24,28,58,0.22)'
        : timeOfDay === 'evening' ? 'rgba(242,166,90,0.16)' : 'rgba(255,214,140,0.10)',
      alpha: 1, ink: palette.ink, fillRole: 'glow' });
  }

  const ambient = place.ambientLife.map((cue) => {
    const phase = ((t / cue.period + cue.phase) % 1 + 1) % 1;
    const value = Math.sin(phase * Math.PI * 2) * cue.amplitude;
    return { ...cue, phase: +phase.toFixed(4), value: +value.toFixed(4),
             active: Math.abs(value) > 0.25,
             offset: { x: Math.round(value * 14), y: Math.round(Math.abs(value) * -8) } };
  });

  const drawList = [...layers.bg, ...layers.mg, ...layers.fg].sort((a, b) => a.z - b.z);
  return {
    placeId: place.id, placeName: place.name, category: place.category,
    t, timeOfDay, weather, weatherVariant: variant,
    palette, floorLine: place.floorLine, safeActingArea: place.safeActingArea,
    propAnchors: place.propAnchors,
    scrollX, maxScroll, scrollWidth: place.scrollWidth, parallax, culled,
    layers, drawList, ambient,
    exits: place.connections.map((c) => ({ ...c, targetName: registry.get(c.to)?.name ?? c.to })),
  };
}

export default PLACES;
