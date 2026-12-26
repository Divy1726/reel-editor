// Actor-local, absolute-time clips. Each key stores the frame relative to
// the accent at 30fps followed by gaze, nod, tilt, lean, lid opening,
// left and right brow lift, finger curl. No incremental spring state.
const clips = {
  "Stunned hold": [
    [-7, 0, 0, 0, 0, 0, 0, 0, 0],
    [-5, -0.06, 0, 0, 0, 0.08, 0.04, 0.04, 0.01],
    [-2, -0.065, 0.023, 0.012, 0.015, -0.12, -0.2, -0.13, 0.18],
    [0, -0.06, -0.054, -0.046, -0.074, 0.64, 0.94, 0.83, 0.48],
    [4, -0.042, -0.03, -0.02, -0.041, 0.41, 0.55, 0.54, 0.27],
    [9, -0.034, -0.02, -0.015, -0.038, 0.29, 0.39, 0.38, 0.24],
    [21, -0.034, -0.02, -0.015, -0.037, 0.28, 0.38, 0.35, 0.23],
    [23, 0.018, -0.019, -0.014, -0.034, 0.2, 0.3, 0.23, 0.21],
    [31, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
  "Side eye": [
    [-6, 0, 0, 0, 0, 0, 0, 0, 0],
    [-4, 0.085, 0, 0, 0, -0.12, 0, 0.22, 0.04],
    [0, 0.09, 0.025, -0.084, 0.032, -0.29, -0.32, 0.9, 0.25],
    [6, 0.063, 0.016, -0.058, 0.024, -0.2, -0.24, 0.63, 0.17],
    [16, 0.062, 0.015, -0.055, 0.021, -0.19, -0.21, 0.55, 0.12],
    [19, 0, 0.015, -0.054, 0.02, -0.18, -0.18, 0.42, 0.11],
    [26, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
  "Slow disbelief": [
    [-11, 0, 0, 0, 0, 0, 0, 0, 0],
    [-6, -0.025, 0.011, 0.021, -0.006, -0.23, -0.12, -0.05, 0.06],
    [0, -0.032, -0.012, 0.066, -0.035, -0.34, 0.73, -0.17, 0.08],
    [7, 0.009, -0.018, 0.075, -0.043, -0.31, 0.62, -0.12, 0.13],
    [15, 0.011, 0.019, -0.017, -0.029, -0.19, 0.33, -0.07, 0.16],
    [20, 0.016, 0.01, 0.038, -0.024, -0.17, 0.32, 0, 0.09],
    [34, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};
export const responses = Object.keys(clips);
export function responseAt(name, seconds, gain) {
  const keys = clips[name];
  if (!Array.isArray(keys)) return null;
  const frame = seconds * 30;
  const idx = keys.findIndex((k) => k[0] >= frame);
  const a = keys[Math.max(0, idx - 1)],
    b = keys[Math.max(0, idx)];
  const t = idx < 1 ? 0 : (frame - a[0]) / (b[0] - a[0]);
  const u = t * t * (3 - 2 * t);
  const v = (i) => (a[i] + u * (b[i] - a[i])) * gain;
  return {
    gaze: v(1),
    nod: v(2),
    tilt: v(3),
    lean: v(4),
    wide: Math.max(0, v(5)),
    narrow: Math.max(0, -v(5)),
    browLeft: v(6),
    browRight: v(7),
    curl: v(8),
    palm: 0,
    brow: 0.05 * (v(6) + v(7)),
    blink: 0,
    winkLeft: 0,
    winkRight: 0,
  };
}
