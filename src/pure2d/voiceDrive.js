// Pure-2D voice-driven gesture — gesture size/speed, head bob and brow
// read from the actual take's amplitude/pitch envelope, so hands act on
// the voice instead of a canned loop. Deterministic interpolation of
// envelope samples at shot time t; no state, seek-safe.
//
// Envelope input (any of):
//   ctx.envelope = [{at, amp, pitch}, ...]        (at = absolute seconds)
//   ctx.envelope = {amp: [...], pitch: [...], rate: samplesPerSecond,
//                   start: absolute start}
// With no envelope, a pseudo-envelope is derived from shot.words timings
// (amp bump per word, pitch arc across the line) so the channel still
// works on silent/storyboard passes. Adult/political: gesture size is
// damped by ADULT_DAMP; timing/brow stay readable.
import { clamp, smooth, familyOf, dampFor } from "./locomotion.js";

function sampleSeries(samples, at) {
  if (!samples.length) return { amp: 0, pitch: 0 };
  if (at <= samples[0].at) return samples[0];
  const last = samples[samples.length - 1];
  if (at >= last.at) return last;
  // Binary search for the bracketing pair, smoothstep between them.
  let lo = 0, hi = samples.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; (samples[mid].at <= at ? lo = mid : hi = mid); }
  const a = samples[lo], b = samples[hi];
  const k = smooth((at - a.at) / Math.max(1e-4, b.at - a.at));
  return { amp: a.amp + (b.amp - a.amp) * k, pitch: a.pitch + (b.pitch - a.pitch) * k };
}

export function normaliseEnvelope(s, ctx = {}) {
  const env = ctx.envelope || s.envelope;
  if (env && env===s.take?.frames && s.take.source==="pcm-v1" && env.length) return env;
  if (Array.isArray(env) && env.length) {
    return env.map((e) => ({ at: e.at ?? 0, amp: clamp(e.amp ?? 0), pitch: e.pitch ?? 0 }))
      .sort((a, b) => a.at - b.at);
  }
  if (env && Array.isArray(env.amp)) {
    const rate = env.rate || 20, start = env.start ?? (s.start || 0);
    return env.amp.map((amp, i) => ({
      at: start + i / rate, amp: clamp(amp), pitch: env.pitch?.[i] ?? 0,
    }));
  }
  // Pseudo-envelope from word timings: silence between words, bump on each.
  const words = s.words?.length ? s.words
    : [{ at: (s.start || 0) + 0.15, word: "" }, { at: (s.start || 0) + 0.9, word: "" }];
  const out = [{ at: s.start || 0, amp: 0, pitch: 0 }];
  words.forEach((w, i) => {
    const peak = 0.55 + 0.4 * clamp((w.word?.length || 4) / 9);
    out.push({ at: w.at - 0.04, amp: 0.08, pitch: -0.2 });
    out.push({ at: w.at + 0.05, amp: peak, pitch: 0.7 - 0.9 * (i / Math.max(1, words.length - 1)) });
    out.push({ at: w.at + 0.22, amp: 0.12, pitch: -0.3 });
  });
  return out.sort((a, b) => a.at - b.at);
}

/**
 * Sample voice drive at shot time t.
 * Returns gestureSize (0..1 hand travel), gestureSpeed, headBob,
 * browRaise (pitch-driven), emphasis (amp-onset pulse for beat gestures),
 * speaking/pause state and a breath cue just before phrase onsets.
 */
export function voiceDrive(s, t, ctx = {}) {
  const family = familyOf(s, ctx.character || ctx.c);
  const damp = dampFor(family);
  const samples = normaliseEnvelope(s, ctx);
  const at = (s.start || 0) + t;
  const now = sampleSeries(samples, at);
  const before = sampleSeries(samples, at - 0.09);
  const ahead = sampleSeries(samples, at + 0.14);
  const energy = clamp(s.intensity ?? 0.85);

  // Pitch baseline = mean of voiced samples; brow follows deviation.
  const voiced = samples===s.take?.frames ? [] : samples.filter((e) => e.amp > 0.15);
  const pitchMean = voiced.length
    ? voiced.reduce((a, e) => a + e.pitch, 0) / voiced.length : 0;
  const pitchDev = clamp((now.pitch - pitchMean) / 6, -1, 1); // ~semitones

  const onset = clamp((now.amp - before.amp) * 3.2);          // emphasis hit
  const speaking = now.amp > 0.12;
  const phraseStart = !speaking && ahead.amp > 0.3;           // breath before
  return {
    family,
    amp: now.amp, pitch: now.pitch, pitchDev,
    speaking, pause: !speaking,
    gestureSize: clamp(0.15 + now.amp * 0.95) * energy * (0.35 + 0.65 * damp),
    gestureSpeed: clamp(0.4 + Math.abs(now.amp - before.amp) * 6 + now.amp * 0.8),
    // Head bobs on stressed syllables (amp peaks), settles in pauses.
    headBob: (now.amp * 0.05 + onset * 0.035) * damp * energy,
    headTilt: pitchDev * 0.06 * damp,
    browRaise: clamp(0.5 + pitchDev * 0.5) * (0.45 + 0.55 * damp) * (speaking ? 1 : 0.6),
    emphasis: onset * energy,
    breath: phraseStart ? clamp(ahead.amp) : 0,
    settle: speaking ? 0 : clamp(1 - now.amp * 4), // hands come to rest
  };
}
