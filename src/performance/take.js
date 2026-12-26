// Offline analysis. One immutable, JSON-safe track per spoken line.
// Times are absolute on the final PCM clock, including editorial pauses.
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
function pitchFrame(x, offset, size, rate) {
  const min = Math.ceil(rate / 420),
    max = Math.floor(rate / 72);
  let best = 0,
    lag = 0,
    last = 0,
    prev = 0;
  for (let d = min - 1; d <= max + 1; d++) {
    let xy = 0,
      xx = 0,
      yy = 0;
    for (let j = 0; j < size - d; j++) {
      const a = x[offset + j],
        b = x[offset + j + d];
      xy += a * b;
      xx += a * a;
      yy += b * b;
    }
    const corr = xy / Math.sqrt(xx * yy + 1e-16);
    if (last > prev && last >= corr && last > best + 0.055) {
      best = last;
      lag = d - 1 + (0.5 * (prev - corr)) / (prev - 2 * last + corr);
      if (best > 0.94) break;
    }
    prev = last;
    last = corr;
  }
  return best >= 0.68 ? [Math.round(rate / lag), best] : [0, 0];
}
const centi = (x) => Math.round(x * 100) / 100;
export function analyzeTake(pcm, rate, from = 0, to = pcm.length / rate) {
  if (
    !Number.isFinite(rate) ||
    rate < 8000 ||
    !Number.isFinite(from) ||
    !Number.isFinite(to)
  )
    return null;
  const first = Math.max(0, Math.round(from * rate)),
    end = Math.min(pcm.length, Math.round(to * rate));
  const step = Math.max(1, Math.round(rate / 6000)),
    hz = rate / step;
  const n = Math.floor((end - first) / step),
    size = Math.round(hz * 0.04);
  if (n < size) return null;
  const x = new Float32Array(n),
    div = pcm instanceof Int16Array ? 32768 : 1;
  let dc = 0;
  for (let j = 0; j < n; j++) {
    let v = 0;
    for (let k = 0; k < step; k++) v += pcm[first + j * step + k];
    v /= step * div;
    if (!Number.isFinite(v)) return null;
    dc += 0.045 * (v - dc);
    x[j] = v - dc;
  }
  const frames = [],
    hop = Math.round(hz * 0.02);
  for (let i = 0; i + size <= n; i += hop) {
    let e = 0;
    for (let j = i; j < i + size; j++) e += x[j] * x[j];
    const rms = Math.sqrt(e / size);
    const [f0, confidence] = rms > 0.004 ? pitchFrame(x, i, size, hz) : [0, 0];
    frames.push({
      at: (first + (i + size / 2) * step) / rate,
      amp: rms,
      hz: f0,
      confidence: centi(confidence),
    });
  }
  const amps = frames.map((f) => f.amp).sort((a, b) => a - b);
  if (amps.at(-1) < 0.004) return null;
  const level = Math.max(0.012, amps[Math.floor(0.92 * amps.length)]);
  for (const f of frames) f.amp = centi(clamp((f.amp - 0.002) / level));
  return { source: "pcm-v1", frames };
}
// Pitch is relative to this speaker's median, never compared across voices.
export function calibrate(takes) {
  const voiced = takes
    .flatMap(
      (t) =>
        t?.frames.filter((f) => f.hz && f.amp > 0.12).map((f) => f.hz) ?? [],
    )
    .sort((a, b) => a - b);
  const center = voiced[voiced.length >> 1];
  for (const t of takes)
    if (t) {
      t.center = center || 0;
      for (const f of t.frames)
        f.pitch =
          f.hz && center
            ? centi(clamp(12 * Math.log2(f.hz / center), -9, 9) * f.confidence)
            : 0;
    }
  return takes;
}
export function lineTakes(recording, lines, rate) {
  const groups = new Map();
  const tracks = lines.map((line, i) => {
    const a = recording.starts[i],
      b = recording.ends[i];
    if (
      !Number.isFinite(a + b) ||
      a < recording.ends[i - 1] ||
      b > recording.starts[i + 1]
    )
      return null;
    const track = analyzeTake(recording.pcm, rate, a, b);
    const key = line.voiceId || line.who;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(track);
    return track;
  });
  for (const group of groups.values()) calibrate(group);
  return tracks;
}
export function takePeak(s) {
  if (!s.take?.frames?.length || s.retakeWindows?.length) return;
  let best = 0.22,
    at;
  for (const [i, f] of s.take.frames.entries()) {
    if (f.at < s.start || f.at >= s.end || f.amp < 0.16) continue;
    const onset = Math.max(0, f.amp - (s.take.frames[i - 4]?.amp || 0));
    const score =
      f.amp * 0.58 + onset * 0.21 + Math.max(0, f.pitch || 0) * 0.028;
    if (score > best) {
      best = score;
      at = f.at;
    }
  }
  if (at == null) return;
  const word = s.words?.findLast(
    (w) => w.at <= at + 0.03 && w.at >= s.start && w.at < s.end,
  );
  return word && at - word.at < 0.38 ? word.at : at;
}
