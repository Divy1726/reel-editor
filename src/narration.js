import { audio, store } from "./media.js";
import { syncWords } from "./alignVoice.js";
import { localRequest, mono } from "./director.js";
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
  return text
    .replace(/\bTYP\b/g, "Tee Why Pee")
    .replace(/\bT\.\s*Y\.\s*P\./gi, "Tee Why Pee.")
    .replace(
      /\b(\d{1,2}):([0-5]\d)\b/g,
      (_, h, m) =>
        h + (m === "00" ? " o'clock" : +m < 10 ? " oh " + Number(m) : " " + m),
    );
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
// Store just the voice data in the single draft. Dropping the track also
// drops the underlying bytes, even if the source was a large video.
export async function readNarration(file) {
  const buf = await audio
    .decodeAudioData(await file.arrayBuffer())
    .catch(() => {
      throw Error("No readable audio. Use WAV, MP3 or a video with sound.");
    });
  if (!buf.duration || buf.duration > 600)
    throw Error("Choose up to ten minutes of narration.");
  const offline = new OfflineAudioContext(
      1,
      Math.ceil(buf.duration * rate),
      rate,
    ),
    source = offline.createBufferSource();
  source.buffer = buf;
  source.connect(offline.destination);
  source.start();
  const pcm = Int16Array.from(
    (await offline.startRendering()).getChannelData(0),
    (v) => 32767 * Math.max(-1, Math.min(1, v)),
  );
  return { id: id(), name: file.name, pcm: new Blob([pcm]) };
}
export async function narration(d, settings, signal, stage, redo) {
  const story = parseStory(d.script),
    { lines } = story;
  if (!lines.length || lines.length > 80 || d.script.length > 10000)
    throw Error("Use 1–80 spoken lines and up to 10,000 characters.");
  if (d.track) {
    stage("Reading the uploaded soundtrack");
    if (!d.track.pcm) throw Error("Choose the narration again.");
    const pcm = new Int16Array(await d.track.pcm.arrayBuffer());
    return { story, recording: { pcm, duration: pcm.length / rate } };
  }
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
// Reuse one local transcript for the storyboard, captions and the final cut.
let lastTake;
export async function timeStory(story, r, settings, signal, stage) {
  stage("Whisper · matching shots to spoken words");
  const buf = new AudioBuffer({
    numberOfChannels: 1,
    sampleRate: rate,
    length: r.pcm.length,
  });
  buf.copyToChannel(
    Float32Array.from(r.pcm, (x) => x / 32768),
    0,
  );
  const samples = await mono(buf);
  const key =
    (settings?.beam || 4) +
    ":" +
    Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", samples)),
    ).join("-");
  const transcript =
    lastTake?.key === key
      ? lastTake.transcript
      : await localRequest("voice", samples, signal, settings);
  if (!transcript?.words?.length)
    throw Error("No speech detected in this recording.");
  lastTake = { key, transcript };
  const lines = story.lines.map((l, i) => ({
    text: l.text,
    start: r.starts?.[i],
  }));
  const rows = syncWords(lines, transcript.words, r.duration);
  const matched = rows.reduce((n, l) => n + l.found, 0),
    wordCount = lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
  if (!r.starts && matched / wordCount < 0.42)
    throw Error(
      "This recording does not match most of the script. Check the English words or choose the correct track.",
    );
  r.transcript = transcript;
  r.starts ??= rows.map((l, i) => (i ? l.start : 0));
  r.ends ??= rows.map((l) => l.end);
  r.wordTimes = rows.map((l, i) =>
    l.wordStarts.map((off, j) =>
      j
        ? Math.max(r.starts[i], l.start + off * (l.end - l.start))
        : r.starts[i],
    ),
  );
  r.review = rows.flatMap((row, i) => (row.review ? [i + 1] : []));
}
export async function direct(shots, previous, signal, settings, outline) {
  const lines = shots.map((s) => ({
    dialogue: s.text,
    speaker: s.who,
    emotion: s.moodHint,
    direction: s.note || s.direction,
    staging: s.context && [s.context.actor, s.context.place, s.context.act],
  }));
  const { shots: picks } = await localRequest(
    "director",
    JSON.stringify({
      task: "shots",
      lines,
      previous: previous && [previous.actor, previous.place, previous.action],
      outline,
      temperature: 0.12,
    }),
    signal,
    settings,
  );
  if (picks?.length !== shots.length)
    throw Error("Incomplete shots. Retry scene direction.");
  return shots.map((s, i) => (previous = directShot(s, picks[i], previous)));
}
export async function storyboard(d, result, settings, signal, stage) {
  const { story, recording } = result;
  await timeStory(story, recording, settings, signal, stage);
  const duration = hookTime(d, story, recording);
  if (d.mode === "Upload") return { duration, shots: [] };
  const shots = shotsFor(story, recording, duration);
  const available = new Set(d.shots);
  const matches = shots.map((s, i) => {
    const same = (x) =>
      x &&
      (x.locked ||
        (x.version === 2 &&
          x.direction === s.direction &&
          JSON.stringify(x.context) === JSON.stringify(s.context))) &&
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
      story.lines
        .filter((l, i) => recording.starts[i] < duration)
        .map((l) => l.who + ": " + l.text)
        .join("\n")
        .slice(0, 3600),
    );
    shots.splice(i, j - i, ...group);
    i = j;
  }
  return { duration, shots };
}
