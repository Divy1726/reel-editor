// A caption break is a layout decision. Keep a spoken sentence in one take.
export function speechGroups(lines) {
  const groups = [];
  for (const [i, line] of lines.entries()) {
    const prev = groups.at(-1);
    const same =
      prev &&
      !line.call && !prev.call &&
      !line.sceneStart &&
      !line.sceneReset &&
      !line.lead &&
      ["who", "speakerName", "emotion", "hook", "outro", "direction", "section"].every(
        (k) => prev[k] === line[k],
      );
    const continues =
      prev &&
      (!/[.?!…]["'”’]?$/.test(prev.text) ||
        /^(?:aw+|hey|babe|baby|okay|ok|wait|obviously|i do|yes|no|well|oh|wow|goodnight)(?:, [\p{L}'\u2019-]+)?[.!]$/iu.test(
          prev.text,
        ) ||
        /^\d{1,2}:\d\d/.test(line.text));
    if (
      same &&
      continues &&
      prev.pieces.length === 1 &&
      line.pieces.length === 1 &&
      !prev.pieces[0].pause &&
      prev.pieces[0].text.length + line.pieces[0].text.length < 156
    ) {
      prev.last = i;
      prev.text += " " + line.text;
      prev.pieces = [
        {
          text: prev.pieces[0].text + " " + line.pieces[0].text,
          pause: line.pieces[0].pause,
        },
      ];
    } else
      groups.push({
        ...line,
        pieces: line.pieces.map((p) => ({ ...p })),
        first: i,
        last: i,
      });
  }
  return groups;
}

// Each group has hard PCM boundaries. Never let a noisy word match move
// the next turn, even when both actors say the same words.
export function restoreCaptions(lines, groups, recording) {
  const starts = [],
    ends = [],
    wordTimes = [];
  for (const [k, { first, last }] of groups.entries()) {
    const a = recording.starts[k],
      b = recording.ends[k],
      words = recording.wordTimes[k];
    const min = Math.min(0.075, (b - a) / (last - first + 1) / 2);
    let cursor = 0;
    for (let i = first; i <= last; i++) {
      const count = lines[i].text.trim().split(/\s+/).length;
      const next =
        words[cursor] ?? a + ((b - a) * cursor) / Math.max(1, words.length);
      const time =
        i === first
          ? a
          : Math.min(
              b - min * (last - i + 1),
              Math.max(starts[i - 1] + min, next),
            );
      starts.push(time);
      if (i !== first) ends[i - 1] = time;
      ends.push(b);
      wordTimes.push(words.slice(cursor, cursor + count));
      cursor += count;
    }
  }
  for (const [i, row] of wordTimes.entries()) {
    row[0] = starts[i];
    for (let j = 1; j < row.length; j++)
      row[j] = Math.min(ends[i], Math.max(row[j - 1], row[j]));
  }
  const expand = (ids) =>
    (ids || []).flatMap((n) => {
      const { first, last } = groups[n - 1];
      return Array.from({ length: last - first + 1 }, (_, j) => first + j + 1);
    });
  return {
    ...recording,
    starts,
    ends,
    wordTimes,
    review: expand(recording.review),
    speechReview: expand(recording.speechReview),
  };
}
