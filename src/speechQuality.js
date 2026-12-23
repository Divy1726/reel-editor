// Caption casing carries visual emphasis. Turbo sees the original text tokens,
// so "THAILAND" can be read as a series of letters. Never touch the captions.
const names = {
  TYP: "T Y P",
  DJ: "Dee Jay",
  IOS: "I O S",
  TV: "tee vee",
  AI: "A I",
  GPS: "gee pee ess",
  USA: "you ess ay",
  UK: "you kay",
  CEO: "C E O",
  PM: "pee em",
};
// Spell only known initialisms. Capitalized punch words remain ordinary speech.
for (const code of "CFO CTO CMO COO CIO HR PR IPO GPU CPU PC USB SSD API URL PDF HTML CSS SMS OTP UPI ATM FBI CIA NYC BBC CNN DNA VPN VR AR ML GPT LLM FAQ ID VIP".split(
  " ",
))
  names[code] = [...code].join(" ");
const separators = String.raw`(?:[.-]\s*|\s+)`;
const spelled = Object.keys(names).filter((k) => k.length >= 3 || k === "AI");
const initials = new RegExp(
  "\\b(?:" + spelled.map((k) => [...k].join(separators)).join("|") + ")\\b",
  "gi",
);
function standardize(text) {
  return text
    .replace(initials, (m) => m.replace(/[.\s-]/g, "").toUpperCase())
    .replace(/\b(?:ios|typ|ceo|cfo|cto|coo|gpu|cpu|llm|gpt)\b/gi, (m) =>
      m.toUpperCase(),
    );
}
// A different reading for a failed take, without changing the caption.
export function carefulReading(text) {
  return text.replace(
    /\b(?:I O S|T Y P|C E O|A I)\b/g,
    (code) =>
      ({
        "I O S": "eye-oh-ess",
        "T Y P": "Tee, why, pee",
        "C E O": "see, ee, oh",
        "A I": "ay, eye",
      })[code],
  );
}
const units =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const tens = ["", "", "twenty", "thirty", "forty", "fifty"];
function number(n) {
  return (
    units[n] || tens[Math.floor(n / 10)] + (n % 10 ? " " + units[n % 10] : "")
  );
}
function normalize(text) {
  return text
    .replace(/\bROS\s*2\b/g, "Ross two")
    .replace(/\bLiDAR\b/gi, "lie-dar")
    .replace(/^aww+\.\s+/i, "Aw, ")
    .replace(/\b(\d{1,2}):([0-5]\d)(?:\s*(am|pm))?\b/gi, (time, h, m, zone) =>
      +h > 23
        ? time
        : number(+h) +
          (+m
            ? (+m < 10 ? " oh " : " ") + number(+m)
            : zone
              ? ""
              : " o'clock") +
          (zone ? (zone.toLowerCase() === "am" ? " ay em" : " pee em") : ""),
    )
    .replace(/\biOS\b/g, names.IOS)
    .replace(/\b[A-Z]{2,}(?:'[A-Z]+)?\b/g, (word, offset, line) => {
      if (names[word]) return names[word];
      if (word.endsWith("'S") && names[word.slice(0, -2)])
        return names[word.slice(0, -2)] + "'s";
      // Keep conventional short initialisms, including unfamiliar ones.
      if (word.length <= 4 && !/[AEIOUY]/.test(word)) return word;
      const prefix = line.slice(0, offset);
      const start =
        /(?:^|[.?!])[\s"(']*$/.test(prefix) ||
        (/\b(?:in|to|from|near|across)\s+$/i.test(prefix) &&
          !/^(?:THE|THIS|THAT|HIS|HER|YOUR|MY|OUR|THEIR|AN|SEE|GET|BE|DO)$/.test(
            word,
          ));
      return start ? word[0] + word.slice(1).toLowerCase() : word.toLowerCase();
    });
}
export function pronounce(text, dictionary = "") {
  const clean = (t) => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const rules = new Map();
  for (const entry of dictionary.split("\n")) {
    const [key, value] = entry.split("=").map((s) => s.trim());
    if (key && value) rules.set(standardize(clean(key)).toLowerCase(), value);
  }
  // Explicit spellings are final, not fed through automatic substitutions.
  const input = standardize(clean(text));
  if (!rules.size) return normalize(input);
  const keys = [...rules.keys()]
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^$()|[\]\\]/g, "\\$&"));
  const parts = input.split(
    new RegExp("(?<!\\w)(" + keys.join("|") + ")(?!\\w)", "gi"),
  );
  return parts
    .map((s, i) => (i % 2 ? rules.get(s.toLowerCase()) : normalize(s)))
    .join("");
}

// Compare the intended spoken words (including custom spellings) and the
// caption against an unprompted transcript. A guessed alignment by itself
// cannot distinguish a stutter from a missing or substituted word.
function tokens(text) {
  return (
    normalize(standardize(text.replace(/\[[^\]]*]/g, " ")))
      .toLowerCase()
      .replace(/\b(?:tee[, -]+why[, -]+pee|t[., -]*y[., -]*p)\b/g, "t y p")
      .replace(/\b(?:see[, -]+ee[, -]+oh|c[., -]*e[., -]*o)\b/g, "c e o")
      .replace(/\bay[, -]+eye\b/g, "a i")
      .replace(/\bd\.?\s*j\b/g, "dee jay")
      .replace(/\b(?:eye[- ,]+oh[- ,]+ess|i[. -]*o[. -]*s)\b/g, "eye oh ess")
      .replace(/\bneighbour/g, "neighbor")
      .replace(/[’]/g, "'")
      .replace(/\b(i|he|she|it|that|there|what|where|who|how)'s\b/g, "$1 is")
      .replace(/\bi'm\b/g, "i am")
      .replace(/\bcan't\b/g, "can not")
      .replace(/\bwon't\b/g, "will not")
      .replace(/n't\b/g, " not")
      .replace(/'re\b/g, " are")
      .replace(/'ve\b/g, " have")
      .replace(/'ll\b/g, " will")
      .replace(/\b(\d{1,2})\b/g, (s) => (+s < 60 ? number(+s) : s))
      .replace(/'/g, "")
      .match(/[\p{L}\p{N}]+/gu) || []
  );
}

// Count omissions with an exact, ordered common subsequence. The regular
// timing aligner allows near matches, but e.g. "come" for "home" needs review.
function compare(words, heard) {
  if (heard.join("") === words.join(""))
    return { missing: 0, extra: 0, cost: 0 };
  const counts = new Uint16Array(heard.length + 1);
  for (const expected of words) {
    let prev = 0;
    for (let j = 0; j < heard.length; j++) {
      const old = counts[j + 1];
      counts[j + 1] =
        expected === heard[j] ? prev + 1 : Math.max(old, counts[j]);
      prev = old;
    }
  }
  const matched = counts[heard.length];
  const missing = words.length - matched;
  const extra = heard.length - matched;
  return { missing, extra, cost: missing * 3 + extra * 2 };
}

export function assessLine(text, spoken, words, seconds) {
  const heard = tokens(words.map((w) => w.text).join(" "));
  const expected = tokens(spoken);
  const caption = tokens(text);
  const a = compare(expected, heard),
    b = compare(caption, heard);
  const best = a.cost < b.cost ? a : b;
  const uncertain = words.filter((w) => w.confidence < 0.23).length;
  const extreme = seconds < Math.min(expected.length, caption.length) * 0.064;
  const cost = best.cost + Math.min(uncertain, 2) + (extreme ? 4 : 0);
  return {
    cost,
    retry:
      extreme ||
      best.missing > 0 ||
      best.extra > 0 ||
      words.some((w) => w.confidence < 0.12 && w.text.length >= 5) ||
      uncertain > Math.max(1, words.length / 2),
  };
}

export function assessTake(lines, recording) {
  const { starts, ends, transcript } = recording;
  let at = 0;
  return lines.map((line, i) => {
    // Group by actual synthesized boundaries. Whisper often starts the
    // next word inside the previous line's breath.
    const boundary =
      i + 1 === lines.length ? Infinity : (ends[i] + starts[i + 1]) / 2;
    const first = at;
    while (at < transcript.words.length) {
      const word = transcript.words[at];
      const point = Math.max((word.start + word.end) / 2, word.end - 0.3);
      if (point >= boundary) break;
      at++;
    }
    return assessLine(
      line.text,
      line.pieces.map((p) => p.spoken).join(" "),
      transcript.words.slice(first, at),
      ends[i] - starts[i],
    );
  });
}

// Standard retries once. Max Think rechecks only unresolved lines. Rebuild the clock from the winning
// PCM, never splice candidate word timestamps into another recording.
export async function verifySpeech({
  lines,
  clips,
  checked,
  record,
  retake,
  redo,
  maxThink = false,
}) {
  let recording = await record(clips);
  let scores = assessTake(lines, recording);
  const keys = lines.map((line) => [
    ...new Set(line.pieces.flatMap((p) => p.keys)),
  ]);
  const stats = { rounds: 0, attempted: 0, replaced: 0 };
  const eligible = keys.map(
    (group, i) =>
      (redo == null || redo === i) && group.some((k) => !checked.has(k)),
  );
  for (let round = 1; round <= (maxThink ? 3 : 1); round++) {
    const retry = scores.flatMap((s, i) =>
      eligible[i] && (s.retry || (maxThink && s.cost > 0)) ? [i] : [],
    );
    if (!retry.length) break;
    stats.rounds++;
    stats.attempted += retry.length;
    const next = new Map(clips);
    await retake(
      retry.flatMap((i) => keys[i]),
      next,
      retry.length,
      round,
    );
    const candidate = await record(next);
    const revised = assessTake(lines, candidate);
    let accepted = 0;
    for (const i of retry) {
      if (revised[i].retry || revised[i].cost >= scores[i].cost) continue;
      for (const k of keys[i]) clips.set(k, next.get(k));
      accepted++;
    }
    stats.replaced += accepted;
    if (accepted === retry.length) recording = candidate;
    else if (accepted) recording = await record(clips);
    scores = assessTake(lines, recording);
  }
  if (maxThink) recording.takeAudit = stats;
  for (const [i, group] of keys.entries()) {
    if (redo == null || redo === i) for (const k of group) checked.add(k);
  }
  recording.speechReview = assessTake(lines, recording).flatMap((s, i) =>
    s.cost ? [i + 1] : [],
  );
  return recording;
}
