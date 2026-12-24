import { accents, playAccent } from "./accents.js";
import { atmosphere } from "./worldAudio.js";
import { turnClock } from "./acting.js";
// 20 ms frames with zero padding. Cache spectral features when a slider moves.
function spectrum(pcm, rate) {
  const hop = Math.round(0.02 * rate),
    n = 2 ** Math.ceil(Math.log2(hop));
  const a = new Float64Array(n),
    b = new Float64Array(n),
    cos = [],
    sin = [],
    order = [],
    win = [];
  for (let i = 0; i < n; i++) {
    cos.push(Math.cos((i * 2 * Math.PI) / n));
    sin.push(-Math.sin((i * 2 * Math.PI) / n));
    let k = 0;
    for (let j = 1; j < n; j *= 2) k = k * 2 + (i & j ? 1 : 0);
    order.push(k);
    win.push(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / hop));
  }
  const frames = [];
  for (let start = 0; start < pcm.length; start += hop) {
    a.fill(0);
    b.fill(0);
    let z = 0,
      energy = 0;
    for (let i = 0; i < hop; i++) {
      const v = pcm[start + i] || 0;
      if (i && v * pcm[start + i - 1] < 0) z++;
      energy += v * v;
      a[order[i]] = v * win[i];
    }
    for (let len = 2; len <= n; len *= 2) {
      const half = len / 2;
      for (let i = 0; i < n; i += len)
        for (let j = 0; j < half; j++) {
          const p = i + j,
            q = p + half,
            k = j * (n / len);
          const r = cos[k] * a[q] - sin[k] * b[q],
            im = cos[k] * b[q] + sin[k] * a[q];
          a[q] = a[p] - r;
          b[q] = b[p] - im;
          a[p] += r;
          b[p] += im;
        }
    }
    let power = 0,
      weighted = 0,
      band = 0;
    for (let i = 1; i < n / 2; i++) {
      const hz = (i * rate) / n,
        v = a[i] * a[i] + b[i] * b[i];
      power += v;
      weighted += hz * v;
      if (hz >= 100 && hz <= 3400) band += v;
    }
    frames.push({
      rms: Math.sqrt(energy / hop),
      centroid: weighted / (power || 1),
      voice: band / (power || 1),
      zcr: z / hop,
    });
  }
  return frames;
}
export function activity(media, db = 12) {
  if (!media?.buffer) return media?.levels;
  if (!media.features) {
    const buffer = media.buffer;
    let strongest = 0,
      energy = 0;
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      const samples = buffer.getChannelData(i);
      let total = 0;
      for (let j = 0; j < samples.length; j += 8) total += samples[j] ** 2;
      if (total > energy) {
        strongest = i;
        energy = total;
      }
    }
    media.features = spectrum(
      buffer.getChannelData(strongest),
      buffer.sampleRate,
    );
  }
  if (media.vad?.db === db) return media.vad.data;
  const features = media.features;
  const sorted = features.map((x) => x.rms).sort((a, b) => a - b);
  const high = sorted[Math.floor(sorted.length * 0.92)] || sorted.at(-1) || 0;
  const floor = sorted[Math.floor(sorted.length * 0.1)] || 0;
  const threshold = Math.max(
    0.0007,
    Math.min(high * 0.32, Math.max(high * 0.009, floor)) * 10 ** (db / 20),
  );
  const start = Math.min(Math.max(0.0008, high * 0.6), threshold);
  let speaking = false;
  const data = features.map((f) => {
    const noisy = f.centroid > 3400 || f.voice < 0.32 || f.zcr > 0.3;
    speaking =
      f.rms > start * (speaking ? 0.52 : 1) &&
      f.centroid > 85 &&
      (!noisy || (f.rms > start * 3 && f.voice > 0.14));
    return speaking ? f.rms : 0;
  });
  for (let i = 1; i < data.length; i++) {
    if (data[i] && !data[i - 1]) {
      for (let j = i - 1; j >= 0 && j >= i - 2; j--) {
        if (features[j].rms < start * 0.18) break;
        data[j] = Math.max(start, features[j].rms);
      }
    }
  }
  media.vad = { db, data };
  return data;
}
export function audioLevels(media, p) {
  return p.enhanced ? activity(media, p.noiseDb ?? 12) : media?.levels;
}
// ITU-R BS.1770 K-weighting for the editor's fixed 48 kHz audio graph.
function filter(samples, b0, b1, b2, a1, a2) {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i],
      y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    samples[i] = y;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
  }
}
export function loudness(channels) {
  const hop = 4800,
    blocks = new Float64Array(Math.ceil(channels[0].length / hop));
  for (const channel of channels) {
    const s = channel.slice();
    filter(
      s,
      1.53512485958697,
      -2.69169618940638,
      1.19839281085285,
      -1.69065929318241,
      0.73248077421585,
    );
    filter(s, 1, -2, 1, -1.99004745483398, 0.99007225036621);
    for (let i = 0; i < s.length; i++)
      blocks[Math.floor(i / hop)] += (s[i] * s[i]) / hop;
  }
  const values = [];
  for (
    let i = 0;
    i <= Math.max(0, Math.floor(channels[0].length / hop) - 4);
    i++
  ) {
    const energy =
      blocks.slice(i, i + 4).reduce((a, b) => a + b, 0) /
      Math.min(4, blocks.length);
    if (energy > 10 ** ((-70 + 0.691) / 10)) values.push(energy);
  }
  const mean = (a) => a.reduce((sum, v) => sum + v, 0) / a.length;
  if (!values.length) return -Infinity;
  const gate = mean(values) * 0.1;
  return -0.691 + 10 * Math.log10(mean(values.filter((v) => v >= gate)));
}
export function voiceGain(b) {
  const level = loudness(
    Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)),
  );
  return Number.isFinite(level) ? Math.min(6, 10 ** ((-15 - level) / 20)) : 1;
}
// Windowed-sinc interpolation estimates intersample peaks at 4x sample rate.
const phases = [0.25, 0.5, 0.75].map((f) => {
  const weights = Array.from({ length: 16 }, (_, i) => {
    const x = i - 7 - f;
    return (
      (Math.sin(Math.PI * x) / (Math.PI * x)) *
      (0.5 + 0.5 * Math.cos((Math.PI * x) / 8))
    );
  });
  const sum = weights.reduce((a, b) => a + b);
  return weights.map((a) => a / sum);
});
export function truePeak(channels) {
  let peak = 0;
  for (const s of channels) {
    for (let i = 0; i < s.length; i++) {
      peak = Math.max(peak, Math.abs(s[i]));
      for (const weights of phases) {
        let v = 0;
        for (let j = 0; j < 16; j++) v += weights[j] * (s[i - 7 + j] || 0);
        peak = Math.max(peak, Math.abs(v));
      }
    }
  }
  return peak;
}
export function masterMix(channels) {
  const level = loudness(channels);
  if (!Number.isFinite(level)) return;
  const gain = Math.min(12, 10 ** ((-15 - level) / 20)),
    limit = 0.86;
  // Linked limiter with a short look-ahead and gradual release.
  const length = channels[0].length,
    block = 240;
  const gains = new Float32Array(Math.ceil(length / block) + 2).fill(gain);
  for (const samples of channels)
    for (let i = 0; i < length; i++) {
      const j = Math.floor(i / block) + 1;
      gains[j] = Math.min(gains[j], limit / Math.abs(samples[i]));
    }
  for (let i = 1; i < gains.length; i++)
    gains[i] = Math.min(gains[i], gains[i - 1] * 1.065);
  for (let i = 0; i < length; i++) {
    const j = Math.floor(i / block),
      k = (i % block) / block;
    const scale =
      (1 - k) * Math.min(gains[j], gains[j + 1]) +
      k * Math.min(gains[j + 1], gains[j + 2]);
    for (const ch of channels) ch[i] *= scale;
  }
  const peak = truePeak(channels);
  if (peak > limit)
    for (const s of channels)
      for (let i = 0; i < s.length; i++) s[i] *= limit / peak;
}
export function automateMusic(ctx, gain, c, b, project, voice, t) {
  const start = Math.max(t, c.start);
  let peak = 0;
  for (let i = 0; i < b.numberOfChannels; i++)
    for (const v of b.getChannelData(i)) peak = Math.max(peak, Math.abs(v));
  const base = peak ? (c.volume * 0.1) / (0.22 * peak) : 0;
  const speech = activity(voice, project.noiseDb ?? 12) || [];
  const voices = project.clips.filter(
    (x) => x.track === "voice" && x.volume !== 0,
  );
  const logos = project.clips.filter((x) => x.soloLogo || x.logoReveal);
  const pauses = openingClips(project).flatMap((opening) =>
    opening && !opening.fxMuted && project.sfx && !project.mute.visual
      ? (project.sceneSounds || [])
          .filter(
            (s) =>
              s.quietFrom != null || s.musicCut ||
              s.holdReaction ||
              ["Turn", "Freeze"].includes(s.action),
          )
          .map((s) => {
            if (s.musicCut || s.quietFrom != null) {
              const origin = opening.start - (opening.offset || 0);
              return [
                Math.max(opening.start, origin + (s.musicCut ? s.start : s.quietFrom)),
                Math.min(opening.end, origin + s.end),
                true,
              ];
            }
            if (s.holdReaction) {
              const origin = opening.start - (opening.offset || 0);
              return [
                Math.max(
                  opening.start,
                  origin + (s.speechEnd ?? s.start) - 0.09,
                ),
                Math.min(opening.end, origin + s.end),
              ];
            }
            const at =
              opening.start -
              (opening.offset || 0) +
              s.start +
              (s.action === "Turn"
                ? turnClock(s).stop
                : 0.33 * (s.end - s.start));
            return [
              Math.max(opening.start, at - 0.11),
              Math.min(opening.end, at + 0.45),
            ];
          })
      : [],
  );
  let prev = NaN;
  for (let sec = start; sec < c.end; sec += 0.02) {
    const vo = voices.find((v) => sec >= v.start && sec < v.end);
    const idx = Math.floor((sec - (vo?.start || 0) + (vo?.offset || 0)) * 50);
    const duck = vo && !project.mute.voice && sec < vo.end && speech[idx] > 0;
    const swell = logos.some((x) => sec >= x.start && sec < x.start + 0.6);
    const accent = c.accents?.some((at) => sec >= at && sec < at + 0.16);
    const dip = pauses.find(([a, b]) => sec >= a && sec < b);
    const value =
      base *
      (dip ? (dip[2] ? 0 : 0.12) : 1) *
      (accent && !swell ? 1.16 : 1) *
      (duck ? 10 ** (-(project.duckDb || 8) / 20) : 1) *
      (swell ? 1.35 : 1);
    if (prev !== value) {
      const at = ctx.currentTime + sec - t;
      if (Number.isNaN(prev)) gain.setValueAtTime(value, at);
      else
        gain.setTargetAtTime(value, at, dip?.[2] ? 0.013 : duck ? 0.025 : 0.17);
      prev = value;
    }
  }
}
import { sceneCues, sfxGain } from "./motion.js";
// Rejoin adjacent slices only while both their source clocks and mix match.
function openingClips(p) {
  const runs = [];
  for (const c of p.clips
    .filter((c) => c.isHook && c.asset === p.sceneAsset)
    .sort((a, b) => a.start - b.start)) {
    const prev = runs.at(-1);
    if (
      prev &&
      Math.abs(prev.end - c.start) < 1e-6 &&
      Math.abs((prev.offset || 0) + c.start - prev.start - (c.offset || 0)) <
        1e-6 &&
      prev.fxLevel === c.fxLevel &&
      prev.fxMuted === c.fxMuted
    )
      prev.end = c.end;
    else runs.push({ ...c });
  }
  return runs;
}
export function effects(p, ctx, t, sources, sampleFor) {
  if ((p.mute.music && !p.autoSfx) || (!p.sfx && !p.ding)) return;
  const volume = p.autoSfx || p.sfxVolume != null ? sfxGain(p) : 1;
  if (!volume) return;
  const masterBus=ctx.createGain();let bus=masterBus;
  bus.gain.value = volume;
  bus.connect(ctx.destination);
  const now = ctx.currentTime;
  let clipLevel = 1,
    minTime = t,
    maxTime = Infinity;
  function tone(when, hz, endHz, span, level) {
    level *= clipLevel;
    if (when < minTime || when >= maxTime || level <= 0) return;
    span = Math.min(span, maxTime - when);
    const node = ctx.createOscillator(),
      amp = ctx.createGain(),
      at = now + when - t;
    node.frequency.setValueAtTime(hz, at);
    node.frequency.exponentialRampToValueAtTime(endHz, at + span);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(
      level,
      at + Math.min(0.012, span * 0.35),
    );
    amp.gain.exponentialRampToValueAtTime(0.0001, at + span);
    node.connect(amp).connect(bus);
    node.start(at);
    node.stop(at + span);
    sources.push(node);
  }
  function whoosh(when, span = 0.36, level = 0.18, from = 380, to = 3800) {
    if (when < minTime || when >= maxTime || level <= 0) return;
    span = Math.min(span, maxTime - when);
    level *= clipLevel;
    const at = now + when - t;
    const burst = ctx.createBuffer(
      1,
      Math.ceil(span * ctx.sampleRate),
      ctx.sampleRate,
    );
    const s = burst.getChannelData(0);
    let seed = 491;
    for (let i = 0; i < s.length; i++) {
      seed = (seed * 16807) % 2147483647;
      s[i] =
        (seed / 1073741824 - 1) *
        Math.sin((Math.PI * i) / s.length) ** 2 *
        level;
    }
    const node = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    node.buffer = burst;
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + span);
    node.connect(filter).connect(bus);
    node.start(at);
    sources.push(node);
  }
  const bank = new Map();
  for (const opening of openingClips(p)) {
    if (p.sfx && opening && !opening.fxMuted && !p.mute.visual) {
      clipLevel = Math.min(2, Math.max(0, opening.fxLevel ?? 1));
      minTime = Math.max(t, opening.start);
      maxTime = opening.end;
      atmosphere(p, opening, ctx, t, sources, masterBus, now, clipLevel);
      for (const event of p.sceneSounds || []) {
        const start = opening.start + event.start - (opening.offset || 0);
        if (
          start >= opening.end ||
          start + event.end - event.start <= Math.max(t, opening.start)
        )
          continue;
        const span = event.end - event.start;
        clipLevel =
          Math.min(2, Math.max(0, opening.fxLevel ?? 1)) *
          (event.soundLevel ?? 1);
        if (!clipLevel) continue;
        bus=masterBus;
        if(Number.isFinite(event.soundPan)&&event.soundPan&&ctx.createStereoPanner){bus=ctx.createStereoPanner();bus.pan.value=Math.max(-1,Math.min(1,event.soundPan));bus.connect(masterBus)}
        const at =
          start +
          (event.soundAt != null
            ? span * event.soundAt
            : event.holdReaction && event.sound === "Bass"
              ? Math.min(span, (event.speechEnd ?? event.end) - event.start)
              : event.action === "Turn"
                ? turnClock(event).stop
                : span *
                  (event.soundAt ?? (event.sound === "Ice" ? 0.45 : 0.24)));
        const sample = sampleFor?.(event);
        if (sample || accents.includes(event.sound)) {
          const seek = Math.max(t, opening.start);
          playAccent(
            ctx,
            bus,
            sources,
            bank,
            event.sound,
            at,
            clipLevel *
              (p.voice &&
              !p.mute.voice &&
              at < start + (event.speechEnd ?? event.end) - event.start
                ? 0.68
                : 1),
            seek,
            now + seek - t,
            Math.min(opening.end, start + span),
            sample,
          );
          continue;
        }
        switch (event.sound) {
          case "Applause":
            for (let j = 0.25; j < span; j += 0.5) {
              whoosh(start + j, 0.077, 0.281, 2683, 1102);
              whoosh(start + j + 0.024, 0.058, 0.106, 4141, 1660);
            }
            break;
          case "Splash":
          case "Surf":
            whoosh(start, span, 0.195, 446, 2310);
            whoosh(start + 0.09, span * 0.82, 0.128, 3220, 574);
            break;
          case "Bass":
            tone(at, 138, 46, 0.311, 0.201);
            tone(at + 0.018, 86, 51, 0.366, 0.073);
            break;
          case "Snap":
            whoosh(at, 0.045, 0.23, 5100, 1741);
            tone(at, 798, 413, 0.04, 0.084);
            break;
          case "Laugh":
            for (let j = 0; j < Math.min(span, 0.53); j += 0.16) {
              tone(start + j, 360 - j * 116, 215, 0.124, 0.046);
              whoosh(start + j, 0.128, 0.085, 1534, 931);
            }
            break;
          case "Keys jingle":
            for (let j = 0; j < 4; j++)
              tone(
                start + span * 0.49 + j * 0.032,
                2960 + 374 * j,
                2550 + 312 * j,
                0.137,
                0.038,
              );
            break;
          case "Car door":
            whoosh(start, 0.17, 0.21, 1111, 334);
            tone(start + span * 0.805, 126, 45, 0.188, 0.171);
            whoosh(start + span * 0.792, 0.133, 0.197, 860, 212);
            break;
          case "Crowd":
            whoosh(start, span, 0.194, 488, 1733);
            tone(at, 1113, 1552, 0.322, 0.013);
            break;
          case "Rise":
            whoosh(start, span * 0.84, 0.116, 276, 2514);
            tone(at, 366, 550, span * 0.62, 0.031);
            break;
          case "Rain":
            whoosh(start, span, 0.122, 2711, 3777);
            break;
          case "Buzz":
            for (const lag of [0, 0.17]) {
              tone(start + lag, 123, 112, 0.13, 0.063);
              whoosh(start + lag, 0.108, 0.056, 430, 196);
            }
            break;
          case "Pulse":
            tone(at, 98, 49, 0.31, 0.067);
            tone(at + 0.13, 220, 215, 0.25, 0.016);
            break;
          case "Chair":
            whoosh(at, 0.22, 0.114, 278, 659);
            tone(at + 0.045, 232, 155, 0.15, 0.027);
            tone(at + 0.105, 368, 313, 0.127, 0.014);
            break;
          case "Ice":
            for (const [j, hz] of [2360, 1844, 2880].entries()) {
              tone(
                at + j * 0.053,
                hz,
                hz * 0.993,
                0.175 - j * 0.025,
                0.034 - j * 0.006,
              );
              whoosh(at + j * 0.053, 0.026, 0.113, 4320, 2190);
            }
            break;
          case "Steam":
            whoosh(start, span * 0.77, 0.142, 1470, 5240);
            tone(at, 84, 122, span * 0.54, 0.033);
            break;
          case "Strum":
            for (const [j, hz] of [147, 220, 294, 370, 440].entries()) {
              const delay = j * 0.024;
              tone(start + delay, hz, hz * 0.998, Math.min(0.76, span), 0.036);
              tone(start + delay, hz * 2, hz * 2, 0.16, 0.013);
            }
            break;
          case "Shutter":
            whoosh(at, 0.036, 0.26, 3000, 410);
            whoosh(at + 0.073, 0.062, 0.24, 520, 3800);
            tone(at, 672, 313, 0.049, 0.054);
            break;
          case "Paper":
            whoosh(at, 0.254, 0.195, 680, 3890);
            whoosh(at + 0.13, 0.153, 0.11, 3190, 654);
            break;
          case "Chime":
            tone(at, 890, 887, 0.24, 0.083);
            tone(at + 0.09, 1335, 1335, 0.28, 0.063);
            break;
          case "Steps":
          case "Keys":
            for (
              let n = 0;
              n < span;
              n +=
                event.sound === "Keys"
                  ? 0.138
                  : event.action === "Sprint"
                    ? 0.269
                    : event.action === "Run"
                      ? 0.34
                      : 0.535
            ) {
              const step = event.sound === "Steps";
              whoosh(
                start + n,
                step ? 0.11 : 0.037,
                0.158,
                step ? 640 : 2700,
                step ? 89 : 630,
              );
              tone(start + n, step ? 138 : 860, step ? 55 : 450, 0.068, 0.061);
            }
            break;
          case "Door":
            whoosh(at, 0.24, 0.164, 1300, 194);
            tone(at + 0.1, 174, 48, 0.183, 0.157);
            break;
          case "Cup":
            tone(at, 1820, 1750, 0.122, 0.047);
            tone(at + 0.03, 1312, 1312, 0.146, 0.036);
            break;
          case "Engine":
            tone(start, 56, 103, span, 0.079);
            whoosh(start, span, 0.106, 97, 296);
            break;
          case "Whoosh":
            whoosh(start, 0.305, 0.19, 230, 2880);
            break;
          case "Hit":
            tone(at, 162, 42, 0.34, 0.134);
            break;
        }
      }
    }
  }
  bus=masterBus;
  minTime = t;
  maxTime = Infinity;
  for (const c of p.clips) {
    if (c.fxMuted) continue;
    clipLevel = Math.min(2, Math.max(0.05, c.fxLevel ?? 1));
    if (p.ding && c.ding) {
      tone(Math.max(0, c.start - 0.44), 904, 904, 0.18, 0.12);
      tone(Math.max(0, c.start - 0.3), 1356, 1356, 0.31, 0.11);
    }
    if (
      p.sfx &&
      !p.mute.text &&
      c.track === "text" &&
      (c.scene || c.verdict || c.extraHit || p.autoSfx)
    ) {
      const weight = c.hookText ? 0.62 : 1;
      const events = sceneCues(p, c);
      for (const { kind, at } of events) {
        const play = (hz, end, seconds, level, delay = 0) =>
          tone(at + delay, hz, end, seconds, level * weight);
        switch (kind) {
          case "tap":
            play(260, 95, 0.095, 0.084);
            break;
          case "bass":
            play(178, 42, 0.37, 0.21);
            play(690, 170, 0.064, 0.06);
            break;
          case "key":
            whoosh(at, 0.044, 0.27 * weight, 2700, 600);
            play(810, 330, 0.068, 0.055);
            break;
          case "tick":
            play(1200, 780, 0.068, 0.11);
            play(1800, 1200, 0.056, 0.045);
            break;
          case "lock":
            play(210, 48, 0.34, 0.2);
            play(940, 940, 0.18, 0.072);
            break;
          case "bell":
            play(1110, 1110, 0.32, 0.105);
            play(1665, 1665, 0.28, 0.06, 0.056);
            break;
          case "stamp":
            whoosh(at, 0.105, 0.48 * weight, 3500, 460);
            play(145, 38, 0.35, 0.24);
            play(92, 78, 0.18, 0.1, 0.05);
            break;
          case "scratch":
            whoosh(at, 0.16, 0.42 * weight, 1300, 5300);
            play(900, 85, 0.135, 0.096);
            break;
          case "sweep":
            whoosh(at, 0.29, 0.24 * weight);
            break;
          case "glitch":
            for (let i = 0; i < 3; i++) {
              whoosh(at + i * 0.049, 0.038, 0.32 * weight, 2200, 500);
              play(640 - i * 75, 70, 0.048, 0.125, i * 0.049);
            }
            break;
        }
      }
    } else if (p.sfx && !p.mute.text && c.soundHit && !c.hookText) {
      const onset = c.wordStarts?.[c.hitWord ?? c.redWords?.[0]] || 0;
      tone(
        c.start + onset * (c.end - c.start),
        c.stampBox ? 220 : 128,
        47,
        0.26,
        0.1,
      );
    }
    if (p.sfx && c.hookBoundary) {
      whoosh(Math.max(0, c.hookBoundary - 0.31));
      tone(c.hookBoundary, 135, 39, 0.48, 0.17);
    }
    if (p.sfx && p.autoSfx && c.slate && !p.mute.text) {
      tone(c.start, 156, 51, 0.47, 0.14);
      tone(c.start + 0.18, 523, 523, 0.28, 0.06);
      tone(c.start + 0.32, 784, 784, 0.47, 0.055);
    }
    if (p.sfx && (c.logoReveal || c.soloLogo))
      tone(c.start, 440, 880, 0.38, 0.08);
  }
}
