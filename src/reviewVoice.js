import { parseStory } from "./story.js";
import { speechGroups } from "./speechGroups.js";
import { deliveryFor } from "./delivery.js";
import { pronounce, carefulReading } from "./speechQuality.js";

export const rate = 24000;

// Route voice instructions before visual commands ("wrong pronunciation"
// must not stamp WRONG on the caption, or make "voice glitch" a glitch effect).
export function audioIntent(value) {
  const s = value.normalize("NFKC").toLowerCase();
  const music = /\b(music|bgm|background track|soundtrack)\b/.test(s);
  const speech =
    /\b(voice(?:\s*over)?|narration|dialogue|speech|audio|awaa?z|vocals?)\b/.test(
      s,
    );
  if (
    /^(?:speak|say|read)(?: instead)?\s*:|\b(?:voice|audio) (?:is )?(?:cutting|cut) off\b/.test(
      s,
    )
  )
    return "retake";
  if (speech && /too slow|too fast|speed up|slow down|faster|slower/.test(s))
    return "retake";
  if ((music || speech) && !/\b(sfx|sound effects?)\b/.test(s)) {
    const track = music ? "music" : "voice";
    if (/\b(unmute|restore volume|sound on)\b/.test(s))
      return track + "Restore";
    if (
      /\b(mute|off|silence|hatao?|band|remove)\b/.test(s) &&
      !/glitch|stutter|noise|pause|pronoun|pronunc|wrong|cut off/.test(s)
    )
      return track + "Mute";
    if (/\b(lower|reduce|less|quieter|down|softer|kam|low|decrease)\b/.test(s))
      return track + "Down";
    if (
      /\b(louder|raise|increase|up|badha|badhane|tez)\b/.test(s) &&
      !/speed/.test(s)
    )
      return track + "Up";
  }
  if (
    /\b(pronounc\w*|pronunc\w*|pronounci\w*|enunciat\w*|mispron\w*|retake|re-?record|re-?speak|bol[oa]|bolna)\b|(?:speak|say|read).*?(?:together|clearly|as |word|correct|again)|\bsay\s+["“]|(?:ios|typ|ceo).*(?:sahi|bol|galat|wrong)/.test(
      s,
    ) ||
    (speech &&
      !/\b(sync|resync|timing|sfx|sound effect)\b/.test(s) &&
      /fix|change|glitch|redo|regenerat|generate|stutter|wrong|again|distort|clear|correct|repair|sahi|kharab|galat|th[i e]+k|slow|fast|broken|together|skip/.test(
        s,
      ))
  )
    return "retake";
}

export function takeMap(lines, recording, speed) {
  return lines.map((line, i) => ({
    first: line.first,
    last: line.last,
    who: line.who,
    text: line.text,
    start: recording.starts[i],
    end: recording.ends[i],
    voice: line.voice,
    version: line.version,
    delivery: line.delivery,
    speed,
    parts: line.pieces.map((p) => ({
      original: p.text,
      text: p.spoken,
      pause: p.pause,
    })),
  }));
}

// Older projects kept line starts as timeline anchors.
// Only recover those from a matching, complete script, never from slate OCR.
export function projectTakes(p, asset) {
  if (asset?.takes?.length) return asset.takes;
  if (
    !asset ||
    asset.mixed ||
    !/^(Turbo|Imported) narration\.wav$/i.test(asset.name)
  )
    return [];
  const lines = parseStory(p.script || "").lines;
  const starts = lines.map((_, i) => p.anchors?.[i]);
  if (
    !starts.length ||
    starts.some(
      (s, i) =>
        !Number.isFinite(s) ||
        s < 0 ||
        s >= asset.duration ||
        (i > 0 && s <= starts[i - 1]),
    )
  )
    return [];
  return speechGroups(lines).map((g) => ({
    first: g.first,
    last: g.last,
    who: g.who,
    text: g.text,
    start: starts[g.first],
    end: starts[g.last + 1] ?? asset.duration,
    delivery: deliveryFor(g),
    parts: g.pieces.map(({ text, pause }) => ({ text, pause })),
    legacy: true,
  }));
}

const key = (v) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
export function voiceTargets(p, n, takes) {
  const voice =
    p.clips.find(
      (c) =>
        c.track === "voice" &&
        c.asset === p.voice &&
        c.start <= n.at &&
        n.at < c.end,
    ) || p.clips.find((c) => c.track === "voice" && c.asset === p.voice);
  if (!voice) return [];
  const origin = voice.start - (voice.offset || 0);
  const rows = takes
    .map((t, i) => ({
      ...t,
      index: i,
      at: origin + t.start,
      until: origin + t.end,
    }))
    .filter(
      (t) =>
        t.at >= voice.start - 0.001 &&
        t.until <= voice.end + 0.001 &&
        t.end > t.start,
    );
  if (!rows.length) return [];
  const caption = p.clips.find((c) => c.id === n.target);
  const word = Number.isInteger(n.word)
    ? caption?.text?.split(/\s+/)[n.word]
    : "";
  const token =
    n.request.match(
      /(?:pronounce|say|read)\s+["“]?([\w.-]+)["”]?\s+as\s+["“]/i,
    )?.[1] ||
    n.request.match(
      /\b(?:i[. -]*o[. -]*s|t[. -]*y[. -]*p|c[. -]*e[. -]*o|gpu|cpu|dj|gps)\b/i,
    )?.[0] ||
    n.request.match(
      /(?:pronounce|pronunciation of|say)\s+["“]([^"”]+)["”]/i,
    )?.[1] ||
    word ||
    n.request.match(
      /\b(?:pronounce|mispronounced|pronunciation of)\s+(?!this\b|that\b|the\b|it\b|all\b|correctly\b|properly\b)([a-z0-9']+)\b/i,
    )?.[1] ||
    n.request.match(
      /^(?!fix\b|wrong\b|correct\b|the\b|poor\b|improve\b|change\b|bad\b|voice\b|audio\b|word\b|whole\b|english\b|recheck\b)([a-z0-9']+)\s+pronunciation\b/i,
    )?.[1];
  let matches = rows;
  if (token && key(token)) {
    const wordMatch = new RegExp(
      "\\b" + key(token).split("").join("[. \\-]*") + "\\b",
      "i",
    );
    matches = rows.filter((t) => wordMatch.test(t.text));
    if (!matches.length)
      throw Error(
        "No spoken match for “" +
          token +
          "”. Check the script or choose a different line.",
      );
  }
  if (n.end > n.at)
    return matches.filter((t) => t.at < n.end && t.until > n.at);
  const dist = (t) => Math.max(0, t.at - n.at, n.at - t.until);
  const nearest =
    matches.find((t) => n.at >= t.at && n.at < t.until) ||
    [...matches].sort((a, b) => dist(a) - dist(b))[0];
  if (n.scope === "This reel only") return matches;
  if (n.scope === "Apply to similar scenes")
    return token ? matches : rows.filter((t) => t.who === nearest.who);
  if (!token && dist(nearest) > 0.6 && !caption?.slate) return [];
  return [nearest];
}

export function readingFor(take, n, draft, retry = false) {
  const request = n.request;
  const explicit = request.match(
    /(?:pronounce|say|read)\s+["“]?([\w.-]+)["”]?\s+as\s+["“]([^"”]+)["”]/i,
  );
  const whole =
    n.reading?.trim() ||
    request.match(/(?:say|read|speak)(?: instead)?\s*:\s*(.+)$/i)?.[1];
  const together = /together|one (?:word|go|breath)|continuous|ek saath/i.test(
    request,
  );
  const parts = whole
    ? [{ text: whole, original: take.text, pause: 0 }]
    : take.parts.map((p) => {
        let text = take.legacy ? pronounce(p.text, draft.dictionary) : p.text;
        if (explicit) {
          const raw =
            p.original ||
            (take.legacy
              ? p.text
              : take.parts.length === 1
                ? take.text
                : p.text);
          text = pronounce(
            raw,
            (draft.dictionary || "") + "\n" + explicit[1] + " = " + explicit[2],
          );
        }
        if (!explicit && /\bt[. -]*y[. -]*p\b/i.test(request)) {
          text = text.replace(/\bt[. -]*y[. -]*p\b/gi,
            retry ? "Tee, why, pee" : "tee why pee");
        }
        if (!whole && !explicit && /\bi[. -]*o[. -]*s\b/i.test(take.text)) {
          text = text.replace(
            /\b(?:eye[ ,-]+oh[ ,-]+ess|i[. -]*o[. -]*s)\b/gi,
            pronounce("iOS"),
          );
        }
        return {
          ...p,
          original: p.original || (take.legacy ? p.text : undefined),
          text: retry && !explicit ? carefulReading(text) : text,
        };
      });
  if (together && parts.length > 1)
    return [
      {
        text: parts.map((p) => p.text).join(" "),
        original: take.text,
        pause: 0,
      },
    ];
  return parts;
}

// For a slightly longer take, crossfade matching waveform windows without
// changing pitch. Do not truncate speech or consume the next actor's line.
export function fitTake(samples, size) {
  if (samples.length <= size) return samples;
  return tempoPCM(samples, size);
}

export function tempoPCM(samples, size) {
  const speed = samples.length / size;
  if (speed > 1.3 || speed < 0.75 || size < 2400)
    throw Error(
      "This reading is too long. Shorten the spoken text or try another take.",
    );
  const out = new Int16Array(size);
  const hop = 480;
  out.set(samples.subarray(0, 2 * hop));
  for (let at = hop; at < size; at += hop) {
    const expected = Math.round(at * speed);
    let best = expected,
      score = -Infinity;
    for (let k = expected - 210; k <= expected + 210; k += 2) {
      let xy = 0,
        xx = 1,
        yy = 1;
      for (
        let i = 0;
        i < hop && i + at < size && k + i < samples.length;
        i += 4
      ) {
        const x = samples[k + i],
          y = out[at + i];
        xy += x * y;
        xx += x * x;
        yy += y * y;
      }
      const quality =
        xy / Math.sqrt(xx * yy) - 0.05 * ((k - expected) / 210) ** 2;
      if (quality > score) {
        score = quality;
        best = k;
      }
    }
    for (let i = 0; i < 2 * hop && i + at < size; i++) {
      const a = i < hop ? (1 - Math.cos((Math.PI * i) / hop)) / 2 : 1;
      out[at + i] = Math.round(
        out[at + i] * (1 - a) + (samples[best + i] || 0) * a,
      );
    }
  }
  return out;
}

export function slotPCM(take, pieces) {
  const size = Math.round(take.end * rate) - Math.round(take.start * rate);
  const parts = pieces.flatMap((pcm, i) =>
    i === pieces.length - 1
      ? [pcm]
      : [pcm, new Int16Array(Math.round((take.parts[i].pause || 0) * rate))],
  );
  const audio = new Int16Array(
    parts.reduce((count, part) => count + part.length, 0),
  );
  let at = 0,
    peak = 0;
  for (const part of parts) {
    audio.set(part, at);
    at += part.length;
  }
  for (const v of audio) peak = Math.max(peak, Math.abs(v));
  if (peak < 100 || audio.length < 1200)
    throw Error("The new take was silent. Try again.");
  const fitted = fitTake(audio, size);
  const out = new Int16Array(size);
  out.set(fitted);
  for (let i = 0; i < 120; i++) {
    out[i] *= i / 120;
    out[fitted.length - 1 - i] *= i / 120;
  }
  return out;
}
