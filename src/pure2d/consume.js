// Cue consumption for compile/export. Turns the performance layer's cue
// shapes (src/performance/cameraEdit.js + world.js, read as data contracts)
// into a concrete, deterministic compile plan a renderer/exporter executes
// without re-deriving anything:
//
//   editRhythm(shots)  -> cuts, freezes, silence windows, J-cut audio leads
//   sfxCues(shot)      -> placed audio events + voice-duck windows
//   colorScript(shot,t)-> grade keyframes (shot starts + flash peaks)
//   backgroundLife(s,t)-> ambient spawn events (rain, steam, passersby...)
//   cameraLanguage(s,t)-> camera keyframes (optional input)
//
// Pure + deterministic: times snap to the frame grid, collections sort by
// (frame, type, shot), spawns derive from a seeded hash. Same cues in =>
// byte-identical plan out. Unknown cue types are reported, never dropped
// silently; null cue blocks (performanceLayer:false) consume to nothing.
import { clamp, rng } from "./effects.js";
const r4 = (x) => Math.round(x * 10000) / 10000;

const frameOf = (at, fps) => Math.max(0, Math.round(at * fps));
const snap = (at, fps) => { const frame = frameOf(at, fps);
  return { frame, at: r4(frame / fps) }; };
const byFrame = (a, b) => a.frame - b.frame
  || String(a.type || a.kind).localeCompare(String(b.type || b.kind))
  || (a.shotIndex ?? 0) - (b.shotIndex ?? 0);

/* ---------------- Edit cues -> cut points ----------------
   Input entries: {index, hardCutAt, jCutLead, silenceBefore, freezeAt,
   freezeFrames, cutOnStress}. Shots give boundaries: {start,end}. */
export function consumeEdit(edit = [], shots = [], { fps = 30 } = {}) {
  const cuts = [], freezes = [], silences = [], audioLeads = [], warnings = [];
  (edit || []).forEach((e, i) => {
    if (!e) return;
    const shot = shots[e.index ?? i] || {};
    if (e.hardCutAt != null)
      cuts.push({ ...snap(e.hardCutAt, fps), type: "hardCut",
        shotIndex: e.index ?? i, onStress: !!e.cutOnStress });
    else if (i > 0 && shot.start != null)
      cuts.push({ ...snap(shot.start, fps), type: "shotCut", shotIndex: e.index ?? i });
    if (e.freezeAt != null && e.freezeFrames > 0)
      freezes.push({ ...snap(e.freezeAt, fps), type: "freeze",
        shotIndex: e.index ?? i, frames: e.freezeFrames,
        dur: r4(e.freezeFrames / fps) });
    if (e.silenceBefore > 0) {
      const end = e.hardCutAt ?? shot.start ?? 0;
      silences.push({ ...snap(Math.max(0, end - e.silenceBefore), fps),
        type: "silence", shotIndex: e.index ?? i,
        until: r4(end), dur: r4(e.silenceBefore),
        duckDb: -18 });               // breath before the twist: pull bed down
    }
    if (e.jCutLead > 0 && shot.start != null)
      audioLeads.push({ ...snap(Math.max(0, shot.start - e.jCutLead), fps),
        type: "jCut", shotIndex: e.index ?? i, lead: r4(e.jCutLead),
        pictureAt: r4(shot.start) });
  });
  // Dedupe cuts landing on the same frame (hardCut wins over shotCut).
  const seen = new Map();
  for (const c of cuts.sort(byFrame)) {
    const prev = seen.get(c.frame);
    if (!prev || (prev.type === "shotCut" && c.type === "hardCut")) seen.set(c.frame, c);
  }
  return { cuts: [...seen.values()].sort(byFrame),
    freezes: freezes.sort(byFrame), silences: silences.sort(byFrame),
    audioLeads: audioLeads.sort(byFrame), warnings };
}

/* ---------------- SFX cues -> audio placement + ducking ----------------
   Input cues (flat, or per-shot arrays): {type, at, gain, loop?}.
   Impact-class cues duck voice/bed around the hit; loops become beds with
   fade windows bounded by their shot. Near-duplicate hits merge. */
export const SFX_CLASSES = Object.freeze({
  pop: "impact", slam: "impact", thud: "impact", boing: "accent",
  whoosh: "accent", "record-scratch": "accent", heartbeat: "bed",
  ding: "accent", splash: "accent", sting: "impact",
});
export function consumeSfx(sfx = [], shots = [], { fps = 30, mergeWindow = 0.04 } = {}) {
  const flat = [];
  (sfx || []).forEach((entry, i) => {
    if (Array.isArray(entry)) entry.forEach((c) => c && flat.push({ ...c, shotIndex: i }));
    else if (entry) flat.push({ shotIndex: 0, ...entry });
  });
  const warnings = [], audio = [], ducks = [];
  const sorted = flat.filter((c) => Number.isFinite(c.at))
    .sort((a, b) => a.at - b.at || String(a.type).localeCompare(String(b.type)));
  for (const c of sorted) {
    const cls = SFX_CLASSES[c.type];
    if (!cls) warnings.push(`unknown sfx type: ${c.type}`);
    const gain = clamp(c.gain ?? 0.5, 0, 1);
    const placed = { ...snap(Math.max(0, c.at), fps), type: c.type,
      class: cls || "accent", shotIndex: c.shotIndex ?? 0,
      gain: r4(gain), gainDb: r4(20 * Math.log10(Math.max(0.001, gain))) };
    const dup = audio.find((a) => a.type === placed.type
      && Math.abs(a.at - placed.at) <= mergeWindow);
    if (dup) { dup.gain = r4(Math.max(dup.gain, placed.gain)); continue; }
    if (c.loop || cls === "bed") {
      const shot = shots[placed.shotIndex] || {};
      placed.loop = true;
      placed.until = r4(shot.end ?? placed.at + 2);
      placed.fadeIn = 0.15; placed.fadeOut = 0.3;
    }
    audio.push(placed);
    if (placed.class === "impact") {
      // Duck voice+bed so the hit lands: fast attack, ~220ms release.
      ducks.push({ ...snap(Math.max(0, placed.at - 0.02), fps), type: "duck",
        shotIndex: placed.shotIndex, cause: placed.type,
        depthDb: r4(-6 - 8 * gain), attack: 0.02, hold: 0.06, release: 0.22,
        until: r4(placed.at + 0.28) });
    }
  }
  return { audio: audio.sort(byFrame), ducks: ducks.sort(byFrame), warnings };
}

/* ---------------- Color cues -> grade keyframes ----------------
   Input per shot: colorScript output {warmth,saturation,vignette,tint,
   flash,confessionVignette} or a COLOR_SCRIPT-style entry. Keyframe at
   each shot start; flash > 0 adds a peak keyframe at the stress time
   (shot.stress / score.stress) and a decay keyframe after it. Consecutive
   identical grades collapse to one keyframe (hold). */
const gradeOf = (c) => ({ warmth: r4(c.warmth ?? 0),
  saturation: r4(c.saturation ?? 1),
  vignette: r4(c.confessionVignette ?? c.vignette ?? 0.1),
  tint: c.tint || "#ffffff", flash: r4(c.flash ?? 0) });
const sameGrade = (a, b) => a && b && a.warmth === b.warmth
  && a.saturation === b.saturation && a.vignette === b.vignette && a.tint === b.tint;

export function consumeColor(color = [], shots = [], { fps = 30 } = {}) {
  const keyframes = [], warnings = [];
  (color || []).forEach((c, i) => {
    if (!c) return;
    const shot = shots[i] || {};
    const start = shot.start ?? c.at ?? 0;
    const base = gradeOf(c);
    const prev = keyframes.at(-1);
    if (!sameGrade(prev?.grade, base) || prev.frame !== frameOf(start, fps))
      keyframes.push({ ...snap(start, fps), type: "grade", shotIndex: i,
        grade: { ...base, flash: 0 }, ease: "smooth", easeDur: 0.35 });
    if (base.flash > 0.02) {
      const peak = shot.score?.stress ?? shot.stress ?? c.stressAt ?? start + 0.3;
      keyframes.push({ ...snap(peak, fps), type: "gradeFlash", shotIndex: i,
        grade: { ...base }, ease: "snap", easeDur: 0.05 });
      keyframes.push({ ...snap(peak + 0.28, fps), type: "grade", shotIndex: i,
        grade: { ...base, flash: 0 }, ease: "decay", easeDur: 0.28 });
    }
  });
  return { gradeKeyframes: keyframes.sort(byFrame), warnings };
}

/* ---------------- Background-life cues -> ambient spawns ----------------
   Input per shot: backgroundLife output {fan,rain,neon,steam,passersby,
   dustMotes,practicalGlow,plantSway}. Channels above threshold become
   scheduled spawn events across the shot window at deterministic times;
   continuous channels (fan/glow/sway) become loop directives. */
export function consumeBackground(background = [], shots = [], { fps = 30, seed = 1 } = {}) {
  const spawns = [], loops = [], warnings = [];
  (background || []).forEach((bg, i) => {
    if (!bg) return;
    const shot = shots[i] || {};
    const start = shot.start ?? 0, end = shot.end ?? start + 2;
    const dur = Math.max(0.1, end - start);
    const rand = rng(`${seed}:bg:${i}`);
    const spawn = (kind, at, params) => spawns.push(
      { ...snap(at, fps), type: "ambientSpawn", kind, shotIndex: i, params });
    if (bg.rain > 0.05) {                       // streaks at rate ∝ intensity
      const n = Math.round(dur * 24 * bg.rain);
      for (let k = 0; k < n; k++)
        spawn("rainStreak", start + (k + rand()) * dur / Math.max(1, n),
          { x: r4(rand()), speed: r4(1.1 + rand() * 0.7), alpha: r4(0.25 + 0.5 * bg.rain) });
    }
    if (bg.steam > 0.05) {
      const n = Math.round(dur * 3 * bg.steam) + 1;
      for (let k = 0; k < n; k++)
        spawn("steamPuff", start + (k + 0.5) * dur / n,
          { x: r4(0.35 + rand() * 0.3), rise: r4(0.12 + rand() * 0.1),
            size: r4(0.04 + rand() * 0.05) });
    }
    if (bg.neon > 0.05) {                       // flicker dips, deterministic
      const n = Math.max(1, Math.round(dur * 1.5));
      for (let k = 0; k < n; k++)
        spawn("neonFlicker", start + rand() * dur,
          { dipTo: r4(0.2 + rand() * 0.3), dur: r4(0.05 + rand() * 0.09),
            base: r4(bg.neon) });
    }
    (bg.passersby || []).forEach((p, j) => {    // enter at shot start, walk thru
      spawn("passerby", start + j * 0.35,
        { dir: p.dir ?? 1, speed: r4(0.07 + j * 0.03), lane: r4(0.62 + j * 0.14),
          silhouette: true });
    });
    if (bg.dustMotes > 0.05)
      loops.push({ ...snap(start, fps), type: "ambientLoop", kind: "dustMotes",
        shotIndex: i, until: r4(end), density: r4(bg.dustMotes) });
    if (bg.fan) loops.push({ ...snap(start, fps), type: "ambientLoop", kind: "fan",
      shotIndex: i, until: r4(end), rate: 2.4 });
    if (bg.practicalGlow > 0.05)
      loops.push({ ...snap(start, fps), type: "ambientLoop", kind: "practicalGlow",
        shotIndex: i, until: r4(end), level: r4(bg.practicalGlow) });
    if (bg.plantSway) loops.push({ ...snap(start, fps), type: "ambientLoop",
      kind: "plantSway", shotIndex: i, until: r4(end), amp: 0.03, freq: 1.7 });
  });
  return { ambientSpawns: spawns.sort(byFrame),
    ambientLoops: loops.sort(byFrame), warnings };
}

/* ---------------- Camera cues -> camera keyframes ----------------
   Input per shot: cameraLanguage output {zoom,panX,panY,shakeX,shakeY,ots,
   focusPull,dutch}. Emits start + stress-peak keyframes when the delta is
   non-trivial; identity cameras emit nothing. */
export function consumeCamera(camera = [], shots = [], { fps = 30 } = {}) {
  const keyframes = [];
  (camera || []).forEach((cam, i) => {
    if (!cam) return;
    const shot = shots[i] || {}, start = shot.start ?? 0;
    const peak = shot.score?.stress ?? shot.stress ?? start + 0.3;
    const mag = Math.abs((cam.zoom ?? 1) - 1) + Math.abs(cam.panX ?? 0)
      + Math.abs(cam.focusPull ?? 0) + Math.abs(cam.dutch ?? 0);
    if (mag < 0.01 && !cam.ots) return;
    keyframes.push({ ...snap(start, fps), type: "camera", shotIndex: i,
      zoom: 1, panX: 0, panY: 0, ots: r4(cam.ots ?? 0), focusPull: 0, dutch: 0,
      ease: "smooth" });
    keyframes.push({ ...snap(peak, fps), type: "camera", shotIndex: i,
      zoom: r4(cam.zoom ?? 1), panX: r4(cam.panX ?? 0), panY: r4(cam.panY ?? 0),
      ots: r4(cam.ots ?? 0), focusPull: r4(cam.focusPull ?? 0),
      dutch: r4(cam.dutch ?? 0), shake: r4(Math.hypot(cam.shakeX ?? 0, cam.shakeY ?? 0)),
      ease: "punch" });
  });
  return { cameraKeyframes: keyframes.sort(byFrame), warnings: [] };
}

/** Full compile plan from every cue family. Any family may be omitted. */
export function consumeCues({ shots = [], edit, sfx, color, background, camera,
  fps = 30, seed = 1 } = {}) {
  const e = consumeEdit(edit, shots, { fps });
  const s = consumeSfx(sfx, shots, { fps });
  const c = consumeColor(color, shots, { fps });
  const b = consumeBackground(background, shots, { fps, seed });
  const cam = consumeCamera(camera, shots, { fps });
  const duration = shots.length
    ? r4(Math.max(...shots.map((sh) => sh.end ?? sh.start ?? 0))) : 0;
  const plan = { version: 1, fps, duration, frames: frameOf(duration, fps),
    cuts: e.cuts, freezes: e.freezes, silences: e.silences,
    audioLeads: e.audioLeads, audio: s.audio, ducks: s.ducks,
    gradeKeyframes: c.gradeKeyframes, ambientSpawns: b.ambientSpawns,
    ambientLoops: b.ambientLoops, cameraKeyframes: cam.cameraKeyframes,
    warnings: [...e.warnings, ...s.warnings, ...c.warnings, ...b.warnings] };
  plan.summary = { cuts: plan.cuts.length, freezes: plan.freezes.length,
    audioEvents: plan.audio.length, ducks: plan.ducks.length,
    gradeKeyframes: plan.gradeKeyframes.length,
    ambientSpawns: plan.ambientSpawns.length,
    cameraKeyframes: plan.cameraKeyframes.length,
    warnings: plan.warnings.length };
  return plan;
}

/** Stable serialization for golden-file / determinism checks. */
export const planToJSON = (plan) => JSON.stringify(plan, null, 2);
