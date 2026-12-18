import { active, duration, dimensions, clamp } from "./model";
import { cache, videoAt, schedule } from "./media";
import { Muxer, ArrayBufferTarget } from "mp4-muxer";
const unit = (t) => clamp(t, 0, 1);
export const face = (c) =>
  (c.font === "Inter Variable"
    ? 800
    : c.font === "Oswald"
      ? 600
      : c.font === "Arial"
        ? 700
        : 400) +
  " " +
  c.size +
  'px "' +
  c.font +
  '",sans-serif';
function picture(ctx, c, w, h, t) {
  const media = cache.get(c.asset),
    dt = t - c.start;
  const im = media?.frame?.(dt + c.offset) || media?.el;
  if (!im) return;
  const iw = im.videoWidth || im.width,
    ih = im.videoHeight || im.height;
  let p = dt / (c.end - c.start),
    zoom =
      c.motion === "Zoom in"
        ? 1 + 0.15 * p
        : c.motion === "Zoom out"
          ? 1.15 - 0.15 * p
          : 1;
  const scale =
    (c.fit === "Cover" ? Math.max : Math.min)(w / iw, h / ih) * zoom * c.scale;
  const width = iw * scale,
    height = ih * scale;
  let x = (w - width) * (c.motion === "Pan" ? p : c.panX / 100),
    y = ((h - height) * c.panY) / 100;
  const enter = unit(dt / 0.28);
  ctx.save();
  if (c.transition === "Fade")
    ctx.globalAlpha = Math.min(enter, unit((c.end - t) / 0.28));
  if (c.transition === "Slide") x += w * (1 - enter) ** 3;
  ctx.drawImage(im, x, y, width, height);
  if (c.dark) {
    ctx.fillStyle = "rgba(0,0,0," + c.dark / 100 + ")";
    ctx.fillRect(0, 0, w, h);
  }
  if (c.transition === "Flash" && enter < 1) {
    ctx.fillStyle = "rgba(255,255,255," + (1 - enter) ** 3 + ")";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}
function title(ctx, c, w, h, t) {
  ctx.save();
  ctx.font = face(c);
  const max = w * (1 - c.x / 100 - 0.065),
    measure = (s) => ctx.measureText(s).width;
  const text = c.upper ? c.text.toUpperCase() : c.text;
  const lines = text.split("\n").flatMap((line) => {
    if (text.includes("\n")) return [line];
    return line.split(/\s+/).reduce(
      (arr, word) => {
        let last = arr.at(-1);
        if (last && measure(last + " " + word) > max) arr.push(word);
        else arr[arr.length - 1] = last ? last + " " + word : word;
        return arr;
      },
      [""],
    );
  });
  const step = c.size * c.spacing * (c.font === "Bebas Neue" ? 0.86 : 1.12);
  const cap = ctx.measureText("H").actualBoundingBoxAscent || c.size * 0.75;
  const full = step * (lines.length - 1) + cap;
  const fit = Math.min(
    1,
    max / Math.max(1, ...lines.map(measure)),
    (h * 0.86) / full,
  );
  const center = clamp(
    (c.y * h) / 100,
    full * fit * 0.5 + h * 0.04,
    h * 0.94 - full * fit * 0.5,
  );
  ctx.translate(0, center - (full * fit) / 2);
  ctx.scale(fit, fit);
  if (c.shadow) {
    ctx.shadowColor = "rgba(0,0,0,.52)";
    ctx.shadowBlur = 10 * fit * ctx.getTransform().a;
    ctx.shadowOffsetY = 2;
  }
  const span = (c.end - c.start) * 0.76,
    interval = Math.min(0.57 / c.speed, span / lines.length);

  let cursor = 0;
  const marks =
    c.wordStarts?.length === text.trim().split(/\s+/).length
      ? c.wordStarts
      : null;
  const length = c.end - c.start;
  const at = (j) => Math.min(0.93, marks[j] / Math.max(1, c.speed)) * length;
  lines.forEach((str, i) => {
    const begin = cursor;
    cursor += str.trim().split(/\s+/).length;
    const age = t - c.start - (marks ? at(begin) : i * interval),
      anim = c.anim;
    if (age < 0 && anim !== "None") return;
    const u = unit(
        (age + (anim === "Typewriter" ? 0.02 : 0)) /
          Math.min(
            (anim === "Typewriter" ? 0.175 : 0.34) / c.speed,
            interval * 0.94,
            marks ? Math.max(0.01, length - at(begin)) * 0.78 : Infinity,
          ),
      ),
      k = 1 - (1 - u) ** 3;
    const width = measure(str);
    let x =
      c.align === "left"
        ? (c.x * w) / 100 / fit
        : c.align === "right"
          ? (w * (1 - c.x / 100)) / fit - width
          : (w / fit - width) / 2;
    ctx.save();
    ctx.translate(x, i * step + cap);
    ctx.fillStyle = c.highlight && i === lines.length - 1 ? c.accent : c.color;
    if (anim === "Typewriter" || anim === "Wipe") {
      ctx.translate(-0.18 * c.size * (1 - k), 0);
      ctx.beginPath();
      ctx.rect(-c.size, -c.size * 1.2, c.size + width * k, c.size * 1.65);
      ctx.clip();
      if (anim === "Typewriter" && u < 1) {
        ctx.save();
        ctx.fillStyle = c.accent;
        ctx.fillRect(width * k - 7, -cap, 7, cap);
        ctx.restore();
      }
    } else if (anim === "Slide up") {
      ctx.translate(0, (1 - k) * step);
      ctx.globalAlpha = k;
    } else if (anim === "Fade") ctx.globalAlpha = u;
    else if (anim === "Blur" && u < 1) {
      ctx.filter = "blur(" + (1 - k) * 15 + "px)";
      ctx.globalAlpha = k;
    } else if (anim === "Bounce" || anim === "Impact") {
      const s =
        anim === "Bounce"
          ? k + Math.sin(u * Math.PI) * 0.23
          : 1 + (1 - k) * 0.65;
      ctx.translate(width / 2, -cap / 2);
      ctx.scale(s, s);
      ctx.translate(-width / 2, cap / 2);
      ctx.globalAlpha = k;
    } else if (anim === "Glitch" && u < 1) {
      ctx.save();
      ctx.fillStyle = c.accent;
      ctx.fillText(str, Math.sin(age * 170) * 32 * (1 - u), 4);
      ctx.restore();
      ctx.translate(Math.cos(age * 120) * 23 * (1 - u), 0);
    } else if (anim === "Word pop") {
      let words = str.split(/\s+/),
        prefix = "";
      words.forEach((word, j) => {
        const pop = marks
          ? unit(
              (t - c.start - at(begin + j)) / Math.min(0.105, length * 0.055),
            )
          : unit(((age / interval) * words.length - j) * 2);
        ctx.globalAlpha = pop;
        ctx.fillText(word, measure(prefix), 0.16 * c.size * (1 - pop));
        prefix += word + " ";
      });
      ctx.restore();
      return;
    }
    ctx.fillText(str, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}
export function draw(canvas, p, seconds) {
  const ctx = canvas.getContext("2d"),
    [w, h] = dimensions(p.ratio);
  const t = clamp(seconds, 0, duration(p) - 0.0001);
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const image = active(p, "visual", t);
  const text = !p.mute.text && active(p, "text", t);
  const isHook =
    image?.isHook ?? (image && image.asset === p.hook && image.start === 0);
  const blank = p.blackBackground && text && !isHook;
  ctx.fillStyle = blank ? "#000000" : "#060607";
  ctx.fillRect(0, 0, w, h);
  if (!p.mute.visual && !blank) {
    if (image) picture(ctx, image, w, h, t);
    else if (text && p.background)
      picture(
        ctx,
        {
          asset: p.background,
          start: text.start,
          end: text.end,
          offset: 0,
          fit: "Cover",
          scale: 1,
          panX: 50,
          panY: 50,
          dark: 28,
        },
        w,
        h,
        t,
      );
  }
  if (text) title(ctx, text, w, h, t);
  if (p.bar) {
    ctx.fillStyle = text?.accent || p.style.accent;
    ctx.fillRect(0, 0, (w * t) / duration(p), 7);
  }
}
export async function renderMP4(p, short, fps, progress, signal) {
  const [width, height] = dimensions(p.ratio, short),
    seconds = duration(p);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const settings = {
    codec: fps === 60 || width > 1920 ? "avc1.4d4033" : "avc1.4d4028",
    width,
    height,
    framerate: fps,
    bitrate: short === 1080 ? 10000000 : 4800000,
  };
  if (
    !window.VideoEncoder ||
    !(await VideoEncoder.isConfigSupported(settings)).supported
  )
    throw Error(
      "Use desktop Chrome or Edge with H.264 support, or try 720p / 30 fps.",
    );
  const sound = p.clips.some(
    (c) => c.volume && !p.mute[c.track] && cache.get(c.asset)?.buffer,
  );
  const audioConfig = {
    codec: "mp4a.40.2",
    numberOfChannels: 2,
    sampleRate: 48000,
    bitrate: 160000,
  };
  if (sound && !(await AudioEncoder.isConfigSupported(audioConfig)).supported)
    audioConfig.codec = "opus";
  const target = new ArrayBufferTarget(),
    mux = new Muxer({
      target,
      fastStart: "in-memory",
      firstTimestampBehavior: "offset",
      video: { codec: "avc", width, height, frameRate: fps },
      audio: sound
        ? {
            codec: audioConfig.codec === "opus" ? "opus" : "aac",
            numberOfChannels: 2,
            sampleRate: 48000,
          }
        : undefined,
    });
  let error, ae, ve;
  const check = () => {
    if (error) throw error;
    signal.throwIfAborted();
  };
  try {
    if (sound) {
      const offline = new OfflineAudioContext(
        2,
        Math.ceil(seconds * 48000),
        48000,
      );
      schedule(p, offline);
      const track = await offline.startRendering();
      ae = new AudioEncoder({
        output: (data, meta) => mux.addAudioChunk(data, meta),
        error: (e) => (error = e),
      });
      ae.configure(audioConfig);
      const channels = [0, 1].map((i) => track.getChannelData(i));
      for (let i = 0; i < track.length; i += 4800) {
        check();
        const n = Math.min(track.length - i, 4800),
          data = new Float32Array(n * 2);
        channels.forEach((ch, j) => data.set(ch.subarray(i, i + n), n * j));
        const part = new AudioData({
          format: "f32-planar",
          numberOfChannels: 2,
          numberOfFrames: n,
          sampleRate: 48000,
          timestamp: Math.round((i / 48000) * 1e6),
          data,
        });
        ae.encode(part);
        part.close();
        if (ae.encodeQueueSize > 50) await ae.flush();
      }
      await ae.flush();
    }
    ve = new VideoEncoder({
      output: (data, meta) => mux.addVideoChunk(data, meta),
      error: (e) => (error = e),
    });
    ve.configure(settings);
    await document.fonts.ready;
    const count = Math.ceil(seconds * fps);
    for (let i = 0; i < count; i++) {
      check();
      await videoAt(p, i / fps, false, true);
      draw(canvas, p, i / fps);
      const stamp = (j) => Math.round((j * 1e6) / fps);
      const frame = new VideoFrame(canvas, {
        timestamp: stamp(i),
        duration: stamp(i + 1) - stamp(i),
      });
      ve.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      if (i % 5 === 0) progress((i + 1) / count);
      while (ve.encodeQueueSize > 6) {
        check();
        await new Promise((ok) => setTimeout(ok, 6));
      }
    }
    await ve.flush();
    check();
    mux.finalize();
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    for (let encoder of [ae, ve])
      if (encoder && encoder.state !== "closed") encoder.close();
  }
}
