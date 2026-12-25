import { actingGain } from "../../performance/strength.js";
import { actingTrack } from "../../pure2d/actingTrack.js";
import { CharacterEngine } from "./engine.js";
import { MouthTimeline } from "./mouth.js";
import { LagSpring } from "./secondary.js";
import { m2dBeat, m2dMood, drawM2DOverlays } from "./style.js";
export { drawM2DOverlays };
const specs = import.meta.glob(
  ["./characters/*.json", "!./characters/index.json"],
  { eager: true, import: "default" },
);
const profiles = new Map(
  Object.values(specs)
    .filter((x) => x.id)
    .map((x) => [x.id, x]),
);
const bound = (x, n) => Math.max(-n, Math.min(n, x));

// Integrate once at fixed ticks, retain only the channels the drawing consumes.
// Rewinding a preview and rendering directly into a cut yield the same pose.
export function performanceTrack(c, s, adult) {
  const id = c.id || c.name || "guest";
  const profile = profiles.get(id) || {
    id,
    name: c.name || id,
    family: adult ? "political-adult" : "core",
  };
  const seed = Array.from(String(id)).reduce(
    (value, x) => (value * 31 + x.charCodeAt(0)) >>> 0,
    7,
  );
  const actor = new CharacterEngine(profile, {
    seed,
    wind: /Beach|Street/.test(s.place) ? 0.25 : 0,
  });
  const mood = m2dMood(
    ["Love", "Shout"].includes(s.expression) ? s.expression : s.mood,
  );
  const strength = Math.max(
    0,
    Math.min(1, s.intensity ?? s.directorBeat?.energy ?? 0.85),
  );
  actor.setMood(mood, strength, { buildSeconds: 0.27 });
  const sleeve = new LagSpring("sleeve");
  const cues = s.mouthCues?.filter(
    ([a, b]) => b >= s.start - 0.2 && a <= s.end + 0.2,
  );
  const lips = cues?.length
    ? new MouthTimeline(
        cues.map(([start, end, value]) => ({ start, end, value })),
        { leadMs: Math.max(40, Math.min(60, (s.lipLead ?? 0.045) * 1000)) },
      )
    : null;
  const samples = [];
  const amount = adult ? 0.32 : 1;
  const layer = s.pure2d === false ? null : actingTrack(s, c, adult);
  function sample(t, base, level) {
    const tick = Math.max(0, Math.round(t * 30));
    while (samples.length <= tick) {
      const state = actor.step(1 / 30);
      const { alive, eyes, moodState: f, secondary } = state;
      const cloth = sleeve.step(
        { angle: f.lean + alive.hipTilt, velocity: alive.breath * 0.3 },
        1 / 30,
      );
      samples.push({
        blink: alive.blink,
        bob: alive.headBobY * 0.003,
        shift: alive.weightShift * 0.018,
        chest: alive.chestScale,
        tilt: alive.headTilt + f.headTilt * 0.4,
        lean: f.lean * 0.45,
        hair: secondary.hair.value,
        cloth: cloth.value,
        brow: f.browRaise * 0.003,
        squint: f.eyeSquint,
        open: eyes.open,
        pupil: eyes.pupilScale,
        glance: eyes.pupilX * 0.03,
        corner: f.mouthCorner * 0.045,
        boil: state.render.boil.parts.head.rotation,
        mood: f.mood,
      });
    }
    const f = samples[tick];
    const beat = m2dBeat(s, t, base, adult),
      p = beat.m2d,
      ch = p.channels;
    p.frame = f;
    p.headTilt = bound(p.headTilt + amount * f.tilt, 0.19 * amount);
    p.lean = bound(p.lean + amount * f.lean, 0.19 * amount);
    p.pupil =
      1 + bound((f.pupil - 1) * amount + (ch.pupilScale || 0), 0.35 * amount);
    p.open =
      1 +
      bound(
        (f.open - 1) * 0.48 * amount +
          (ch.eyeOpen || 0) * 0.25 +
          (p.eyeScale - 1) * 0.3,
        0.31 * amount,
      );
    p.gaze = bound(f.glance + p.gazeX * 0.035, 0.03);
    layer?.(t, level, p, f);
    const gain = actingGain(s);
    if (gain !== 1) {
      p.headTilt *= gain;
      p.lean *= gain;
      p.squash *= gain;
      p.puff *= gain;
      for (const hand of [p.handL, p.handR]) {
        hand.x *= gain;
        hand.y *= gain;
        hand.bend *= gain;
      }
      p.frame = { ...p.frame, bob: p.frame.bob * gain };
    }
    beat.smear = p.smear;
    return beat;
  }
  function speak(t, level, speech) {
    if (
      !lips ||
      !speech.shape ||
      speech.shape === "X" ||
      speech.shape === "A" ||
      !speech.volume
    )
      return speech;
    const m = lips.sample((s.start || 0) + t, { amplitude: level });
    if (m.viseme !== speech.shape) return speech;
    return {
      ...speech,
      round: bound(0.6 * speech.round + 0.4 * m.rounding, 1),
      volume: Math.min(
        1,
        0.63 * speech.volume + 0.37 * m.jaw * Math.sqrt(level),
      ),
    };
  }
  return { sample, speak };
}
