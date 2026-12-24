export function searchURL(topic) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: "filetype:video " + topic.trim().slice(0, 80),
    gsrlimit: "8",
    prop: "imageinfo",
    iiprop: "url|mime",
    iiurlwidth: "320",
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  return "https://commons.wikimedia.org/w/api.php?" + params;
}
export function previews(data) {
  return (data?.query?.pages || []).flatMap((p) => {
    const info = p.imageinfo?.[0],
      url = info?.thumburl;
    if (
      !info?.mime?.startsWith("video/") ||
      !/^https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[^?#]+\.jpe?g(?:\?[^#]*)?$/i.test(
        url,
      )
    )
      return [];
    return [
      {
        url: url.split("?")[0],
        title: p.title.replace(/^File:/, ""),
        link:
          "https://commons.wikimedia.org/wiki/" + encodeURIComponent(p.title),
      },
    ];
  });
}
export function styleOf(frames) {
  if (!frames.length) throw Error("No frames to sample.");
  let light = 0,
    change = 0,
    cuts = 0;
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    let diff = 0;
    for (let j = 0; j < frame.length; j++) {
      light += frame[j] / frame.length;
      if (i) diff += Math.abs(frame[j] - frames[i - 1][j]) / frame.length;
    }
    change += diff;
    if (diff > 42) cuts++;
  }
  const n = Math.max(1, frames.length - 1);
  return {
    light: light / frames.length < 103 ? "Low" : "Bright",
    ...(frames.length > 1
      ? {
          pace:
            cuts / n > 0.28 ? "Fast" : cuts / n < 0.08 ? "Slow" : "Balanced",
          motion: change / n < 13 ? "Still" : "Active",
        }
      : {}),
    samples: frames.length,
  };
}
function wait(el, event, signal) {
  return new Promise((resolve, reject) => {
    const done = () => finish(),
      fail = () =>
        finish(Error("Could not read this reference. Try a local MP4.")),
      cancel = () => finish(signal.reason);
    const timer = setTimeout(fail, 10000);
    function finish(e) {
      clearTimeout(timer);
      el.removeEventListener(event, done);
      el.removeEventListener("error", fail);
      signal.removeEventListener("abort", cancel);
      e ? reject(e) : resolve();
    }
    el.addEventListener(event, done);
    el.addEventListener("error", fail);
    signal.addEventListener("abort", cancel);
    if (signal.aborted) cancel();
  });
}
export function frameURL(url, second) {
  if (
    !Number.isInteger(second) ||
    second < 1 ||
    second > 6 ||
    !/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[^?#]+\.jpe?g$/i.test(
      url,
    )
  )
    return null;
  return url.replace(/\/(\d+px)-(?=[^/]+$)/, "/$1-seek%3D" + second + "-");
}
export async function samplePublic(url, signal, read = sampleVisual) {
  const frames = [];
  for (let second = 1; second <= 6; second++) {
    const frame = frameURL(url, second);
    if (!frame) throw Error("Invalid video preview.");
    if (frame === url) break;
    signal.throwIfAborted();
    try {
      const pixels = await read(frame, signal, true);
      frames.push(pixels);
    } catch {
      signal.throwIfAborted();
      break;
    }
  }
  if (frames.length < 3) return read(url, signal);
  return styleOf(frames);
}
export async function sampleVisual(source, signal, raw = false) {
  const local = source instanceof Blob,
    url = local ? URL.createObjectURL(source) : source;
  const el = document.createElement(local ? "video" : "img"),
    c = document.createElement("canvas");
  c.width = 40;
  c.height = 24;
  const ctx = c.getContext("2d", { willReadFrequently: true }),
    frames = [];
  try {
    el.crossOrigin = "anonymous";
    el.referrerPolicy = "no-referrer";
    el.muted = true;
    const ready = wait(el, local ? "loadeddata" : "load", signal);
    el.src = url;
    await ready;
    if (
      local &&
      (!el.videoWidth || !Number.isFinite(el.duration) || el.duration <= 0)
    )
      throw Error("Choose a playable video.");
    const count = local
      ? Math.min(96, Math.max(1, Math.ceil(el.duration * 3)))
      : 1;
    for (let i = 0; i < count; i++) {
      signal.throwIfAborted();
      if (local) {
        const seek = wait(el, "seeked", signal);
        el.currentTime = ((i + 0.5) * el.duration) / count;
        await seek;
      }
      ctx.drawImage(el, 0, 0, 40, 24);
      const pixels = ctx.getImageData(0, 0, 40, 24).data;
      frames.push(
        Uint8Array.from(
          { length: 960 },
          (_, k) =>
            0.21 * pixels[4 * k] +
            0.72 * pixels[4 * k + 1] +
            0.07 * pixels[4 * k + 2],
        ),
      );
    }
    return raw ? frames[0] : styleOf(frames);
  } finally {
    el.removeAttribute("src");
    if (local) {
      el.load();
      URL.revokeObjectURL(url);
    }
  }
}
const key = (p) => "rf-direction-v1:" + p;
export function tasteFor(p) {
  if (!p || p === "default") return null;
  try {
    const t = JSON.parse(localStorage.getItem(key(p)));
    return t?.profile === p ? t : null;
  } catch {
    return null;
  }
}
export function remember(p, t) {
  if (!p || p === "default") return;
  if (!t) localStorage.removeItem(key(p));
  else localStorage.setItem(key(p), JSON.stringify({ ...t, profile: p }));
}
export function learnShot(p, fields) {
  const t = tasteFor(p);
  if (!t) return;
  const updates = {};
  for (const k of ["cameraMove", "lens", "energy"])
    if (typeof fields[k] === "string" && /^[a-z ]{1,24}$/i.test(fields[k]))
      updates[k] = fields[k];
  if (Object.keys(updates).length)
    try {
      remember(p, { ...t, ...updates });
    } catch {}
}
// Online lookup is limited to explicit user text or a local catalogue label.
// Only public JPEG stills cross this boundary. Never fetch the video's audio.
export async function searchPublic(topic, signal) {
  const response = await fetch(searchURL(topic), {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw Error("Search unavailable. Try a local clip.");
  const data = await response.json();
  signal.throwIfAborted();
  return previews(data);
}
export async function moodBoard(results, signal) {
  const samples = [];
  for (const result of results.slice(0, 4)) {
    try {
      samples.push(await sampleVisual(result.url, signal));
    } catch {
      signal.throwIfAborted();
    }
    if (samples.length >= 3) break;
  }
  if (!samples.length)
    throw Error("No preview could be read. Try a local clip.");
  return {
    light:
      samples.filter((g) => g.light === "Low").length > samples.length / 2
        ? "Low"
        : "Bright",
    samples: samples.length,
  };
}
