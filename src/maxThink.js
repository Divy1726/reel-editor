import { mouth } from "./hookMovie.js";
import { direction } from "./direction.js";
import { dimensions } from "./model.js";
import { resolveShot } from "./shotRecipe.js";
import { wardrobePlan } from "./wardrobe.js";
import { stage } from "./clayStage.js";

// Try the planned shot first. Do not change character, performance, dialogue,
// sets, lighting, reveals, locked shots, explicit framing or timed patches.
export function alternatives(s, prev) {
  const rows = [s];
  if (
    s.locked ||
    s.edited ||
    s.directed ||
    s.regions?.length ||
    s.insert ||
    s.reveal ||
    s.lens === "Reveal" ||
    s.family ||
    s.extra ||
    (s.focus && s.focus !== "Performance") ||
    s.end - s.start < 0.45
  )
    return rows;
  const move = direction(s).cameraMove;
  const travel = [
    "Walk",
    "Sprint",
    "Run",
    "Ride",
    "Drive",
    "Take seat",
    "Get up",
    "Jump",
  ].includes(s.action);
  const fixed = !!(s.direction || s.note || s.cue || s.timing?.fields?.lens);
  const reaction =
    s.offscreen ||
    s.action === "React" ||
    s.action === "Listen" ||
    /Shocked|Confused|Suspicious/.test(s.mood);
  const repeated =
    prev?.actor === s.actor && prev?.place === s.place && prev?.lens === s.lens;
  if (
    move === "Auto" &&
    !s.direction &&
    !s.note &&
    !s.cue &&
    !s.timing?.notes
  ) {
    rows.push({
      ...s,
      cameraMove: travel
        ? "Follow"
        : reaction && s.end - s.start > 1
          ? "Push in"
          : "Steady",
    });
  }
  if (!fixed && s.actor !== "Both") {
    const lens = travel
      ? "Wide"
      : reaction
        ? "Reaction"
        : s.lens === "Medium"
          ? "Wide"
          : "Medium";
    if (s.lens !== lens) rows.push({ ...s, lens });
    if (!travel && repeated && s.lens !== "Close" && lens !== "Reaction")
      rows.push({ ...s, lens: "Close" });
  }
  return rows;
}
export function penalty(m, s, prev) {
  const n = Math.max(1, m.frames);
  let cost =
    (m.occluded || 0) * 1000 +
    ((m.reframed || 0) * 16) / n +
    Math.min(20, m.spike || 0) * 2 +
    Math.min(10, 100 * (m.grip || 0)) +
    Math.min(10, 80 * (m.slip || 0));
  if (
    prev?.actor === s.actor &&
    prev?.place === s.place &&
    prev?.lens === s.lens &&
    direction(prev).cameraMove === direction(s).cameraMove
  )
    cost += 1;
  if ((s.offscreen || s.action === "React") && s.lens === "Wide") cost += 0.75;
  const beat = s.directorBeat;
  if (beat?.purpose === "Establish" && s.lens !== "Wide") cost += 1.25;
  if (beat?.quiet && direction(s).cameraMove === "Steady") cost -= 1;
  if (beat?.listener && ["Close", "Reaction"].includes(s.lens)) cost -= 0.55;
  return cost;
}
export async function cameraReview(d, cast, signal, progress, make = stage) {
  const [width, height] = dimensions(d.ratio, 270);
  const wardrobe = wardrobePlan(d);
  const stats = { angles: 0, changed: 0, frames: 0 };
  let view;
  const shots = [];
  try {
    for (const [i, s] of d.shots.entries()) {
      signal.throwIfAborted();
      if (
        s.insert ||
        s.regions?.length ||
        (s.focus && s.focus !== "Performance")
      ) {
        shots.push(s);
        continue;
      }
      const prev = shots.at(-1);
      const choices = alternatives(s, prev).slice(0, 3);
      let best = s,
        score = Infinity;
      const trials = [];
      view ??= make(
        document.createElement("canvas"),
        width,
        height,
        false,
        false,
      );
      for (const [j, c] of choices.entries()) {
        progress(
          "Max Think · shot " +
            (i + 1) +
            "/" +
            d.shots.length +
            " · camera " +
            (j + 1) +
            "/" +
            choices.length,
        );
        signal.throwIfAborted();
        const draw = await view.load(resolveShot(c, d, wardrobe), cast);
        const count = Math.max(1, Math.ceil((s.end - s.start) * 30));
        // Windows of consecutive frames catch sudden acceleration and sliding.
        const frames = new Set();
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 6; b++)
            frames.add(
              Math.min(
                count - 1,
                Math.floor((Math.max(0, count - 6) * a) / 4) + b,
              ),
            );
        if (s.directorBeat) {
          const center = Math.round((s.directorBeat.stress - s.start) * 30);
          for (let offset = -2; offset <= 2; offset++)
            if (center + offset >= 0 && center + offset < count)
              frames.add(center + offset);
        }
        for (const frame of [...frames].sort((a, b) => a - b)) {
          signal.throwIfAborted();
          draw(
            frame / 30,
            s.offscreen || (s.who === "Narrator" && !s.score?.presenter)
              ? 0
              : mouth(d.reviewPCM, s.start + frame / 30),
          );
          stats.frames++;
        }
        stats.angles++;
        const cost = penalty(draw.metrics || {}, c, prev);
        trials.push({
          lens: c.lens,
          move: direction(c).cameraMove,
          cost: Math.round(cost * 100) / 100,
          frames: frames.size,
        });
        if (cost < score) {
          score = cost;
          best = c;
        }
        await new Promise((r) => setTimeout(r, 0));
      }
      if (best !== s) stats.changed++;
      shots.push(
        !s.locked && !s.edited ? { ...best, cameraTrials: trials } : best,
      );
    }
    return { shots, stats };
  } finally {
    view?.close();
  }
}
export function maxSummary(voice, stats) {
  return (
    [
      voice &&
        voice.attempted + " extra takes · " + voice.replaced + " replaced",
      stats &&
        stats.angles +
          " angles · " +
          stats.frames +
          " test frames · " +
          stats.changed +
          " reframed",
    ]
      .filter(Boolean)
      .join(" · ") || "Uploaded media preserved"
  );
}
