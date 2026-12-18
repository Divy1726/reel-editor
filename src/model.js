export const id = () => crypto.randomUUID();
export const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
export const round = (t) => Math.round(t * 1000) / 1000;
export const clock = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export const ratios = {
  "9:16": "Reel / Story",
  "4:5": "Portrait post",
  "1:1": "Square post",
  "16:9": "Landscape",
  "3:4": "Portrait",
  "4:3": "Classic",
  "21:9": "Cinema",
};
export const dimensions = (ratio, short = 1080) => {
  let [a, b] = ratio.split(":").map(Number);
  return [a, b].map((x) => Math.round((short * x) / Math.min(a, b) / 2) * 2);
};
export const fonts = [
  "Bebas Neue",
  "Anton",
  "Oswald",
  "Inter Variable",
  "Impact",
  "Georgia",
  "Arial",
  "Courier New",
];
export const animations = [
  "Typewriter",
  "Word pop",
  "Slide up",
  "Impact",
  "Fade",
  "Blur",
  "Wipe",
  "Bounce",
  "Glitch",
  "None",
];
export const base = {
  font: "Bebas Neue",
  size: 190,
  color: "#ffffff",
  accent: "#ff5042",
  highlight: true,
  align: "left",
  x: 9,
  y: 45,
  anim: "Typewriter",
  speed: 1,
  upper: true,
  spacing: 1,
  shadow: false,
};
export function textClip(text, start, end, style = {}) {
  return { id: id(), track: "text", start, end, text, ...base, ...style };
}
export function mediaClip(asset, start, end, track = "visual") {
  return {
    id: id(),
    asset: asset.id,
    track,
    start,
    end,
    offset: 0,
    volume: track === "music" ? 0.22 : track === "voice" ? 1 : 0,
    fit: "Cover",
    motion: asset.type === "image" ? "Zoom in" : "Still",
    dark: 0,
    transition: "Cut",
    scale: 1,
    panX: 50,
    panY: 50,
  };
}
export function duration(p) {
  return Math.max(0.1, ...p.clips.map((c) => c.end));
}
export function active(p, track, t) {
  return p.clips.findLast(
    (c) => c.track === track && t >= c.start && t < c.end,
  );
}
export const empty = () => ({
  name: "Untitled reel",
  ratio: "9:16",
  clips: [],
  assets: [],
  mute: {},
  script: "",
  style: { ...base },
  hook: "",
  voice: "",
  inserts: [],
  bar: false,
  mode: "Titles",
  music: "",
});
const photos = [
  ["1500530855697-b586d89ba3ee", "Desert road"],
  ["1500534623283-312aade485b7", "Golden hour"],
  ["1476514525535-07fb3b4ae5f1", "Alpine lake"],
  ["1519681393784-d120267933ba", "Milky Way"],
  ["1500375592092-40eb2168fd21", "Ocean waves"],
  ["1519608487953-e999c86e7455", "Neon city"],
  ["1469474968028-56623f02e42e", "Ridge"],
  ["1470770841072-f978cf4d019e", "Still waters"],
  ["1470071459604-3b5ec3a7fe05", "Daybreak"],
  ["1473448912268-2022ce9509d8", "Forest"],
  ["1486406146926-c627a92ad1ab", "Downtown"],
];
export function demo() {
  const assets = photos.map(([key, name]) => ({
    id: key,
    name: name + ".jpg",
    type: "image",
    url: "/demo/" + key + ".jpg",
    builtin: true,
  }));
  const bed = {
    id: "drift",
    type: "audio",
    name: "Drift.wav",
    duration: 30,
    builtin: true,
  };
  const scenes = [
    [5, 0, "EVERY DAY\nLOOKS THE\nSAME."],
    [9, 1, "UNTIL YOU\nDECIDE TO\nGO."],
    [14, 0, "TAKE THE\nLONG WAY\nHOME."],
    [18, 2, "FIND A\nQUIET PLACE."],
    [22, 4, "LET THE\nWORLD SLOW\nDOWN."],
    [26, 6, "BREATHE IT\nALL IN."],
    [30, 3, "REMEMBER\nTHIS FEELING."],
  ];
  let start = 0,
    clips = [];
  for (let [end, i, text] of scenes) {
    clips.push(
      { ...mediaClip(assets[i], start, end), dark: 18 },
      textClip(text, start, end, {
        y: 43,
        spacing: 1.02,
        size: 211,
        shadow: true,
      }),
    );
    start = end;
  }
  clips.push({ ...mediaClip(bed, 0, 30, "music"), volume: 0.65 });
  return {
    ...empty(),
    assets: [...assets, bed],
    name: "The Long Way Home",
    music: bed.id,
    clips,
    script: scenes.map((s) => s[2].replaceAll("\n", " ")).join("\n"),
  };
}
export function timeValue(s) {
  let bits = s.trim().replace(",", ".").split(":");
  if (bits.some((x) => !/^\d+(\.\d+)?$/.test(x)))
    throw Error("Check the timestamp " + s);
  return round(bits.reduce((t, x) => t * 60 + Number(x), 0));
}
export function parseScript(raw) {
  const text = raw.replace(/\r/g, "").trim();
  if (!text) return [];
  if (text.includes("-->")) {
    const cues = text.split(/\n\s*\n/).flatMap((block) => {
      const lines = block.split("\n"),
        i = lines.findIndex((x) => x.includes("-->"));
      if (i < 0) return [];
      const [s, e] = lines[i].trim().split(/\s*-->\s*/);
      return [
        {
          start: timeValue(s),
          end: timeValue(e.split(/\s/)[0]),
          text: lines
            .slice(i + 1)
            .join("\n")
            .replace(/<[^>]*>/g, "")
            .trim(),
        },
      ];
    });
    if (!cues.length || cues.some((x) => !x.text))
      throw Error("Invalid subtitle file");
    return cues;
  }
  return text.split(/\n+/).flatMap((line) => {
    let m = line.trim().match(/^\[([\d:.,]+)\]\s*(.+)$/);
    if (m) return [{ text: m[2], start: timeValue(m[1]) }];
    return line
      .trim()
      .split(/(?<=[.!?।])\s+/)
      .flatMap((phrase) => {
        const words = phrase.trim().split(/\s+/),
          result = [];
        while (words.length)
          result.push({
            text: words.splice(0, words.length > 10 ? 8 : 10).join(" "),
          });
        return result;
      });
  });
}
// Energy in 20ms windows, keeping quiet breaths from dominating time estimates.
export function envelope(pcm, rate) {
  const hop = Math.max(1, Math.floor(rate * 0.02)),
    out = [];
  for (let i = 0; i < pcm.length; i += hop) {
    let v = 0;
    for (let j = i; j < Math.min(pcm.length, i + hop); j++) v += pcm[j] ** 2;
    out.push(Math.sqrt(v / hop));
  }
  return out;
}
export function align(cues, seconds, levels = []) {
  const n = cues.length;
  if (!n) return [];
  const peak = levels.reduce((a, b) => Math.max(a, b), 0) || 1;
  const energy = levels.map((v) => Math.min(1, v / (0.12 * peak)));
  const cum = [0];
  for (const v of energy) cum.push(cum.at(-1) + 0.055 + v);
  const times = cues.map((c) => c.start);
  if (times[0] == null) times[0] = 0;
  times.push(seconds);
  for (let l = 0; l < n;) {
    let r = l + 1;
    while (times[r] == null) r++;
    const start = times[l],
      end = times[r];
    if (!(end > start))
      throw Error("Check timestamp order and voiceover length.");
    if (r > l + 1) {
      const gap = Math.min(0.24, ((end - start) / (r - l)) * 0.42);
      const weights = cues
        .slice(l, r)
        .map((c) =>
          c.text.split(/\s+/).reduce((w, s) => w + Math.pow(s.length, 0.62), 0),
        );
      let total = weights.reduce((a, b) => a + b, 0),
        used = 0;
      const a = Math.round((start / seconds) * energy.length),
        b = Math.round((end / seconds) * energy.length);
      for (let i = l + 1; i < r; i++) {
        const fraction = (used += weights[i - l - 1]) / total;
        let at = start + (end - start) * fraction;
        if (energy.length) {
          let want = cum[a] + (cum[b] - cum[a]) * fraction,
            k = a;
          while (k < b && cum[k] < want) k++;
          let best = Infinity;
          for (let j = Math.max(a, k - 23); j <= Math.min(b - 1, k + 23); j++) {
            const cost =
              (energy[j] + (energy[j - 1] ?? 1) + (energy[j + 1] ?? 1)) / 3 +
              Math.abs(k - j) * 0.041;
            if (cost < best) {
              best = cost;
              at = (j * seconds) / energy.length;
            }
          }
        }
        times[i] = round(clamp(at, times[i - 1] + gap, end - gap * (r - i)));
      }
    }
    l = r;
  }
  return cues.map((c, i) => {
    const end = c.end ?? times[i + 1];
    if (end <= times[i] || end > seconds + 0.05 || end > times[i + 1] + 0.001)
      throw Error("Cues must fit the voiceover without overlapping.");
    return { ...c, start: times[i], end: Math.min(seconds, end) };
  });
}
export function plan(p, levels) {
  const find = (k) => p.assets.find((a) => a.id === k),
    voice = find(p.voice),
    hook = find(p.hook),
    music = find(p.music);
  const cues = parseScript(p.script);
  if (!cues.length) throw Error("Enter your voiceover script first.");
  const length =
    voice?.duration ||
    Math.max(
      cues.at(-1).end || 0,
      (cues.at(-1).start || 0) + 2,
      cues.reduce(
        (s, c) => s + Math.max(1.3, c.text.split(/\s+/).length * 0.39),
        0,
      ),
      hook?.duration || 0,
    );
  const timed = align(cues, length, levels),
    clips = [];
  const until = hook ? Math.min(length, p.hookEnd || hook.duration || 3) : 0;
  if (voice) clips.push(mediaClip(voice, 0, length, "voice"));
  if (music) clips.push(mediaClip(music, 0, length, "music"));
  if (hook) clips.push({ ...mediaClip(hook, 0, until), volume: voice ? 0 : 1 });
  const inserts = p.inserts.filter((s) => find(s.id)),
    free = timed.filter((c) => c.start >= until - 0.001);
  inserts.forEach((s, i) => {
    const asset = find(s.id);
    const index = s.line
      ? Number(s.line) - 1
      : timed.indexOf(
          free[Math.floor(((i + 0.5) * free.length) / inserts.length)],
        );
    const cue = timed[index];
    if (!cue || cue.start < until - 0.001)
      throw Error("Choose an insert line after the hook ends.");
    if (
      clips.some(
        (c) => c.track === "visual" && Math.abs(c.start - cue.start) < 0.001,
      )
    )
      throw Error("Choose separate lines for each insert.");
    clips.push({
      ...mediaClip(asset, cue.start, cue.end),
      dark: s.clean ? 0 : 28,
    });
  });
  for (const cue of timed) {
    const insert = clips.find(
      (c) => c.track === "visual" && c.start === cue.start && c.start >= until,
    );
    if (insert && !insert.dark) continue;
    const caption = p.mode === "Captions" || cue.start < until;
    clips.push(
      textClip(cue.text, cue.start, cue.end, {
        ...p.style,
        ...(caption
          ? {
              size: 70,
              y: 74,
              x: 7,
              align: "center",
              font: "Inter Variable",
              anim: "Word pop",
              shadow: true,
              highlight: false,
              upper: false,
            }
          : {}),
      }),
    );
  }
  return { ...p, clips, mute: {} };
}
