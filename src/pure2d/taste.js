// Taste learning — approve/reject verdicts adjust preset/gesture weights.
// Pure: no storage, no I/O. A profile is plain JSON data; recordVerdict
// returns a NEW profile (input untouched) so callers persist however they
// like (localStorage, file, server) via exportTaste/importTaste.
//
// Weight model: per item, counts + an EMA score in -1..1. Weight =
// clamp(1 + 0.65*ema, 0.15, 1.9), shrunk toward 1 while evidence is thin
// (confidence = n/(n+3)) so one verdict never bans or crowns a preset.
// Verdicts may carry context (mood/family/etc): context-scoped scores are
// tracked separately and blended over the global score when queried with
// the same context — e.g. "shockPop approved for core, rejected for adult".
import { clamp, rng } from "./effects.js";
const r4 = (x) => Math.round(x * 10000) / 10000;
export const TASTE_VERSION = 1;
export const KINDS = Object.freeze(["preset", "gesture", "effect", "transition"]);

export function createTasteProfile({ alpha = 0.35 } = {}) {
  return { version: TASTE_VERSION, alpha, verdicts: 0, items: {} };
}
const keyOf = (kind, name, context) => context
  ? `${kind}:${name}@${context}` : `${kind}:${name}`;
const blank = () => ({ approve: 0, reject: 0, ema: 0, lastAt: null });

/** Record one verdict. verdict: "approve"|"reject" (or +1/-1/true/false).
    opts: {kind, name, verdict, context?, at?, strength? 0..1}. Immutable. */
export function recordVerdict(profile, { kind = "preset", name, verdict,
  context = null, at = null, strength = 1 } = {}) {
  if (!name) throw new Error("recordVerdict: name required");
  const sign = verdict === "approve" || verdict === 1 || verdict === true ? 1
    : verdict === "reject" || verdict === -1 || verdict === false ? -1 : 0;
  if (!sign) throw new Error(`recordVerdict: bad verdict ${verdict}`);
  const next = { ...profile, verdicts: profile.verdicts + 1,
    items: { ...profile.items } };
  const alpha = clamp(profile.alpha ?? 0.35, 0.01, 1) * clamp(strength, 0, 1);
  for (const key of [keyOf(kind, name), ...(context ? [keyOf(kind, name, context)] : [])]) {
    const item = { ...(next.items[key] || blank()) };
    if (sign > 0) item.approve++; else item.reject++;
    item.ema = r4(item.ema + alpha * (sign - item.ema));
    if (at != null) item.lastAt = at;
    next.items[key] = item;
  }
  return next;
}

/** Record many verdicts in order (e.g. a review session). */
export const recordVerdicts = (profile, list = []) =>
  list.reduce((p, v) => recordVerdict(p, v), profile);

function scoreOf(item) {
  if (!item) return { ema: 0, n: 0, confidence: 0 };
  const n = item.approve + item.reject;
  return { ema: item.ema, n, confidence: n / (n + 3) };
}

/** Learned weight for an item (1 = neutral). Context score, when present,
    blends 65/35 over global. Unknown items weigh exactly 1. */
export function weightFor(profile, { kind = "preset", name, context = null } = {}) {
  const global = scoreOf(profile?.items?.[keyOf(kind, name)]);
  let ema = global.ema * global.confidence;
  if (context) {
    const scoped = scoreOf(profile?.items?.[keyOf(kind, name, context)]);
    if (scoped.n) ema = 0.35 * ema + 0.65 * scoped.ema * scoped.confidence;
  }
  return r4(clamp(1 + 0.65 * ema, 0.15, 1.9));
}

/** Rank candidate names by learned weight (stable: ties keep input order). */
export function rankByTaste(profile, names = [], { kind = "preset", context = null } = {}) {
  return names.map((name, i) => ({ name, i,
      weight: weightFor(profile, { kind, name, context }) }))
    .sort((a, b) => b.weight - a.weight || a.i - b.i)
    .map(({ name, weight }) => ({ name, weight }));
}

/** Deterministic weighted pick (seeded) — exploration without Math.random.
    temperature 0 = always top-ranked; higher = flatter odds. */
export function pickByTaste(profile, names = [], { kind = "preset",
  context = null, seed = 1, temperature = 1 } = {}) {
  if (!names.length) return null;
  const ranked = rankByTaste(profile, names, { kind, context });
  if (temperature <= 0) return ranked[0].name;
  const weights = ranked.map((r) => Math.pow(r.weight, 1 / temperature));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng(seed)() * total;
  for (let i = 0; i < ranked.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return ranked[i].name;
  }
  return ranked.at(-1).name;
}

/** Human-readable summary: most loved / most rejected, evidence counts. */
export function tasteSummary(profile, { limit = 5 } = {}) {
  const rows = Object.entries(profile?.items || {})
    .filter(([k]) => !k.includes("@"))
    .map(([key, item]) => {
      const [kind, ...rest] = key.split(":");
      return { kind, name: rest.join(":"), ...item,
        weight: weightFor(profile, { kind, name: rest.join(":") }) };
    });
  const byWeight = [...rows].sort((a, b) => b.weight - a.weight);
  return { verdicts: profile?.verdicts ?? 0, items: rows.length,
    loved: byWeight.slice(0, limit), rejected: byWeight.slice(-limit).reverse() };
}

/** Merge two profiles (e.g. device + backup): counts add, EMA count-weighted. */
export function mergeTaste(a, b) {
  const out = createTasteProfile({ alpha: a?.alpha ?? b?.alpha ?? 0.35 });
  out.verdicts = (a?.verdicts ?? 0) + (b?.verdicts ?? 0);
  for (const src of [a, b]) for (const [key, item] of Object.entries(src?.items || {})) {
    const cur = out.items[key] || blank();
    const n0 = cur.approve + cur.reject, n1 = item.approve + item.reject;
    out.items[key] = { approve: cur.approve + item.approve,
      reject: cur.reject + item.reject,
      ema: r4(n0 + n1 ? (cur.ema * n0 + item.ema * n1) / (n0 + n1) : 0),
      lastAt: Math.max(cur.lastAt ?? 0, item.lastAt ?? 0) || null };
  }
  return out;
}

/** Export/import JSON. Import validates + sanitizes; bad data throws with
    a clear message instead of poisoning weights. */
export const exportTaste = (profile) => JSON.stringify(
  { version: TASTE_VERSION, alpha: profile.alpha, verdicts: profile.verdicts,
    items: profile.items }, null, 2);

export function importTaste(json) {
  const data = typeof json === "string" ? JSON.parse(json) : json;
  if (!data || typeof data !== "object" || typeof data.items !== "object")
    throw new Error("importTaste: not a taste profile");
  if (data.version !== TASTE_VERSION)
    throw new Error(`importTaste: unsupported version ${data.version}`);
  const profile = createTasteProfile({ alpha: clamp(data.alpha ?? 0.35, 0.01, 1) });
  for (const [key, item] of Object.entries(data.items)) {
    if (!item || typeof item !== "object") continue;
    profile.items[key] = {
      approve: Math.max(0, Math.floor(item.approve || 0)),
      reject: Math.max(0, Math.floor(item.reject || 0)),
      ema: r4(clamp(item.ema || 0, -1, 1)),
      lastAt: Number.isFinite(item.lastAt) ? item.lastAt : null };
  }
  profile.verdicts = Math.max(0, Math.floor(data.verdicts || 0));
  return profile;
}
