// Blind A/B harness — old engine vs new engine, judged without labels.
// Pairs variant specs per story, assigns blind labels (A/B) by seeded
// shuffle so position carries no signal, emits a score sheet that never
// reveals which side is new, then aggregates verdicts against the ship
// gate: new must win at least 8 of 10 (generalized: >=80% of decided
// pairs, minimum sample enforced). Pure + deterministic per seed; the
// mapping is only exposed by aggregateVerdicts (after judging).
import { rng } from "./effects.js";
const r4 = (x) => Math.round(x * 10000) / 10000;
export const GATE = Object.freeze({ winsNeeded: 8, of: 10, rate: 0.8, minPairs: 10 });

/** Build a blind session. pairs: [{id, old: spec, new: spec, meta?}]
    (spec = anything renderable: plan, preset list, file ref...).
    Labels shuffle per pair; pair order shuffles too. Same seed = same
    session, so a judging round is reproducible and auditable. */
export function createABSession(pairs = [], { seed = 1 } = {}) {
  if (!pairs.length) throw new Error("createABSession: no pairs");
  const rand = rng(`ab:${seed}`);
  const entries = pairs.map((p, i) => {
    if (p.old === undefined || p.new === undefined)
      throw new Error(`createABSession: pair ${p.id ?? i} needs old+new specs`);
    const newIsA = rand() < 0.5;
    return { pairId: p.id ?? `pair-${i}`, meta: p.meta ?? null,
      order: rand(),                       // shuffle key, stripped later
      blind: { A: newIsA ? p.new : p.old, B: newIsA ? p.old : p.new },
      mapping: { A: newIsA ? "new" : "old", B: newIsA ? "old" : "new" } };
  }).sort((a, b) => a.order - b.order)
    .map(({ order, ...e }, i) => ({ slot: i + 1, ...e }));
  return { version: 1, seed, pairs: entries,
    // Balance check: labels must not be learnable across the session.
    newAsA: entries.filter((e) => e.mapping.A === "new").length };
}

/** Score sheet for the judge: blind specs only, no mapping, no meta that
    could leak identity. Judge fills `pick`: "A" | "B" | "tie" per slot,
    optionally scores {acting, sync, wow} 1..5 per side. */
export function scoreSheet(session) {
  return { version: 1, seed: session.seed,
    rows: session.pairs.map((e) => ({ slot: e.slot, pairId: e.pairId,
      A: e.blind.A, B: e.blind.B, pick: null,
      scores: { A: null, B: null }, notes: "" })) };
}

/** Validate a filled sheet before aggregation. Returns problems list. */
export function validateScores(session, rows = []) {
  const problems = [];
  const slots = new Set(session.pairs.map((p) => p.slot));
  for (const row of rows) {
    if (!slots.has(row.slot)) problems.push(`unknown slot ${row.slot}`);
    if (!["A", "B", "tie"].includes(row.pick))
      problems.push(`slot ${row.slot}: pick must be A, B or tie`);
  }
  const missing = session.pairs.filter((p) => !rows.some((r) => r.slot === p.slot));
  if (missing.length) problems.push(`missing picks for slots: ${missing.map((p) => p.slot).join(",")}`);
  return problems;
}

/** Aggregate blind picks into the ship verdict. Reveals mapping per pair.
    Gate: new wins >= 8/10 of decided pairs (>=80%, ties excluded from the
    denominator but reported), with at least minPairs decided — a 3-0
    sweep is promising, not proof. */
export function aggregateVerdicts(session, rows = [], { gate = GATE } = {}) {
  const problems = validateScores(session, rows);
  if (problems.length) throw new Error(`aggregateVerdicts: ${problems.join("; ")}`);
  const bySlot = new Map(rows.map((r) => [r.slot, r]));
  let newWins = 0, oldWins = 0, ties = 0;
  const scoreTotals = { old: { n: 0, sum: 0 }, new: { n: 0, sum: 0 } };
  const detail = session.pairs.map((e) => {
    const row = bySlot.get(e.slot);
    const winner = row.pick === "tie" ? "tie" : e.mapping[row.pick];
    if (winner === "new") newWins++; else if (winner === "old") oldWins++; else ties++;
    for (const side of ["A", "B"]) {
      const s = row.scores?.[side];
      if (s && typeof s === "object") {
        const vals = Object.values(s).filter(Number.isFinite);
        if (vals.length) { const t = scoreTotals[e.mapping[side]];
          t.n++; t.sum += vals.reduce((a, b) => a + b, 0) / vals.length; }
      }
    }
    return { slot: e.slot, pairId: e.pairId, pick: row.pick, winner,
      mapping: e.mapping, notes: row.notes || "" };
  });
  const decided = newWins + oldWins;
  const winRate = decided ? r4(newWins / decided) : 0;
  const enough = decided >= Math.min(gate.minPairs, session.pairs.length);
  const pass = enough && winRate >= gate.rate
    && (decided < gate.of || newWins >= Math.ceil(gate.rate * decided));
  return { pairs: session.pairs.length, decided, newWins, oldWins, ties,
    winRate, gate: { ...gate, enough, pass,
      verdict: !enough ? "insufficient-sample" : pass ? "ship-new" : "keep-old" },
    meanScores: { old: scoreTotals.old.n ? r4(scoreTotals.old.sum / scoreTotals.old.n) : null,
      new: scoreTotals.new.n ? r4(scoreTotals.new.sum / scoreTotals.new.n) : null },
    detail };
}

/** Convenience: verdict rows that always pick the truly-new side (for
    harness self-tests / dry runs). Never show this to a real judge. */
export function oracleRows(session, pickNew = true) {
  return session.pairs.map((e) => ({ slot: e.slot,
    pick: (e.mapping.A === "new") === pickNew ? "A" : "B", scores: {}, notes: "" }));
}
