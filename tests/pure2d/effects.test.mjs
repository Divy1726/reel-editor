// Pure 2D effects/presets/consume/taste/abHarness tests (own modules only).
import assert from "node:assert";
import { impactFrame, speedLines, backgroundEmotion, chibiInset, thoughtBubble,
  flashbackFrame, splitScreenDuet, sfxWord, transition, TRANSITIONS,
  effectForMood, familyOf, ADULT_DAMP } from "../../src/pure2d/effects.js";
import { PRESETS, PRESET_NAMES, listPresets, validatePreset, samplePreset,
  composePresets, wireCharacter, MOOD_PRESET } from "../../src/pure2d/presets.js";
import { consumeCues, consumeEdit, consumeSfx, consumeColor,
  consumeBackground, planToJSON } from "../../src/pure2d/consume.js";
import { createTasteProfile, recordVerdict, recordVerdicts, weightFor,
  rankByTaste, pickByTaste, tasteSummary, mergeTaste, exportTaste,
  importTaste } from "../../src/pure2d/taste.js";
import { createABSession, scoreSheet, validateScores, aggregateVerdicts,
  oracleRows } from "../../src/pure2d/abHarness.js";

const adult = { portrait: "modi" }, core = { name: "Arlo" };
assert.equal(ADULT_DAMP, 0.28);
assert.equal(familyOf(adult), "adult"); assert.equal(familyOf(core), "core");
assert.equal(familyOf({ name: "BrandNew" }), "core"); // auto-wire

/* effects */
const imp = impactFrame({ at: 1, who: core, seed: 7 });
assert.ok(imp.frames[0].invert && imp.burst.length > 20 && imp.freezeFrames === 3);
const impA = impactFrame({ at: 1, who: adult, seed: 7 });
assert.ok(!impA.frames[0].invert && impA.burst.length < imp.burst.length);
assert.deepEqual(impactFrame({ at: 1, seed: 7 }), impactFrame({ at: 1, seed: 7 })); // deterministic
const sl = speedLines({ angle: 0.5, seed: 3 });
assert.ok(sl.lines.length > 20 && sl.headAt(sl.lines[0], 0.5) >= -0.2);
assert.ok(speedLines({ who: adult, seed: 3 }).lines.length < sl.lines.length);
for (const kind of ["flames", "rainCloud", "flowers", "sparkles", "darknessAura", "heartsRain"]) {
  const bg = backgroundEmotion(kind, { t: 0.7, seed: 2 });
  assert.equal(bg.kind, kind); assert.ok(bg.particles.length > 10);
  assert.ok(bg.particles.every((p) => p.alpha >= 0 && p.size > 0));
}
assert.ok(backgroundEmotion("Sad", { t: 0 }).cloud);           // mood alias -> rain cloud
assert.ok(backgroundEmotion("darknessAura", { t: 0 }).aura.darkness > 0);
assert.ok(backgroundEmotion("flames", { who: adult }).particles.length
  < backgroundEmotion("flames", { who: core }).particles.length);
const chibi = chibiInset({ emotion: "Shocked", who: core });
assert.equal(chibi.kind, "chibiInset"); assert.equal(chibi.headScale, 2.2);
const insetA = chibiInset({ emotion: "Shocked", who: adult });
assert.equal(insetA.kind, "portraitInset"); assert.equal(insetA.headScale, 1);
assert.ok(Math.abs(insetA.expression.eyePop - chibi.expression.eyePop * 0.28) < 1e-6);
const tb = thoughtBubble({ text: "he texted??", at: 1, dur: 2 });
assert.equal(tb.trail.length, 3); assert.ok(tb.sample(1.5).alpha > 0.9);
assert.equal(tb.sample(0).alpha, 0);
const fb = flashbackFrame({ at: 0, dur: 2 });
assert.ok(fb.sample(1).sepia > 0.6 && fb.sample(1).wavyAmp > 0);
assert.equal(fb.sample(5).strength, 0);
const duet = splitScreenDuet({ a: core, b: adult, beatAt: 1 });
assert.equal(duet.panels.length, 2);
assert.equal(duet.panels[1].family, "adult");
assert.ok(Math.abs(duet.panels[0].rect.w + duet.panels[1].rect.w - 1) < 1e-9);
assert.ok(duet.ratioAt(1.2, 0) > duet.ratio);
for (const w of ["BOOM", "POP", "THUD"]) {
  const s = sfxWord(w, { at: 0, dur: 0.7, seed: 5 });
  assert.equal(s.letters.length, w.length);
  assert.ok(s.sample(0.1).scale > 1 && s.sample(0.7).alpha === 0);
}
assert.ok(sfxWord("BOOM", { who: adult }).font.size < sfxWord("BOOM", { who: core }).font.size);
for (const name of ["whip", "iris", "pageTurn", "smashZoom", "matchCut"]) {
  assert.ok(TRANSITIONS[name], name);
  const mid = transition(name, 0.5);
  assert.ok(mid.out && mid.in, name);
}
assert.equal(transition("nope", 0.5).name, "matchCut");
assert.equal(effectForMood("Shocked").word, "POP");

/* presets: 40+, all categories, valid, damped, composable, auto-wired */
assert.ok(PRESET_NAMES.length >= 40, `presets=${PRESET_NAMES.length}`);
for (const cat of ["entrance", "exit", "reaction", "loop"])
  assert.ok(listPresets(cat).length >= 5, cat);
for (const n of PRESET_NAMES) assert.deepEqual(validatePreset(n), [], n);
const shockCore = samplePreset("shockPop", 0.16, { who: core });
const shockAdult = samplePreset("shockPop", 0.16, { who: adult });
assert.ok(shockCore.eyePop > 0.9);
assert.ok(Math.abs(shockAdult.eyePop - shockCore.eyePop * 0.28) < 0.01, "adult damped 0.28");
assert.equal(samplePreset("popIn", 0).opacity, 0);
assert.equal(samplePreset("popIn", 0, { who: adult }).opacity, 0); // opacity kept
assert.equal(samplePreset("idleBob", 2.25).y, samplePreset("idleBob", 0.25).y); // loop wraps
const composed = composePresets(
  [{ name: "popIn", at: 0 }, { name: "shockPop", at: 0.3 }], 0.36, { who: core });
assert.equal(composed.active, 2); assert.ok(composed.channels.eyePop > 0.5);
const wired = wireCharacter({ name: "Zoya" });            // brand-new character
assert.equal(wired.family, "core"); assert.ok(wired.sample("shrug", 0.4).armRaise > 0.5);
assert.equal(wireCharacter(adult).damp, 0.28);
for (const p of Object.values(MOOD_PRESET)) assert.ok(PRESETS[p], p);

/* consume: cue shapes mirroring cameraEdit/world outputs */
const shots = [
  { start: 0, end: 2, mood: "Neutral", score: {} },
  { start: 2, end: 4, mood: "Shocked", score: { stress: 2.6, twist: true } },
];
const plan = consumeCues({ shots, fps: 30,
  edit: [{ index: 0, hardCutAt: null, jCutLead: 0, silenceBefore: 0, freezeAt: null, freezeFrames: 0 },
         { index: 1, hardCutAt: 2.58, jCutLead: 0.12, silenceBefore: 0.28, freezeAt: 2.66, freezeFrames: 3, cutOnStress: true }],
  sfx: [[], [{ type: "pop", at: 2.63, gain: 0.65 }, { type: "record-scratch", at: 2.3, gain: 0.4 },
             { type: "pop", at: 2.64, gain: 0.5 }, { type: "mystery", at: 3, gain: 0.5 }]],
  color: [{ warmth: 0, saturation: 1, vignette: 0.1, tint: "#ffffff", flash: 0 },
          { warmth: -0.05, saturation: 1.05, vignette: 0.18, tint: "#ffffff", flash: 0.35 }],
  background: [null, { fan: 1.2, rain: 0.7, neon: 0.85, steam: 0.6,
    passersby: [{ x: 0.2, dir: 1, bob: 0.01 }], dustMotes: 0.4, practicalGlow: 0.8, plantSway: 0.02 }],
  camera: [null, { zoom: 1.22, panX: 0.1, panY: -0.04, shakeX: 0.01, shakeY: 0.008, ots: 0, focusPull: 0, dutch: 0.035 }],
});
assert.equal(plan.duration, 4); assert.equal(plan.frames, 120);
assert.ok(plan.cuts.some((c) => c.type === "hardCut" && c.frame === Math.round(2.58 * 30)));
assert.equal(plan.freezes[0].frames, 3);
assert.equal(plan.silences[0].duckDb, -18);
assert.equal(plan.audioLeads[0].type, "jCut");
assert.equal(plan.audio.filter((a) => a.type === "pop").length, 1); // merged dup
assert.ok(plan.ducks.some((d) => d.cause === "pop" && d.depthDb < -6));
assert.ok(plan.warnings.some((w) => w.includes("mystery")));
assert.ok(plan.gradeKeyframes.some((k) => k.type === "gradeFlash" && k.grade.flash === 0.35));
assert.ok(plan.ambientSpawns.some((s) => s.kind === "rainStreak"));
assert.ok(plan.ambientSpawns.some((s) => s.kind === "passerby"));
assert.ok(plan.ambientLoops.some((l) => l.kind === "fan"));
assert.ok(plan.cameraKeyframes.some((k) => k.zoom === 1.22));
assert.ok(plan.summary.audioEvents === plan.audio.length);
// determinism: identical cues -> byte-identical plan
const again = consumeCues({ shots, fps: 30, edit: [], sfx: [], color: [], background: [], camera: [] });
assert.equal(planToJSON(again), planToJSON(consumeCues({ shots, fps: 30 })));
assert.deepEqual(consumeEdit([], []).cuts, []);
assert.equal(consumeSfx([{ type: "heartbeat", at: 0.2, gain: 0.45, loop: true }], shots)
  .audio[0].until, 2);
assert.equal(consumeColor([null], shots).gradeKeyframes.length, 0);
assert.equal(consumeBackground([null], shots).ambientSpawns.length, 0);

/* taste */
let taste = createTasteProfile();
assert.equal(weightFor(taste, { name: "shockPop" }), 1);   // unknown = neutral
const before = taste;
taste = recordVerdicts(taste, [
  ...Array(6).fill({ name: "shockPop", verdict: "approve" }),
  ...Array(6).fill({ name: "meltDown", verdict: "reject" }),
  { name: "shockPop", verdict: "reject", context: "adult" },
  { kind: "gesture", name: "point", verdict: "approve" },
]);
assert.equal(before.verdicts, 0);                            // immutable
assert.ok(weightFor(taste, { name: "shockPop" }) > 1.05); // 6 approvals, 1 scoped reject
assert.ok(weightFor(taste, { name: "meltDown" }) < 0.7);
assert.ok(weightFor(taste, { name: "shockPop", context: "adult" })
  < weightFor(taste, { name: "shockPop" }));                 // context blends down
assert.equal(rankByTaste(taste, ["meltDown", "shockPop"])[0].name, "shockPop");
assert.equal(pickByTaste(taste, ["meltDown", "shockPop"], { temperature: 0 }), "shockPop");
assert.equal(pickByTaste(taste, ["meltDown", "shockPop"], { seed: 9 }),
  pickByTaste(taste, ["meltDown", "shockPop"], { seed: 9 })); // seeded
assert.equal(tasteSummary(taste).loved[0].name, "shockPop");
const roundTrip = importTaste(exportTaste(taste));
assert.deepEqual(roundTrip.items, taste.items);
assert.equal(mergeTaste(taste, roundTrip).verdicts, taste.verdicts * 2);
assert.throws(() => importTaste('{"version":99,"items":{}}'));
assert.throws(() => recordVerdict(taste, { name: "x", verdict: "meh" }));

/* abHarness: blind, shuffled, 8/10 gate */
const pairs = Array.from({ length: 10 }, (_, i) =>
  ({ id: `story-${i}`, old: { engine: "old", i }, new: { engine: "new", i } }));
const session = createABSession(pairs, { seed: 42 });
assert.equal(session.pairs.length, 10);
assert.ok(session.newAsA >= 2 && session.newAsA <= 8, `balance newAsA=${session.newAsA}`);
const sheet = scoreSheet(session);
assert.ok(!JSON.stringify(sheet).includes("mapping"));       // blind
assert.ok(sheet.rows.every((r) => r.A && r.B && r.pick === null));
const winAll = aggregateVerdicts(session, oracleRows(session, true));
assert.equal(winAll.newWins, 10); assert.equal(winAll.gate.verdict, "ship-new");
const loseAll = aggregateVerdicts(session, oracleRows(session, false));
assert.equal(loseAll.gate.verdict, "keep-old");
const eightRows = oracleRows(session, true);
eightRows[0] = oracleRows(session, false)[0]; eightRows[1] = oracleRows(session, false)[1];
const eight = aggregateVerdicts(session, eightRows);
assert.equal(eight.newWins, 8); assert.equal(eight.gate.pass, true);   // 8/10 gate
const sevenRows = [...eightRows]; sevenRows[2] = oracleRows(session, false)[2];
assert.equal(aggregateVerdicts(session, sevenRows).gate.pass, false);
assert.ok(validateScores(session, []).length > 0);
assert.throws(() => aggregateVerdicts(session, []));
// same seed reproduces the same blind assignment
assert.deepEqual(createABSession(pairs, { seed: 42 }).pairs.map((p) => p.mapping),
  session.pairs.map((p) => p.mapping));

console.log(`pure2d effects OK — presets=${PRESET_NAMES.length} `
  + `(${["entrance", "exit", "reaction", "loop"].map((c) => `${c}:${listPresets(c).length}`).join(" ")}) `
  + `plan cuts=${plan.summary.cuts} audio=${plan.summary.audioEvents} `
  + `spawns=${plan.summary.ambientSpawns} grade=${plan.summary.gradeKeyframes}`);
