import { audio, store } from "./media.js";
import { localRequest } from "./director.js";
import { id } from "./model.js";
import { directShot, shotsFor, hookTime, parseStory } from "./story.js";

const rate = 24000;
function encode(samples) {
  const bytes = new Uint8Array(
    samples.buffer,
    samples.byteOffset,
    samples.byteLength,
  );
  let str = "";
  for (let i = 0; i < bytes.length; i += 8192)
    str += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(str);
}
function decode(str) {
  return new Int16Array(
    Uint8Array.from(atob(str), (c) => c.charCodeAt(0)).buffer,
  );
}
export function wav(pcm) {
  const raw = new ArrayBuffer(44),
    view = new DataView(raw);
  const str = (i, s) =>
    [...s].forEach((c, j) => view.setUint8(i + j, c.charCodeAt(0)));
  str(0, "RIFF");
  view.setUint32(4, 36 + pcm.byteLength, true);
  str(8, "WAVEfmt ");
  for (const [i, n] of [
    [16, 16],
    [20, 1],
    [22, 1],
    [24, rate],
    [28, rate * 2],
    [32, 2],
    [34, 16],
    [40, pcm.byteLength],
  ])
    view.setUint32(i, n, true);
  str(36, "data");
  return new File([raw, pcm], "Turbo narration.wav", { type: "audio/wav" });
}
export async function voiceSample(file) {
  const buf = await audio.decodeAudioData(await file.arrayBuffer());
  if (buf.duration < 6 || buf.duration > 30)
    throw Error("Choose a 6–30 second recording. Aim for 10–20 seconds.");
  const ctx = new OfflineAudioContext(1, Math.round(buf.duration * rate), rate),
    src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  const data = (await ctx.startRendering()).getChannelData(0);
  let peak = 0,
    clip = 0,
    speech = 0;
  for (const x of data) {
    const a = Math.abs(x);
    peak = Math.max(peak, a);
    if (a > 0.997) clip++;
    if (a > 0.02 * peak && a > 0.002) speech++;
  }
  if (peak < 0.02 || speech < data.length * 0.035)
    throw Error("Too quiet. Record one speaker close to the microphone.");
  if (clip > data.length * 0.01)
    throw Error("The sample is clipped. Try a lower recording level.");
  return {
    pcm: Int16Array.from(data, (x) => (x * 28500) / peak),
    version: id(),
    duration: buf.duration,
  };
}
export async function speak(lines, voices, signal, settings) {
  const refs = [...new Set(lines.map((l) => l.voice))]
    .map((k) => voices.find((v) => v.id === k))
    .filter(Boolean);
  const body = JSON.stringify({
    voices: refs.map((v) => encode(v.pcm)),
    lines: lines.map((l) => ({
      ...l,
      voice: refs.findIndex((v) => v.id === l.voice) + 1,
    })),
  });
  const response = await localRequest("speech", body, signal, settings);
  if (response.lines?.length !== lines.length)
    throw Error("Incomplete narration. Try generating again.");
  return response.lines.map(decode);
}
export function pronounce(text, dictionary) {
  for (const rule of dictionary.split("\n")) {
    const [key, value] = rule.split("=").map((s) => s.trim());
    if (key && value)
      text = text.replace(
        new RegExp(
          "(?<!\\w)" + key.replace(/[.*+?^$()|[\]\\]/g, "\\$&") + "(?!\\w)",
          "gi",
        ),
        () => value,
      );
  }
  return text;
}
export function assemble(lines, cache, gap) {
  let count = 0;
  const starts = [],
    ends = [],
    parts = [];
  const pause = (seconds) => {
    count += Math.round(rate * seconds);
  };
  lines.forEach((l, i) => {
    pause(l.lead || 0);
    starts.push(count / rate);
    for (const p of l.pieces) {
      for (const k of p.keys) {
        const clip = cache.get(k);
        parts.push([count, clip]);
        count += clip.length;
      }
      ends[i] = count / rate;
      pause(p.pause);
    }
    if (!l.pieces.at(-1).pause) pause(i === lines.length - 1 ? 0.35 : gap);
  });
  if (count > 600 * rate) throw Error("Keep the reel under ten minutes.");
  const pcm = new Int16Array(count);
  for (const [offset, samples] of parts) pcm.set(samples, offset);
  return { starts, ends, duration: count / rate, pcm };
}
export async function narration(d, settings, signal, stage, redo) {
  const story = parseStory(d.script),
    { lines } = story;
  if (!lines.length || lines.length > 80 || d.script.length > 10000)
    throw Error("Use 1–80 spoken lines and up to 10,000 characters.");
  const cache = new Map((await store("turbo-cache")) || []),
    batch = [],
    used = new Set();
  for (const [index, line] of lines.entries()) {
    const voice = d.map[line.who],
      profile = d.voices.find((v) => v.id === voice);
    if (voice !== "default" && !profile)
      throw Error("Select an available voice for " + line.who);
    for (const piece of line.pieces) {
      const spoken = pronounce(piece.text, d.dictionary).trim();
      if (spoken.length > 10000)
        throw Error("Check pronunciation on line " + (index + 1));
      const words = spoken.split(/\s+/);
      const chunks = [];
      for (const word of words) {
        if (word.length > 180)
          throw Error("Please shorten the word on line " + (index + 1));
        if (!chunks.length || chunks.at(-1).length + word.length > 176)
          chunks.push(word);
        else chunks[chunks.length - 1] += " " + word;
      }
      piece.keys = chunks.map((text, i) => {
        const key = JSON.stringify([text, profile?.version, d.speed, index, i]);
        if (!used.has(key) && (!cache.has(key) || redo === index))
          batch.push({ key, text, voice, speed: d.speed });
        used.add(key);
        return key;
      });
    }
  }
  if (lines.flatMap((l) => l.pieces).flatMap((p) => p.keys).length > 240)
    throw Error("Use fewer pauses or shorter dialogue.");
  for (let j = 0; j < batch.length; j += 60) {
    const group = batch.slice(j, j + 60);
    stage(
      "Chatterbox Turbo · recording " +
        (j + 1) +
        (group.length > 1 ? "–" + (j + group.length) : "") +
        " of " +
        batch.length,
    );
    const results = await speak(
      group.map(({ key, ...l }) => l),
      d.voices,
      signal,
      settings,
    );
    group.forEach((l, i) => cache.set(l.key, results[i]));
    await store(
      "turbo-cache",
      [...cache].filter(([k]) => used.has(k)),
    );
  }
  const recording = assemble(lines, cache, d.gap);
  return { story, recording };
}
export async function direct(shots, previous, signal, settings) {
  const lines = shots.map((s) => ({
    dialogue: s.text,
    speaker: s.who,
    emotion: s.moodHint,
    direction: s.note,
  }));
  const { shots: picks } = await localRequest(
    "director",
    JSON.stringify({ task: "shots", lines, previous, temperature: 0.35 }),
    signal,
    settings,
  );
  if (picks?.length !== shots.length)
    throw Error("Incomplete shots. Retry scene direction.");
  return shots.map((s, i) => (previous = directShot(s, picks[i], previous)));
}
export async function storyboard(d, result, settings, signal, stage) {
  const { story, recording } = result;
  const duration = hookTime(d, story, recording);
  if (d.mode === "Upload") return { duration, shots: [] };
  const shots = shotsFor(story, recording, duration);
  const available = new Set(d.shots);
  const matches = shots.map((s, i) => {
    const same = (x) =>
      available.has(x) &&
      x.text === s.text &&
      x.who === s.who &&
      x.moodHint === s.moodHint;
    const existing = same(d.shots[i]) ? d.shots[i] : d.shots.find(same);
    available.delete(existing);
    return existing;
  });
  for (let i = 0; i < shots.length;) {
    if (matches[i]) {
      shots[i] = { ...matches[i], ...shots[i] };
      i++;
      continue;
    }
    let j = i + 1;
    while (!matches[j] && j < shots.length && j - i < 12) j++;
    stage("Qwen · directing shot " + (i + 1) + " of " + shots.length);
    const group = await direct(
      shots.slice(i, j),
      shots[i - 1],
      signal,
      settings,
    );
    shots.splice(i, j - i, ...group);
    i = j;
  }
  return { duration, shots };
}
