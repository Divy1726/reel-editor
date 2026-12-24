// Reuse a line-opening spelling from the same isolated narrator track.
// Whisper's next-word timestamp can be inside the final vowel. Require a
// quiet seam after the P and before the following word instead of slicing there.
import { slowTYP } from "./typSpeech.js";
import { mono } from "./director.js";
import { rate } from "./reviewVoice.js";
const label = /^t[. -]*y[. -]*p\b[.,!?…:;\s-]*/i;
export function typReference(takes, target, note, retry) {
  if (
    retry ||
    note.voiceChoice ||
    note.voiceMood ||
    note.reading?.trim() ||
    /(?:say|speak|read)(?: instead)?\s*:|\bas\s+["“]|\b(?:slower|faster|speed|slow|fast)\b/i.test(
      note.request.replace(/\bas\s+["“]tee why pee["”]/gi, ""),
    ) ||
    !target.voice ||
    target.who !== "Narrator" ||
    !label.test(target.text) ||
    target.text.replace(label, "").trim()
  )
    return;
  return takes.findLast(
    (t) =>
      t.end <= target.start &&
      t.voice === target.voice &&
      t.version === target.version &&
      t.who === target.who &&
      label.test(t.text) &&
      t.text.replace(label, "").trim() &&
      t.end - t.start <= 20,
  );
}

export function extractSpelling(pcm, points) {
  const p = points?.[2]?.[0],
    boundary = points?.[3]?.[0];
  if (!(p >= 0.14 && boundary > p && boundary < 1.75)) return;
  const hop = rate / 100;
  const energy = [];
  for (let i = 0; i + hop <= pcm.length && i < 2 * rate; i += hop) {
    let sum = 0;
    for (let j = i; j < i + hop; j++) sum += pcm[j] ** 2;
    energy.push(Math.sqrt(sum / hop));
  }
  const peak = Math.max(...energy.slice(0, Math.ceil(boundary * 100)));
  if (peak < 150) return;
  let best,
    cost = Infinity;
  for (
    let i = Math.max(
      37,
      Math.ceil((p + 0.13) * 100),
      Math.floor(boundary * 100) - 10,
    );
    i < Math.min(energy.length - 5, boundary * 100 + 35);
    i++
  ) {
    const quiet = Math.max(...energy.slice(i, i + 5)) / peak;
    if (quiet > 0.085) continue;
    const score = quiet + Math.abs(i / 100 - boundary) * 0.15;
    if (score < cost) {
      best = i;
      cost = score;
    }
  }
  if (best == null) return;
  return pcm.slice(0, (best + 3) * hop);
}

export async function matchSpelling(
  file,
  source,
  target,
  signal,
  settings,
  request,
) {
  const start = Math.round(source.start * rate),
    end = Math.round(source.end * rate);
  const pcm = new Int16Array(
    await file.slice(44 + start * 2, 44 + end * 2).arrayBuffer(),
  );
  const words = [
    "T",
    "Y",
    "P",
    ...source.text.replace(label, "").trim().split(/\s+/),
  ];
  const header = new TextEncoder().encode(
    JSON.stringify({
      language: "en",
      windows: [{ first: 0, start: 0, end: pcm.length / rate, words }],
    }),
  );
  const buffer = new AudioBuffer({
    length: pcm.length,
    sampleRate: rate,
    numberOfChannels: 1,
  });
  buffer.copyToChannel(
    Float32Array.from(pcm, (x) => x / 32768),
    0,
  );
  const packet = new Blob([
    new Uint32Array([header.length]),
    header,
    await mono(buffer),
  ]);
  const rows = await request("align", packet, signal, settings);
  const sample = extractSpelling(pcm, rows[0]?.points);
  const limit = Math.round(target.end * rate) - Math.round(target.start * rate);
  if (sample && sample.length <= limit * 1.15)
    return source.typTempo === 0.82 ? sample : slowTYP(sample, limit);
}
