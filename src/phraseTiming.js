// Partition a spoken line for display only. Prefer pauses and sentence
// boundaries. A bad break leaves a short article hanging or a one-word tail.
export function pageBreaks(words, starts, max = 6, from = 0) {
  const n = words.length,
    cost = Array(n + 1).fill(Infinity),
    next = [];
  cost[n] = 0;
  for (let i = n - 1; i >= from; i--) {
    for (let j = i + 1; j <= Math.min(n, i + max); j++) {
      const count = j - i;
      const stop = /[.!?]["”’]?$/.test(words[j - 1]);
      const soft = /[,;:]["”’]?$/.test(words[j - 1]);
      const weak =
        /^(?:an?|the|or|at|of|to|and|from|on|with|for|my|your|his|her|our|just|that|was|is|very|same|he|she|they)$/i.test(
          words[j - 1],
        );
      let score = cost[j] + 2 + Math.abs(count - (max - 1)) * 0.24;
      if (count === 1 && n > 1) score += 6;
      if (j < n && weak) score += 4;
      if (j < n && stop) score -= 2;
      else if (j < n && soft) score -= 0.86;
      if (starts[j] - starts[i] < 0.57) score += 6;
      for (let k = i; k < j - 1; k++)
        if (/[.!?]["”’]?$/.test(words[k])) score += max >= 7 ? 2.68 : 1.48;
      if (score < cost[i]) {
        cost[i] = score;
        next[i] = j;
      }
    }
  }
  const breaks = [];
  for (let i = from; next[i]; i = next[i]) breaks.push(next[i]);
  return breaks;
}
