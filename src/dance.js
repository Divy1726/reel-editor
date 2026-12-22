// Deterministic 120 BPM choreography on the absolute hook clock. The two
// neighbouring phrases overlap, so a seek and a continuous take match.
export function dancePose(index, time) {
  const phase = index * 0.917;
  const beat =
    time * 2 +
    0.082 * Math.sin(phase + time * 0.83) +
    0.11 * Math.cos(index * 8.1);
  const cycle = beat * Math.PI + phase * 0.42;
  const side = index % 2 ? 1 : -1;
  const length = [8, 6, 12, 10, 8][index % 5];
  const section = (beat + index * 1.76) / length;
  const n = Math.floor(section);
  const f = Math.min(1, ((section - n) * length) / 1.3);
  const mix = f * f * (3 - 2 * f);
  const weight = Math.sin(cycle * 0.5 + phase);
  const pace = Math.sin(cycle);
  const shift = 0.114 * weight + 0.043 * Math.sin(time * 1.31 + phase);
  const dip =
    0.063 * Math.cos(2 * cycle + 0.1) + 0.028 * Math.sin(time * 0.91 + phase);
  const swivel = 0.215 * Math.sin(cycle * 0.5 + phase + 0.9);
  function arm(q, id) {
    const mode =
      (Math.floor((0.5 + 0.5 * Math.sin(id * 17.57 + index * 49.317)) * 6) +
        id +
        index * 2 +
        90) %
      6;
    const wave = Math.sin(cycle + q * 0.32 + phase);
    const single = q === side;
    // fist pump, low step-touch, overhead sway, two-step, clap, shoulder bounce
    switch (mode) {
      case 0:
        return single
          ? [2.18 + 0.61 * pace, 2.83 + 0.19 * pace]
          : [0.33, 0.86 + 0.23 * wave];
      case 1:
        return [0.33 + 0.22 * wave, 1.21 + 0.54 * wave];
      case 2:
        return [2.61 + q * 0.34 * weight, 3.13 + q * 0.38 * weight];
      case 3:
        return [0.86 + q * 0.46 * pace, 1.55 + q * 0.63 * pace];
      case 4:
        return [0.13 + 0.22 * (1 + pace), -1.04 + 0.49 * (1 + pace)];
      default:
        return single
          ? [0.65 + 0.34 * wave, 2.41 + 0.24 * weight]
          : [0.29, 1.24 + 0.34 * wave];
    }
  }
  const limbs = [-1, 1].map((q) => {
    const [shoulder, elbow] = arm(q, n - 1),
      [nextS, nextE] = arm(q, n);
    const lift = Math.max(0, -q * weight) ** 3;
    return {
      q,
      upper: q * (shoulder + (nextS - shoulder) * mix),
      lower: q * (elbow + (nextE - elbow) * mix),
      lift,
      step: lift * (0.087 * q + 0.124 * pace),
    };
  });
  return { shift, dip, swivel, limbs };
}
