// Universal background life + lip-sync coarticulation refinement.
// Background life is set-level: the same fan/rain/neon/steam/passersby
// channels drive paperSet (2D), clayStage (3D) and Ink planes alike.
import { clamp } from "./score.js";

/** Living-set channels at absolute time. Deterministic, seek-safe. */
export function backgroundLife(s, t) {
  if (s?.performanceLayer === false) return null;
  const at = (s.start || 0) + t;
  const place = String(s.place || s.set || s.location || "").toLowerCase();
  const night = /night|evening/.test(String(s.light || s.time || "").toLowerCase());
  return {
    fan: /home|office|bedroom|cafe/.test(place) ? (at * 2.4) % (Math.PI * 2) : 0,
    rain: /rain|window|street/.test(place) ? 0.7 : 0,
    neon: /club|street|bar/.test(place)
      ? (Math.sin(at * 13) > 0.92 ? 0.25 : 0.85 + 0.15 * Math.sin(at * 3.7)) : 0,
    steam: /cafe|kitchen|home/.test(place) ? 0.5 + 0.5 * Math.sin(at * 2.2) : 0,
    passersby: /street|cafe|club|library/.test(place)
      ? [0, 1].map((i) => ({ x: ((at * (0.07 + i * 0.03) + i * 0.53) % 1.4) - 0.2,
          dir: i ? -1 : 1, bob: Math.abs(Math.sin(at * 5 + i * 2)) * 0.02 })) : [],
    dustMotes: 0.35 + 0.2 * Math.sin(at * 0.9),
    practicalGlow: night ? 0.8 : 0.25,
    plantSway: 0.03 * Math.sin(at * 1.7),
  };
}

/* Lip-sync coarticulation, universal refinement on top of existing
   Rhubarb/word clocks: closures snap, openings ease, F/V teeth bite,
   breath before the line, jaw follows level without flapping. */
const CLOSURES = new Set(["A", "X", "G"]);
export function coarticulate(prev, cur, next, phase = 0.5) {
  const open = { A: 0, B: 0.19, C: 0.59, D: 1, E: 0.58, F: 0.23, G: 0.12, H: 0.42, X: 0 };
  const round = { A: 0, B: 0, C: 0, D: 0, E: 0.8, F: 1, G: 0, H: 0.09, X: 0 };
  const curOpen = open[cur] ?? 0.3;
  // Anticipatory rounding: lips pre-round before E/F, pre-close before A/G.
  const anticip = phase > 0.72 && next ? 0.35 : 0;
  const blendedOpen = curOpen * (1 - anticip) + (open[next] ?? curOpen) * anticip;
  const snap = CLOSURES.has(cur) ? 1 : 0; // closures land in ~35ms
  return {
    open: clamp(blendedOpen),
    round: clamp((round[cur] ?? 0) * (1 - anticip) + (round[next] ?? 0) * anticip),
    teethBite: cur === "G" ? 0.85 : 0,          // F/V upper teeth on lip
    tongue: cur === "H" ? 0.5 : cur === "D" ? 0.25 : 0,
    closureSnapMs: snap ? 35 : 75,
    leadMs: 50,                                  // mouth leads voice slightly
    prevOpen: open[prev] ?? 0,
  };
}
export function breathBefore(s, t) {
  const first = s.words?.[0]?.at;
  if (first == null) return 0;
  const d = first - ((s.start || 0) + t);
  return d > 0 && d < 0.45 ? Math.sin((0.45 - d) / 0.45 * Math.PI) : 0;
}
