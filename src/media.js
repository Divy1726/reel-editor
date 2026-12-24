import { videoSource } from "./patchFrames.js";
import { automateMusic, effects, voiceGain } from "./audioTools";
import { id, envelope, active, clamp } from "./model";
import { parseGIF, decompressFrames } from "gifuct-js";
export const cache = new Map();
export const audio = new AudioContext({ sampleRate: 48000 });
const database = new Promise((resolve, reject) => {
  const req = indexedDB.open("reelforge-studio", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("studio");
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
export async function store(key, value) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(
        "studio",
        value === undefined ? "readonly" : "readwrite",
      ),
      s = tx.objectStore("studio");
    const req =
      value === undefined
        ? s.get(key)
        : value === null
          ? s.delete(key)
          : s.put(value, key);
    // A page can terminate before request callbacks run. Commit as soon as
    // the write is queued rather than relying on an idle event loop.
    if (value !== undefined) tx.commit?.();
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () =>
      reject(
        tx.error?.name === "QuotaExceededError"
          ? Error("Local storage is full. Free space before trying again.")
          : tx.error,
      );
  });
}
// Debounced edits should survive a quick refresh or a switch to another app.
// Start the transaction while the document can still schedule IndexedDB work.
export function flushOnExit(flush) {
  const onVisibility = () => {
    if (document.hidden) flush();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", flush);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", flush);
  };
}

// Saved cuts share media records. Only update snapshot metadata, atomically,
// so a second open tab cannot restore a deleted copy by saving another one.
export async function editVersions(transform) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction("studio", "readwrite");
    const bucket = tx.objectStore("studio");
    const get = bucket.get("versions");
    let next;
    get.onsuccess = () => {
      next = transform(get.result || []);
      bucket.put(next, "versions");
    };
    tx.oncomplete = () => resolve(next);
    tx.onabort = () => reject(tx.error);
  });
}
// All accepted take files, scene patches and recovered recipes commit together.
export async function storeReviewFiles(files, signal) {
  const db = await database;
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("studio", "readwrite");
    const cancel = () => {
      try {
        tx.abort();
      } catch {}
    };
    const finish = () => signal.removeEventListener("abort", cancel);
    tx.oncomplete = () => {
      finish();
      resolve();
    };
    tx.onabort = () => {
      finish();
      reject(tx.error || Error("Saving cancelled."));
    };
    signal.addEventListener("abort", cancel, { once: true });
    try {
      for (const [key, value] of files)
        tx.objectStore("studio").put(value, key);
    } catch (e) {
      cancel();
      reject(e);
    }
  });
}
export const waitFor = (el, event) =>
  new Promise((ok, bad) => {
    const clean = () => {
      clearTimeout(timer);
      el.removeEventListener(event, done);
      el.removeEventListener("error", fail);
    };
    function done() {
      clean();
      ok();
    }
    function fail() {
      clean();
      bad(Error("Cannot decode this media. Try H.264 MP4, WAV or JPG."));
    }
    const timer = setTimeout(fail, 15000);
    el.addEventListener(event, done);
    el.addEventListener("error", fail);
  });
// Original four-chord demo loop, synthesized locally.
function drift() {
  const sr = 24000,
    b = audio.createBuffer(1, 30 * sr, sr),
    s = b.getChannelData(0);
  for (let n = 0; n < 60; n++) {
    let notes = [
      [146.83, 220, 293.66, 349.23],
      [116.54, 174.61, 233.08, 293.66],
      [174.61, 261.63, 349.23, 440],
      [130.81, 196, 261.63, 329.63],
    ][Math.floor(n / 8) % 4];
    let freq = notes[[0, 2, 1, 3, 2, 3, 1, 2][n % 8]];
    for (let i = 0; i < sr * 2.8 && n * 0.5 * sr + i < s.length; i++) {
      let t = i / sr,
        a = t * freq * 2 * Math.PI,
        k = n * 0.5 * sr + i;
      s[k] +=
        (0.16 * Math.sin(a) +
          0.055 * Math.sin(2.005 * a) +
          0.03 * Math.sin(3 * a)) *
        Math.min(1, t * 40) *
        (0.34 + 0.66 * Math.pow(Math.cos(n * 0.91), 2)) *
        Math.exp(-t * (3.4 + (n % 4) * 0.65)) *
        Math.min(1, (s.length - k) / sr);
    }
  }
  for (let i = 0; i < s.length; i++) {
    const t = i / sr,
      beat = t % 0.25;
    s[i] +=
      0.04 *
      Math.sin(2 * Math.PI * beat * (82 - 60 * beat)) *
      Math.exp(-beat * 23) *
      Math.pow(Math.cos(t * 0.84), 2) *
      Math.min(1, 30 - t);
  }
  return b;
}
function gifReader(data) {
  const gif = parseGIF(data),
    w = gif.lsd.width,
    h = gif.lsd.height;
  if (w * h * gif.frames.length > 55000000)
    throw Error("Large GIF. Convert to a short MP4 first.");
  const frames = decompressFrames(gif, true);
  let end = 0;
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  const ctx = surface.getContext("2d"),
    patch = document.createElement("canvas");
  const pictures = frames.map((f) => {
    const d = f.dims;
    patch.width = d.width;
    patch.height = d.height;
    const before = f.disposalType === 3 ? ctx.getImageData(0, 0, w, h) : null;
    patch
      .getContext("2d")
      .putImageData(new ImageData(f.patch, d.width, d.height), 0, 0);
    ctx.drawImage(patch, d.left, d.top);
    const copy = surface.cloneNode();
    copy.getContext("2d").drawImage(surface, 0, 0);
    if (before) ctx.putImageData(before, 0, 0);
    else if (f.disposalType === 2)
      ctx.clearRect(d.left, d.top, d.width, d.height);
    end += (f.delay || 100) / 1000;
    return { image: copy, end };
  });
  return {
    decodedBytes: w * h * 4 * frames.length,
    duration: end,
    frame: (t) =>
      pictures.find((f) => f.end > t % end)?.image || pictures[0].image,
  };
}
// Several previews can request the same asset before its first decode ends.
// Share the in-flight work, and let a failed decode be retried.
const preparing = new Map();
export function playbackAssets(project) {
  const files = new Map(project.assets.map((a) => [a.id, a]));
  for (const clip of project.clips)
    for (const item of clip.renders || [])
      if (item.id) files.set(item.id, item);
  return [...files.values()];
}
// Only evict records that have left the editor history. Script Studio and
// provisional reviews may own other entries even when the editor is hidden.
export function releasePastMedia(retired, live, budget = 384 * 1024 ** 2) {
  if (!retired.length) return;
  let total = 0;
  for (const item of cache.values()) total += item.decodedBytes || 0;
  if (total <= budget && cache.size < 80) return;
  const pinned = new Set(live.flatMap(playbackAssets).map((a) => a.id));
  for (const { id } of retired.flatMap(playbackAssets)) {
    const item = cache.get(id);
    if (
      !item ||
      pinned.has(id) ||
      preparing.has(id) ||
      item.el === current ||
      item.el?.paused === false
    )
      continue;
    if (item.el instanceof HTMLVideoElement) {
      item.el.removeAttribute("src");
      item.el.load();
    }
    if (item.url?.startsWith("blob:")) URL.revokeObjectURL(item.url);
    cache.delete(id);
  }
}
export async function prepare(a, blob) {
  if (cache.has(a.id)) return cache.get(a.id);
  if (preparing.has(a.id)) return preparing.get(a.id);
  const job = decodeAsset(a, blob);
  preparing.set(a.id, job);
  try {
    return await job;
  } finally {
    preparing.delete(a.id);
  }
}
async function decodeAsset(a, blob) {
  if (!a.builtin && !blob) blob = await store(a.id);
  if (!a.builtin && !blob) throw Error("Missing media: " + a.name);
  const objectUrl =
    !a.url && a.type !== "audio" && blob
      ? URL.createObjectURL(blob)
      : undefined;
  const r = { url: a.url || objectUrl };
  try {
    if (a.type === "audio" || a.type === "video") {
      if (a.type === "video") {
        const v = document.createElement("video");
        v.playsInline = true;
        v.muted = true;
        v.preload = "auto";
        const ready = waitFor(v, "loadeddata");
        r.el = v;
        v.src = r.url;
        await ready;
        if (!v.videoWidth || !Number.isFinite(v.duration))
          throw Error("Invalid video");
        r.duration = v.duration;
      }
      try {
        r.buffer =
          a.id === "drift"
            ? drift()
            : await audio.decodeAudioData(await blob.arrayBuffer());
      } catch {
        if (a.type === "audio") throw Error("Audio format not supported");
      }
      if (r.buffer) {
        r.duration ??= r.buffer.duration;
        // Include speech recorded on either stereo channel, without phase cancellation.
        r.levels = envelope(r.buffer.getChannelData(0), r.buffer.sampleRate);
        for (let channel = 1; channel < r.buffer.numberOfChannels; channel++) {
          const other = envelope(
            r.buffer.getChannelData(channel),
            r.buffer.sampleRate,
          );
          for (let i = 0; i < r.levels.length; i++)
            r.levels[i] = Math.max(r.levels[i], other[i]);
        }
      }
    } else if (a.type === "gif")
      Object.assign(r, gifReader(await blob.arrayBuffer()));
    else {
      const im = new Image();
      im.src = r.url;
      await im.decode();
      r.el = im;
    }
    r.decodedBytes ??=
      (r.buffer ? r.buffer.length * r.buffer.numberOfChannels * 4 : 0) +
      (r.el
        ? (r.el.videoWidth || r.el.naturalWidth || 0) *
          (r.el.videoHeight || r.el.naturalHeight || 0) *
          4
        : 0);
    cache.set(a.id, r);
    return r;
  } catch (error) {
    if (r.el instanceof HTMLVideoElement) {
      r.el.removeAttribute("src");
      r.el.load();
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    throw error;
  }
}
export async function importFile(file) {
  const type = file.type.includes("gif") ? "gif" : file.type.split("/")[0];
  if (!["audio", "image", "video", "gif"].includes(type))
    throw Error("Unsupported format: " + file.name);
  const a = { id: id(), type, name: file.name };
  const r = await prepare(a, file);
  try {
    await store(a.id, file);
  } catch (error) {
    cache.delete(a.id);
    if (r.url) URL.revokeObjectURL(r.url);
    throw error;
  }
  return { ...a, duration: r.duration };
}
export function schedule(p, context, t = 0) {
  const sources = [];
  effects(p, context, t, sources, (event) => cache.get(event.sampleId)?.buffer);
  for (let c of p.clips) {
    const b = cache.get(c.asset)?.buffer;
    if (!b || !c.volume || c.end <= t || p.mute[c.track]) continue;
    const node = context.createBufferSource(),
      gain = context.createGain();
    node.buffer = b;
    node.loop = c.track === "music" && !c.oneShot;
    gain.gain.value = c.volume;
    if (p.master && c.track === "voice") {
      const media = cache.get(c.asset);
      media.norm ??= voiceGain(b);
      gain.gain.value *= media.norm;
    }
    if (p.duck && c.track === "music" && !c.oneShot)
      automateMusic(context, gain.gain, c, b, p, cache.get(p.voice), t);
    node.connect(gain);
    // A separate gain stage preserves music ducking and voice mastering.
    if (c.reviewLevels?.length) {
      const trim = context.createGain(),
        param = trim.gain;
      const from = Math.max(t, c.start) - c.start;
      const levels = c.reviewLevels;
      const factor = (x) =>
        levels.findLast((v) => x >= v.from && x < v.to)?.factor ?? 1;
      param.value = factor(from);
      let last = from;
      for (const time of [
        ...new Set(levels.flatMap((v) => [v.from, v.to])),
      ].sort((a, b) => a - b)) {
        if (time <= from || time >= c.end - c.start) continue;
        const at = context.currentTime + c.start + time - t;
        param.setValueAtTime(
          factor(last),
          at - Math.min(0.006, (time - last) / 2),
        );
        param.linearRampToValueAtTime(factor(time), at);
        last = time;
      }
      gain.connect(trim).connect(context.destination);
    } else gain.connect(context.destination);
    const pos = (c.offset || 0) + Math.max(0, t - c.start);
    if (!node.loop && pos >= b.duration) continue;
    node.start(
      context.currentTime + Math.max(0, c.start - t),
      pos % b.duration,
      c.end - Math.max(c.start, t),
    );
    sources.push(node);
  }
  return () =>
    sources.forEach((s) => {
      s.stop();
      s.disconnect();
    });
}
let current = null;
let videoRequest = 0;
export function disposeRenders(items) {
  for (const item of items) {
    if (!item.render || item.kept) continue;
    const value = cache.get(item.render.id);
    if (value?.url) {
      value.el?.pause();
      value.el?.removeAttribute("src");
      URL.revokeObjectURL(value.url);
    }
    cache.delete(item.render.id);
  }
}

export function pauseVideo() {
  videoRequest++;
  current?.pause();
  current = null;
}
export async function videoAt(p, t, playing, exact = false) {
  const c = active(p, "visual", t);
  const source = c && videoSource(c, t);
  if (source?.patch && !cache.has(source.id)) {
    const request = ++videoRequest;
    await prepare(source.patch);
    if (request !== videoRequest) return;
  }
  const v = cache.get(source?.id)?.el;
  const switching = v !== current;
  if (switching) pauseVideo();
  if (!(v instanceof HTMLVideoElement) || p.mute.visual) return;
  const request = ++videoRequest;
  current = v;
  const time = source.time;
  // Generated hooks are CFR at 30 fps. At exact frame boundaries Chrome
  // can select the previous sample after MP4 timescale rounding. Seek into
  // the intended sample, including when the editor exports at 60 fps.
  const generated =
    (exact || !!source.patch || !!c.renders?.length) &&
    (source.patch || (c.asset === p.sceneAsset && p.generatedHookFps === 30));
  const pos = clamp(
    generated ? (Math.floor(time * 30 + 1e-6) + 0.5) / 30 : time,
    0,
    Math.max(0, v.duration - (generated ? 0.001 : 0.04)),
  );
  if (!playing || pos >= v.duration - 0.04) v.pause();
  if ((!playing || exact || switching || !v.seeking) &&
      Math.abs(v.currentTime - pos) > (playing && !exact && !switching ? 0.075 : 0.0005))
    v.currentTime = pos;
  // Preview starts and loops share the export decoder. Let its seek settle
  // before starting the audio clock, and discard superseded play requests.
  if (exact && v.seeking) await waitFor(v, "seeked");
  if (request !== videoRequest) return;
  if (playing && v.paused && pos < v.duration - 0.04) {
    if (exact) await v.play();
    else v.play().catch(() => {});
  }
}
export function download(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
