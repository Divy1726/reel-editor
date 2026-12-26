import {analyzeTake,calibrate} from "./performance/take.js"
// Keep caption boundaries and spellings intact. Re-time only an unambiguous match.
export function retimeCaption(c, takes = []) {
  if (
    c.track !== "text" ||
    c.locked ||
    c.synthetic ||
    !Number.isInteger(c.scriptIndex)
  )
    return c;
  const take = takes.find(
    (t) =>
      t.first === c.scriptIndex &&
      t.last === t.first &&
      t.at < c.end &&
      t.until > c.start,
  );
  const words = take?.alignment?.words;
  if (!words?.length || c.end <= c.start) return c;
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!c.text || !Number.isFinite(take.at)) return c;
  const tokens = c.text.trim().split(/\s+/);
  if (
    tokens.length !== words.length ||
    !tokens.every((t, i) => clean(t) === clean(words[i].word))
  )
    return c;
  const wordStarts = words.map((w) =>
    Math.min(0.97, Math.max(0, (take.at + w.at - c.start) / (c.end - c.start))),
  );
  return { ...c, wordStarts };
}
// Alignment belongs to the accepted sample slot. All stored times are relative to it.
export async function alignRetake(
  take,
  pcm,
  signal,
  settings,
  stage,
  match,
  request,
) {
  const text = take.parts
    .map((p) => p.text)
    .join(" ")
    .trim();
  const duration = pcm.length / 24000;
  if (!text || !duration) return null;
  const r = { pcm, duration, starts: [0], ends: [duration] };
  let words = [],
    cues = [];
  try {
    await match({ lines: [{ text }] }, r, settings, signal, stage);
    if (r.wordTimes?.[0]?.length && !r.review?.length)
      words = text
        .split(/\s+/)
        .map((word, i) => ({ word, at: r.wordTimes[0][i] }))
        .filter((w) => Number.isFinite(w.at) && w.at >= 0 && w.at < duration);
  } catch (e) {
    signal.throwIfAborted();
    console.warn("Retake word timing unavailable", e.message);
  }
  if (request)
    try {
      stage("Rhubarb · aligning the new take");
      const payload = new Blob([JSON.stringify(text) + "\n", pcm]);
      const result = await request("mouth", payload, signal, settings);
      cues = (result.cues || []).filter(
        ([a, b, v]) => a >= 0 && a < b && a < duration && /^[A-HX]$/.test(v),
      );
    } catch (e) {
      signal.throwIfAborted();
      console.warn("Retake mouth cues unavailable", e.message);
    }
  signal.throwIfAborted();
  const [track]=calibrate([analyzeTake(pcm,24000)])
  return words.length || cues.length ? { words, cues,...(track&&{track}) } : null;
}
export function rebaseRetakes(cut, windows) {
  const fallback = [];
  const start = cut.firstFrame / 30,
    end = cut.lastFrame / 30;
  for (const [a, b, timing] of windows) {
    if (a >= end || b <= start) continue;
    if (!timing?.cues?.length && !timing?.words?.length) {
      fallback.push([a, b]);
      continue;
    }
    if (timing.track || cut.take) {
      const frames=(cut.take?.frames??[]).filter(f=>f.at<a||f.at>=b)
        .concat((timing.track?.frames??[]).map(f=>({...f,at:a+f.at})).filter(f=>f.at<b))
        .sort((x,y)=>x.at-y.at)
      if(frames.length)cut.take={source:"pcm-v1",frames}
      else delete cut.take
    }
    const before = (cut.mouthCues || []).flatMap(([x, y, v]) =>
      [
        [x, Math.min(y, a), v],
        [Math.max(x, b), y, v],
      ].filter(([l, r]) => r > l),
    );
    cut.mouthCues = before
      .concat((timing.cues??[]).map(([x, y, v]) => [a + x, Math.min(b, a + y), v]).filter(([x,y])=>y>x))
      .sort((l, r) => l[0] - r[0]);
    const words = (timing.words??[])
      .map((w) => ({ ...w, at: w.at + a }))
      .filter((w) => w.at >= cut.start && w.at < Math.min(cut.end, b));
    cut.words = (cut.words || [])
      .filter((w) => w.at < a || w.at >= b)
      .concat(words)
      .sort((l, r) => l.at - r.at);
    if (
      cut.directorBeat &&
      cut.directorBeat.stress >= a &&
      cut.directorBeat.stress < b
    ) {
      const word = words.at(-1);
      cut.directorBeat = {
        ...cut.directorBeat,
        word: word?.word || "",
        stress:
          (word?.at ?? (a + b) / 2) +
          (cut.directorBeat.listener ? 0.13 : 0.035),
      };
    }
    cut.speechEnd = Math.min(cut.end, Math.max(cut.speechEnd || 0, b));
  }
  return fallback;
}
