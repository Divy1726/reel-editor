import { tempoPCM, rate } from "./reviewVoice.js";

const spelling = /\b(?:t[. -]*y[. -]*p|tee[ ,\-]+why[ ,\-]+pee)\b/i;
export const hasTYP = (text) => spelling.test(text);

// Preserve pitch and stop at the slot boundary on an existing timeline.
export function slowTYP(pcm, limit = Infinity) {
  const size = Math.min(limit, Math.round(pcm.length / 0.82));
  return pcm.length >= 2400 && size > pcm.length ? tempoPCM(pcm, size) : pcm;
}

function join(parts) {
  if (parts.length === 1) return parts[0];
  const gap = Math.round(rate * 0.025);
  const out = new Int16Array(
    parts.reduce((n, x) => n + x.length, 0) + gap * (parts.length - 1),
  );
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length + gap;
  }
  return out;
}

// Group only the brand spelling. Dialogue keeps its original speed and delivery.
export async function speakWithTYP(lines, render, bank = new Map()) {
  if (!lines.some((l) => hasTYP(l.text))) return render(lines);
  const jobs = [],
    pending = new Map();
  const plan = lines.map((line) => {
    if (!hasTYP(line.text)) return [jobs.push(line) - 1];
    const parts = [];
    const chunks = line.text.split(
      new RegExp("(" + spelling.source + ")", "gi"),
    );
    for (const [i, chunk] of chunks.entries()) {
      if (i % 2 === 0) {
        const text = chunk.replace(/^[\s.,!?;:…–—-]+/u, "").trim();
        if (/[\p{L}\p{N}]/u.test(text))
          parts.push(jobs.push({ ...line, text }) - 1);
      } else {
        const key = JSON.stringify([line.voice, !!line.retry]);
        if (!bank.has(key) && !pending.has(key)) {
          pending.set(key, jobs.length);
          jobs.push({
            ...line,
            speed: 1,
            text: line.retry ? "Tee, why, pee." : "tee why pee.",
          });
        }
        parts.push(key);
      }
    }
    return parts;
  });
  const results = [];
  for (let i = 0; i < jobs.length; i += 240)
    results.push(...(await render(jobs.slice(i, i + 240))));
  for (const [key, index] of pending) bank.set(key, slowTYP(results[index]));
  return plan.map((parts) =>
    join(
      parts.map((id) => (typeof id === "string" ? bank.get(id) : results[id])),
    ),
  );
}
