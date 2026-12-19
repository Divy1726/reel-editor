import { align, round, clamp } from "./model.js";

const clean = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
const spokenForm = new Map(
  Object.entries({
    ex: "x",
    why: "y",
    are: "r",
    see: "c",
    you: "u",
    okay: "ok",
    one: "1",
    two: "2",
    three: "3",
    four: "4",
    five: "5",
    six: "6",
    seven: "7",
    eight: "8",
    nine: "9",
    ten: "10",
  }),
);
const score = (a, b) => {
  if (!a || !b) return 0;
  if (a === b) return 4;
  // Common letter names and numeral substitutions in spoken dialogue.
  if (spokenForm.get(a) === b || spokenForm.get(b) === a) return 3;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1)
    return 0;
  // Allow a single spelling change, especially names and plurals.
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + Number(a.length >= b.length)) ===
    b.slice(i + Number(b.length >= a.length))
    ? 2
    : 0;
};
// Weighted, monotone alignment. The transcript supplies positions only.
// Compound words may be tokenized differently by the script and Whisper.
export function matchWords(tokens, words) {
  const a = tokens.map(clean),
    b = words.map((w) => clean(w.text));
  const width = b.length + 1;
  if (width * (a.length + 1) > 12000000)
    throw Error("Use a shorter voiceover or script.");
  const dp = new Float32Array(width * (a.length + 1)),
    back = new Uint8Array(dp.length);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const k = i * width + j;
      let best = dp[k - width],
        dir = 1;
      if (dp[k - 1] > best) {
        best = dp[k - 1];
        dir = 2;
      }
      const weight = score(a[i - 1], b[j - 1]);
      // Prefer the earlier occurrence on ties.
      const value =
        dp[k - width - 1] + weight * (words[j - 1].confidence < 0.25 ? 0.8 : 1);
      if (weight && value > best) {
        best = value;
        dir = 3;
      }
      if (
        i > 1 &&
        a[i - 1] &&
        a[i - 2] &&
        a[i - 2] + a[i - 1] === b[j - 1] &&
        dp[k - 2 * width - 1] + 5 > best
      ) {
        best = dp[k - 2 * width - 1] + 5;
        dir = 4;
      }
      if (
        j > 1 &&
        b[j - 2] &&
        b[j - 1] &&
        b[j - 2] + b[j - 1] === a[i - 1] &&
        dp[k - width - 2] + 5 > best
      ) {
        best = dp[k - width - 2] + 5;
        dir = 5;
      }
      dp[k] = best;
      back[k] = dir;
    }
  }
  const matches = Array(a.length).fill(null);
  for (let i = a.length, j = b.length; i && j;) {
    const dir = back[i * width + j];
    if (dir === 1) {
      i--;
      continue;
    }
    if (dir === 2) {
      j--;
      continue;
    }
    const w = words[--j];
    if (dir === 4) {
      const middle =
        w.start + ((w.end - w.start) * a[i - 2].length) / b[j].length;
      matches[--i] = { ...w, start: middle };
      matches[--i] = { ...w, end: middle };
    } else if (dir === 5) matches[--i] = { ...w, start: words[--j].start };
    else matches[--i] = w;
  }
  return matches;
}

export function syncWords(cues, words, seconds, levels = []) {
  // Explicit timestamps split the problem into independent windows.
  const result = [];
  for (let l = 0, r; l < cues.length; l = r) {
    r = l + 1;
    while (r < cues.length && cues[r].start == null) r++;
    const from = cues[l].start ?? 0,
      until = cues[r]?.start ?? seconds;
    if (!(from >= 0 && until > from && until <= seconds + 0.001))
      throw Error("Check your timestamps against the voiceover.");
    const lines = cues.slice(l, r),
      tokens = lines.map((c) => c.text.trim().split(/\s+/));
    const hits = matchWords(
      tokens.flat(),
      words.filter((w) => w.start >= from - 0.035 && w.start < until - 0.035),
    );
    let cursor = 0;
    const matched = tokens.map((t) => hits.slice(cursor, (cursor += t.length)));
    const floor = Math.min(0.055, (until - from) / (lines.length * 2));
    let prev = -floor;
    const anchored = lines.map((line, i) => {
      const row = matched[i],
        first = row.findIndex(Boolean);
      let start = line.start == null ? null : line.start - from;
      if (start == null && first >= 0) {
        const w = row[first];
        const estimate =
          w.start -
          from -
          first *
            clamp(
              (row.at(-1)?.end - w.start) / (row.length - first) || 0.18,
              0.09,
              0.4,
            );
        start = clamp(
          estimate,
          prev + floor,
          until - from - (lines.length - i) * floor,
        );
      }
      prev = start ?? prev + floor;
      return {
        ...line,
        start,
        end: line.end == null ? undefined : line.end - from,
      };
    });
    const timed = align(
      anchored,
      until - from,
      levels.slice(Math.round(from * 50), Math.round(until * 50)),
    );
    for (const [i, c] of timed.entries()) {
      const start = round(c.start + from),
        end = round(c.end + from),
        span = end - start;
      if (span <= 0)
        throw Error("Lines are too close together. Check your timestamps.");
      const row = matched[i];
      let last = 0;
      const offsets = row.map((w, j) => {
        if (!j) return 0;
        if (!w || w.start >= end || w.start <= start) return null;
        return (last = clamp((w.start - start) / span, last, 0.97));
      });
      // Only fill missing words between known neighbours.
      for (let left = 0, right; left < offsets.length - 1; left = right) {
        right = left + 1;
        while (right < offsets.length && offsets[right] == null) right++;
        const weights = tokens[i]
          .slice(left, right)
          .map((w) => w.length ** 0.62);
        const scale =
          ((offsets[right] ?? 1) - offsets[left]) /
          weights.reduce((a, b) => a + b, 0);
        for (let j = left + 1; j < right; j++)
          offsets[j] = offsets[j - 1] + weights[j - left - 1] * scale;
      }
      const found = row.filter(Boolean).length;
      const review =
        found / row.length < 0.7 ||
        !row[0] ||
        row[0].confidence < 0.35 ||
        Math.abs(row[0].start - start) > 0.45;
      result.push({
        ...c,
        start,
        end,
        wordStarts: offsets,
        found,
        review,
        source:
          lines[i].start != null ? "Pinned" : review ? "Review" : "Whisper",
      });
    }
  }
  return result;
}
export function alignmentWindows(timed) {
  const windows = [];
  for (let first = 0; first < timed.length;) {
    const start = Math.max(0, timed[first].start - 0.6);
    let i = first;
    while (i < timed.length && timed[i].end - start < 28 && i - first < 15) i++;
    if (i === first) {
      first++;
      continue;
    }
    const group = timed.slice(first, i);
    if (group.some((c) => c.review))
      windows.push({
        first,
        start,
        end: group.at(-1).end,
        words: group.flatMap((c) => c.text.trim().split(/\s+/)),
      });
    first = i;
  }
  return windows;
}

export function refine(timed, windows) {
  const next = timed.map((c) => ({ ...c }));
  const points = new Map();
  for (const { first, points: words } of windows) {
    let at = 0;
    for (let i = first; i < next.length && at < words.length; i++) {
      const n = next[i].wordStarts.length;
      const row = words.slice(at, at + n);
      if (next[i].review && row.length === n) points.set(i, row);
      at += n;
    }
  }
  for (const [i, row] of points) {
    const c = next[i],
      prev = next[i - 1];
    // Preserve manual anchors, explicit subtitle gaps and all confident starts.
    if (c.source === "Pinned" || (prev && prev.end !== c.start)) continue;
    const [at, confidence] = row[0] || [];
    if (
      confidence >= 0.15 &&
      at >= 0 &&
      at < c.end - 0.08 &&
      (!prev || at > prev.start + 0.08) &&
      Math.abs(c.start - at) < 1.8
    ) {
      c.start = round(at);
      if (prev) prev.end = c.start;
    }
  }
  return next.map((c, i) => {
    const src = timed[i],
      row = points.get(i);
    if (!row && src.end === c.end) return c;
    let last = 0;
    c.wordStarts = src.wordStarts.map((f, j) => {
      if (!j) return 0;
      const original = src.start + f * (src.end - src.start);
      const [at, confidence] = row?.[j] ?? [];
      const candidate =
        confidence >= 0.12 && at >= c.start && at < c.end ? at : original;
      return (last = clamp(
        (candidate - c.start) / (c.end - c.start),
        last,
        0.97,
      ));
    });
    return c;
  });
}
