import { strideTime } from "../gait.js";
const { sin, cos, PI } = Math;
// Analytic forcing allows a render worker to start on any frame.
export function rhythm(s, t) {
  const clock = strideTime(s, t);
  const run = s.action === "Run",
    sprint = s.action === "Sprint";
  const travel = run || sprint || s.action === "Walk";
  const dance = ["Dance", "Couple dance", "Cheer", "DJ"].includes(s.action);
  const period = sprint ? 0.538 : run ? 0.68 : travel ? 1.07 : 1;
  const phase = (2 * PI * clock) / period;
  const sway = dance
    ? sin(phase) * (0.83 + 0.17 * cos(phase * 0.25))
    : travel
      ? -sin(phase)
      : 0.11 * sin(t * 2);
  const pulse = (1 - cos(phase * 2 - 0.6)) * 0.5;
  return { dance, travel, phase, sway, pulse };
}

// Radial mass-spring lattice around the collision envelope. Rebuild the
// recent history on seek so exports and scrubbing don't depend on frame rate.
export function clothMotion(depth) {
  const cols = 16,
    rows = 8,
    count = (rows + 1) * cols;
  const x = new Float32Array(count),
    v = new Float32Array(count);
  const dirs = Array.from({ length: cols }, (_, j) => [
    sin((j * PI) / 8),
    cos((j * PI) / 8),
  ]);
  const dt = 1 / 60;
  return (s, t, bend) => {
    x.fill(0);
    v.fill(0);
    for (let tick = 35; tick >= 0; tick--) {
      const { dance, travel, phase, sway, pulse } = rhythm(s, t - tick * dt);
      const side = sway * (dance ? 4.3 : travel ? 2.8 : 0.65);
      const forward = travel
        ? 1.7 * cos(phase * 2)
        : dance
          ? 1.45 * sin(phase - 0.4)
          : 0;
      for (let i = 1; i <= rows; i++) {
        const h = i / rows;
        for (let j = 0; j < cols; j++) {
          const k = i * cols + j,
            [dx, dz] = dirs[j];
          const links =
            x[i * cols + ((j + 1) % cols)] +
            x[i * cols + ((j + cols - 1) % cols)] +
            x[k - cols] +
            (i === rows ? x[k] : x[k + cols]) -
            4 * x[k];
          const force =
            (side * dx + forward * dz + (dance || travel ? 0.85 * pulse : 0)) *
            h *
            h *
            (1 - 0.88 * bend);
          v[k] +=
            dt * (force + 85 * links - (81 + 24 / depth) * x[k] - 12 * v[k]);
        }
      }
      for (let k = cols; k < count; k++) {
        x[k] += dt * v[k];
        if (x[k] < -0.005) {
          x[k] = -0.005;
          v[k] = Math.max(0, v[k]);
        }
        if (x[k] > 0.042) {
          x[k] = 0.042;
          v[k] = Math.min(0, v[k]);
        }
      }
    }
    return (i, j) => {
      const y = i / 5,
        r = Math.min(7, Math.floor(y)),
        a = j / 4,
        b = Math.floor(a) % cols;
      const sample = (row) =>
        x[row * cols + b] * (1 - (a % 1)) +
        x[row * cols + ((b + 1) % cols)] * (a % 1);
      return sample(r) * (1 - y + r) + sample(r + 1) * (y - r);
    };
  };
}
