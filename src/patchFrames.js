// The clip keeps its original transform, fade, offset and audio. A director
// edit only changes which silent video supplies the current source frame.
export const FPS = 30;
export const firstFrame = (seconds, fps = FPS) =>
  Math.ceil(seconds * fps - 1e-7) + 0;
// A browser reports MP4 duration rounded to microseconds. An exact
// 647-frame movie can therefore read as 21.566667 s. Only remove that
// half-microsecond uncertainty at the export boundary, never from edit ranges.
export function exportFrameCount(seconds, fps) {
  return Math.max(1, firstFrame(seconds - .5e-6, fps));
}
export const frameAt = (seconds) => Math.floor(seconds * FPS + 1e-7);
// Review patches use timeline-local seconds. Render patches stay in asset frames.
export function trimReview(c, start, end) {
  const result = { ...c, start, end };
  for (const key of ["reviewLevels", "reviewStyles"]) {
    if (!c[key]) continue;
    const shift = start - c.start;
    result[key] = c[key]
      .map((r) => ({
        ...r,
        from: Math.max(0, r.from - shift),
        to: Math.min(end - start, r.to - shift),
      }))
      .filter((r) => r.to > r.from);
  }
  return result;
}
export function videoSource(c, t) {
  const time = (c.offset || 0) + t - c.start;
  const frame = frameAt(time);
  const patch = c.renders?.findLast((r) => frame >= r.first && frame < r.last);
  return patch && !patch.restore
    ? { id: patch.id, time: Math.max(0, time - patch.first / FPS), patch }
    : { id: c.asset, time };
}
// Style patches are relative to the clip, just like audio level changes.
// Keep the original caption timing so motion never restarts at an edit.
export function styledClip(c, t) {
  if (!c.reviewStyles) return c;
  let result = c;
  const at = t - c.start;
  for (const { from, to, set, clear } of c.reviewStyles) {
    if (at < from - 1e-8 || at >= to - 1e-8) continue;
    result = { ...result, ...set };
    for (const key of clear) delete result[key];
  }
  return result;
}
export function styledProject(p, t) {
  let clips;
  for (let i = 0; i < p.clips.length; i++) {
    const c = p.clips[i];
    if (!c.reviewStyles) continue;
    const changed = styledClip(c, t);
    if (c !== changed) {
      clips ??= p.clips.slice();
      clips[i] = changed;
    }
  }
  return clips ? { ...p, clips } : p;
}
export function patchProject(project, selected) {
  const items = selected.filter((n) => n.render);
  if (!items.length) return project;
  const clips = project.clips.map((c) => {
    const ranges = items.filter((n) => n.target === c.id).map((n) => n.render);
    return ranges.length
      ? { ...c, renders: [...(c.renders || []), ...ranges] }
      : c;
  });
  const recovered = items.find((n) => n.recovery)?.recovery;
  return {
    ...project,
    clips,
    ...(recovered
      ? {
          assets: project.assets.map((a) =>
            a.id === project.sceneAsset
              ? { ...a, directorKey: recovered.key }
              : a,
          ),
        }
      : {}),
  };
}
