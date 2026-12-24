import { ambienceFor, worldInfo } from "./worldCatalog.js";

// Six seconds loop seamlessly at 120 bpm. Use the original reel clock for both
// preview and offline rendering, including a mid-shot seek or trimmed opening.
const rate = 16000,
  duration = 6,
  cycle = 2 * Math.PI;
const loops = new Map();
function synth(kind) {
  if (loops.has(kind)) return loops.get(kind);
  const data = new Float32Array(rate * duration);
  let seed = 7741,
    low = 0,
    mid = 0,
    rumble = 0,
    last = 0;
  const sin = Math.sin;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 16807) % 2147483647;
    const noise = seed / 1073741824 - 1,
      t = i / rate,
      phase = (t * cycle) / duration;
    low += 0.041 * (noise - low);
    mid += 0.29 * (noise - mid);
    rumble += 0.008 * (low - rumble);
    const sand = mid - low,
      breeze = 0.64 + 0.19 * sin(phase * 2) + 0.17 * sin(phase * 5);
    let value = 0;
    switch (kind) {
      case "Laughter": {
        // Three distant voices in separate bursts. Breath and pitch decay
        // independently so they do not form a unison electronic trill.
        for (const [at, hz, period] of [
          [0.296, 207, 0.157],
          [0.535, 161, 0.192],
          [3.777, 245, 0.149],
        ]) {
          const dt = t - at;
          if (dt < 0 || dt >= 4 * period) continue;
          const u = (dt % period) / period;
          const phase =
            cycle *
            hz *
            (dt % period) *
            (1.14 - 0.17 * u - 0.024 * Math.floor(dt / period));
          const breath =
            Math.sin(u * Math.PI) ** 2 * (1 - 0.18 * Math.floor(dt / period));
          value +=
            breath *
            (0.015 * sin(phase) +
              0.012 * sin(phase * 2) +
              0.012 * sin(phase * 3) +
              0.033 * sand);
        }
        break;
      }
      case "Club": {
        const beat = t % 0.5;
        const kick =
          sin(cycle * (48 * beat + 2.1 * (1 - Math.exp(-39 * beat)))) *
          Math.exp(-beat * 15);
        const bass =
          sin(cycle * [55, 55, 65.41, 49, 55, 73.42][Math.floor(t)] * beat) *
          Math.sin(beat * cycle) ** 2;
        const hat = sand * Math.exp(-((t + 0.25) % 0.5) * 37);
        // Syncopated pluck and soft upper harmonics keep the beat audible
        // on phone speakers, where the deep kick alone tends to disappear.
        const chord = [220, 261.63, 329.63, 246.94, 293.66, 196][Math.floor(t)];
        const off = (t + 0.25) % 0.5;
        const keys =
          (sin(cycle * chord * off) + 0.48 * sin(cycle * 1.5 * chord * off)) *
          Math.exp(-off * 10) *
          Math.min(1, off * 120);
        value = 0.113 * kick + 0.043 * bass + 0.084 * hat + 0.028 * keys;
        break;
      }
      case "Water":
      case "Surf":
      case "River": {
        const wave =
          kind === "River"
            ? 0.66
            : kind === "Water"
              ? 0.49 + 0.17 * sin(phase * 5)
              : 0.6 + 0.31 * sin(phase * 2) + 0.086 * sin(phase * 6);
        value =
          (low * 0.245 + sand * 0.076) * wave +
          0.0021 * sin(cycle * (421 + sin(phase * 5)) * t);
        break;
      }
      case "Rain":
        value = (noise - mid) * 0.026 + mid * 0.044 + 0.047 * low;
        break;
      case "Traffic":
        value =
          rumble * 0.38 +
          breeze * (low * 0.139 + 0.046 * sand) +
          0.007 * sin(cycle * 82 * t + 15 * sin(phase));
        break;
      case "Train":
        value =
          rumble * 0.32 +
          low * 0.116 +
          0.207 * sand * Math.exp(-(t % 0.375) * 51) +
          0.009 * sin(cycle * 146 * t);
        break;
      case "Idle":
        value =
          0.021 * sin(cycle * 37 * t + 1.15 * sin(2 * phase)) +
          0.009 * sin(cycle * 74 * t) +
          0.059 * low;
        break;
      case "Engine":
        value =
          0.016 * sin(cycle * 57 * t + 8 * sin(phase * 3)) +
          0.008 * sin(cycle * 116 * t + 16 * sin(phase * 3)) +
          0.1 * low;
        break;
      case "Birds": {
        const hop = t % 1.5,
          chirp = hop % 0.219;
        value = low * 0.087 * breeze;
        if (hop < 0.438)
          value +=
            0.009 *
            sin(
              cycle * (1980 * chirp + 1600 * chirp * chirp) +
                sin(chirp * 72) * 6,
            ) *
            Math.sin((Math.PI * chirp) / 0.219) ** 2;
        break;
      }
      case "Crackle":
        last = seed % 997 === 0 ? 0.153 : 0.942 * last;
        value = noise * last + 0.166 * low;
        break;
      case "Murmur":
      case "Crowd": {
        const gain = kind === "Crowd" ? 1 : 0.53;
        value = gain * breeze * (0.18 * low + 0.066 * sand);
        for (let j = 1; j <= 6; j++)
          value +=
            gain *
            0.0036 *
            sin(phase * (741 + 173 * j) + 14 * sin(phase * (7 + j))) *
            sin(phase * (3 + j));
        break;
      }
      default:
        value = rumble * 0.344 + breeze * (low * 0.092 + sand * 0.011);
    }
    data[i] = value * Math.min(1, t * 230, (duration - t) * 230);
  }
  loops.set(kind, data);
  return data;
}
export function soundLayers(event) {
  if (event.ambience === "Off") return [];
  const layers = new Set([ambienceFor(event)]);
  if (event.action === "Idle car") {
    layers.delete("Engine");
    layers.add("Idle");
  }
  if (event.action === "Drive") layers.add("Engine");
  if (event.action === "Parked car" || event.action === "Sit on hood")
    layers.delete("Engine");
  const crowd =
    event.crowd && event.crowd !== "Auto"
      ? event.crowd
      : worldInfo(event.place)?.crowd;
  if (event.weather === "Rain") layers.add("Rain");
  if (crowd === "Party" || event.party) layers.add("Club");
  if (event.laughter && crowd !== "Off") layers.add("Laughter");
  if (crowd === "Busy" || crowd === "Party") layers.add("Murmur");
  if (crowd === "Off")
    for (const key of ["Crowd", "Murmur"]) layers.delete(key);
  layers.delete("Quiet");
  return [...layers];
}
export function soundRegions(p, opening, t) {
  const regions = [],
    prev = new Map();
  const origin = opening.start - (opening.offset || 0);
  for (const ev of p.sceneSounds || []) {
    const from = Math.max(t, opening.start, origin + ev.start);
    const to = Math.min(
      opening.end,
      origin + (ev.quietFrom ?? ev.end),
      origin + (ev.holdReaction ? (ev.speechEnd ?? ev.end) : ev.end),
    );
    if (!(to > from)) continue;
    const gain=Number.isFinite(ev.ambienceLevel)?Math.min(1.5,Math.max(0,ev.ambienceLevel)):1;
    if(!gain)continue;
    for (const kind of soundLayers(ev)) {
      const last = prev.get(kind);
      if (last && (last.gain??1)===gain && last.lift === ev.lift && from - last.to < 0.045) {
        last.to = Math.max(to, last.to);
        continue;
      }
      const region = { kind, from, to, offset: (from - origin) % duration };
      if(gain!==1)region.gain=gain;
      if (ev.lift) region.lift = true;
      prev.set(kind, region);
      regions.push(region);
    }
  }
  return regions;
}
export function atmosphere(p, opening, ctx, t, sources, bus, now, level) {
  const buffers = new Map();
  for (const { kind, from, to, offset, lift,gain:factor=1 } of soundRegions(p, opening, t)) {
    if (!buffers.has(kind)) {
      const data = synth(kind),
        buffer = ctx.createBuffer(1, data.length, rate);
      buffer.copyToChannel(data, 0);
      buffers.set(kind, buffer);
    }
    const node = ctx.createBufferSource(),
      amp = ctx.createGain();
    node.buffer = buffers.get(kind);
    node.loop = true;
    const start = now + from - t,
      end = now + to - t,
      fade = Math.min(0.075, (end - start) * 0.3);
    const gain =
      level *factor* (kind === "Club" && p.bed ? 0.34 : 0.79) * (lift ? 2.18 : 1);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + fade);
    amp.gain.setValueAtTime(gain, end - fade);
    amp.gain.linearRampToValueAtTime(0, end);
    node.connect(amp).connect(bus);
    node.start(start, offset);
    node.stop(end);
    sources.push(node);
  }
}
