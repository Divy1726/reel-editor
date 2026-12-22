import { dressShot, wardrobePlan } from "./wardrobe.js";
import { shotWorld } from "./worldCatalog.js";
import { ArrayBufferTarget, Muxer } from "mp4-muxer";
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
) {
  const [width, height] = dimensions(d.ratio, d.quality),
    duration = shots.at(-1).end,
    fps = 30;
  const config = {
    codec: Math.max(width, height) > 1920 ? "avc1.4d4033" : "avc1.4d4028",
    width,
    height,
    framerate: fps,
    bitrate: d.quality >= 1080 ? 14000000 : 5600000,
  };
  if (
    !window.VideoEncoder ||
    !(await VideoEncoder.isConfigSupported(config)).supported
  )
    throw Error(
      "Use desktop Chrome or Edge with H.264 encoding, or select 720p.",
    );
  const target = new ArrayBufferTarget(),
    muxer = new Muxer({
      target,
      fastStart: "in-memory",
      video: { codec: "avc", width, height, frameRate: fps },
    });
  const canvas = document.createElement("canvas"),
    view = stage(canvas, width, height);
  let error, chunks;
  const encoder = new VideoEncoder({
    output: (...args) => {
      muxer.addVideoChunk(...args);
      chunks?.push(args);
    },
    error: (e) => {
      error = e;
    },
  });
  try {
    encoder.configure(config);
    let draw;
    const reports = [];
    const wardrobe = wardrobePlan({ ...d, shots });
    // Keep a full guard frame. Some H.264 muxers round away the final partial
    // frame. The timeline still trims to the exact voice boundary.
    const frames = Math.ceil(duration * fps) + 1;
    // Cache complete independently decodable shots only for this review.
    // Reuse requires identical times, staging, wardrobe and recording.
    const limit = 64 * 1024 * 1024;
    let bytes = 0;
    const next = new Map();
    for (const [index, shot] of shots.entries()) {
      const first = Math.ceil(shot.start * fps),
        last = index === shots.length - 1 ? frames : Math.ceil(shot.end * fps);
      if (first >= last) continue;
      signal.throwIfAborted();
      const scene = dressShot(shotWorld(shot, d), d, wardrobe);
      // Only the sampled mouth levels enter the frame renderer. A retake
      // outside this interval must not invalidate unrelated 3D frames.
      const levels = Array.from({ length: last - first }, (_, i) =>
        mouth(pcm, (first + i) / fps),
      );
      const key =
        encoded &&
        JSON.stringify([
          first,
          last,
          levels,
          {
            ...scene,
            metrics: undefined,
            checks: undefined,
            customWorld: undefined,
          },
        ]);
      let entry = encoded?.get(key);
      if (entry) {
        for (const args of entry.chunks) muxer.addVideoChunk(...args);
        reports[index] = entry.metrics;
      } else {
        draw = await view.load(scene, cast);
        reports[index] = draw.metrics;
        chunks = encoded ? [] : null;
        for (let i = first; i < last; i++) {
          signal.throwIfAborted();
          if (error) throw error;
          const at = i / fps,
            cut = i === first;
          draw(at - shot.start, levels[i - first]);
          const frame = new VideoFrame(canvas, {
            timestamp: Math.round(at * 1e6),
            duration: Math.round(((i + 1) / fps) * 1e6) - Math.round(at * 1e6),
          });
          try {
            encoder.encode(frame, { keyFrame: cut || i % 60 === 0 });
          } finally {
            frame.close();
          }
          if (i % 4 === 0) {
            progress(
              "Rendering 3D hook · " + Math.round((100 * i) / frames) + "%",
            );
            await new Promise((r) => setTimeout(r, 0));
          }
          while (encoder.encodeQueueSize > 6 && !error) {
            signal.throwIfAborted();
            await new Promise((r) => setTimeout(r, 12));
          }
        }
        await encoder.flush();
        signal.throwIfAborted();
        if (chunks?.length)
          entry = {
            chunks,
            metrics: draw.metrics,
            size: chunks.reduce((n, [chunk]) => n + chunk.byteLength, 0),
          };
        chunks = null;
      }
      if (entry && bytes + entry.size <= limit) {
        bytes += entry.size;
        next.set(key, entry);
      }
      progress(
        "Rendering 3D hook · " + Math.floor((100 * last) / frames) + "%",
      );
    }
    if (encoded) {
      encoded.clear();
      for (const [key, value] of next) encoded.set(key, value);
    }
    await encoder.flush();
    muxer.finalize();
    const movie = new File([target.buffer], "Clay opening.mp4", {
      type: "video/mp4",
    });
    movie.shotReports = reports;
    return movie;
  } finally {
    if (encoder.state !== "closed") encoder.close();
    view.close();
  }
}
