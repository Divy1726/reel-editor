// Universal prop-contact anchors — phone-to-EAR (not cheek), mug-rim-to-
// MOUTH, and every other prop grip, for ALL characters and canvas styles
// (Ink / Toon / M2D, core cast, adult/political, stage-two, imported).
//
// Why this exists (Divy, 2026-12-25): the old inkActor call pose was a
// fixed hand point (-0.497,-1.01) with the phone drawn at hand+(0,-0.126).
// The phone CENTRE landed on the cheek and its speaker sat ~0.23 units
// (~73px @320px/unit) above the ear. Coffee was the same shape of bug:
// fixed hand arc, mug top overshooting the mouth, no sip tilt, rim never
// solved against the mouth. Props must be solved FROM the body anchor,
// never placed near it: contact point == anchor point by construction,
// then the hand target is derived from the prop grip (hand IK follows
// the prop, not the other way round).
//
// Space: hip origin, y negative upward — the exact space inkActor draws
// arms/props in and pure2d/body.js tables use. Head-local anchor coords
// below are read off the actual drawn geometry:
//   core Toon/M2D : rig/cutout.js head origin (0.018,-1.211) scale 1.17;
//                   rig/toonFace.js ear oval (-0.424,0.104) r~0.108,
//                   face oval (0.022,0.032) r(0.479,0.476);
//                   rig/cartoon.js toonMouth centre (0.076,0.287).
//   core Ink      : inkActor head origin (0.018,-1.168) scale 1;
//                   ear oval (-0.402,0.109), mouth (0.103,0.254).
//   adult/political: cutout head origin (0.018,-0.91) scale 0.444;
//                   cartoon.js face stations half-width ~0.50, ear oval
//                   (0.442,0.09); mouth via translate(0.013,0.107)
//                   scale(0.78,0.56) over toonMouth -> (0.072,0.268).
//   stage-two     : core geometry with per-character head overrides
//                   (Brian muzzle/ears, Peter chin, Popeye jaw, Johnny
//                   jaw, Shinchan cheek) — solver contact stays exact
//                   whatever the anchor, QA gates measure the result.
// Clay/3D (puppet.js) already follows the ear bone (build.ear); this
// module is the canvas-side equivalent so every style agrees.
//
// Deterministic, seek-safe, no imports: solvePropContact(prop, anchors,
// opts) is a pure function of its inputs. Pass the LIVE head transform
// (bob/tilt/nod/squash) in opts.head and the phone follows the ear
// through head motion instead of floating where the ear used to be.

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const rot = ([x, y], th) => [
  x * Math.cos(th) - y * Math.sin(th),
  x * Math.sin(th) + y * Math.cos(th),
];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

export const PX_PER_UNIT = 320; // inkActor canvas transform scale

// Head geometry per family/style. ear/mouth/chin are head-LOCAL coords;
// origin+scale map them into hip space. side=-1 is the drawn ear side
// (characters face +x in local space; canvas mirrors by side upstream).
export const HEAD_GEOMETRY = Object.freeze({
  coreToon: Object.freeze({
    origin: [0.018, -1.211], scale: 1.17,
    ear: [-0.424, 0.104], earR: 0.108,
    mouth: [0.076, 0.287], mouthHalfW: 0.167,
    chin: [0.05, 0.508], cheek: [-0.34, 0.22], headHalf: 0.479,
    headCenter: [0.022, 0.032],
  }),
  coreInk: Object.freeze({
    origin: [0.018, -1.168], scale: 1,
    ear: [-0.402, 0.109], earR: 0.11,
    mouth: [0.103, 0.254], mouthHalfW: 0.135,
    chin: [0.04, 0.52], cheek: [-0.32, 0.2], headHalf: 0.457,
    headCenter: [0.04, 0.036],
  }),
  adult: Object.freeze({
    origin: [0.018, -0.91], scale: 0.444,
    ear: [-0.46, 0.09], earR: 0.1,
    mouth: [0.072, 0.268], mouthHalfW: 0.13,
    chin: [0.03, 0.5], cheek: [-0.3, 0.2], headHalf: 0.5,
    headCenter: [0.022, 0.015],
  }),
});

// Stage-two / special heads: local-space overrides on coreToon geometry.
// Only the anchor that actually moves is listed; everything else inherits.
export const HEAD_OVERRIDES = Object.freeze({
  brian: { ear: [-0.3, -0.42], mouth: [0.34, 0.3], chin: [0.3, 0.44] }, // dog ears up, muzzle mouth
  peter: { chin: [0.06, 0.56], mouth: [0.08, 0.33] },                    // double chin, mouth low
  popeye: { chin: [0.1, 0.58], mouth: [0.12, 0.36], cheek: [-0.3, 0.3] },// jutting jaw
  "johnny-bravo": { chin: [0.08, 0.54], ear: [-0.44, 0.06] },            // square jaw
  shinchan: { cheek: [-0.38, 0.26], mouth: [0.1, 0.3] },                 // round cheek
  nobita: { ear: [-0.43, 0.12] },
  olive: { chin: [0.02, 0.46], mouth: [0.06, 0.26] },                    // small head/jaw
  "mean-man": { chin: [0.08, 0.55], ear: [-0.45, 0.08] },
});

const CORE_SLUGS = new Set(["boy", "girl", "arlo", "nia", "kian", "mira"]);
const STAGE_TWO_SLUGS = new Set([
  "joey", "rachel", "monica", "dekisugi", "shizuka", "nobita", "shinchan",
  "nene", "ai-chan", "peter", "lois", "brian", "johnny-bravo", "mitzi",
  "popeye", "olive", "mean-man",
]);
function slugOf(c = {}) {
  return String(c.id || c.slug || c.name || "")
    .toLowerCase().replace(/^(clay[ -]|rf-)/, "").replace(/[\s_]+/g, "-");
}

/**
 * Body anchors in hip space for any character.
 * c: character params ({id/name/portrait,...}); opts:
 *   style: "M2D"|"Toon"|"Ink" (default Toon geometry), adult: bool,
 *   side: -1 ear side (default, drawn ear) or +1 mirrored ear,
 *   head: live head transform {x,y,rot,scaleX,scaleY} overriding the
 *         table origin/scale (bob, tilt, nod, squash from the renderer).
 * Returns {ear, mouth, mouthCorner, chin, cheek, headCenter, headHalf,
 *          earR, family, slug} — all points [x,y] in hip space.
 */
export function headAnchors(c = {}, opts = {}) {
  const slug = slugOf(c);
  const adult = !!opts.adult || !!c.portrait ||
    (!CORE_SLUGS.has(slug) && !STAGE_TWO_SLUGS.has(slug) && !!c.adult);
  const family = adult ? "adult" : opts.style === "Ink" ? "coreInk" : "coreToon";
  const base = { ...HEAD_GEOMETRY[family], ...(HEAD_OVERRIDES[slug] || {}) };
  const head = opts.head || {};
  const origin = [head.x ?? base.origin[0], head.y ?? base.origin[1]];
  const sx = head.scaleX ?? head.scale ?? base.scale;
  const sy = head.scaleY ?? head.scale ?? base.scale;
  const th = head.rot || 0;
  const side = opts.side === 1 ? 1 : -1;
  // Mirror x about the head centre for the far ear / mouth corner side.
  const mirror = ([x, y]) =>
    side < 0 ? [x, y] : [2 * base.headCenter[0] - x, y];
  const place = (p) => add(origin, rot([p[0] * sx, p[1] * sy], th));
  const mouth = place(base.mouth);
  return {
    family, slug, side,
    ear: place(mirror(base.ear)),
    earR: base.earR * Math.abs(sx),
    mouth,
    // Mouth corner on the phone side — where the mic end aims.
    mouthCorner: place([
      base.mouth[0] + side * base.mouthHalfW, base.mouth[1],
    ]),
    chin: place(base.chin),
    cheek: place(mirror(base.cheek)),
    headCenter: place(base.headCenter),
    headHalf: base.headHalf * Math.abs(sx),
    headRot: th,
    // Adult heads draw at 0.444 scale; a core-size phone would span
    // ear-to-chest. Props scale with the head family.
    propScale: opts.propScale ?? (family === "adult" ? 0.72 : 1),
  };
}

// Prop table: size in hip units (real proportions — sandwich is a normal
// hand-and-a-half sandwich, spatula normal, phone/mug as already drawn),
// contact = local point that must touch the body anchor, grip = local
// point the hand centre wraps, grip2 = second hand where two-handed.
export const PROP_GRIPS = Object.freeze({
  phone: Object.freeze({
    size: [0.224, 0.366], anchor: "ear",
    contact: [0, -0.145],          // speaker, top third — NOT the centre
    mic: [0, 0.155], grip: [0.01, 0.07], handShape: "phone-grip",
  }),
  mug: Object.freeze({
    size: [0.193, 0.203], anchor: "mouth",
    contact: [-0.055, -0.1],       // near rim point that meets the lips
    grip: [0.12, 0.035],           // handle centre
    handShape: "cup-grip",
  }),
  coffee: Object.freeze({ alias: "mug" }),
  book: Object.freeze({
    size: [0.688, 0.393], anchor: "chest",
    contact: [0, 0.1], grip: [-0.3, 0.14], grip2: [0.3, 0.14],
    handShape: "open",
  }),
  violin: Object.freeze({
    size: [0.62, 0.24], anchor: "chin",
    contact: [0.22, 0.05],         // chin rest under the jaw
    grip: [-0.26, -0.02],          // left hand on the neck/scroll end
    grip2: [0.05, 0.16],           // bow hand, frog over the strings
    handShape: "grip",
  }),
  sandwich: Object.freeze({
    size: [0.3, 0.17], anchor: "mouth",
    contact: [0, -0.05], grip: [-0.13, 0.05], grip2: [0.13, 0.05],
    handShape: "grip",
  }),
  spatula: Object.freeze({
    size: [0.09, 0.42], anchor: "hand",
    contact: [0, -0.21],           // blade tip — the pointing end
    grip: [0, 0.16], handShape: "grip",
  }),
  martini: Object.freeze({
    size: [0.24, 0.3], anchor: "mouth",
    contact: [-0.09, -0.14],       // near rim of the glass
    grip: [0, 0.08],               // stem, between bowl and base
    handShape: "stem-grip",
  }),
  spinach: Object.freeze({
    size: [0.17, 0.22], anchor: "mouth",
    contact: [-0.04, -0.11],       // can rim, pours into mouth
    grip: [0.02, 0.03], handShape: "grip",
  }),
  handbag: Object.freeze({
    size: [0.3, 0.34], anchor: "hand",
    contact: [0, -0.17], grip: [0, -0.15], handShape: "grip",
  }),
});
export function propSpec(prop) {
  const p = PROP_GRIPS[prop];
  if (!p) return null;
  return p.alias ? PROP_GRIPS[p.alias] : p;
}

// Chest hold point (book/coffee-hold/sandwich-hold) from head anchors:
// below the chin, centred — derived, not a magic fixed point per action.
const chestPoint = (a) => [a.headCenter[0] + 0.02, a.chin[1] + 0.34];

/**
 * Solve one prop against the body anchors.
 * opts: phase 0..1 raise/sip progress (1 = contact made; contact is
 *   exact at phase 1 and QA gates only bind there), side, tilt override,
 *   hold: [x,y] start point for the raise arc (default chest/waist).
 * Returns {prop, center, rotation, contactPoint, anchorPoint,
 *   contactDistance, handTarget, handTarget2, elbowHint, gripDistance,
 *   phase, handShape} — handTarget is where hand IK must go so the
 *   fingers wrap the grip; elbowHint keeps the elbow out+down.
 */
export function solvePropContact(prop, anchors, opts = {}) {
  const spec = propSpec(prop);
  if (!spec || !anchors) return null;
  const a = anchors;
  const side = opts.side ?? a.side ?? -1;
  const phase = clamp(opts.phase ?? 1);
  // Contact is MADE by phase 0.85, then settles — QA gates bind from
  // 0.85, so the raise must actually arrive by then, not 94% of the way.
  const u = smooth(phase / 0.85);
  let rotation = 0, anchorPoint, contactLocal = spec.contact;

  if (prop === "phone") {
    // Speaker ON the ear. Axis tilts from vertical toward the mouth
    // corner (mic toward jaw) — clamped so it never lies across the
    // cheek: core heads are wide, ear->mouth is near-horizontal, a real
    // call tilt is 14-26 degrees. Phone plane sits just outside the ear.
    anchorPoint = a.ear;
    const toMouth = Math.atan2(
      a.mouthCorner[0] - a.ear[0], a.mouthCorner[1] - a.ear[1]);
    const tilt = clamp(Math.abs(toMouth) * 0.42, 0.24, 0.46);
    rotation = (opts.tilt ?? side * tilt) + (a.headRot || 0) * 0.85; // mic end toward mouth
    // Raise arc: check-phone hold (chest, screen up) -> ear.
    const holdRot = side * 0.12;
    rotation = lerp(holdRot, rotation, u);
    const contact = add(anchorPoint, [side * 0.018, 0]); // outside ear skin
    const hold = opts.hold || [side * 0.34, a.chin[1] + 0.42];
    const contactAt = [
      lerp(hold[0], contact[0], u),
      lerp(hold[1], contact[1], u) - Math.sin(u * Math.PI) * 0.06,
    ];
    return finish(prop, spec, contactAt, anchorPoint, rotation, side, phase, a);
  }

  if (prop === "mug" || prop === "coffee" || prop === "martini" ||
      prop === "spinach" || prop === "sandwich") {
    // Rim/bite point ON the mouth at full sip, tilted so liquid/food
    // actually reaches the lips; hold pose is chest height, upright.
    anchorPoint = a.mouth;
    // Handedness: the holding hand grips on ITS side (left hand ->
    // handle left, rim contact left, top tilts left into the mouth).
    // A right-side handle in a left hand drags the arm across the face.
    const hs = opts.handSide ?? side;
    const sipTilt = hs * (prop === "sandwich" ? 0.18
      : prop === "spinach" ? 0.95 : prop === "martini" ? 0.5 : 0.58);
    rotation = lerp(-hs * 0.04, sipTilt, u) + (a.headRot || 0) * 0.6 * u;
    const mirrored = {
      ...spec,
      contact: [hs * Math.abs(spec.contact[0]), spec.contact[1]],
      grip: prop === "sandwich" ? spec.grip
        : [hs * Math.abs(spec.grip[0]), spec.grip[1]],
    };
    const hold = opts.hold || [side * 0.3, a.chin[1] + 0.4];
    const contactAt = [
      lerp(hold[0], anchorPoint[0], u),
      lerp(hold[1], anchorPoint[1], u) - Math.sin(u * Math.PI) * 0.05,
    ];
    return finish(prop, mirrored, contactAt, anchorPoint, rotation, side, phase, a);
  }

  if (prop === "violin") {
    // Chin rest under the jaw on the ear side, neck out to that side,
    // bow hand over the strings. Contact = chin anchor, exact.
    anchorPoint = [a.chin[0] + side * a.headHalf * 0.45, a.chin[1] - 0.02];
    rotation = side * 0.16 + (a.headRot || 0) * 0.7;
    const hold = opts.hold || chestPoint(a);
    const contactAt = [lerp(hold[0], anchorPoint[0], u),
                       lerp(hold[1], anchorPoint[1], u)];
    return finish(prop, spec, contactAt, anchorPoint, rotation, side, phase, a);
  }

  if (prop === "book") {
    anchorPoint = chestPoint(a);
    rotation = lerp(0.3, 0.1, u); // raised + tilted toward the face
    const contactAt = [anchorPoint[0],
      anchorPoint[1] + lerp(0.16, 0, u)];
    return finish(prop, spec, contactAt, anchorPoint, rotation, side, phase, a);
  }

  // Hand-anchored props (spatula, handbag): grip follows the hand target
  // the caller chose; contact point (tip/strap) is derived, rotation
  // from opts (pointing direction) with a wrist-flick-ready default.
  anchorPoint = opts.hand || [side * 0.42, a.chin[1] + 0.45];
  rotation = opts.tilt ?? (prop === "spatula" ? side * -0.7 : 0.06);
  const gripAt = anchorPoint;
  const k = a.propScale ?? 1;
  const center = sub(gripAt, rot([spec.grip[0] * k, spec.grip[1] * k], rotation));
  const contactPoint = add(center,
    rot([contactLocal[0] * k, contactLocal[1] * k], rotation));
  return {
    prop, center, rotation, contactPoint, anchorPoint,
    contactDistance: 0, handTarget: gripAt, handTarget2: null,
    elbowHint: [gripAt[0] + side * 0.3, gripAt[1] + 0.34],
    gripDistance: 0, phase, handShape: spec.handShape,
    size: [spec.size[0] * k, spec.size[1] * k], propScale: k,
  };
}

function finish(prop, spec, contactAt, anchorPoint, rotation, side, phase, a) {
  const k = a.propScale ?? 1;
  const scaled = (p) => rot([p[0] * k, p[1] * k], rotation);
  const center = sub(contactAt, scaled(spec.contact));
  const contactPoint = add(center, scaled(spec.contact));
  const handTarget = add(center, scaled(spec.grip));
  const handTarget2 = spec.grip2 ? add(center, scaled(spec.grip2)) : null;
  return {
    prop, center, rotation, contactPoint, anchorPoint,
    contactDistance: dist(contactPoint, anchorPoint),
    handTarget, handTarget2,
    // Elbow out + down from the grip: raised call arm flares naturally,
    // sip arm stays compact. Hint only — IK (projectedArm) decides.
    elbowHint: [handTarget[0] + side * 0.34, handTarget[1] + 0.36],
    gripDistance: 0, phase, handShape: spec.handShape,
    size: [spec.size[0] * k, spec.size[1] * k], propScale: k,
    micPoint: spec.mic ? add(center, scaled(spec.mic)) : null,
    cheekDistance: dist(center, a.cheek),
    gripLocal: spec.grip, contactLocal: spec.contact,
  };
}

// QA gates in PIXELS at the inkActor canvas scale, so a failure reads
// the way Divy sees it. Contact binds at phase>=0.85 (raise finished);
// mid-raise is checked for arc sanity only.
export const CONTACT_GATES = Object.freeze({
  phoneEarPx: 8,        // speaker centre to ear centre
  mugMouthPx: 8,        // rim point to mouth centre
  genericContactPx: 10, // violin chin / sandwich bite / martini / spinach
  handGripPx: 10,       // solved hand target to prop grip point
  phoneTiltMin: 0.2, phoneTiltMax: 0.55, // rad from vertical, toward mouth
  sipTiltMin: 0.35,     // mug must actually tilt at full sip
});

export function qaPropContact(sol, anchors, opts = {}) {
  const issues = [];
  if (!sol) return { ok: false, issues: ["no solution"], contactPx: null };
  const px = opts.pxPerUnit ?? PX_PER_UNIT;
  const contactPx = sol.contactDistance * px;
  const handPx = (sol.gripDistance || 0) * px;
  if (sol.phase >= 0.85) {
    const gate = sol.prop === "phone" ? CONTACT_GATES.phoneEarPx
      : sol.prop === "mug" || sol.prop === "coffee"
        ? CONTACT_GATES.mugMouthPx : CONTACT_GATES.genericContactPx;
    if (contactPx > gate)
      issues.push(
        `${sol.prop} contact ${contactPx.toFixed(1)}px > ${gate}px gate ` +
        `(anchor missed — cheek/float bug)`);
    if (sol.prop === "phone") {
      const tilt = Math.abs(sol.rotation - (anchors?.headRot || 0) * 0.85);
      if (tilt < CONTACT_GATES.phoneTiltMin || tilt > CONTACT_GATES.phoneTiltMax)
        issues.push(`phone tilt ${tilt.toFixed(2)}rad outside call range`);
      // Speaker must be nearer the ear than the cheek is.
      if (anchors && dist(sol.contactPoint, anchors.ear) >
          dist(sol.contactPoint, anchors.cheek))
        issues.push("phone speaker nearer cheek than ear");
    }
    if ((sol.prop === "mug" || sol.prop === "coffee") &&
        Math.abs(sol.rotation) < CONTACT_GATES.sipTiltMin)
      issues.push(`mug sip tilt ${Math.abs(sol.rotation).toFixed(2)}rad too flat`);
  }
  if (handPx > CONTACT_GATES.handGripPx)
    issues.push(`hand-grip ${handPx.toFixed(1)}px > ${CONTACT_GATES.handGripPx}px`);
  if (![sol.center, sol.handTarget].every(
    (p) => p.every(Number.isFinite)))
    issues.push("non-finite solution");
  return { ok: issues.length === 0, issues, contactPx, handPx };
}

// The pre-fix poses, kept for regression proof: how far the old fixed
// points missed the anchors (core Toon). Old call speaker vs ear and
// old mug rim vs mouth, in px — the numbers behind "cheek par aa raha".
export const LEGACY_POSES = Object.freeze({
  callHand: [-0.497, -1.01], callPhoneCenter: [-0.497, -1.136],
  adultCallHand: [-0.265, -0.818], adultCallPhoneCenter: [-0.265, -0.944],
  callPhoneRot: 0.18, drinkHand: [0.039, -0.804],
  drinkMugRim: [0.124, -0.967],
});
export function legacyMissPx(c = {}, opts = {}) {
  const a = headAnchors(c, opts);
  const center = a.family === "adult"
    ? LEGACY_POSES.adultCallPhoneCenter : LEGACY_POSES.callPhoneCenter;
  const speaker = add(center,
    rot(PROP_GRIPS.phone.contact, LEGACY_POSES.callPhoneRot));
  return {
    phoneSpeakerToEarPx: dist(speaker, a.ear) * PX_PER_UNIT,
    phoneCenterToCheekPx: dist(center, a.cheek) * PX_PER_UNIT,
    mugRimToMouthPx: dist(LEGACY_POSES.drinkMugRim, a.mouth) * PX_PER_UNIT,
  };
}
