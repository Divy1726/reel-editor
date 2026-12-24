// Pure-2D layer tests (pure modules only; no existing repo code executed).
import assert from "node:assert";
import { locomotion, locomotionMode, ADULT_DAMP } from "../../src/pure2d/locomotion.js";
import { contact, contactKind } from "../../src/pure2d/contact.js";
import { turnaroundSheet, viewAt, turnAt, characterParams } from "../../src/pure2d/turnaround.js";
import { clothHair, springResponse } from "../../src/pure2d/clothHair.js";
import { faceDepth } from "../../src/pure2d/faceDepth.js";
import { voiceDrive } from "../../src/pure2d/voiceDrive.js";
import { emotionArc, emotionArcChain } from "../../src/pure2d/emotionArcs.js";
import { crowd } from "../../src/pure2d/crowd.js";
import { evidenceInsert, wrapText } from "../../src/pure2d/evidence.js";
import { pure2dFrame } from "../../src/pure2d/index.js";

const shot = (over = {}) => ({ start: 0, end: 2, mood: "Shocked", intensity: 0.9,
  gesture: "", score: { stress: 0.6 }, words: [{ at: 0.52, word: "what" }], ...over });
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// --- Locomotion: modes, determinism, seek safety ---
assert.equal(locomotionMode(shot({ gesture: "rush in" })), "run");
assert.equal(locomotionMode(shot({ gesture: "slide in" })), "slide");
assert.equal(locomotionMode(shot({ gesture: "side-step over" })), "sideStep");
assert.equal(locomotionMode(shot({ gesture: "storm out" })), "exit");
for (const mode of ["walk", "sideStep", "enter", "exit", "slide", "hop", "run"]) {
  const a = locomotion(shot(), 0.7, { mode, from: -2, to: 2 });
  const b = locomotion(shot(), 0.7, { mode, from: -2, to: 2 });
  assert.deepEqual(a, b, mode + " deterministic");
  assert.ok(Number.isFinite(a.x) && Number.isFinite(a.bob), mode + " finite");
}
// Enter arrives, exit leaves, slide decelerates
assert.ok(Math.abs(locomotion(shot(), 1.9, { mode: "enter" }).x) < 0.05, "enter arrives");
assert.ok(locomotion(shot(), 1.95, { mode: "exit" }).x > 2, "exit leaves");
const slideEarly = locomotion(shot(), 0.15, { mode: "slide" }).speed;
const slideLate = locomotion(shot(), 1.6, { mode: "slide" }).speed;
assert.ok(Math.abs(slideEarly) > Math.abs(slideLate), "slide friction");
// Foot planting: planted foot world-x stays locked while body passes over
{
  const s = shot({ end: 4 });
  const prev = { left: null, right: null };
  let checked = 0;
  for (let t = 0.2; t < 3.8; t += 0.02) {
    const l = locomotion(s, t, { mode: "walk", from: -2, to: 2 });
    for (const side of ["left", "right"]) {
      const leg = l.legs[side], p = prev[side];
      if (leg.planted && p?.planted && leg.phase > p.phase) {
        assert.ok(Math.abs(leg.footX - p.footX) < 0.02,
          `planted foot locked (${leg.footX} vs ${p.footX})`);
        checked++;
      }
      prev[side] = leg;
    }
  }
  assert.ok(checked > 10, "planting actually sampled");
}
// Arm swing opposes same-side leg; parallax layers ordered
{
  const l = locomotion(shot(), 0.45, { mode: "run", from: -2, to: 2 });
  assert.ok(Math.abs(l.parallax.fg) > Math.abs(l.parallax.mid)
    && Math.abs(l.parallax.mid) > Math.abs(l.parallax.bg), "parallax order");
  assert.ok(l.legs.left.smear || l.legs.right.smear
    || l.legs.left.smearAmount > 0.3, "run smears");
}
// Direction flip crosses zero with squash; adult rubber damped, travel not
{
  const mid = locomotion(shot(), 1.11, { mode: "walk", turnAt: 1.0 });
  assert.ok(Math.abs(mid.flip) < 0.35 && mid.flipSquash > 0, "flip midpoint");
  assert.equal(locomotion(shot(), 1.4, { mode: "walk", turnAt: 1.0 }).facing, -1);
  const core = locomotion(shot(), 0.5, { mode: "hop", from: -2, to: 2 });
  const adult = locomotion(shot(), 0.5, { mode: "hop", from: -2, to: 2,
    character: { portrait: "leader" } });
  assert.ok(near(adult.bob / core.bob, ADULT_DAMP, 0.06), "adult bob damped 0.28");
  assert.ok(near(adult.x, core.x, 1e-9), "adult travel undamped");
  assert.equal(adult.family, "adult");
}

// --- Contact: hands meet, hug merges, push recoils, pass hands over ---
assert.equal(contactKind(shot({ gesture: "hug her" })), "hug");
{
  const c = contact(shot(), 1.2, { kind: "handHold" });
  assert.ok(Math.abs(c.a.hand.x - c.contactPoint.x) < 0.05
    && Math.abs(c.b.hand.x - c.contactPoint.x) < 0.05, "hands meet at clasp");
  assert.equal(c.shadows.length, 3);
  assert.ok(c.shadows[2].alpha > 0, "merged contact shadow");
}
{
  const hug = contact(shot(), 1.5, { kind: "hug" });
  assert.ok(hug.overlap > 0.3 && hug.gap < 0.75, "hug silhouette merges");
  assert.ok(hug.a.headOffset < 0 && hug.b.headOffset > 0, "heads offset apart");
  assert.ok(hug.a.hand.x > hug.b.x, "arm wraps behind partner");
}
{
  const before = contact(shot(), 0.55, { kind: "push" });
  const hit = contact(shot(), 0.62, { kind: "push" });
  const after = contact(shot(), 0.85, { kind: "push" });
  assert.ok(hit.impact > 0.5, "push impact at stress");
  assert.ok(after.b.x > before.b.x + 0.05, "receiver recoils");
  const adultPush = contact(shot(), 0.85, { kind: "push",
    b: { character: { portrait: "leader" } } });
  assert.ok(adultPush.b.lean > after.b.lean, "adult recoil lean damped");
}
{
  const early = contact(shot(), 0.3, { kind: "propPass", prop: "phone" });
  const late = contact(shot(), 1.8, { kind: "propPass", prop: "phone" });
  assert.equal(early.prop.holder, "a"); assert.equal(late.prop.holder, "b");
  assert.ok(late.prop.x > early.prop.x, "prop travels hand to hand");
}
{
  const tap = contact(shot(), 0.35, { kind: "shoulderTap" });
  assert.ok(tap.impact > 0.3, "tap lands");
  assert.ok(contact(shot(), 1.6, { kind: "shoulderTap" }).b.turn > 0.8, "tapped actor turns");
}

// --- Turnaround: any params auto-wire, views interpolate, adult proportions ---
{
  const sheet = turnaroundSheet({ id: "zoya", name: "Zoya", style: "braid",
    skin: "#a0663a", hair: "#1a1214", jacket: "#7a1f3d", shirt: "#ffe9c9", braid: true });
  assert.deepEqual(Object.keys(sheet.views), ["front", "threeQuarter", "side", "back"]);
  assert.equal(sheet.views.front.palette.jacket, "#7a1f3d");
  assert.ok(sheet.views.front.head.eyeVisible.every(Boolean), "front: both eyes");
  assert.ok(!sheet.views.side.head.eyeVisible[1], "side: far eye hidden");
  assert.ok(!sheet.views.back.head.noseVisible, "back: no face");
  assert.ok(sheet.views.back.head.hairCoverage > sheet.views.front.head.hairCoverage);
  assert.ok(sheet.views.side.body.shoulderW < sheet.views.front.body.shoulderW);
  // Continuity: small yaw step, small change
  const a = viewAt(sheet.params, 30), b = viewAt(sheet.params, 31);
  assert.ok(Math.abs(a.head.eyeSpacing - b.head.eyeSpacing) < 0.01, "view continuous");
  // Bare-minimum new character + adult proportions
  assert.ok(turnaroundSheet({}).views.front.head.w > 0, "empty params auto-wire");
  const adult = characterParams({ id: "leader", portrait: "x", beard: true, glasses: true });
  assert.ok(adult.headRatio < 0.16 && adult.legRatio > 0.44, "adult real proportions");
  assert.ok(characterParams({ id: "kid" }).headRatio > 0.28, "core big head");
  const turn = turnAt({ id: "zoya" }, 0, 90, 0.2, 0.55);
  assert.ok(turn.headYaw > turn.bodyYaw && turn.bodyYaw > turn.feetYaw, "head leads turn");
  assert.ok(turnAt({ id: "zoya" }, 0, 90, 0.6, 0.55).done);
}

// --- Cloth/hair: seek-safe springs, lag, adult damping ---
{
  const s = shot({ gesture: "dupatta flies" });
  const ctx = { character: { id: "nia", braid: true, dupatta: true, skirt: true }, velocity: 1.2 };
  const a = clothHair(s, 0.9, ctx);
  clothHair(s, 0.1, ctx); clothHair(s, 1.8, ctx); // seek around first
  assert.deepEqual(clothHair(s, 0.9, ctx), a, "cloth seek-safe");
  for (const item of ["braid", "dupatta", "skirt", "jacket"])
    assert.ok(a.items[item]?.points.length > 2, item + " segments");
  const braid = a.items.braid.points;
  assert.ok(Math.abs(braid.at(-1).angle) >= Math.abs(braid[0].angle) * 0.5, "tip lags root");
  // Spring decays: response long after impulse ~0
  assert.ok(Math.abs(springResponse([{ at: 0, amp: 1 }], 6, 1.5, 0.16)) < 0.01);
  const adult = clothHair(s, 0.75, { ...ctx, character: { ...ctx.character, portrait: "x" } });
  assert.ok(Math.abs(adult.items.dupatta.sway) < Math.abs(a.items.dupatta.sway),
    "adult dupatta damped");
}

// --- Face depth: mood channels, asymmetry identity, damping ---
{
  const happy = faceDepth(shot({ mood: "Happy" }), 0.8, { character: { id: "girl" } });
  const angry = faceDepth(shot({ mood: "Angry" }), 0.8, { character: { id: "girl" } });
  const smug = faceDepth(shot({ mood: "Smug" }), 0.8, { character: { id: "girl" } });
  assert.ok(happy.cheekRaise.left > 0.3 && happy.pupilDilation > 0, "Duchenne + dilation");
  assert.ok(angry.noseScrunch > 0.4 && angry.pupilDilation < 0, "scrunch + constrict");
  assert.ok(Math.abs(smug.lipAsym) > 0.4, "asymmetric smirk");
  assert.equal(Math.sign(faceDepth(shot({ mood: "Smug" }), 0.8, { character: { id: "girl" } }).lipAsym),
    Math.sign(smug.lipAsym), "asymmetry side is identity-stable");
  const adult = faceDepth(shot({ mood: "Angry" }), 0.8, { character: { portrait: "x" } });
  assert.ok(near(adult.noseScrunch / angry.noseScrunch, ADULT_DAMP, 0.02), "adult scrunch 0.28");
  assert.ok(Math.abs(adult.pupilDilation) > Math.abs(angry.pupilDilation) * 0.5,
    "pupil only half-damped");
  const sad = faceDepth(shot({ mood: "Sad" }), 1.6, { character: { id: "girl" } });
  assert.ok(sad.eyelidWeight.left > 0.5, "heavy lids when sad");
}

// --- Voice drive: envelope drives gesture, pauses settle, words fallback ---
{
  const env = [{ at: 0, amp: 0, pitch: 0 }, { at: 0.5, amp: 0.95, pitch: 5 },
    { at: 1.0, amp: 0.1, pitch: -2 }, { at: 1.5, amp: 0, pitch: 0 }];
  const loud = voiceDrive(shot(), 0.5, { envelope: env });
  const quiet = voiceDrive(shot(), 1.45, { envelope: env });
  assert.ok(loud.gestureSize > quiet.gestureSize + 0.3, "gesture follows amplitude");
  assert.ok(loud.browRaise > quiet.browRaise, "brow follows pitch");
  assert.ok(quiet.pause && quiet.settle > 0.5, "pause settles hands");
  assert.ok(voiceDrive(shot(), 0.57, {}).speaking, "word-timing fallback speaks");
  const adult = voiceDrive(shot(), 0.5, { envelope: env, character: { portrait: "x" } });
  assert.ok(adult.gestureSize < loud.gestureSize * 0.7, "adult gesture damped");
}

// --- Emotion arcs: phases, memory effect, chain carry-over ---
{
  const s = shot({ mood: "Angry", end: 3 });
  assert.equal(emotionArc(s, 0.2).phase, "suppress");
  assert.equal(emotionArc(s, 0.65).phase, "explode");
  assert.equal(emotionArc(s, 2.2).phase, "recover");
  const fresh = emotionArc(s, 0.68, { memory: 0 });
  const loaded = emotionArc(s, 0.68, { memory: 0.9 });
  assert.ok(loaded.release > fresh.release, "memory enlarges explosion");
  assert.ok(loaded.explodeAt < fresh.explodeAt, "memory lowers threshold");
  assert.ok(emotionArc(s, 2.8, { memory: 0.9 }).residual
    > emotionArc(s, 2.8, { memory: 0 }).residual, "memory leaves residue");
  const adult = emotionArc(s, 0.68, { memory: 0.9, character: { portrait: "x" } });
  assert.ok(adult.channels.squash < loaded.channels.squash * 0.4, "adult explosion damped");
  assert.ok(adult.channels.jawClench > 0.2, "adult suppression readable");
  const chain = emotionArcChain([shot({ mood: "Angry" }), shot({ mood: "Angry", start: 2, end: 4 })]);
  assert.ok(chain[1].memoryIn > 0, "memory carries across shots");
  assert.equal(chain[0].arcAt(0.65).phase, "explode");
}

// --- Crowd: stagger ripple, reactions, determinism ---
{
  const s = shot({ mood: "Shocked", place: "cafe" });
  const c1 = crowd(s, 0.95, { count: 20 });
  assert.deepEqual(crowd(s, 0.95, { count: 20 }), c1, "crowd deterministic");
  assert.equal(c1.members.length, 20);
  assert.ok(c1.collective > 0.1, "crowd reacts after stress");
  assert.ok(crowd(s, 0.2, { count: 20 }).collective < c1.collective, "quiet before stress");
  const delays = c1.members.map((m) => m.delay);
  assert.ok(Math.max(...delays) - Math.min(...delays) > 0.25, "reactions staggered");
  assert.ok(c1.members.every((m) => m.reaction && m.scale > 0), "every member wired");
  assert.ok(c1.members[0].row >= c1.members.at(-1).row, "painter order back-first");
}

// --- Evidence: exact text, reveal, map/photo specs ---
{
  const ev = { kind: "phoneText", title: "Ex", highlight: "2am",
    messages: [{ from: "them", text: "saw you online at 2am. explain.", time: "02:14" },
      { from: "me", text: "that was my cousin using my phone I swear", time: "02:15", ticks: "read" }] };
  const s = shot({ end: 3, evidence: ev });
  const early = evidenceInsert(s, 0.1);
  const late = evidenceInsert(s, 2.6);
  assert.equal(late.kind, "phoneText");
  assert.ok(!early.messages[1].shown && late.messages.every((m) => m.shown), "staggered reveal");
  const texts = late.prims.filter((p) => p.type === "text").map((p) => p.text).join(" ");
  assert.ok(texts.includes("saw you online at 2am. explain."), "exact text preserved");
  assert.ok(texts.includes("that was my cousin using my phone I swear"), "exact reply preserved");
  assert.ok(late.prims.some((p) => p.highlight === "2am"), "highlight marked");
  assert.ok(early.prims.some((p) => p.type === "typing"), "typing dots before first message");
  assert.deepEqual(wrapText("one two three four", 7), ["one two", "three", "four"]);
  const map = evidenceInsert(shot({ end: 3 }), 2.4,
    { kind: "map", distance: "2.4 km away", pins: [{ x: 0.3, y: 0.6, label: "Home" },
      { x: 0.7, y: 0.3, label: "Her place" }] });
  assert.ok(map.drawProgress > 0.9 && map.prims.some((p) => p.type === "chip"
    && p.text === "2.4 km away"), "map route + distance chip");
  const photo = evidenceInsert(shot({ end: 3 }), 2.6,
    { kind: "photo", caption: "last Diwali", stamp: "12/11 21:43",
      zoom: { x: 0.62, y: 0.4, scale: 1.8 } });
  assert.ok(photo.crop.scale > 1.5 && photo.circleProgress > 0.9, "photo zoom + marker");
  assert.ok(photo.prims.some((p) => p.text === "last Diwali"), "caption exact");
}

// --- Aggregator + opt-out + new character end-to-end ---
{
  const frame = pure2dFrame(shot({ gesture: "hug her, dupatta" }), 0.8,
    { character: { id: "zoya", dupatta: true }, crowd: { count: 8 } });
  assert.equal(frame.family, "core");
  assert.equal(frame.contact.kind, "hug");
  assert.equal(frame.crowd.members.length, 8);
  assert.ok(frame.cloth.items.dupatta && frame.face && frame.voice && frame.emotion);
  assert.equal(pure2dFrame(shot({ pure2d: false }), 0.5), null);
}

console.log("pure2d: all tests pass");
