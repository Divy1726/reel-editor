import { videoSource, styledProject } from "./patchFrames.js";
import { kinetic } from "./kinetic";
import { masterMix } from "./audioTools";
import { active, duration, dimensions, clamp } from "./model";
import { cache, videoAt, schedule } from "./media";
import { Muxer, ArrayBufferTarget } from "mp4-muxer";
const unit = (t) => clamp(t, 0, 1);
import { title } from "./typography";
export { face } from "./typography";
function picture(ctx, c, w, h, t) {
  const media = cache.get(videoSource(c, t).id),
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
export function draw(canvas, p, seconds, editing) {
  const ctx = canvas.getContext("2d"),
    [w, h] = dimensions(p.ratio);
  const t = clamp(seconds, 0, duration(p) - 0.0001);
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  p = styledProject(p, t);
  const image = active(p, "visual", t);
  const text = !p.mute.text && active(p, "text", t);
  const isHook =
    image?.isHook ?? (image && image.asset === p.hook && image.start === 0);
  const blank = (p.blackBackground || text?.plain) && text && !isHook;
  const until = p.clips.find((c) => c.hookBoundary)?.hookBoundary;
  const sweep = text?.id !== editing && until && p.transition === "Red sweep";
  const outro = sweep ? unit((t - until + 0.6) / 0.6) : 0;
  ctx.fillStyle =
    blank || p.preset === "TYP Signature" || text?.slate
      ? "#000000"
      : "#060607";
  ctx.fillRect(0, 0, w, h);
  if (
    text?.role &&
    !image &&
    !blank &&
    !text.slate &&
    !text.hookText &&
    t >= until
  ) {
    const x = w * 0.31,
      y = h * 0.39;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, w * 0.9);
    glow.addColorStop(0, "rgba(115,0,8,0.19)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }
  if (!p.mute.visual && !blank && !text?.slate && !text?.soloLogo) {
    if (image)
      picture(
        ctx,
        isHook && outro
          ? { ...image, scale: image.scale * (1 + 0.08 * outro) }
          : image,
        w,
        h,
        t,
      );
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
  if (
    text &&
    (!sweep ||
      text.role ||
      t < until ||
      t >= Math.min(until + 0.2, text.start + (text.end - text.start) * 0.48))
  )
    if (image || !kinetic(ctx, p, text, w, h, t, text.id === editing))
      title(ctx, p, text, w, h, t, text.id === editing);
  if (
    isHook &&
    image?.asset === p.sceneAsset &&
    !p.mute.visual &&
    !p.mute.text &&
    !blank &&
    !outro
  ) {
    const local = t - image.start + (image.offset || 0);
    const stamp = p.sceneSounds?.find(
      (s) => s.stamp && local >= s.start && local < s.end,
    );
    if (stamp) {
      ctx.save();
      const size = Math.min(w, h) * 0.035;
      ctx.globalAlpha =
        unit((local - stamp.start) / 0.16) * unit((stamp.end - local) / 0.14);
      ctx.font = "bold " + size + "px monospace";
      ctx.fillStyle = "#ff5156";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 5;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(stamp.stamp, w * 0.075, h * 0.095);
      ctx.restore();
    }
  }
  if (text?.verdict) {
    const mark = text.verdict;
    const age = t - text.start - mark.at * (text.end - text.start);
    if (age >= 0) {
      ctx.save();
      const width = Math.min(w * mark.width, h * 0.95, w * 0.79),
        height = width * 0.31;
      // Leave room for the tilt and the entry overshoot at canvas edges.
      const mx = width * 0.625,
        my = width * 0.285;
      ctx.translate(
        clamp(w * mark.x, mx, w - mx),
        clamp(h * mark.y, my, h - my),
      );
      ctx.rotate(-0.145);
      const zoom = 1 + 0.18 * Math.max(0, 1 - age / 0.11);
      ctx.scale(zoom, zoom);
      ctx.fillStyle = "#19000066";
      ctx.fillRect(-width / 2, -height / 2, width, height);
      ctx.strokeStyle = ctx.fillStyle = p.brandColor || "#ed161f";
      ctx.lineWidth = width * 0.013;
      ctx.strokeRect(-width / 2, -height / 2, width, height);
      ctx.font = height * 0.81 + "px Anton";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("WRONG", 0, 0, width * 0.9);
      ctx.restore();
    }
  }
  if (sweep && t >= until - 0.6 && t < until + 0.37) {
    ctx.save();
    if (t < until) {
      ctx.globalAlpha = outro;
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, w, h);
    } else if (!text?.role || t < text.start) {
      ctx.globalAlpha = unit((until + 0.37 - t) / 0.18);
      ctx.fillStyle = p.brandColor || "#e00000";
      ctx.fillRect(0, h / 2 - 3, w * unit((t - until + 0.04) / 0.22), 6);
    }
    ctx.restore();
  }
  if (p.bar) {
    ctx.fillStyle = text?.accent || p.style.accent;
    ctx.fillRect(
      0,
      p.barPosition === "bottom" ? h - 7 : 0,
      (w * t) / duration(p),
      7,
    );
  }
}
import { performanceMode } from "./performance.js";
export async function renderMP4(p, short, fps, progress, signal, checkpoints) {
  const preference =
    performanceMode() === "cpu" ? "prefer-software" : "prefer-hardware";
  try {
    return await encodeMP4(
      p,
      short,
      fps,
      progress,
      signal,
      preference,
      checkpoints,
    );
  } catch (e) {
    if (signal?.aborted || !e.encoderFailure) throw e;
    progress(0);
    return encodeMP4(p, short, fps, progress, signal, "no-preference");
  }
}
async function encodeMP4(
  p,
  short,
  fps,
  progress,
  signal,
  preference,
  checkpoints,
) {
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
  if (preference !== "no-preference") {
    try {
      const candidate = { ...settings, hardwareAcceleration: preference };
      if ((await VideoEncoder.isConfigSupported(candidate)).supported)
        settings.hardwareAcceleration = preference;
    } catch {}
  }
  const voiceClips = p.clips.filter(
    (c) => c.track === "voice" && c.volume > 0 && !p.mute.voice,
  );
  if (voiceClips.some((c) => !cache.get(c.asset)?.buffer))
    throw Error(
      "Narration could not be decoded. Reload or replace the voice track before exporting.",
    );
  const sound =
    ((!p.mute.music || p.autoSfx) &&
      (p.sfx || p.ding) &&
      p.clips.some(
        (c) =>
          (p.sfx &&
            !p.mute.text &&
            (c.verdict ||
              c.extraHit ||
              c.scene ||
              c.soundHit ||
              (p.autoSfx && c.track === "text"))) ||
          c.ding ||
          c.logoReveal ||
          c.hookBoundary ||
          c.soloLogo,
      )) ||
    p.clips.some(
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
  let error,
    ae,
    ve,
    audioPackets = 0;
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
        output: (data, meta) => {
          mux.addAudioChunk(data, meta);
          audioPackets++;
        },
        error: (e) => (error = e),
      });
      ae.configure(audioConfig);
      const channels = [0, 1].map((i) => track.getChannelData(i));
      if (p.master) masterMix(channels);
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
        // A flush pads a partial AAC frame. Doing it for backpressure
        // adds silence every few seconds even though MP4 duration looks right.
        // Drain the queue without closing the current encoding segment.
        while (ae.encodeQueueSize > 50) {
          check();
          await new Promise((resolve) => setTimeout(resolve, 5));
        }
      }
      await ae.flush();
      check();
      if (!audioPackets)
        throw Error("Audio encoding produced no audio. Retry export.");
    }
    let segment = [];
    ve = new VideoEncoder({
      output: (data, meta) => {
        mux.addVideoChunk(data, meta);
        if (checkpoints) segment.push([data, meta]);
      },
      error: (e) => (error = videoError(e)),
    });
    function videoError(e) {
      return Object.assign(new Error(e.message), { encoderFailure: true });
    }
    try {
      ve.configure(settings);
    } catch (e) {
      throw videoError(e);
    }
    await document.fonts.ready;
    const count = Math.ceil(seconds * fps);
    for (let i = 0; i < count; i++) {
      check();
      if (checkpoints && i % (4 * fps) === 0) {
        const saved = await checkpoints.read(i);
        if (saved && saved.chunks.length === Math.min(count - i, 4 * fps)) {
          for (const args of saved.chunks) mux.addVideoChunk(...args);
          i += saved.chunks.length - 1;
          progress((i + 1) / count);
          continue;
        }
      }
      await videoAt(p, i / fps, false, true);
      draw(canvas, p, i / fps);
      const stamp = (j) => Math.round((j * 1e6) / fps);
      const frame = new VideoFrame(canvas, {
        timestamp: stamp(i),
        duration: stamp(i + 1) - stamp(i),
      });
      try {
        ve.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      } catch (e) {
        throw videoError(e);
      } finally {
        frame.close();
      }
      if (checkpoints && ((i + 1) % (4 * fps) === 0 || i === count - 1)) {
        await ve.flush();
        check();
        await checkpoints.write(Math.floor(i / (4 * fps)) * 4 * fps, {
          chunks: segment,
        });
        segment = [];
      }
      if (i % 5 === 0) progress((i + 1) / count);
      while (ve.encodeQueueSize > 6) {
        check();
        await new Promise((ok) => setTimeout(ok, 6));
      }
    }
    try {
      await ve.flush();
    } catch (e) {
      throw videoError(e);
    }
    check();
    mux.finalize();
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    for (let encoder of [ae, ve])
      if (encoder && encoder.state !== "closed") encoder.close();
  }
}
