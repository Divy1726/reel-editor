// 20 ms RMS windows. A quiet gap is a cue boundary candidate, not a transcript.
const hz = 50;
export function scanVoice(levels, seconds) {
  const sorted = Array.from(levels).sort((a, b) => a - b);
  const peak = sorted.at(-1) || 0;
  if (peak < 1e-6) return { pauses: [], first: 0, last: seconds, silent: true };
  const high = sorted[Math.floor(sorted.length * 0.9)] || peak;
  const low = sorted[Math.floor(sorted.length * 0.1)];
  const threshold = Math.max(high * 0.042, Math.min(high * 0.24, low * 2.4));
  const spans = [];
  let begin = -1;
  for (let i = 0; i <= levels.length; i++) {
    if (levels[i] > threshold) {
      if (begin < 0) begin = i;
    } else if (begin >= 0) {
      const prev = spans.at(-1);
      if (prev && begin - prev.end < 7) prev.end = i;
      else if (i - begin >= 3) spans.push({ start: begin, end: i });
      begin = -1;
    }
  }
  if (!spans.length)
    return { pauses: [], first: 0, last: seconds, silent: true };
  const pauses = spans
    .slice(1)
    .map((s, i) => ({ from: spans[i].end / hz, to: s.start / hz }));
  return {
    pauses,
    first: spans[0].start / hz,
    last: Math.min(seconds, spans.at(-1).end / hz),
    silent: false,
  };
}

function weight(cue) {
  return cue.text
    .trim()
    .split(/\s+/)
    .reduce(
      (n, w) => n + Math.max(1, w.replace(/[^\p{L}\p{N}]/gu, "").length) ** 0.6,
      0,
    );
}

// Match the entire sequence in order, so two neighboring lines can't both
// claim the same pause. Unmatched lines get a cut based on active audio time.
function matchSection(cues, start, end, scan) {
  const n = cues.length;
  const lo = Math.max(start, scan.first),
    hi = Math.min(end, scan.last);
  if (n < 2 || hi <= lo) return;
  const gaps = scan.pauses.filter((g) => g.from >= lo && g.to < hi);
  const active = hi - lo - gaps.reduce((sum, g) => sum + g.to - g.from, 0);
  if (active < 0.04 * n) return;
  // A recording with one distinct phrase per line can follow its real
  // onsets even if two phrases are read at very different speeds.
  if (
    gaps.length === n - 1 &&
    gaps.every((g) => g.to - g.from >= 0.18 - 1e-6)
  ) {
    for (let i = 1; i < n; i++) {
      cues[i].start = gaps[i - 1].to;
      cues[i].source = "Pause";
    }
    return;
  }
  const weights = cues.map(weight);
  const total = weights.reduce((a, b) => a + b, 0);
  let used = 0,
    skipped = 0,
    gap = 0;
  const breaks = gaps.map((g) => {
    const point = { ...g, position: g.from - lo - skipped };
    skipped += g.to - g.from;
    return point;
  });
  const minSpan = Math.min(0.15, (active / n) * 0.24);
  let previous = [{ time: start, score: 0 }];
  const tolerance = Math.max(0.34, Math.min(1.65, (active / n) * 0.68));
  skipped = 0;
  for (let i = 1; i < n; i++) {
    used += weights[i - 1];
    const target = (active * used) / total;
    while (gap < breaks.length && breaks[gap].position <= target) {
      skipped += breaks[gap].to - breaks[gap].from;
      gap++;
    }
    const options = [
      { time: lo + target + skipped, cost: 1, source: "Estimate" },
    ];
    const expected = cues[i - 1].pause;
    for (const b of breaks) {
      const dist = Math.abs(b.position - target);
      if (dist > tolerance) continue;
      const duration = b.to - b.from;
      const cost =
        (dist / tolerance) ** 2 +
        (expected
          ? Math.abs(expected - duration) * 0.34
          : Math.max(0, 0.32 - duration));
      options.push({ time: b.to, cost, source: "Pause" });
    }
    const next = [];
    for (const opt of options) {
      if (opt.time > hi - minSpan * (n - i)) continue;
      let best;
      for (const prev of previous) {
        if (
          opt.time - prev.time >= minSpan &&
          (!best || prev.score < best.score)
        )
          best = prev;
      }
      if (best) next.push({ ...opt, score: best.score + opt.cost, prev: best });
    }
    if (!next.length) return;
    previous = next;
  }
  let best = previous.reduce((a, b) => (a.score <= b.score ? a : b));
  for (let i = n - 1; i > 0; i--) {
    cues[i].start = Math.round(best.time * 1000) / 1000;
    cues[i].source = best.source;
    best = best.prev;
  }
}

export function syncVoice(cues, seconds, levels, baseline) {
  const scan = scanVoice(levels, seconds);
  const timed = baseline.map((c, i) => ({
    ...c,
    source: cues[i].start != null ? "Fixed" : "Estimate",
  }));
  if (!scan.silent) {
    for (let i = 0; i < timed.length;) {
      let j = i + 1;
      while (j < timed.length && cues[j].start == null) j++;
      const end = timed[j]?.start ?? seconds;
      if (
        i === 0 &&
        cues[0].start == null &&
        scan.first < end &&
        scan.last - scan.first >= 0.04 * j
      ) {
        timed[0].start = scan.first;
        timed[0].source = "Onset";
      }
      matchSection(timed.slice(i, j), timed[i].start, end, scan);
      i = j;
    }
  }
  for (let i = 0; i < timed.length; i++) {
    const cue = timed[i];
    cue.end = Math.min(seconds, cues[i].end ?? timed[i + 1]?.start ?? seconds);
    if (cue.end <= cue.start)
      throw Error(
        "Too many lines for this audio. Combine some lines or check your timestamps.",
      );
  }
  return { timed, scan };
}
