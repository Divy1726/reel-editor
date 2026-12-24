export const rate = 24000;
export const durationError =
  "Choose a recording between 6 seconds and 1 minute.";
const frame = rate / 50;
function energies(data) {
  const levels = [];
  for (let start = 0; start < data.length; start += frame) {
    let power = 0;
    const end = Math.min(data.length, start + frame);
    for (let j = start; j < end; j++) power += data[j] * data[j];
    levels.push(Math.sqrt(power / (end - start)));
  }
  return levels;
}
function stats(data) {
  const levels = energies(data);
  const sorted = [...levels].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.1)] || 0;
  const loud = sorted[Math.floor(sorted.length * 0.95)] || 0;
  return { levels, floor, loud };
}
// Only trim edges. Keep breaths and pauses between phrases and pad consonants.
export function bounds(data) {
  const { levels, floor, loud } = stats(data);
  const audible = (x) =>
    x >
    Math.max(
      0.0015,
      Math.min(loud * 0.18, Math.max(floor * 2.5, loud * 0.045)),
    );
  const first = levels.findIndex(audible),
    last = levels.findLastIndex(audible);
  if (first < 0) return [0, data.length];
  const start = Math.max(0, (first - 8) * frame),
    end = Math.min(data.length, (last + 11) * frame);
  // Avoid making a valid recording too short just because trim is automatic.
  const a = Math.max(0, Math.min(start, end - 6 * rate));
  return [a, Math.min(data.length, Math.max(end, a + 6 * rate))];
}
// Gentle rumble removal and downward expansion. Use a short lookahead so
// a quiet gap can be attenuated without gating the next word's attack.
export function reduceNoise(data) {
  const { levels, floor, loud } = stats(data);
  const threshold = Math.max(0.0015, Math.min(loud * 0.24, floor * 3 + 0.001));
  const out = new Float32Array(data.length);
  let gain = 1,
    low = 0;
  const coeff = 1 - Math.exp((-2 * Math.PI * 75) / rate);
  for (let k = 0; k < levels.length; k++) {
    const env = Math.max(levels[k - 1] || 0, levels[k], levels[k + 1] || 0);
    const target = 0.18 + 0.82 * Math.min(1, (env / threshold) ** 2);
    const speed = target > gain ? 0.022 : 0.001;
    for (let j = k * frame; j < Math.min(data.length, (k + 1) * frame); j++) {
      gain += speed * (target - gain);
      low += coeff * (data[j] - low);
      out[j] = (data[j] - low) * gain;
    }
  }
  return out;
}
export function inspectSample(data) {
  let peak = 0,
    clip = 0;
  for (const x of data) {
    const v = Math.abs(x);
    peak = Math.max(peak, v);
    if (v > 0.997) clip++;
  }
  const { levels, loud, floor } = stats(data);
  const active =
    levels.filter((x) => x > Math.max(0.002, loud * 0.12)).length / 50;
  const duration = data.length / rate;
  const error =
    duration < 6 || duration > 60
      ? durationError
      : !Number.isFinite(peak) || peak < 0.02 || active < duration * 0.035
        ? "Too quiet. Record one speaker close to the microphone."
        : clip > data.length * 0.01
          ? "The sample is clipped. Try a lower recording level."
          : "";
  const note =
    active < 3
      ? "Very little speech detected. Try a longer take."
      : floor > 0.013 && floor > loud * 0.35
        ? "Steady sound detected. Check for background noise or music."
        : "";
  return { peak, duration, error, note };
}
export function profilePCM(data, peak) {
  return Int16Array.from(data, (x) => Math.round((x * 28500) / peak));
}
