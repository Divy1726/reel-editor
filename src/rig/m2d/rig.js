import {validateSkin} from "./skin.js"
// Rig spec: loader, validator, hierarchy transforms, and the parameter-only
// auto-wiring that turns a character JSON (palette/hair/proportions) into a
// full cutout rig. One schema for core cartoon cast + adult political cast;
// the family only changes proportion limits, never engine code paths.
import { matIdentity, matMultiply, matFromTRS, matTranslation, clamp } from './math.js';

export const FAMILIES = ['core', 'political-adult'];
export const HAIR_STYLES = ['layered', 'long-dark', 'swept-kid', 'bob-bow', 'messy-kid',
  'shinchan', 'twin-puffs', 'long-blonde', 'peter', 'lois', 'dog-ears', 'pompadour',
  'mitzi', 'sailor-cap', 'olive-bun', 'beard', 'cap', 'bob', 'curls', 'puffs', 'sweep', 'braid', 'spiky',
  'receding', 'swept-blond', 'bald', 'white-sweep', 'turban', 'beard-cap', 'side-part', 'side_part', 'cap_spiky', 'receding_grey', 'side_swept', 'undercut', 'swept_back_white', 'ghutra', 'swept_back_grey', 'twin_puffs', 'salt_pepper_short', 'neat_grey', 'pompadour_blond', 'shaved', 'short_crop'];
export const WARDROBE_TOPS = ['tee', 'shirt', 'hoodie', 'jacket', 'dress', 'kurta',
  'nehru', 'bandhgala', 'suit', 'coat', 'saffron-robe', 'saree-blouse'];
export const MOUTH_VARIANTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'];

// Parts every auto-wired character gets (~35 layers incl. variant sets).
export const STANDARD_PARTS = [
  'root', 'hips', 'torso', 'neck', 'head', 'hairBack', 'hair', 'earL', 'earR',
  'browL', 'browR', 'eyeL', 'eyeR', 'nose', 'mouth', 'cheekL', 'cheekR',
  'upperArmL', 'foreArmL', 'handL', 'upperArmR', 'foreArmR', 'handR',
  'thighL', 'shinL', 'shoeL', 'thighR', 'shinR', 'shoeR', 'prop', 'overlayFx',
];

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Validate a character spec. Returns {ok, errors[], warnings[]} — never throws. */
export function validateCharacter(spec) {
  const errors = [], warnings = [];
  if (!spec || typeof spec !== 'object') return { ok: false, errors: ['spec must be an object'], warnings };
  if (!spec.id || typeof spec.id !== 'string') errors.push('id: required string');
  if (!spec.name || typeof spec.name !== 'string') errors.push('name: required string');
  const family = spec.family ?? 'core';
  if (!FAMILIES.includes(family)) errors.push(`family: must be one of ${FAMILIES.join(', ')}`);

  const p = spec.proportions ?? {};
  for (const k of ['headScale', 'eyeScale', 'mouthScale', 'bodyScale', 'armLength', 'legLength']) {
    if (p[k] !== undefined && (!isNum(p[k]) || p[k] <= 0 || p[k] > 4)) errors.push(`proportions.${k}: number in (0,4]`);
  }
  // Adult likeness guard: political cast must never drift childish.
  if (family === 'political-adult') {
    if ((p.headScale ?? 1) > 1.25) errors.push('proportions.headScale: political-adult must be <= 1.25 (no big-head baby proportions)');
    if ((p.eyeScale ?? 1) > 1.3) errors.push('proportions.eyeScale: political-adult must be <= 1.3 (adult eyes)');
    if ((p.mouthScale ?? 1) > 1.35) errors.push('proportions.mouthScale: political-adult must be <= 1.35');
  }
  const pal = spec.palette ?? {};
  for (const k of ['skin', 'hair', 'top', 'bottom', 'shoes', 'outline']) {
    if (pal[k] !== undefined && !HEX.test(pal[k])) errors.push(`palette.${k}: hex color expected, got ${JSON.stringify(pal[k])}`);
  }
  if (!pal.skin) warnings.push('palette.skin missing — default will be used');
  if (spec.hair?.style && !HAIR_STYLES.includes(spec.hair.style)) errors.push(`hair.style: unknown "${spec.hair.style}"`);
  if (spec.wardrobe?.top && !WARDROBE_TOPS.includes(spec.wardrobe.top)) errors.push(`wardrobe.top: unknown "${spec.wardrobe.top}"`);
  if (spec.emotionIntensity !== undefined && (!isNum(spec.emotionIntensity) || spec.emotionIntensity < 0 || spec.emotionIntensity > 1)) {
    errors.push('emotionIntensity: number in [0,1]');
  }
  if (spec.rig){
    const checked=validateRig(spec.rig)
    errors.push(...checked.errors.map(e=>"rig."+e))
    warnings.push(...checked.warnings)
  }
  return { ok: errors.length === 0, errors, warnings };
}

/** Validate a rig spec (parts/pivots/parents/IK chains/springs/variant sets). */
export function validateRig(rig) {
  const errors = [], warnings = [];
  if (!rig || typeof rig !== 'object') return { ok: false, errors: ['rig must be an object'], warnings };
  if (!Array.isArray(rig.parts) || rig.parts.length === 0) errors.push('parts: non-empty array required');
  if(errors.length)return {ok:false,errors,warnings}
  for(const key of ['parts','springs','ikChains']){
    const items=rig[key]??[]
    if(!Array.isArray(items)||items.some(v=>!v||typeof v!=='object'))errors.push(key+': expected an array of records')
  }
  if(rig.parts.length>512)errors.push('parts: maximum 512')
  if(errors.length)return {ok:false,errors,warnings}
  const ids = new Set();
  for (const part of rig.parts ?? []) {
    if (typeof part.id!=="string" || !part.id || part.id in Object.prototype) { errors.push('parts[]: every part needs an id'); continue; }
    if (ids.has(part.id)) errors.push(`parts: duplicate id "${part.id}"`);
    ids.add(part.id);
    for (const field of ['pivot', 'offset']) {
      const v = part[field];
      if (v !== undefined && (!v || !isNum(v.x) || !isNum(v.y))) errors.push(`part ${part.id}.${field}: {x,y} finite numbers`);
    }
    if (part.size && (!isNum(part.size.w) || !isNum(part.size.h) || part.size.w <= 0 || part.size.h <= 0)) {
      errors.push(`part ${part.id}.size: positive {w,h}`);
    }
    for(const k of ["scaleX","scaleY","rotation"]) if(part[k]!==undefined && (!isNum(part[k]) || (k!=="rotation" && Math.abs(part[k])<1e-6)))errors.push(part.id+": invalid "+k)
    if (part.z !== undefined && !isNum(part.z)) errors.push(`part ${part.id}.z: number`);
  }
  for (const part of rig.parts ?? []) {
    if(part.mesh){
      try{validateSkin(part.mesh,ids)}catch(e){errors.push(part.id+": "+e.message)}
    }
    if (part.parent != null && !ids.has(part.parent)) errors.push(`part ${part.id}: parent "${part.parent}" not found`);
  }
  // Cycle detection via DFS colouring.
  const byId = new Map((rig.parts ?? []).map((p) => [p.id, p]));
  const state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) { errors.push(`parts: cycle ${[...trail, id].join(' -> ')}`); return; }
    state.set(id, 1);
    const parent = byId.get(id)?.parent;
    if (parent && byId.has(parent)) visit(parent, [...trail, id]);
    state.set(id, 2);
  };
  for (const id of ids) visit(id, []);
  for (const chain of rig.ikChains ?? []) {
    for (const k of ['root', 'mid', 'end']) if (!ids.has(chain[k])) errors.push(`ikChain ${chain.id ?? '?'}: ${k} "${chain[k]}" not a part`);
    if (!isNum(chain.l1)|| !isNum(chain.l2)|| !(chain.l1 > 0) || !(chain.l2 > 0)) errors.push(`ikChain ${chain.id ?? '?'}: l1/l2 must be > 0`);
    if (chain.maxStretch !== undefined && (!isNum(chain.maxStretch) || chain.maxStretch < 1 || chain.maxStretch > 1.6)) {
      errors.push(`ikChain ${chain.id ?? '?'}: maxStretch in [1,1.6]`);
    }
    if (chain.pole !== undefined && chain.pole !== null
      && (!isNum(chain.pole.x) || !isNum(chain.pole.y))) {
      errors.push(`ikChain ${chain.id ?? '?'}: pole {x,y} finite numbers`);
    }
    const jl = chain.jointLimits;
    if (jl !== undefined && (!jl || !isNum(jl.min) || !isNum(jl.max) || jl.min < 0 || jl.max > Math.PI || jl.min >= jl.max)) {
      errors.push(`ikChain ${chain.id ?? '?'}: jointLimits {min,max} with 0 <= min < max <= PI`);
    }
  }
  for (const s of rig.springs ?? []) {
    if (!ids.has(s.part)) errors.push(`spring: part "${s.part}" not found`);
    if (s.stiffness !== undefined && !(s.stiffness > 0)) errors.push(`spring ${s.part}: stiffness > 0`);
    if (s.dampingRatio !== undefined && (!isNum(s.dampingRatio) || s.dampingRatio <= 0 || s.dampingRatio > 2)) {
      errors.push(`spring ${s.part}: dampingRatio in (0,2]`);
    }
  }
  const mouth = rig.variantSets?.mouth;
  if (mouth && !Array.isArray(mouth)) errors.push("variantSets.mouth: expected array");
  else if (mouth) for (const v of MOUTH_VARIANTS) if (!mouth.includes(v)) warnings.push(`variantSets.mouth missing "${v}" (Rhubarb set is A-H + X)`);
  return { ok: errors.length === 0, errors, warnings };
}

/** Load + validate a character (object or JSON string). Throws with all errors listed. */
export function loadCharacter(input) {
  const spec = typeof input === 'string' ? JSON.parse(input) : structuredClone(input);
  const { ok, errors, warnings } = validateCharacter(spec);
  if (!ok) throw new Error(`Invalid character "${spec?.id ?? '?'}":\n - ${errors.join('\n - ')}`);
  spec.family ??= 'core';
  spec.proportions = { headScale: 1, eyeScale: 1, mouthScale: 1, bodyScale: 1, armLength: 1, legLength: 1, ...spec.proportions };
  spec.palette = { skin: '#f2c49b', hair: '#2b2118', top: '#e4572e', bottom: '#2e4057', shoes: '#f4f1de', outline: '#17130e', accent: '#f2cc8f', celShadow: '#00000033', ...spec.palette };
  spec.hair = { style: 'cap', ...spec.hair };
  spec.wardrobe = { top: 'tee', bottom: 'pants', looks: [], ...spec.wardrobe };
  spec.rig ??= buildDefaultRig(spec); // parameter-only auto-wiring
  spec._warnings = warnings;
  return spec;
}

/**
 * Build the standard cutout rig from proportions alone. Coordinates: origin at
 * ground centre, +y DOWN (screen space), reference height ~1000 units.
 * Core cast: big head / huge eyes / noodle arms. Political-adult: near-real
 * head-to-body ratio. Same part names either way — renderers never branch.
 */
export function buildDefaultRig(spec) {
  const p = { headScale: 1, eyeScale: 1, mouthScale: 1, bodyScale: 1, armLength: 1, legLength: 1, ...spec.proportions };
  const adult = spec.family === 'political-adult';
  const headR = (adult ? 95 : 150) * p.headScale;
  const torsoH = (adult ? 300 : 230) * p.bodyScale;
  const legL = (adult ? 330 : 210) * p.legLength;
  const armU = (adult ? 150 : 130) * p.armLength;
  const armF = (adult ? 140 : 125) * p.armLength;
  const hipY = -legL;
  const shoulderY = hipY - torsoH + 30;
  const headCY = shoulderY - headR - 18;
  const part = (id, parent, offset, size, z, extra = {}) => ({
    id, parent, offset, pivot: { x: size.w / 2, y: 0 }, size, z, ...extra,
  });
  const parts = [
    part('root', null, { x: 0, y: 0 }, { w: 1, h: 1 }, 0),
    part('hips', 'root', { x: 0, y: hipY }, { w: headR * 1.15, h: 90 }, 10),
    part('torso', 'hips', { x: 0, y: -torsoH + 60 }, { w: headR * 1.5, h: torsoH }, 20),
    part('neck', 'torso', { x: 0, y: -torsoH + 40 }, { w: 54, h: 60 }, 25),
    { ...part('head', 'neck', { x: 0, y: headCY - (hipY - torsoH + 40) }, { w: headR * 2, h: headR * 2.05 }, 40),
      pivot: { x: headR, y: headR * 1.55 } }, // pivot at jaw/neck so nods look right
    part('hairBack', 'head', { x: 0, y: -headR * 0.15 }, { w: headR * 2.25, h: headR * 2.2 }, 35),
    part('earL', 'head', { x: -headR * 0.98, y: headR * 0.1 }, { w: 44, h: 58 }, 38),
    part('earR', 'head', { x: headR * 0.98, y: headR * 0.1 }, { w: 44, h: 58 }, 38),
    part('cheekL', 'head', { x: -headR * 0.52, y: headR * 0.42 }, { w: headR * 0.5, h: headR * 0.3 }, 46),
    part('cheekR', 'head', { x: headR * 0.52, y: headR * 0.42 }, { w: headR * 0.5, h: headR * 0.3 }, 46),
    part('eyeL', 'head', { x: -headR * 0.36, y: -headR * 0.08 }, { w: headR * 0.52 * p.eyeScale, h: headR * 0.62 * p.eyeScale }, 50),
    part('eyeR', 'head', { x: headR * 0.36, y: -headR * 0.08 }, { w: headR * 0.52 * p.eyeScale, h: headR * 0.62 * p.eyeScale }, 50),
    part('browL', 'head', { x: -headR * 0.36, y: -headR * 0.52 }, { w: headR * 0.55, h: 26 }, 55),
    part('browR', 'head', { x: headR * 0.36, y: -headR * 0.52 }, { w: headR * 0.55, h: 26 }, 55),
    part('nose', 'head', { x: 0, y: headR * 0.22 }, { w: 40, h: 52 }, 52),
    { ...part('mouth', 'head', { x: 0, y: headR * 0.58 }, { w: headR * 1.05 * p.mouthScale, h: headR * 0.72 * p.mouthScale }, 56),
      pivot: { x: headR * 0.525 * p.mouthScale, y: 6 } },
    part('hair', 'head', { x: 0, y: -headR * 0.72 }, { w: headR * 2.2, h: headR * 1.15 }, 60),
    part('upperArmL', 'torso', { x: -headR * 0.78, y: 26 }, { w: 52, h: armU }, 15),
    part('foreArmL', 'upperArmL', { x: 0, y: armU }, { w: 46, h: armF }, 16),
    part('handL', 'foreArmL', { x: 0, y: armF }, { w: 74, h: 84 }, 17),
    part('upperArmR', 'torso', { x: headR * 0.78, y: 26 }, { w: 52, h: armU }, 65),
    part('foreArmR', 'upperArmR', { x: 0, y: armU }, { w: 46, h: armF }, 66),
    part('handR', 'foreArmR', { x: 0, y: armF }, { w: 74, h: 84 }, 67),
    part('thighL', 'hips', { x: -headR * 0.34, y: 30 }, { w: 64, h: legL * 0.55 }, 8),
    part('shinL', 'thighL', { x: 0, y: legL * 0.55 }, { w: 54, h: legL * 0.45 }, 9),
    part('shoeL', 'shinL', { x: 0, y: legL * 0.45 }, { w: 96, h: 44 }, 11),
    part('thighR', 'hips', { x: headR * 0.34, y: 30 }, { w: 64, h: legL * 0.55 }, 12),
    part('shinR', 'thighR', { x: 0, y: legL * 0.55 }, { w: 54, h: legL * 0.45 }, 13),
    part('shoeR', 'shinR', { x: 0, y: legL * 0.45 }, { w: 96, h: 44 }, 14),
    part('prop', 'handR', { x: 0, y: 30 }, { w: 90, h: 160 }, 70),
    part('overlayFx', 'head', { x: 0, y: -headR }, { w: headR * 2.4, h: headR * 1.2 }, 90),
  ];
  return {
    version: 1,
    referenceHeight: Math.abs(headCY - headR),
    anchors: { head: 'head', mouth: 'mouth', handL: 'handL', handR: 'handR', gazeOrigin: 'head' },
    parts,
    // Pole offsets are relative to the chain root (elbows down-and-out,
    // knees forward); stretch lets cartoon arms noodle, legs stay honest.
    ikChains: [
      { id: 'armL', root: 'upperArmL', mid: 'foreArmL', end: 'handL', l1: armU, l2: armF, bend: -1,
        poleOffset: { x: -260, y: 420 }, maxStretch: adult ? 1.04 : 1.12, softReach: true,
        jointLimits: { min: 0.14, max: Math.PI - 0.03, softBand: 0.18 } },
      { id: 'armR', root: 'upperArmR', mid: 'foreArmR', end: 'handR', l1: armU, l2: armF, bend: 1,
        poleOffset: { x: 260, y: 420 }, maxStretch: adult ? 1.04 : 1.12, softReach: true,
        jointLimits: { min: 0.14, max: Math.PI - 0.03, softBand: 0.18 } },
      { id: 'legL', root: 'thighL', mid: 'shinL', end: 'shoeL', l1: legL * 0.55, l2: legL * 0.45, bend: 1,
        poleOffset: { x: -60, y: -40 }, maxStretch: 1.02, softReach: true,
        jointLimits: { min: 0.1, max: Math.PI - 0.02, softBand: 0.14 } },
      { id: 'legR', root: 'thighR', mid: 'shinR', end: 'shoeR', l1: legL * 0.55, l2: legL * 0.45, bend: 1,
        poleOffset: { x: 60, y: -40 }, maxStretch: 1.02, softReach: true,
        jointLimits: { min: 0.1, max: Math.PI - 0.02, softBand: 0.14 } },
    ],
    // Secondary-motion springs (see secondary.js presets; per-part
    // stiffness/damping here override the preset for this character).
    springs: [
      { part: 'hair', property: 'rotation', stiffness: 90, dampingRatio: 0.28, preset: 'hair' },
      { part: 'hairBack', property: 'rotation', stiffness: 55, dampingRatio: 0.24, preset: 'hairBack' },
      { part: 'cheekL', property: 'scaleY', stiffness: 160, dampingRatio: 0.3, preset: 'cheek' },
      { part: 'cheekR', property: 'scaleY', stiffness: 160, dampingRatio: 0.3, preset: 'cheek' },
      { part: 'prop', property: 'rotation', stiffness: 70, dampingRatio: 0.4, preset: 'prop' },
      { part: 'earL', property: 'rotation', stiffness: 200, dampingRatio: 0.2, preset: 'earring' },
      { part: 'earR', property: 'rotation', stiffness: 200, dampingRatio: 0.2, preset: 'earring' },
    ],
    variantSets: {
      mouth: [...MOUTH_VARIANTS],
      eyes: ['open', 'half', 'closed', 'squint', 'wide', 'heart', 'spiral'],
      brows: ['neutral', 'raised', 'angry', 'sad', 'confused', 'one-up', 'flat', 'worried'],
      hands: ['open', 'point', 'phone-grip', 'phone-grip-2', 'cup-grip', 'fist', 'thumbs-up', 'counting', 'facepalm', 'wave', 'relaxed'],
    },
    metrics: { headR, torsoH, legL, armU, armF, shoulderY, hipY, headCY },
  };
}

/**
 * Local matrix for one part: T(offset + pose translation) · R · S · T(-pivot).
 * The pivot point of the artwork therefore lands exactly on the offset, and
 * rotation/scale happen around the pivot (jaw, shoulder, elbow...).
 */
export function partLocalMatrix(part, pose = {}) {
  const trs = matFromTRS({
    x: (part.offset?.x ?? 0) + (pose.x ?? 0),
    y: (part.offset?.y ?? 0) + (pose.y ?? 0),
    rotation: (part.rotation ?? 0) + (pose.rotation ?? 0),
    scaleX: (part.scaleX ?? 1) * (pose.scaleX ?? 1),
    scaleY: (part.scaleY ?? 1) * (pose.scaleY ?? 1),
  });
  const pivot = part.pivot ?? { x: 0, y: 0 };
  return matMultiply(trs, matTranslation(-pivot.x, -pivot.y));
}

/**
 * World matrices for every part given per-part pose overrides
 * {partId: {x,y,rotation,scaleX,scaleY}}. Parents resolved topologically.
 */
export function computeWorldTransforms(rig, pose = {}) {
  const byId = new Map(rig.parts.map((p) => [p.id, p]));
  const world = {};
  const resolve = (id, seen = new Set()) => {
    if (world[id]) return world[id];
    if (seen.has(id)) throw new Error(`computeWorldTransforms: cycle at ${id}`);
    seen.add(id);
    const part = byId.get(id);
    if (!part) throw new Error(`computeWorldTransforms: unknown part ${id}`);
    const local = partLocalMatrix(part, pose[id] ?? {});
    const parentWorld = part.parent ? resolve(part.parent, seen) : matIdentity();
    world[id] = matMultiply(parentWorld, local);
    return world[id];
  };
  for (const p of rig.parts) resolve(p.id);
  return world;
}

/** World position of a part's pivot (its joint location). */
export function partWorldPosition(rig, pose, partId) {
  const part = rig.parts.find((p) => p.id === partId);
  if (!part) throw new Error(`partWorldPosition: unknown part ${partId}`);
  const world = computeWorldTransforms(rig, pose)[partId];
  const pivot = part.pivot ?? { x: 0, y: 0 };
  return { x: world[0] * pivot.x + world[2] * pivot.y + world[4], y: world[1] * pivot.x + world[3] * pivot.y + world[5] };
}

export const clampIntensity = (v) => clamp(v ?? 0, 0, 1);
