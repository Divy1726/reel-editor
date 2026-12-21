// Shared tokenizer for offline training and inference. Names and venues do
// not define the truth of a statement or a performer's expression.
export function features(text) {
  const tokens =
    text
      .toLowerCase()
      .replace(/[’']/g, "")
      .match(/[a-z]+/g) || [];
  const words = tokens.filter(
    (t) =>
      !/^(?:he|she|him|his|her|the|they|a|an|boy|girl|their|them|we|it)$/.test(
        t,
      ),
  );
  // Keep adjacent pairs as well as individual words. "Never show" and
  // "show only" should offer different evidence even with the same cast.
  const features = new Set(words);
  for (let i = 1; i < words.length; i++)
    features.add(words[i - 1] + ":" + words[i]);
  return [...features];
}
export function classify(weights, text) {
  const values = weights.bias.slice();
  let evidence = 0;
  for (const word of features(text)) {
    const row = weights.words[word];
    if (!Array.isArray(row)) continue;
    evidence++;
    row.forEach((v, i) => (values[i] += v));
  }
  const high = Math.max(...values);
  const confidence =
    1 / values.reduce((sum, v) => sum + Math.exp((v - high) / 100), 0);
  return {
    label: weights.labels[values.indexOf(high)],
    confidence: evidence ? confidence : 0,
  };
}
