// Pure-2D crowd — background silhouettes that react. Each member is a
// deterministic hash of (seed, index): position row/depth, height, shade,
// reaction kind and stagger delay. On the stress landmark the reaction
// ripples through the crowd (near/front first, back rows late), so a cafe
// or rally gasps like a crowd instead of a wallpaper. Seek-safe in t.
//
// ctx.family "adult" (rally/official crowd): bounce damped by ADULT_DAMP.
import { clamp, smooth, dampFor, stressAt, hash01 } from "./locomotion.js";

export const CROWD_REACTIONS = Object.freeze(
  ["gasp", "laugh", "point", "phone", "murmur", "clap", "freeze"]);
// Which mini-reactions a mood provokes, weighted by hash pick.
const MOOD_REACTIONS = Object.freeze({
  Shocked: ["gasp", "freeze", "phone", "point"],
  Excited: ["clap", "phone", "point", "laugh"],
  Laughing: ["laugh", "clap", "point", "murmur"],
  Angry: ["murmur", "point", "freeze", "phone"],
  Sad: ["murmur", "freeze", "gasp", "murmur"],
  Happy: ["clap", "laugh", "phone", "murmur"],
  Suspicious: ["murmur", "point", "freeze", "phone"],
});
const gauss = (d, w) => Math.exp(-((d / w) ** 2));

/**
 * Sample the crowd at shot time t.
 * ctx: { count (default 14), seed, family, rows (default 3),
 *        width (body-widths spread, default 7) }
 * Returns members [{x, y, scale, shade, row, reaction, delay, amount,
 * headTilt, bounce, armUp, phoneUp}] + collective energy 0..1.
 * y is ground-line offset (back rows higher on screen = more negative).
 */
export function crowd(s, t, ctx = {}) {
  const count = Math.max(0, Math.min(120, ctx.count ?? 14));
  const rows = Math.max(1, ctx.rows ?? 3);
  const width = ctx.width ?? 7;
  const seed = ctx.seed ?? s.place ?? "crowd";
  const damp = dampFor(ctx.family || (s.family === "adult" ? "adult" : "core"));
  const energy = clamp(s.intensity ?? 0.85);
  const at = (s.start || 0) + t;
  const d = at - stressAt(s, t);
  const kinds = MOOD_REACTIONS[s.mood] || ["murmur", "gasp", "phone", "point"];

  const members = [];
  let collective = 0;
  for (let i = 0; i < count; i++) {
    const h1 = hash01(`${seed}:${i}:x`), h2 = hash01(`${seed}:${i}:y`);
    const h3 = hash01(`${seed}:${i}:r`), h4 = hash01(`${seed}:${i}:s`);
    const row = Math.floor(h2 * rows);                    // 0 front .. back
    const depth = rows === 1 ? 0 : row / (rows - 1);
    const x = (h1 - 0.5) * width * (1 + depth * 0.25);
    const scale = (1 - depth * 0.38) * (0.88 + h4 * 0.24);
    const reaction = kinds[Math.floor(h3 * kinds.length) % kinds.length];
    // Stagger: front/centre reacts first, edges and back rows ripple late.
    const delay = 0.05 + depth * 0.28 + Math.abs(h1 - 0.5) * 0.35 + h3 * 0.12;
    const rd = d - delay;
    const hit = gauss(rd - 0.08, 0.16) * energy;         // reaction pulse
    const sustained = smooth(rd / 0.3) * (1 - smooth((rd - 1.1) / 0.8));
    const idleSway = Math.sin(at * (1.1 + h4) + h1 * 9) * 0.015;
    let bounce = 0, headTilt = idleSway, armUp = 0, phoneUp = 0, lean = 0;
    if (reaction === "gasp") { lean = -0.14 * hit; headTilt -= 0.2 * hit; armUp = 0.5 * hit; }
    else if (reaction === "laugh") { bounce = Math.abs(Math.sin(at * 7 + h1 * 6)) * 0.07 * sustained; headTilt += 0.15 * sustained; }
    else if (reaction === "point") { armUp = sustained; lean = 0.08 * sustained; }
    else if (reaction === "phone") { phoneUp = sustained; headTilt += 0.1 * sustained; }
    else if (reaction === "clap") { bounce = Math.abs(Math.sin(at * 6.2 + h1 * 6)) * 0.045 * sustained; armUp = 0.7 * sustained; }
    else if (reaction === "freeze") { headTilt = idleSway * (1 - sustained); lean = -0.05 * sustained; }
    else { headTilt += Math.sin(at * 2.6 + h1 * 12) * 0.05 * sustained; lean = 0.04 * sustained; } // murmur
    const amount = clamp(Math.max(hit, sustained * 0.8));
    collective += amount;
    members.push({
      index: i, row, x, y: -depth * 0.55, scale,
      shade: 0.35 + depth * 0.4 + h4 * 0.15, // back rows paler (aerial)
      height: scale * (0.94 + h3 * 0.12),
      reaction, delay, amount,
      bounce: bounce * damp, headTilt: headTilt * (0.45 + 0.55 * damp),
      lean: lean * (0.45 + 0.55 * damp), armUp, phoneUp,
      facing: x < 0 ? 1 : -1, // turn toward centre stage
    });
  }
  // Painter's order: back rows first.
  members.sort((a, b) => b.row - a.row || a.index - b.index);
  return { members, collective: count ? clamp(collective / count) : 0, count };
}
