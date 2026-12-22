import { wardrobePlan } from "./wardrobe.js";
import { resolveShot } from "./shotRecipe.js";
import { mouth } from "./hookMovie.js";
import { FPS, firstFrame } from "./patchFrames.js";

// Keep the resolved shot, not a reference to the changing Studio draft.
// Imported models are structured-cloned once. Never include the voice library.
export function captureSource(d, cast, shots, pcm) {
  const rules = wardrobePlan(d);
  const duration = shots.at(-1).end;
  return {
    version: 1,
    ratio: d.ratio,
    quality: d.quality,
    duration,
    cast,
    levels: Float32Array.from({ length: firstFrame(duration) }, (_, i) =>
      mouth(pcm, i / FPS),
    ),
    shots: shots.map((s) => {
      const { metrics, checks, regions, ...resolved } = resolveShot(
        s,
        d,
        rules,
      );
      return { ...resolved, insert: !!s.insert };
    }),
  };
}
