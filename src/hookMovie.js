import { firstFrame } from "./patchFrames.js";
import { wardrobePlan } from "./wardrobe.js";
import { resolveShot, renderKey } from "./shotRecipe.js";
import { clipFrames } from "./clipSource.js";
import { movieWriter, videoSettings } from "./movieWriter.js";
import { performanceMode } from "./performance.js";
import { dimensions } from "./model.js";
import { stage } from "./clayStage.js";

export function mouth(pcm, t) {
  if (!pcm) return 0;
  const i = Math.floor(t * 24000);
  let sum = 0;
  for (let j = i; j < i + 1000; j += 4) sum += ((pcm[j] || 0) / 32768) ** 2;
  return Math.min(1, Math.max(0, Math.sqrt(sum / 250) - 0.021) * 7.9);
}
export async function renderHook(
  shots,
  cast,
  pcm,
  d,
  signal,
  progress,
  encoded,
  range,
  checkpoints,
) {
  const [width, height] = dimensions(d.ratio, d.quality),
    duration = shots.at(-1).end,
    fps = 30;
  const config = await videoSettings(
    {
      width,
      height,
      framerate: fps,
      bitrate: d.quality >= 1080 ? 14000000 : 5600000,
    },
    checkpoints?.software || performanceMode() === "cpu"
      ? "prefer-software"
      : "prefer-hardware",
  );
  const { mux: muxer, finish } = movieWriter({
    video: { codec: "avc", width, height, frameRate: fps },
  });
  const canvas = document.createElement("canvas");
  let error, chunks, view, clip;
  const limit = 64 * 1024 * 1024;
  let bytes = 0,
    pendingBytes = 0;
  const encoder = new VideoEncoder({
    output: (...args) => {
      muxer.addVideoChunk(...args);
      if (chunks) {
        pendingBytes += args[0].byteLength;
        if (pendingBytes + bytes <= limit) chunks.push(args);
        else chunks = null;
      }
    },
    error: (e) => {
      error = e;
    },
  });
  try {
    encoder.configure(config);
    let draw;
    const reports = [];
    const wardrobe =
      !range &&
      wardrobePlan({
        ...d,
        shots: d.shots?.length ? d.shots : shots,
      });
    // Keep a full guard frame. Some H.264 muxers round away the final partial
    // frame. The timeline still trims to the exact voice boundary.
    const origin = range?.first ?? 0;
    const frames = range ? range.last - origin : firstFrame(duration) + 1;
    // Cache complete independently decodable shots only for this review.
    // Reuse requires identical times, staging, wardrobe and recording.

    const next = new Map();
    for (const [index, shot] of shots.entries()) {
      const first = range ? shot.firstFrame : firstFrame(shot.start),
        last = range
          ? shot.lastFrame
          : index === shots.length - 1
            ? frames
            : firstFrame(shot.end);
      if (first >= last) continue;
      signal.throwIfAborted();
      const scene = range ? shot : resolveShot(shot, d, wardrobe);
      // Only the sampled mouth levels enter the frame renderer. A retake
      // outside this interval must not invalidate unrelated 3D frames.
      const levels = Array.from({ length: last - first }, (_, i) =>
        range ? range.levels[first + i] || 0 : mouth(pcm, (first + i) / fps),
      );
      const key =
        encoded && renderKey(first, last, levels, scene, cast, config);
      let entry = checkpoints
        ? await checkpoints.read(index)
        : encoded?.get(key);
      if (entry) {
        for (const args of entry.chunks) muxer.addVideoChunk(...args);
        reports[index] = entry.metrics;
      } else {
        if (scene.insert) {
          clip = await clipFrames(
            scene,
            levels.map((_, i) => (i + first) / fps),
            width,
            height,
            signal,
          );
          draw = null;
          reports[index] = { frames: last - first, external: last - first };
        } else {
          view ??= stage(canvas, width, height, d.quality > 540, false);
          draw = await view.load(
            scene,
            range ? { ...cast, ...scene.replacements } : cast,
          );
          reports[index] = draw.metrics;
        }
        pendingBytes = 0;
        chunks = checkpoints || (encoded && bytes < limit) ? [] : null;
        for (let i = first; i < last; i++) {
          signal.throwIfAborted();
          if (error) throw error;
          const at = i / fps,
            local = i - origin,
            cut = i === first;
          draw?.(at - shot.start, levels[i - first]);
          const frame = new VideoFrame(clip ? await clip.next() : canvas, {
            timestamp: Math.round((local / fps) * 1e6),
            duration:
              Math.round(((local + 1) / fps) * 1e6) -
              Math.round((local / fps) * 1e6),
          });
          try {
            encoder.encode(frame, { keyFrame: cut || i % 60 === 0 });
          } finally {
            frame.close();
          }
          if (i % 4 === 0) {
            progress(
              "Rendering animated hook · " + Math.floor((100 * local) / frames) + "%",
            );
            await new Promise((r) => setTimeout(r, 0));
          }
          while (encoder.encodeQueueSize > 6 && !error) {
            signal.throwIfAborted();
            await new Promise((r) => setTimeout(r, 12));
          }
        }
        clip?.close();
        clip = null;
        await encoder.flush();
        signal.throwIfAborted();
        if (chunks?.length)
          entry = {
            chunks,
            metrics: reports[index],
            size: pendingBytes,
          };
        if (checkpoints && entry) await checkpoints.write(index, entry);
        chunks = null;
      }
      if (encoded && entry && bytes + entry.size <= limit) {
        bytes += entry.size;
        next.set(key, entry);
      }
      progress(
        "Rendering animated hook · " +
          Math.floor((100 * (last - origin)) / frames) +
          "%",
      );
    }
    if (encoded) {
      encoded.clear();
      for (const [key, value] of next) encoded.set(key, value);
    }
    await encoder.flush();
    const movie = new File([finish()], d.look === "Toon" || d.look === "M2D" ? "Cartoon opening.mp4" : "Clay opening.mp4", {
      type: "video/mp4",
    });
    movie.shotReports = reports;
    return movie;
  } finally {
    if (encoder.state !== "closed") encoder.close();
    clip?.close();
    view?.close();
  }
}
