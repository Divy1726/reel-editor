// Universal Performance Layer entry point.
// One score, every character, every style: Toon 2D, M2D, Clay 3D,
// Low Poly 3D (Facet), Ink, imported GLB/VRM. Core six full absurd,
// political 17 adult-damped, new characters auto-wired (no registry).
export * from "./score.js";
export * from "./adapters.js";
export * from "./cameraEdit.js";
export * from "./world.js";
export * from "./qa.js";
import { universalPerformance } from "./score.js";
import { adaptPerformance } from "./adapters.js";
import { cameraLanguage, colorScript, sfxCues } from "./cameraEdit.js";
import { backgroundLife } from "./world.js";

/** Everything a renderer needs for one frame, style already adapted. */
export function performanceFrame(s, t, c) {
  const perf = universalPerformance(s, t, c);
  if (!perf) return null;
  return {
    perf,
    adapted: adaptPerformance(perf, s.look),
    camera: cameraLanguage(s, t),
    color: colorScript(s, t),
    background: backgroundLife(s, t),
    sfx: sfxCues(s),
  };
}
