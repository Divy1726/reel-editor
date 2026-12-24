import {
  visualEnabled,
  motionAllowed,
  naturalScene,
  scenes,
  percent,
} from "./motion.js";

// Each treatment produces a separate storyboard on the same edit points.
// The local model supplies the base choices and reviews the resulting boards.
export const treatments = [
  "Director",
  "Case files",
  "High contrast",
  "Signal",
  "Minimal",
];
const palettes = [
  ["build", "impact", "editorial", "type", "wipe"],
  ["file", "strike", "translate", "stamp", "score"],
  ["paper", "red", "wipe", "impact", "build"],
  ["type", "glitch", "wipe", "file", "impact"],
  ["editorial", "build", "impact", "build", "editorial"],
];
export function storyboard(clips, v, cues, decisions, context) {
  const rows = clips.filter((c) => c.track === "text" && !c.synthetic);
  let previous;
  for (const [i, c] of rows.entries()) {
    if (!motionAllowed(c)) {
      previous = null;
      continue;
    }
    const src = cues[c.scriptIndex] || {};
    const next = rows[i + 1];
    const idea = decisions.cues?.[c.scriptIndex]?.scene;
    const strong = [
      "punch",
      "reaction",
      "pivot",
      "verdict",
      "callback",
    ].includes(c.role);
    const natural = naturalScene(c, previous, next);
    const linked = previous && c.start - previous.end < 0.45;
    let scene;
    if (v === 0 && Object.hasOwn(scenes, idea)) scene = idea;
    else if (v === 1 && linked && strong)
      scene = idea === "translate" ? "translate" : "file";
    else if (v === 2 && strong) scene = "red";
    else if (v === 3 && strong) scene = "glitch";
    else if (v === 4 && strong) scene = "impact";
    else scene = palettes[v][i % 5];
    if (["strike", "translate"].includes(scene) && idea !== scene)
      scene = "file";
    if (!strong && ["stamp", "score"].includes(scene)) scene = "file";
    if (idea === "strike" && linked && strong && v !== 4) scene = "strike";
    if (!natural && context?.target?.speed < 0.85 && v === 0 && !strong)
      scene = "editorial";
    if (natural) scene = natural;
    if (scene === "rate" && !percent(c.text)) scene = "impact";
    if (scene === "stamp" && !linked) scene = "impact";
    if (!linked && ["strike", "translate"].includes(scene)) scene = "build";
    if (scene === "scan" && c.text.length > 32) scene = "file";
    if (c.end - c.start < 0.62 && !natural) scene = "impact";
    if (scene === "red" && previous?.scene === "red") scene = "paper";
    if (src.sceneHint) scene = src.sceneHint;
    if (c.scene === "location" && c.sceneLock) scene = "location";
    // Use distinct framing even when the script locks the same action on every cut.
    c.framing = v;
    c.scene = scene;
    // Explicit tags and unambiguous script beats are locked across reviews.
    c.sceneLock = !!(natural || src.sceneHint || scene === "location");
    previous = c;
  }
}
export function critiqueInput(cut, context) {
  const options = cut.run.choices;
  // Every cut must use the same row indices even when some treatments fall back to standard captions.
  const rows = options[0].clips.filter(motionAllowed);
  return {
    task: "review",
    direction: context.prompt,
    boards: options.map((x) => [x.name, x.score, x.issues.map((i) => i.label)]),
    lines: rows.map((c) => ({
      text: c.text.slice(0, 100),
      span: +(c.end - c.start).toFixed(2),
      looks: options.map((x) => {
        const clip = x.clips.find((k) => k.id === c.id);
        return (
          clip.scene ||
          "caption-" + (clip.anim || "standard").replaceAll(" ", "-")
        );
      }),
    })),
  };
}
export function finishReview(cut, critique, check, layout) {
  const boards = cut.run.choices;
  const winner = boards[critique.best];
  if (!winner) throw Error("The local review could not choose a cut.");
  const clips = structuredClone(winner.clips);
  let changed = 0;
  const rows = clips.filter(motionAllowed);
  for (const [i, c] of rows.entries()) {
    if (!c.scene || c.sceneLock) continue;
    const other = boards[critique.picks[i]]?.clips.find((x) => x.id === c.id);
    const repeating =
      i >= 2 && c.scene === rows[i - 1].scene && c.scene === rows[i - 2].scene;
    let scene = other?.scene || c.scene;
    if (c.text.length > 24 * (c.end - c.start)) scene = "impact";
    else if (repeating && scene === c.scene)
      scene = "file" === scene ? "editorial" : "file";
    if (
      ["glitch", "red", "wipe", "paper"].includes(scene) &&
      rows[i - 1]?.scene === scene
    )
      scene = "build";
    if (c.scene !== scene && visualEnabled(cut, scene)) {
      c.scene = scene;
      changed++;
    }
  }
  const checks = check({ ...cut, clips }, layout);
  // Keep the checked baseline if the second pass introduces more problems.
  const accept = checks.score >= winner.score;
  if (accept) Object.assign(winner, checks, { clips });
  const choices = [winner, ...boards.filter((x) => x !== winner)];
  return {
    ...cut,
    clips: structuredClone(winner.clips),
    transition: winner.transition,
    run: {
      ...cut.run,
      choices,
      selected: 0,
      quality: { changed: accept ? changed : 0, reviewed: rows.length },
    },
  };
}
