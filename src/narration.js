import { callAudio } from "./calls.js";
import { speakerVoice, castDialogue, discussion } from "./speakers.js";
import { hasTYP, speakWithTYP } from "./typSpeech.js";
import { takeMap } from "./reviewVoice.js";
import { speechGroups, restoreCaptions } from "./speechGroups.js";
import { pronounce, verifySpeech, carefulReading } from "./speechQuality.js";
export { pronounce } from "./speechQuality.js";
import { deliveryFor, breathFor, shapeSpeech } from "./delivery.js";
import { briefContext, briefPages } from "./briefReader.js";
import { checkSequence } from "./acting.js";
import { audio, store } from "./media.js";
import { syncWords } from "./alignVoice.js";
import {
  directionBrief,
  compileStory,
  directSequence,
  notesFor,
} from "./directorEngine.js";
import { localRequest, mono } from "./director.js";
import { id } from "./model.js";
import {
  directBeat,
  makePlan,
  planKey,
  planShots,
  useReactionPause,
} from "./scenePlan.js";
import { shotsFor, hookTime, parseStory } from "./story.js";

import { rate, durationError } from "./voiceSample.js";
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
export async function readVoiceSample(file) {
  const buf = await audio.decodeAudioData(await file.arrayBuffer());
  if (buf.duration < 6 || buf.duration > 60)
    throw Error(durationError);
  const ctx = new OfflineAudioContext(1, Math.round(buf.duration * rate), rate),
    src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  return (await ctx.startRendering()).getChannelData(0);
}
export async function speak(lines, voices, signal, settings, bank) {
  return speakWithTYP(lines, (batch) => renderSpeech(batch, voices, signal, settings), bank);
}
async function renderSpeech(lines, voices, signal, settings) {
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
    if (!l.pieces.at(-1).pause)
      pause(i === lines.length - 1 ? 0.35 : gap + breathFor(l.delivery));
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
// A single whole-story read happens before TTS. Reuse it across take and timing edits.
export async function understand(d, story, settings, signal, stage) {
  const key = planKey(d);
  if (d.analysis?.key === key && !!d.analysis.maxThink === !!d.maxThink)
    return d.analysis;
  const brief = d.classicDirection ? d.brief || "" : directionBrief(d);
  const pages = briefPages(brief);
  const lines = story.lines.map((l, i) => [
    i + 1,
    l.who,
    l.hook ? "hook" : l.outro ? "end" : "story",
    l.text,
    ...(l.speakerName ? [l.speakerName] : []),
  ]);
  const read = async (text, sections) =>
    (
      await localRequest(
        "director",
        JSON.stringify({
          task: "brief",
          synopsis: pages.length === 1 || !!sections,
          corrections: d.planEdits,
          brief: text,
          lines,
          sections,
          temperature: 0,
        }),
        signal,
        settings,
      )
    ).plan;
  const results = [];
  for (const [i, page] of pages.entries()) {
    stage(
      pages.length === 1
        ? "Qwen · reading the brief and full story"
        : "Qwen · reading brief section " + (i + 1) + " of " + pages.length,
    );
    results.push(await read(page));
  }
  let plan = results[0];
  if (results.length > 1 || (d.maxThink && plan)) {
    stage("Qwen · reconciling cast, locations and reveal");
    const choices = [
      ...new Set(results.filter(Boolean).map((p) => JSON.stringify(p))),
    ];
    plan =
      (await read(
        briefContext(brief),
        briefContext(choices.join("\n"), "", 1400),
      )) || plan;
  }
  const finalPlan = makePlan(story, d.brief || "", plan, d);
  finalPlan.vibe = d.classicDirection ? "Auto" : d.vibe || "Auto";
  return {
    key,
    ir: d.classicDirection ? undefined : compileStory(d, story, finalPlan),
    plan: finalPlan,
    synopsis: plan?.synopsis || "",
    model: !!plan,
    sections: pages.length,
    maxThink: !!d.maxThink,
  };
}
// Keep the dry takes for timing and retries. Review and export use the same processed track.
export async function narration(d, settings, signal, stage, redo, onTakes) {
  const result = await dryNarration(d, settings, signal, stage, redo, onTakes);
  const {story, recording:r} = result;
  if (!d.track && result.analysis?.ir?.beats?.length) {
    const cutoff = hookTime(d,story,r);
    shapeDynamics(r,result.analysis.ir.beats.map((b,i)=>r.ends[i]<=cutoff ? b : null));
  }
  if (d.mode !== "Upload" && !(d.track && d.mixed) && story.lines.some(l => l.call)) {
    if (!r.transcript) await timeStory(story, r, settings, signal, stage);
    r.pcm = callAudio(r.pcm, story.lines, r.starts, r.ends);
  }
  return result;
}
async function dryNarration(d, settings, signal, stage, redo, onTakes) {
  const story = parseStory(d.script);
  if(d.mode!=="Upload") discussion(story.lines,d);
  if (!story.lines.length || story.lines.length > 80 || d.script.length > 10000)
    throw Error("Use 1–80 spoken lines and up to 10,000 characters.");
  const analysis = await understand(d, story, settings, signal, stage);
  const lines = timedLines(speechGroups(story.lines), d.track || !story.marked || d.mode==="Seconds" ? null : analysis.ir?.beats, d.gap);
  if (d.track) {
    stage("Reading the uploaded soundtrack");
    if (!d.track.pcm) throw Error("Choose the narration again.");
    const pcm = new Int16Array(await d.track.pcm.arrayBuffer());
    return { story, analysis, recording: { pcm, duration: pcm.length / rate } };
  }
  const redoGroup =
    redo == null
      ? undefined
      : lines.findIndex((l) => l.first <= redo && redo <= l.last);
  const cache = new Map((await store("turbo-cache")) || []),
    batch = [],
    checked = new Set(cache.get("checked") || []),
    deepChecked = new Set(cache.get("verified-max-v1") || []),
    used = new Map();
  for (const [index, line] of lines.entries()) {
    const delivery = (line.delivery = deliveryFor(line, analysis.plan));
    const custom = d.readings?.[line.first];
    const override =
      custom?.text === line.text && custom.who === line.who ? custom : null;
    const voice =
        (override?.voice &&
          d.voices.some(
            (v) => v.id === override.voice && v.roles?.includes(line.who),
          )) ||
        override?.voice === "default"
          ? override.voice
          : speakerVoice(d, line),
      profile = d.voices.find((v) => v.id === voice);
    line.voice = voice;
    line.version = profile?.version;
    if (voice !== "default" && !profile)
      throw Error("Select an available voice for " + line.who);
    for (const [part, piece] of line.pieces.entries()) {
      const spoken = (piece.spoken = pronounce(
        override?.parts?.[part]?.trim() || piece.text,
        d.dictionary,
      ).trim());
      if (spoken.length > 10000)
        throw Error("Check pronunciation on line " + (line.first + 1));
      // Keep the three initials together across long-phrase chunk boundaries.
      const words = spoken.match(/\bT Y P\b\S*|\S+/g) || [];
      const chunks = [];
      for (const word of words) {
        if (word.length > 180)
          throw Error("Please shorten the word on line " + (line.first + 1));
        if (!chunks.length || chunks.at(-1).length + word.length > 176)
          chunks.push(word);
        else chunks[chunks.length - 1] += " " + word;
      }
      piece.keys = chunks.map((text, i) => {
        const key = JSON.stringify([
          text,
          voice,
          profile?.version,
          d.speed,
          line.first,
          i,
          delivery,
          ...(d.speed !== 1 || delivery ? ["natural-v2"] : []),
          ...(hasTYP(text) ? ["typ-flow-v1"] : []),
        ]);
        if (!used.has(key)) {
          const request = {
            key,
            text,
            voice,
            speed: d.speed,
            delivery,
            retryText:
              !d.dictionary?.trim() && !override ? carefulReading(text) : text,
          };
          used.set(key, request);
          if (
            !cache.get(key)?.length ||
            redo === "all" ||
            redoGroup === index
          ) {
            checked.delete(key);
            deepChecked.delete(key);
            batch.push(request);
          }
        }
        return key;
      });
    }
  }
  if (lines.flatMap((l) => l.pieces).flatMap((p) => p.keys).length > 240)
    throw Error("Use fewer pauses or shorter dialogue.");
  const save = () =>
    store("turbo-cache", [
      ...[...cache].filter(([k]) => used.has(k)),
      ["checked", [...checked].filter((k) => used.has(k))],
      ["verified-max-v1", [...deepChecked].filter((k) => used.has(k))],
    ]);
  const brandTakes = new Map();
  async function synthesize(requests, output, retry = false) {
    const size = onTakes && !retry ? 6 : 60;
    for (let j = 0; j < requests.length; j += size) {
      const group = requests.slice(j, j + size);
      if (!retry)
        stage(
          "Chatterbox Turbo · recording " +
            (j + 1) +
            (group.length > 1 ? "–" + (j + group.length) : "") +
            " of " +
            requests.length,
        );
      const results = await speak(
        group.map(({ key, retryText, ...l }) => ({
          ...l,
          text: retry ? retryText : l.text,
          retry,
        })),
        d.voices,
        signal,
        settings,
        brandTakes,
      );
      group.forEach((l, i) =>
        output.set(l.key, hasTYP(l.text) ? results[i] : shapeSpeech(results[i], l.delivery)),
      );
      // Save progress on long reels. Candidate audio is only saved after it
      // beats the previous take on the actual words heard.
      signal.throwIfAborted();
      if (!retry) {
        await save();
        if (onTakes) {
          const pending = new Set(
            requests.slice(j + group.length).map((q) => q.key),
          );
          const count = lines.findIndex((l) =>
            l.pieces.some((p) => p.keys.some((k) => pending.has(k))),
          );
          const ready = count < 0 ? lines : lines.slice(0, count);
          if (ready.length)
            {
              const partial=assemble(ready,cache,d.gap);
              if(d.mode!=="Upload") partial.pcm=callAudio(partial.pcm,ready,partial.starts,partial.ends);
              onTakes(partial,ready.length,lines.length);
            }
        }
      }
    }
  }
  await synthesize(batch, cache);
  const recording = await verifySpeech({
    lines,
    clips: cache,
    checked: d.maxThink ? deepChecked : checked,
    maxThink: d.maxThink,
    redo: redo === "all" ? undefined : redoGroup,
    record: async (clips) => {
      const r = assemble(lines, clips, d.gap);
      await timeStory({ lines }, r, settings, signal, stage);
      return r;
    },
    retake: async (keys, output, n, round) => {
      stage(
        (d.maxThink
          ? "Max Think · pass " + round + "/3 · retrying "
          : "Chatterbox Turbo · re-recording ") +
          n +
          (n === 1 ? " unclear take" : " unclear takes"),
      );
      await synthesize(
        keys.map((k) => {
          const q = used.get(k);
          return round === 2 ? { ...q, retryText: q.text } : q;
        }),
        output,
        true,
      );
    },
  });
  if (!recording.transcript.words.length)
    throw Error("No speech detected. Check the voice samples and try again.");
  signal.throwIfAborted();
  if (d.maxThink) for (const k of deepChecked) checked.add(k);
  await save();
  return {
    story,
    recording: {
      ...restoreCaptions(story.lines, lines, recording),
      takes: takeMap(lines, recording, d.speed).map(t =>
        t.parts.some(part => hasTYP(part.text)) ? {...t, typFlow:1} : t),
    },
    analysis,
  };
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
  if (!transcript?.words?.length) {
    if (r.starts) {
      // Give a newly generated silent take one verified retry.
      r.transcript = { words: [] };
      return;
    }
    throw Error("No speech detected in this recording.");
  }
  lastTake = { key, transcript };
  r.audioKey = key;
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
import {lineTakes} from "./performance/take.js";
let lastCues;
async function lipTrack(
  d,
  recording,
  story,
  shots,
  end,
  settings,
  signal,
  stage,
) {
  if (
    !d.mouthReady ||
    !shots.some(
      (s) => (s.who !== "Narrator" || s.score?.presenter) && (!s.focus || s.focus === "Performance"),
    )
  )
    return [];
  const words = story.lines
    .filter((l, i) => recording.starts[i] < end)
    .map((l) => pronounce(l.text, d.dictionary))
    .join(" ");
  const samples=recording.pcm.subarray(0,Math.ceil(end*rate));
  try {
    stage("Rhubarb · timing English mouth shapes");
    const digest=await globalThis.crypto?.subtle?.digest("SHA-256",samples);
    signal.throwIfAborted();
    const key=digest && JSON.stringify([recording.audioKey,words,end,rate,Array.from(new Uint8Array(digest))]);
    if (key && lastCues?.key === key) return lastCues.cues;
    const payload = new Blob([
      JSON.stringify(words) + "\n",
      samples,
    ]);
    const { cues } = await localRequest("mouth", payload, signal, settings);
    if (!cues?.length) return [];
    lastCues = { key, cues };
    return cues;
  } catch (e) {
    signal.throwIfAborted();
    console.warn("Mouth timing unavailable. Using word timing.", e.message);
    return [];
  }
}
export const outlineFor = (story) =>
  story.lines.map((l) => l.who + ": " + l.text).join("\n");
export async function direct(
  shots,
  previous,
  signal,
  settings,
  outline,
  brief = "",
  plan,
  ir,
) {
  const lines = shots.map((s) => ({
    line: s.line + 1,
    dialogue: s.text,
    speaker: s.who,
    emotion: s.moodHint,
    direction:
      briefContext(
        [s.note, s.direction, s.cue, s.timing?.notes, notesFor(ir, s)]
          .filter(Boolean)
          .join(" "),
        s.text,
        680,
      ) || undefined,
    staging: s.context && [s.context.actor, s.context.place, s.context.act],
    hideOther: s.hidden || undefined,
  }));
  const { shots: picks } = await localRequest(
    "director",
    JSON.stringify({
      task: "shots",
      lines,
      previous: previous && [previous.actor, previous.place, previous.action],
      brief: briefContext(brief, shots.map((s) => s.text).join(" ")),
      plan: plan && {
        ...plan,
        cues: undefined,
        timed: undefined,
        delivery: undefined,
        route: undefined,
        vehicles: undefined,
        reveal: plan.reveal + 1,
      },
      outline,
      temperature: 0.12,
    }),
    signal,
    settings,
  );
  if (picks?.length !== shots.length)
    throw Error("Incomplete shots. Retry scene direction.");
  return shots.map(
    (s, i) =>
      (previous = directBeat(
        s,
        picks[i],
        previous,
        plan || makePlan({ lines: shots }, brief),
      )),
  );
}

import {timedLines,scoreShots,shapeDynamics} from "./hookScore.js";
export async function storyboard(d, result, settings, signal, stage, onShots) {
  const { story, recording, analysis } = result;
  if (!recording.transcript)
    await timeStory(story, recording, settings, signal, stage);
  const duration = hookTime(d, story, recording);
  if (d.mode === "Upload") return { duration, shots: [] };
  if (d.look === "Toon" || d.look === "M2D") await refineCartoonWords(story, recording, settings, signal, stage);
  const plan = analysis.plan;
  const shots = useReactionPause(
    planShots(shotsFor(story, recording, duration, plan), plan),
    recording,
    plan,
  );
  const compile = (list) => scoreShots(directSequence(list, analysis.ir, plan), analysis.ir, recording);
  const publish = (i) =>
    onShots?.(
      castDialogue(
        compile(shots.slice(0, i).map((s) => ({ ...s }))),
        story.lines,
        d,
      ),
      shots.length,
    );
  const available = new Set(d.shots);
  const matches = shots.map((s, i) => {
    const same = (x) =>
      x &&
      available.has(x) &&
      !!s.silentReveal === !!x.silentReveal &&
      x.text === s.text &&
      x.who === s.who &&
      (x.locked ||
        (d.analysis?.key === analysis.key &&
          (x.edited ||
            x.regions?.length ||
            !!x.deepDirected === !!d.maxThink) &&
          x.version === 5 &&
          x.moodHint === s.moodHint &&
          x.direction === s.direction &&
          x.revealLine === s.revealLine &&
          JSON.stringify(x.timing) === JSON.stringify(s.timing) &&
          JSON.stringify(x.context) === JSON.stringify(s.context)));
    const old = same(d.shots[i]) ? d.shots[i] : d.shots.find(same);
    available.delete(old);
    return old;
  });
  async function direction() {
    for (let i = 0; i < shots.length;) {
      if (matches[i]) {
        // Older locked drafts can predate the direction pass. Fill absent
        // fields locally so an undefined actor cannot mute the visible lead.
        const shot = { ...matches[i], ...shots[i], metrics: undefined };
        if (!shot.actor || !shot.action) {
          const fallback = directBeat(shot, {}, shots[i - 1], plan);
          shot.actor ||= fallback.actor;
          shot.action ||= fallback.action;
          shot.offscreen = shot.who !== "Narrator" && shot.actor !== "Both" && shot.actor !== shot.who;
        }
        shots[i] = shot;
        i++;
        if (!matches[i]) publish(i);
        continue;
      }
      let j = i + 1;
      while (!matches[j] && j < shots.length && j - i < (onShots ? 6 : 12)) j++;
      stage("Qwen · directing shot " + (i + 1) + " of " + shots.length);
      const group = await direct(
        shots.slice(i, j),
        shots[i - 1],
        signal,
        settings,
        outlineFor(story),
        d.classicDirection ? d.brief : directionBrief(d),
        plan,
        analysis.ir,
      );
      shots.splice(i, j - i, ...group);
      i = j;
      publish(i);
    }
  }
  // Lip timing needs the final recording but does not depend on camera choices.
  const [cues] = await Promise.all([
    lipTrack(d, recording, story, compile(shots), duration, settings, signal, stage),
    direction(),
  ]);
  signal.throwIfAborted();
  const tracks = recording.pcm && shots.some(s=>["Toon","Ink","M2D"].includes(s.look??d.look)) ?
    lineTakes(recording,story.lines.slice(0,Math.max(...shots.map(s=>s.line??0))+1),rate) : [];
  for (const [i, s] of shots.entries()) {
    if (tracks[s.line] && s.performanceLayer!==false) s.take=tracks[s.line];
    else delete s.take;
    if (!s.locked) s.deepDirected = !!d.maxThink;
    s.mouthCues =
      s.who === "Narrator" && !analysis.ir?.beats?.[s.line]?.presenter
        ? []
        : cues.filter(([a,b])=>a<Math.min(s.end,recording.ends[s.line]??s.end)
          && b>Math.max(s.start,recording.starts[s.line]??s.start));
    s.offscreen =
      s.who !== "Narrator" && s.actor !== s.who && s.actor !== "Both";
    s.previousAction =
      i && shots[i - 1].actor === s.actor && shots[i - 1].place === s.place
        ? shots[i - 1].action
        : null;
    s.speechEnd = Math.min(s.end, recording.ends[s.line] || s.end);
  }
  return {
    duration,
    shots: castDialogue(checkSequence(compile(shots)), story.lines, d),
  };
}


async function refineCartoonWords(story, recording, settings, signal, stage) {
  if (!recording.wordTimes?.length || recording.wordSync === "WhisperX") return;
  const lines = story.lines.map(({ text }, i) => ({
    text,
    start: recording.starts[i],
    end: recording.ends[i],
  }));
  try {
    stage("WhisperX - aligning cartoon dialogue");
    const header = new TextEncoder().encode(JSON.stringify({ lines }));
    const size = new DataView(new ArrayBuffer(4));
    size.setUint32(0, header.length, true);
    const buffer = new AudioBuffer({
      numberOfChannels: 1,
      sampleRate: rate,
      length: recording.pcm.length,
    });
    buffer.copyToChannel(
      Float32Array.from(recording.pcm, (x) => x / 32768),
      0,
    );
    const packet = new Blob([size, header, await mono(buffer)]);
    const result = await localRequest("align", packet, signal, {
      ...settings,
      wordSync: true,
    });
    if (result.aligner !== "WhisperX") return;
    let count = 0;
    for (const [i, row] of result.rows.entries()) {
      const old = recording.wordTimes[i];
      if (!row.length || row.length !== old?.length) continue;
      const refined = row.map(([t, score], j) =>
        Number.isFinite(t) &&
        score >= 0.35 &&
        t >= lines[i].start &&
        t < lines[i].end
          ? t
          : old[j],
      );
      if (refined.every((t, j) => !j || t >= refined[j - 1])) {
        recording.wordTimes[i] = refined;
        count++;
      }
    }
    if (count) recording.wordSync = "WhisperX";
  } catch (error) {
    signal.throwIfAborted();
    stage("Using local Whisper word timings");
    console.warn("WhisperX unavailable", error.message);
  }
}
