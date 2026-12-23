import { styledClip } from "./patchFrames.js";
import { syncVoice } from "./sync.js";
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
  "Voice build",
  "Phrase",
  "Phrases",
  "Karaoke",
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
  tags: true,
  style: { ...base },
  hook: "",
  hookScript: "",
  pauseOnly: false,
  pauseMs: 180,
  textStart: null,
  gapAsset: "",
  hookCaptions: true,
  blackBackground: false,
  background: "",
  voice: "",
  inserts: [],
  bar: false,
  barPosition: "top",
  preset: "Classic",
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
    [5, 5, "EVERY DAY\nLOOKS THE\nSAME."],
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
      { ...mediaClip(assets[i], start, end), dark: i === 0 ? 34 : 24 },
      textClip(text, start, end, {
        y: 42,
        spacing: 1.02,
        size: 264,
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
// Tag processing never changes the source text. Numeric anchors remain timing data.
const direction = /\[(?![\d:.,]+\])([^\[\]\r\n]+)\]/g;
import { scenes } from "./motion.js";
const pauseSeconds = new Map([
  ["short pause", 0.35],
  ["pause", 0.5],
  ["long pause", 0.9],
  ["beat", 0.25],
]);
export function tagCount(raw) {
  return raw.match(direction)?.length || 0;
}
function stripDirections(line) {
  return line
    .replace(direction, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([,.;?!।])/g, "$1")
    .trim();
}
export function parseScript(raw, tags = true, styled = false) {
  const text = raw
    .replace(/\r\n?|[\u2028\u2029]/g, "\n")
    .replace(/\\+[ \t]*$/gm, "")
    .trim();
  if (!text) return [];
  if (/^\s*\d+(?::\d+){1,2}(?:[.,]\d+)?\s*-->/m.test(text)) {
    const cues = text.split(/\n\s*\n/).flatMap((block) => {
      const lines = block.split("\n"),
        i = lines.findIndex((x) => x.includes("-->"));
      if (i < 0) return [];
      const [s, e] = lines[i].trim().split(/\s*-->\s*/);
      const body = lines
        .slice(i + 1)
        .join("\n")
        .replace(/<[^>]*>/g, "")
        .trim();
      if (!body) throw Error("Invalid subtitle file");
      const caption = tags
        ? body.split("\n").map(stripDirections).filter(Boolean).join("\n")
        : body;
      return [
        {
          start: timeValue(s),
          end: timeValue(e.split(/\s/)[0]),
          text: caption,
        },
      ];
    });
    if (!cues.length) throw Error("Invalid subtitle file");
    return cues.filter((c) => c.text);
  }
  const cues = [];
  let pending = {},
    block = 0;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      block++;
      continue;
    }
    if (styled && tags) {
      for (const m of line.matchAll(direction)) {
        const cmd = m[1].trim().toLowerCase();
        if (
          /^(boy|girl|man|woman|speaker|voiceover|narrator|clear|app reveal|logo|outro|phone notification)/.test(
            cmd,
          )
        )
          block++;
        if (cmd.startsWith("phone notification")) {
          pending.ding = true;
          pending.stamp = m[1]
            .match(/\d{1,2}:\d\d\s*(?:am|pm)?/i)?.[0]
            ?.toUpperCase();
        }
        if (cmd === "logo" || cmd === "app reveal") pending.logoReveal = true;
        if (cmd === "outro") pending.slate = true;
        if (Object.hasOwn(scenes, cmd)) pending.sceneHint = cmd;
        if (cmd === "underline") pending.underline = true;
      }
    }
    // Only a physical newline starts a new plain-text cue.
    const clean = tags && tagCount(line) ? stripDirections(line) : line;
    const anchored = clean.match(/^\[([\d:.,]+)\]\s*(.*)$/);
    const body = anchored ? anchored[2] : clean;
    if (body) {
      cues.push({
        text: body,
        ...(anchored ? { start: timeValue(anchored[1]) } : {}),
        ...(styled ? { ...pending, block } : {}),
      });
      pending = {};
    }
    if (anchored) continue;
    const cue = cues.at(-1);
    if (tags && cue) {
      for (const match of line.matchAll(direction)) {
        const duration = pauseSeconds.get(match[1].trim().toLowerCase());
        if (duration) cue.pause = (cue.pause || 0) + duration;
      }
    }
  }
  return cues;
}
export function scriptCues(p) {
  const cues = parseScript(
    p.script,
    p.tags,
    p.richTags ?? p.preset === "TYP Signature",
  );
  for (const [i, value] of Object.entries(p.anchors || {}))
    if (cues[i]) cues[i].start = value;
  const sync = p.tagSync;
  if (
    sync &&
    sync.tags === (p.tags !== false) &&
    sync.marks.length === cues.length
  ) {
    return cues.map((c, i) => ({
      ...c,
      start: p.anchors?.[i] ?? sync.marks[i],
    }));
  }
  return cues;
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
        .map(
          (c) =>
            c.text
              .split(/\s+/)
              .reduce((w, s) => w + Math.pow(s.length, 0.62), 0) +
            (c.pause || 0) * 6,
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
        // A short pinned caption can contain more words than milliseconds.
        // Rounding must never move two word boundaries onto the same time.
        const lower = times[i - 1] + gap,
          upper = end - gap * (r - i);
        times[i] = clamp(round(at), lower, upper);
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
export function hookLength(p) {
  const asset = p.assets.find((a) => a.id === p.hook);
  return asset ? p.hookEnd || asset.duration || 3 : 0;
}
export function scriptOffset(p) {
  return p.scriptRange === "after" ? hookLength(p) : 0;
}

// A hook's audio boundary may extend past its actual source footage.
export function hookGap(p) {
  const hook = p.assets.find((a) => a.id === p.hook);
  const end = hookLength(p);
  if (hook?.type !== "video" || !hook.duration || end - hook.duration < 0.001)
    return null;
  return { start: hook.duration, end };
}
export function timelineGap(p) {
  const hook = p.clips.find((c) => c.isHook && c.hookBoundary);
  if (!hook) return null;
  const end = hook.hookBoundary;
  let start = hook.end;
  for (const clip of p.clips
    .filter((c) => c.track === "visual" && c !== hook)
    .sort((a, b) => a.start - b.start)) {
    if (clip.end <= start) continue;
    if (clip.start > start) break;
    start = Math.max(start, clip.end);
  }
  const next = p.clips
    .filter((c) => c.track === "visual" && c.start > start)
    .reduce((limit, c) => Math.min(limit, c.start), end);
  return next - start >= 0.001 ? { start, end: next } : null;
}
export function fillHookGap(project, assetId) {
  const gap = timelineGap(project),
    asset = project.assets.find((a) => a.id === assetId);
  if (!gap || !asset || asset.type === "audio") return project;
  const filler = {
    ...mediaClip(asset, gap.start, gap.end),
    isHook: true,
    isGapFill: true,
  };
  return { ...project, gapAsset: asset.id, clips: [...project.clips, filler] };
}
function timeSection(cues, span, windows, options) {
  const baseline = align(cues, span);
  return windows?.length || options.pauseOnly
    ? syncVoice(cues, span, windows || [], baseline, options)
    : { timed: baseline };
}

export function analyzeTiming(p, levels) {
  const voice = p.assets.find((a) => a.id === p.voice);
  const cues = scriptCues(p);
  if (!cues.length) throw Error("Enter your voiceover script first.");
  const offset = scriptOffset(p);
  if (p.pauseOnly && (!voice || !levels?.length))
    throw Error("Import a voiceover to use Pause only.");
  const pinned = p.textStart != null && cues[0].start == null;
  if (pinned) {
    const min = p.hookCaptions === false ? hookLength(p) : offset;
    if (p.textStart < min || p.textStart >= voice?.duration)
      throw Error(
        "Set text start at or after " +
          round(min) +
          "s and before the voiceover ends.",
      );
    cues[0].start = round(p.textStart - offset);
  }
  const length =
    voice?.duration ||
    offset +
      (cues.at(-1).end ||
        Math.max(
          (cues.at(-1).start || 0) + 2,
          cues.reduce(
            (s, c) =>
              s +
              Math.max(1.3, c.text.split(/\s+/).length * 0.39) +
              (c.pause || 0),
            0,
          ),
          hookLength(p) - offset,
        ));
  const until = Math.min(length, hookLength(p));
  if ((offset || p.hookCaptions === false) && until >= length) {
    throw Error(
      "No time for text after the hook. Shorten the hook or use a longer voiceover.",
    );
  }
  // Post-hook scripts use their own time origin. Never move the narration itself.
  const windows = offset ? levels?.slice(Math.round(offset * 50)) : levels;
  const span = length - offset;
  const result = timeSection(cues, span, voice && windows, { ...p, offset });
  if (pinned) result.timed[0].source = "Pinned";
  const intro = offset ? parseScript(p.hookScript || "", p.tags) : [];
  intro.forEach((cue, i) => {
    const anchor = p.anchors?.[i - intro.length];
    if (anchor != null) cue.start = anchor;
  });
  const prelude = intro.length
    ? timeSection(
        intro,
        until,
        voice && levels?.slice(0, Math.round(until * 50)),
        { ...p, offset: 0, pauseOnly: p.pauseOnly && p.hookCaptions !== false },
      )
    : null;
  const hookTimed = prelude?.timed ?? [];
  const scan = result.scan;
  if (scan) {
    const introScan = p.hookCaptions !== false && prelude?.scan;
    scan.pauses = [
      ...(introScan?.pauses ?? []),
      ...scan.pauses
        .filter((g) => !pinned || g.from >= cues[0].start)
        .map((g) => ({ ...g, from: g.from + offset, to: g.to + offset })),
    ];
    if (introScan) scan.silent = scan.silent && introScan.silent;
  }
  const timed = result.timed.map((c) => ({
    ...c,
    start: c.start == null ? null : round(offset + c.start),
    end: c.end == null ? null : round(offset + c.end),
  }));
  if (p.hookCaptions === false) {
    // Keep the original indices for pinned inserts when a full script includes the intro.
    for (const cue of timed) {
      if (cue.start < until && cue.end > until) cue.start = until;
    }
  }
  const missing = [...hookTimed, ...timed].filter(
    (c) => c.start == null,
  ).length;
  return { timed, hookTimed, length, until, offset, scan, missing };
}
const logoLine = (text) => /^t\.?\s*y\.?\s*p\.?$/i.test(text.trim());

// Old projects could put both the store card and the standalone logo on
// one clip. Repair the conflicting flag only, without rebuilding the cut.
export function repairOutro(project) {
  if (!project.clips.some((c) => c.slate && c.soloLogo)) return project;
  return {
    ...project,
    clips: project.clips.map((c) =>
      c.slate && c.soloLogo ? { ...c, slate: false } : c,
    ),
  };
}

export function plan(p, levels, analysis = analyzeTiming(p, levels)) {
  const find = (k) => p.assets.find((a) => a.id === k);
  const voice = find(p.voice),
    hook = find(p.hook),
    music = find(p.music);
  if (analysis.missing)
    throw Error(
      analysis.missing + " lines need timing. Open Auto Sync to review pauses.",
    );
  const { timed, hookTimed = [], length, until } = analysis;
  const clips = [];
  if (voice) clips.push(mediaClip(voice, 0, length, "voice"));
  if (music) clips.push(mediaClip(music, 0, length, "music"));
  if (hook)
    clips.push({
      ...mediaClip(hook, 0, Math.min(until, hookGap(p)?.start ?? until)),
      hookBoundary: until,
      isHook: true,
      volume: voice || p.textOnly ? 0 : 1,
    });
  // A blank slot means the actual hook boundary. Even if narration is late,
  // don't move this visual to the middle of the voice track.
  const inserts = p.inserts
    .filter((s) => find(s.id))
    .map((s) => (s.line === "auto" ? { ...s, line: "spread" } : s));
  const pinned = new Set(
    inserts.filter((s) => Number(s.line) > 0).map((s) => Number(s.line) - 1),
  );
  const free = timed.filter(
    (c, i) => c.start >= until - 0.001 && !pinned.has(i),
  );
  const spreadCount = inserts.filter((s) => s.line === "spread").length;
  let seq = 0,
    spread = 0;
  const jobs = inserts.map((s) => {
    const direct = !s.line;
    const slot = direct ? seq++ : 0;
    const cue = direct
      ? free[slot]
      : s.line === "spread"
        ? null
        : timed[Number(s.line) - 1];
    if (!direct && s.line !== "spread" && (!cue || cue.start < until - 0.001))
      throw Error("Choose an insert line after the hook ends.");
    if (direct && slot && !cue)
      throw Error("Add a line for each extra image or pin it manually.");
    const start = direct && !slot ? until : cue?.start;
    return { s, cue, start };
  });
  const remaining = free.filter(
    (c) =>
      c.start >= until && !jobs.some((j) => j.start === c.start || j.cue === c),
  );
  for (const job of jobs) {
    if (job.s.line === "spread") {
      job.cue =
        remaining[
          Math.floor(((spread++ + 0.5) * remaining.length) / spreadCount)
        ];
      job.start = job.cue?.start;
    }
    if (job.start == null || job.start >= length)
      throw Error(
        "Not enough time for inserts. Shorten the hook or add lines.",
      );
  }
  jobs.sort((a, b) => a.start - b.start);
  jobs.forEach(({ s, cue, start }, i) => {
    const end = Math.min(
      jobs[i + 1]?.start ?? length,
      cue?.end ?? timed.find((c) => c.start > start)?.start ?? length,
    );
    if (end - start < 0.001)
      throw Error("Two inserts share the same time. Choose a different line.");
    clips.push({
      ...mediaClip(find(s.id), start, end),
      dark: s.clean ? 0 : 28,
      insert: true,
    });
  });
  const customEnd =
    p.tags !== false &&
    /\[outro\]/i.test(p.script) &&
    !/(?:\bt\.?\s*y\.?\s*p\b|\bios\b|\bandroid\b)/i.test(
      p.script.split(/\[outro\]/i).at(-1),
    ) &&
    !!p.script
      .split(/\[outro\]/i)
      .at(-1)
      .replace(/\[[^\]]+\]/g, "")
      .trim();
  const signature = p.preset === "TYP Signature";
  let group = 0,
    previous,
    lines = 0;
  for (const [num, original] of [...hookTimed, ...timed].entries()) {
    const cue = { ...original };
    // [outro] may introduce several spoken lines. Only a final, non-logo
    // cue can be the store card. The ending option handles a separate CTA.
    if (
      cue.slate &&
      (customEnd || original !== timed.at(-1) || logoLine(cue.text))
    )
      cue.slate = false;
    const insert = clips.find(
      (c) =>
        c.insert &&
        !c.dark &&
        c.start <= cue.start + 0.0001 &&
        c.end > cue.start,
    );
    if (insert) continue;
    if (cue.start < until && p.hookCaptions === false) continue;
    const caption = p.mode === "Captions" || cue.start < until;
    const intro = cue.start < until;
    const grouped = signature && !intro && p.stack !== false;
    if (
      !grouped ||
      !previous ||
      previous.block !== cue.block ||
      previous.end < cue.start - 0.05 ||
      previous.start < until ||
      lines >= 5 ||
      cue.slate ||
      cue.logoReveal ||
      previous.slate ||
      previous.logoReveal ||
      /[.!?।]["”’]?$/u.test(previous.text)
    ) {
      group++;
      lines = 0;
    }
    previous = cue;
    lines++;
    const words = cue.text.trim().split(/\s+/);
    const span = cue.end - cue.start;
    // Store relative offsets so trimming a cue scales the reveal with it.
    const wordStarts =
      words.length < 2
        ? [0]
        : align(
            words.map((text) => ({ text })),
            span,
            levels?.slice(Math.floor(cue.start * 50), Math.ceil(cue.end * 50)),
          ).map((w) => w.start / span);
    clips.push(
      textClip(cue.text, cue.start, cue.end, {
        wordStarts,
        scriptIndex: num - hookTimed.length,
        group: grouped ? group : undefined,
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
        ...(signature && !intro
          ? {
              size: 102,
              font: "Anton",
              spacing: 1.28,
              align: "left",
              x: 8,
              y: 24,
              topAnchor: true,
              anim: "Phrase",
              upper: true,
              highlight: false,
              accent: p.brandColor || "#e00000",
              punch: true,
              underline: true,
            }
          : {}),
        ...(intro
          ? {
              hookText: true,
              ...(signature
                ? {
                    size: 53,
                    y: 76.5,
                    anim: "Phrases",
                    outline: 7,
                    shadow: false,
                  }
                : {}),
              ...p.hookStyle,
            }
          : {}),
        ...(cue.stamp ? { stamp: cue.stamp } : {}),
        ding: cue.ding,
        logoReveal: cue.logoReveal,
        slate: cue.slate,
        ...(cue.underline ? { underline: true, underlineAll: true } : {}),
      }),
    );
  }
  let finish = length;
  const captions = clips.filter((c) => c.track === "text");
  const last = captions.at(-1);
  const tailSlate = p.tags !== false && /\[outro\]\s*$/i.test(p.script);
  if (last && customEnd) {
    Object.assign(last, {
      customEnd: true,
      group: undefined,
      plain: true,
      align: "center",
      x: 7,
      y: 50,
      topAnchor: false,
      punch: false,
      highlight: false,
      underline: false,
    });
  }
  if (last && !customEnd && (p.ending || last.slate || tailSlate)) {
    if (last.slate || /\b(ios|android)\b/i.test(last.text)) {
      last.slate = true;
      last.underline = true;
      last.group = undefined;
      last.end = finish = Math.max(
        length,
        last.start + (p.slateDuration || 3.4),
      );
    } else {
      finish = length + (p.slateDuration || 3.4);
      clips.push(
        textClip("NOW AVAILABLE ON\nIOS +\nANDROID.", length, finish, {
          slate: true,
          underline: true,
          synthetic: true,
          accent: p.brandColor || "#e00000",
        }),
      );
    }
    if (p.tagline?.trim() && !last.slate) {
      const card = clips.at(-1),
        tagStart = card.start;
      card.start += 1.7;
      card.end += 1.7;
      finish += 1.7;
      clips.push(
        textClip(p.tagline.trim(), tagStart, card.start, {
          size: 130,
          font: "Anton",
          spacing: 1.26,
          highlight: true,
          underline: true,
          accent: p.brandColor || "#e00000",
          anim: "Phrase",
          synthetic: true,
        }),
      );
    }
    if (p.slateStyle)
      Object.assign(
        clips.findLast((c) => c.slate),
        p.slateStyle,
      );
    const musicClip = clips.find((c) => c.track === "music");
    if (musicClip) musicClip.end = finish;
  }
  if (signature && p.logo) {
    for (const c of captions) {
      if (logoLine(c.text)) {
        c.soloLogo = true;
        c.group = undefined;
      } else if (/^typ\b/i.test(c.text)) c.logoReveal = true;
    }
  }
  if (signature) {
    // Preserve the voice take and make room for the notification beat.
    for (let i = 1; i < captions.length; i++) {
      const c = captions[i],
        prev = captions[i - 1];
      if (c.ding && p.ding && prev.end >= c.start - 0.01)
        prev.end = Math.min(
          prev.end,
          Math.max(prev.start + 0.08, c.start - 0.44),
        );
    }
  }
  if (signature) {
    for (const c of captions) {
      if (!c.group || c.slate) continue;
      const group = captions.filter((x) => x.group === c.group);
      if (group.at(-1) !== c && !/\p{Lu}{2}/u.test(c.text) && !c.underlineAll) {
        c.punch = false;
        c.underline = false;
      }
      if (
        group.length === 1 &&
        c.punch &&
        !/\p{Lu}{2}/u.test(c.text) &&
        c.text.split(/\s+/).length < 4
      )
        c.highlight = true;
    }
  }
  const built = { ...p, clips, mute: {}, run: undefined };
  return p.gapAsset ? fillHookGap(built, p.gapAsset) : built;
}

export function subtitleFile(p) {
  const stamp = (t) => {
    const ms = Math.round(t * 1000),
      sec = Math.floor(ms / 1000);
    return (
      [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
        .map((x) => String(x).padStart(2, "0"))
        .join(":") +
      "," +
      String(ms % 1000).padStart(3, "0")
    );
  };
  const text = p.clips.filter((c) => c.track === "text");
  const boundaries = [
    ...new Set(
      text.flatMap((c) => [
        c.start,
        c.end,
        ...(c.reviewStyles || []).flatMap((r) =>
          [r.from, r.to].map((x) => clamp(x + c.start, c.start, c.end)),
        ),
      ]),
    ),
  ].sort((a, b) => a - b);
  const cues = [];
  for (let i = 0; i < boundaries.length - 1; i++) {
    const start = boundaries[i],
      end = boundaries[i + 1];
    const entry = text.findLast((c) => c.start <= start && c.end > start);
    if (!entry || Math.round(end * 1000) <= Math.round(start * 1000)) continue;
    const c = styledClip(entry, start);
    if (!c.text?.trim()) continue;
    const prev = cues.at(-1);
    if (prev?.id === c.id && prev.text === c.text && prev.end === start)
      prev.end = end;
    else cues.push({ id: c.id, start, end, text: c.text });
  }
  return cues
    .map((c, i) =>
      [i + 1, stamp(c.start) + " --> " + stamp(c.end), c.text].join("\n"),
    )
    .join("\n\n");
}
