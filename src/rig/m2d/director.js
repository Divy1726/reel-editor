// Director-score adapter: ReelForge's existing score (mood / gesture / gaze /
// viseme / beat) -> rig state. Gesture timing is the heart: anticipation
// wind-up, apex ON the stressed word, follow-through and settle.
import { clamp, smoothstep, easeOutCubic, blendParams } from './math.js';
import { scaleMood, blendMoodStates, MOODS, emotionAttackShape, emotionIntensityAt } from './face.js';
import { EASINGS } from './easing.js';
import { MouthTimeline } from './mouth.js';
import { POSES, blendPoses } from './poses.js';

/** Gesture definitions: hand target offset at apex (arm-length units), shape. */
export const GESTURES = Object.freeze({
  'beat':        { hand: 'R', offset: { x: 0.25, y: -0.35 }, shape: 'open' },
  'beat-both':   { hand: 'both', offset: { x: 0.3, y: -0.4 }, shape: 'open' },
  'point':       { hand: 'R', offset: { x: 0.85, y: -0.1 }, shape: 'point' },
  'chop':        { hand: 'R', offset: { x: 0.4, y: 0.25 }, shape: 'open' },
  'wave-off':    { hand: 'R', offset: { x: 0.7, y: -0.45 }, shape: 'wave' },
  'shrug':       { hand: 'both', offset: { x: 0.55, y: -0.2 }, shape: 'shrug' },
  'facepalm':    { hand: 'R', offset: { x: -0.1, y: -0.95 }, shape: 'facepalm' },
  'count':       { hand: 'R', offset: { x: 0.35, y: -0.3 }, shape: 'counting' },
  'thumbs-up':   { hand: 'R', offset: { x: 0.3, y: -0.4 }, shape: 'thumbs-up' },
  'push-away':   { hand: 'both', offset: { x: 0.45, y: -0.15 }, shape: 'open' },
  'beckon':      { hand: 'R', offset: { x: 0.5, y: -0.2 }, shape: 'open' },
  'head-shake':  { hand: null, offset: { x: 0, y: 0 }, shape: null, headShake: 1 },
  'nod':         { hand: null, offset: { x: 0, y: 0 }, shape: null, nod: 1 },
  'recoil':      { hand: 'both', offset: { x: 0.4, y: -0.5 }, shape: 'open', recoil: 1 },
});
export const GESTURE_NAMES = Object.keys(GESTURES);

export const GESTURE_TIMING = Object.freeze({
  anticipationMs: 110, // wind-up before apex (80-120ms per research)
  anticipationAmount: -0.28, // pull back opposite the gesture
  holdMs: 0, // readable hold at apex before follow-through (per-gesture)
  followThroughMs: 320, // overshoot + settle after apex
  settleOvershoot: 0.12,
});

/**
 * Envelope for one gesture whose apex must land at `apexTime`.
 * Returns {phase, amount} — amount is -0.28..1 (+small overshoot), peaking
 * exactly at apexTime so QA can verify apex-vs-stressed-word within 80ms.
 */
export function gestureEnvelope(t, apexTime, timing = GESTURE_TIMING) {
  const anti = timing.anticipationMs / 1000;
  const hold = (timing.holdMs ?? 0) / 1000;
  const follow = timing.followThroughMs / 1000;
  const dt = t - apexTime;
  if (dt < -anti) return { phase: 'idle', amount: 0 };
  if (dt < 0) { // anticipation: ease into the wind-up, then snap to apex
    const k = (dt + anti) / anti;
    const amount = k < 0.65
      ? timing.anticipationAmount * smoothstep(k / 0.65)
      : timing.anticipationAmount + (1 - timing.anticipationAmount) * easeOutCubic((k - 0.65) / 0.35);
    return { phase: k < 0.65 ? 'anticipation' : 'action', amount };
  }
  if (dt === 0) return { phase: 'apex', amount: 1 };
  if (dt < hold) { // hold the readable apex pose (alive-motion runs under it)
    const k = dt / hold;
    return { phase: 'hold', amount: 1 + timing.settleOvershoot * Math.sin(k * Math.PI) * Math.exp(-dt * 14) };
  }
  if (dt < hold + follow) { // follow-through: decay with a settle overshoot wobble
    const k = (dt - hold) / follow;
    const amount = (1 - smoothstep(k)) + Math.sin(k * Math.PI * 2) * timing.settleOvershoot * (1 - k) ** 2;
    return { phase: k < 0.4 ? 'follow-through' : 'settle', amount };
  }
  return { phase: 'done', amount: 0 };
}

/** A track of gestures: [{name, apex, intensity}] sampled at time t. */
export class GestureTrack {
  constructor(gestures = []) {
    this.gestures = gestures.map((g) => ({
      name: GESTURES[g.name] ? g.name : 'beat',
      apex: g.apex ?? g.time ?? 0,
      intensity: clamp(g.intensity ?? 1),
      timing: { ...GESTURE_TIMING, ...(g.timing ?? {}), ...(g.holdMs != null ? { holdMs: g.holdMs } : {}) },
    })).sort((a, b) => a.apex - b.apex);
  }
  sample(t) {
    let best = null;
    for (const g of this.gestures) {
      const env = gestureEnvelope(t, g.apex, g.timing);
      if (env.phase === 'idle' || env.phase === 'done') continue;
      if (!best || Math.abs(env.amount) > Math.abs(best.amount)) {
        best = { ...g, ...env, amount: env.amount * (0.35 + 0.65 * g.intensity), def: GESTURES[g.name] };
      }
    }
    return best ?? { name: null, phase: 'idle', amount: 0, def: null, intensity: 0 };
  }
  /** Apex times, for QA against stressed-word onsets. */
  apexTimes() { return this.gestures.map((g) => g.apex); }
}

/** Normalise one director beat, filling defaults and rejecting nonsense. */
export function normalizeBeat(beat = {}) {
  return {
    start: beat.start ?? 0,
    end: beat.end ?? (beat.start ?? 0) + 1,
    mood: MOODS[beat.mood] ? beat.mood : 'neutral',
    intensity: clamp(beat.intensity ?? beat.emotionIntensity ?? 0.8),
    pose: POSES[beat.pose] ? beat.pose : 'idle',
    gesture: GESTURES[beat.gesture] ? beat.gesture : null,
    gaze: beat.gaze ?? 'partner',
    speaker: beat.speaker ?? null,
    viseme: beat.viseme ?? null,
    stressedWordTime: beat.stressedWordTime ?? null,
    reaction: beat.reaction ?? null, // listener reaction mood on trap lines
    micro: beat.micro ?? null, // micro-expression flash name at beat onset
    blinkOnBeat: Boolean(beat.blinkOnBeat), // blink closed on stressed word
    holdMs: beat.holdMs ?? null, // gesture apex hold override
  };
}

/**
 * Whole-score adapter. Score shape (all optional except beats):
 * { beats:[{start,end,mood,intensity,pose,gaze,gesture,stressedWordTime}],
 *   mouthCues:[Rhubarb cues], gestures:[{name,apex,intensity}] }
 * sample(t) -> {moodState, pose, gaze, gesture, mouth|null, beat}
 * Expression builds over the first 45% of each beat (never instant swap),
 * blending from the previous beat's mood.
 */
export class DirectorAdapter {
  constructor(score = {}, mouthOptions = {}) {
    this.beats = (score.beats ?? []).map(normalizeBeat).sort((a, b) => a.start - b.start);
    this.mouth = score.mouthCues ? new MouthTimeline(score.mouthCues, mouthOptions) : null;
    const fromBeats = this.beats.filter((b) => b.gesture)
      .map((b) => ({ name: b.gesture, apex: b.stressedWordTime ?? b.start + (b.end - b.start) * 0.4, intensity: b.intensity, holdMs: b.holdMs ?? undefined }));
    this.blinkBeats = this.beats.filter((b) => b.blinkOnBeat && b.stressedWordTime != null)
      .map((b) => b.stressedWordTime);
    this.gestures = new GestureTrack([...(score.gestures ?? []), ...fromBeats]);
  }
  beatAt(t) {
    let cur = null, prev = null;
    for (const b of this.beats) { if (b.start <= t) { prev = cur; cur = b; } }
    return { cur, prev };
  }
  sample(t, { amplitude = null } = {}) {
    const { cur, prev } = this.beatAt(t);
    if (!cur) {
      return { moodState: scaleMood('neutral', 0), pose: POSES.idle, gaze: 'camera', gesture: this.gestures.sample(t), mouth: this.mouth?.sample(t, { amplitude }) ?? null, beat: null };
    }
    // Expression build shaped by the mood's attack curve: shock snaps,
    // sadness seeps, even inside the same nominal 45%-of-beat window.
    const rawBuild = clamp((t - cur.start) / Math.max(0.05, (cur.end - cur.start) * 0.45));
    const buildK = emotionAttackShape(cur.mood, smoothstep(rawBuild));
    const from = prev ? scaleMood(prev.mood, prev.intensity) : scaleMood('neutral', 0);
    const moodState = blendMoodStates(from, scaleMood(cur.mood, cur.intensity), buildK);
    const poseFrom = prev ? POSES[prev.pose] : POSES.idle;
    const pose = blendPoses(poseFrom, POSES[cur.pose], EASINGS.easeInOutCubic(clamp((t - cur.start) / 0.28)));
    return {
      moodState, pose, gaze: cur.gaze, beat: cur,
      gesture: this.gestures.sample(t),
      mouth: this.mouth?.sample(t, { amplitude }) ?? null,
      emotion: emotionIntensityAt(cur.mood, t - cur.start, cur.intensity),
      micro: cur.micro, blinkBeats: this.blinkBeats,
    };
  }
}
export { blendParams };
