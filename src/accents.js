// Original, seekable foley. No samples, network or live random numbers.
export const accents = [
  "Radar",
  "Servo",
  "Confirm",
  "Error",
  "Switch",
  "Whip",
  "Heartbeat",
  "Sparkle",
  "Impact",
  "Rewind",
];
export function accentFor(s) {
  const line = s.text || "";
  if (s.place === "Lab") {
    if (/\b(lidar|scan|scans|radar|sensors)\b/i.test(line)) return "Radar";
    if (/\b(robot|rover|motor|mechanism)\b/i.test(line)) return "Servo";
    if (/\b(simulation|programming|software)\b/i.test(line)) return "Switch";
  }
  if (s.lens === "Reveal") return "Whip";
  if (
    s.action === "Freeze" &&
    ["Nervous", "Shocked", "Scared"].includes(s.mood)
  )
    return "Heartbeat";
  if (s.action === "Jump") return "Impact";
  return "None";
}
export function accentBuffer(name, rate) {
  const data = new Float32Array(Math.ceil(rate * 1.2));
  let seed = 57,
    low = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    seed = (seed * 16807) % 2147483647;
    const noise = seed / 1073741824 - 1;
    low += 0.09 * (noise - low);
    const pulse = (at, len, f, hz = f, grain = 0) => {
      const x = t - at;
      if (x < 0 || x >= len) return 0;
      const u = x / len;
      return (
        Math.min(1, 500 * x) *
        (1 - u) ** 3 *
        (Math.sin(Math.PI * 2 * x * (f + ((hz - f) * u) / 2)) + noise * grain)
      );
    };
    const bell = (at, hz) =>
      pulse(at, 0.58, hz) + 0.21 * pulse(at, 0.3, hz * 2.01);
    let value = 0;
    switch (name) {
      case "Radar":
        value =
          0.65 * bell(0, 1080) +
          0.26 * bell(0.26, 1080) +
          0.12 * bell(0.52, 1080);
        break;
      case "Servo":
        value =
          0.34 * pulse(0, 0.35, 215, 790, 0.35) +
          0.28 * pulse(0.21, 0.24, 590, 218, 0.3) +
          0.54 * pulse(0.37, 0.11, 220, 85, 0.66);
        break;
      case "Switch":
        value =
          pulse(0, 0.043, 910, 248, 0.74) +
          0.54 * pulse(0.045, 0.068, 322, 134, 0.3);
        break;
      case "Confirm":
        value = 0.65 * bell(0, 660) + 0.7 * bell(0.105, 990);
        break;
      case "Error":
        value =
          0.65 * pulse(0, 0.32, 305, 245) + 0.67 * pulse(0.17, 0.39, 223, 135);
        break;
      case "Heartbeat":
        value =
          pulse(0.01, 0.23, 96, 41) +
          0.71 * pulse(0.18, 0.24, 79, 50) +
          0.55 * pulse(0.75, 0.26, 96, 41) +
          0.38 * pulse(0.92, 0.24, 79, 50);
        break;
      case "Sparkle":
        value =
          0.47 *
          (bell(0, 988) +
            bell(0.062, 1480) +
            bell(0.148, 1976) +
            bell(0.28, 2489));
        break;
      case "Impact":
        value =
          pulse(0, 0.62, 89, 22) +
          0.52 * pulse(0, 0.106, 215, 86, 0.94) +
          0.15 * pulse(0.028, 0.38, 380, 88);
        break;
      case "Whip":
        value =
          Math.exp(-(((t - 0.124) / 0.074) ** 2)) * (2 * low + 0.28 * noise) +
          0.46 * pulse(0.08, 0.26, 455, 49);
        break;
      case "Rewind":
        value =
          0.53 * pulse(0, 0.63, 245, 1710, 0.26) +
          0.4 * pulse(0.052, 0.5, 370, 1930, 0.18);
        break;
    }
    data[i] = 0.145 * Math.tanh(value);
  }
  return data;
}
export function playAccent(
  ctx,
  bus,
  sources,
  bank,
  name,
  when,
  level,
  seek,
  now,
  end,
  sample,
) {
  if (!sample && !bank.has(name)) {
    const samples = accentBuffer(name, ctx.sampleRate);
    const b = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    b.copyToChannel(samples, 0);
    bank.set(name, b);
  }
  const buffer = sample ?? bank.get(name),
    start = Math.max(when, seek),
    span = Math.min(end, when + buffer.duration) - start;
  if (span <= 0 || level <= 0) return;
  const node = ctx.createBufferSource(),
    amp = ctx.createGain(),
    at = now + start - seek;
  node.buffer = buffer;
  node.connect(amp).connect(bus);
  amp.gain.setValueAtTime(level, at);
  amp.gain.setValueAtTime(level, at + span * 0.9);
  amp.gain.linearRampToValueAtTime(0, at + span);
  node.start(at, start - when, span);
  sources.push(node);
}
