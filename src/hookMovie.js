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
export async function renderHook(shots, cast, pcm, d, signal, progress) {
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
  let error;
  const encoder = new VideoEncoder({
    output: (...args) => muxer.addVideoChunk(...args),
    error: (e) => {
      error = e;
    },
  });
  try {
    encoder.configure(config);
    let current, draw;
    const reports = [];
    const wardrobe = wardrobePlan({ ...d, shots });
    // Keep a full guard frame. Some H.264 muxers round away the final partial
    // frame. The timeline still trims to the exact voice boundary.
    const frames = Math.ceil(duration * fps) + 1;
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      if (error) throw error;
      const at = i / fps,
        shot = shots.find((s) => s.end > at) || shots.at(-1);
      const cut = current !== shot;
      if (cut) {
        current = shot;
        draw = await view.load(
          dressShot(shotWorld(shot, d), d, wardrobe),
          cast,
        );
        reports.push(draw.metrics);
      }
      draw(at - shot.start, mouth(pcm, at));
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
        progress("Rendering 3D hook · " + Math.round((100 * i) / frames) + "%");
        await new Promise((r) => setTimeout(r, 0));
      }
      while (encoder.encodeQueueSize > 6 && !error) {
        signal.throwIfAborted();
        await new Promise((r) => setTimeout(r, 12));
      }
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
