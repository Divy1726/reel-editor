import { patchProject, styledClip } from "./patchFrames.js";
import { captionReading } from "./directorIntent.js";
import { audioIntent } from "./reviewVoice.js";
import { applyTitleDirection } from "./titleDirection.js";
import { active, clamp, id, scriptCues } from "./model.js";
import { actions } from "./reviewActions.js";
import { scenes, motionAllowed, visualEnabled, percent } from "./motion.js";

export const modes = ["Off", "Quick", "Deep", "Maximum"];
export const scopes = [
  "This scene only",
  "This reel only",
  "Apply to similar scenes",
  "Remember in profile",
];
export const roleOf = (c) =>
  c.slate
    ? "ending"
    : c.soloLogo || c.logoReveal
      ? "logo"
      : c.hookText
        ? "hook"
        : c.role || c.scene || c.track;
const sound = ["soft", "mute", "bass", "sweep", "bell", "louder"];
const logos = ["logoBig", "logoSmall"];
const timing = ["earlier", "later", "sync"];
export const reusable = (k) =>
  !/^(rewrite|retake|voice|music)/.test(k) &&
  !["stamp", "sync", "earlier", "later", "keep", "reset"].includes(k) &&
  Object.hasOwn(actions, k);

export function parseNote(value) {
  if (captionReading(value)) return ["rewrite"];
  const audio = audioIntent(value);
  if (audio) return [audio];
  const s = value.normalize("NFKC").toLowerCase(),
    out = [];
  const add = (key, pattern) => {
    if (pattern.test(s)) out.push(key);
  };
  const remove =
    /remove|off|hata|nikal|band |without|no |mat |nahi|nai |mute/.test(s);
  if (/sound|sfx|audio|ding|bass|whoosh|bell|awaaz|awaz/.test(s)) {
    if (remove) out.push("mute");
    else if (/low|soft|kam|quiet|gentle|halka|dhim/.test(s)) out.push("soft");
    else if (/loud|tez|raise|increase|badh/.test(s)) out.push("louder");
    else if (/ding|bell/.test(s)) out.push("bell");
    else if (/whoosh|sweep/.test(s)) out.push("sweep");
    else if (/bass|hit/.test(s)) out.push("bass");
  }
  const smaller =
    /smaller|shrink|small|chh?ot|kam kar.*(font|size)|reduce size/.test(s);
  const larger = /big|bada|badi|larg|bold|enlarge|(?:size|font) badh/.test(s);
  const logo = /logo|brand icon/.test(s);
  if (smaller || larger)
    out.push(
      logo
        ? smaller
          ? "logoSmall"
          : "logoBig"
        : smaller
          ? "smaller"
          : "bigger",
    );
  if (/\bwrong\b|\bstamp\b/.test(s))
    out.push(remove && !out.includes("mute") ? "simple" : "stamp");
  if (/underline/.test(s)) out.push(remove ? "noLine" : "underline");
  if (/\b(red|laal|white|safed|black|kaala)\b/.test(s) && !logo) {
    const bg = /background|\bbg\b|screen|pura frame/.test(s);
    if (/black|kaala/.test(s)) {
      if (bg) out.push("black");
    } else if (!/stamp|strike|underline|wrong/.test(s))
      out.push(
        /white|safed/.test(s)
          ? bg
            ? "paper"
            : "whiteText"
          : bg
            ? "red"
            : "redText",
      );
  }
  add("center", /cent(er|re)|beech|middle/);
  add("left", /\bleft\b/);
  add("right", /\bright\b/);
  add("down", /nee?che|niche|lower (?:it|caption)|\bdown\b|bottom/);
  if (!out.includes("stamp") && !/speed up|volume up/.test(s))
    add("up", /upar|uper|\bup\b|\btop\b/);
  if (
    /glitch|strike|cross out|typewriter|scan|countdown|timer|word by word|impact/.test(
      s,
    )
  ) {
    if (remove && !out.includes("mute")) out.push("simple");
    else
      for (const [key, re] of [
        ["glitch", /glitch/],
        ["strike", /strike|cross out/],
        ["scan", /scan/],
        ["rate", /countdown|percentage/],
        ["quiz", /timer/],
        ["type", /typewriter/],
        ["build", /word by word/],
        ["impact", /impact/],
      ])
        add(key, re);
  }
  add("slow", /slow|dheere|dhire/);
  add("fast", /faster|speed up/);
  add("simple", /simple|simplify|clean|remove animation/);
  add("sync", /resync|sync (?:kar|with)|voice timing/);
  add("earlier", /earlier|jaldi|pehle/);
  add("later", /later|delay|baad me/);
  add("fit", /contain|fit (?:image|video)/);
  return [...new Set(out)];
}
export function noteTargets(p, n) {
  const first =
    p.clips.find((c) => c.id === n.target) ||
    active(p, "text", n.at) ||
    active(p, "visual", n.at);
  if (!first) return [];
  if (n.scope === scopes[1])
    return p.clips.filter(
      (c) => c.track === first.track && (!c.slate || first.slate),
    );
  if (n.scope === scopes[2])
    return p.clips.filter(
      (c) => roleOf(c) === roleOf(first) && c.track === first.track,
    );
  if (n.end > n.at)
    return p.clips.filter(
      (c) => c.track === first.track && c.start < n.end && c.end > n.at,
    );
  return [first];
}
export function makeProposal(p, n, ops, source = "Chat") {
  const mix = ops.find((k) => /^(music|voice)(Up|Down|Restore|Mute)$/.test(k));
  const anchor =
    p.clips.find((c) => c.id === n.target) || active(p, "text", n.at);
  const window =
    mix &&
    n.scope !== scopes[1] &&
    (n.end > n.at || anchor?.track === "text" || anchor?.track === "visual")
      ? {
          from: n.end > n.at ? n.at : anchor.start,
          to: n.end > n.at ? n.end : anchor.end,
        }
      : null;
  const targets = mix
    ? p.clips.filter(
        (c) =>
          mix.startsWith(c.track) &&
          (n.scope === scopes[1] ||
            (c.end > (window?.from ?? n.at) &&
              c.start < (window?.to ?? n.at + 0.001))),
      )
    : noteTargets(p, n);
  const codes = [...new Set(ops)].filter(
    (k) => Object.hasOwn(actions, k) && k !== "keep",
  );
  return {
    id: id(),
    ...n,
    ops: codes,
    ...(window ? { window } : {}),
    targets: targets.map((c) => c.id),
    role: targets[0] && roleOf(targets[0]),
    source,
  };
}
function change(c, k, n, p) {
  if (/^(voice|music)(Up|Down|Mute|Restore)$/.test(k)) {
    if (!k.startsWith(c.track) || !["voice", "music"].includes(c.track)) return;
    if (n.window) {
      const from = Math.max(n.window.from, c.start) - c.start;
      const to = Math.min(n.window.to, c.end) - c.start;
      const factor = k.endsWith("Mute")
        ? 0
        : k.endsWith("Restore")
          ? 1
          : k.endsWith("Up")
            ? 1.25
            : 0.75;
      c.reviewLevels = [
        ...(c.reviewLevels || []).filter((x) => x.from !== from || x.to !== to),
        { from, to, factor },
      ];
      return;
    }
    if (k.endsWith("Restore")) delete c.reviewLevels;
    const base =
      c.volume || c.previousVolume || (c.track === "voice" ? 1 : 0.22);
    if (k.endsWith("Mute")) {
      c.previousVolume = base;
      c.volume = 0;
    } else {
      p.mute = { ...p.mute, [c.track]: false };
      c.volume = k.endsWith("Restore")
        ? c.previousVolume || base
        : Math.min(2, base * (k.endsWith("Up") ? 1.25 : 0.75));
    }
    return;
  }
  const span = c.end - c.start;
  if (sound.includes(k)) {
    if (c.track !== "text" || (!p.sfx && k !== "mute")) return;
    if (k === "mute") {
      c.fxMuted = true;
      return;
    }
    c.fxMuted = false;
    if (k === "soft" || k === "louder")
      c.fxLevel = clamp(
        (c.fxLevel ?? 1) * (k === "soft" ? 0.5 : 1.45),
        0.05,
        2,
      );
    else {
      c.extraHit = k;
      c.extraAt = clamp((n.at - c.start) / span, 0, 0.88);
    }
    return;
  }
  if (c.track === "visual" && k === "fit") {
    c.fit = "Contain";
    return;
  }
  if (c.track !== "text") return;
  if (k === "rewrite") {
    const text = captionReading(n.request || "");
    if (
      !text ||
      text === c.text ||
      c.slate ||
      c.soloLogo ||
      n.targets.length !== 1
    )
      return;
    c.text = text;
    c.positions = {};
    c.redWords = [];
    c.lineWords = [];
    return;
  }
  if (logos.includes(k)) {
    if (c.logoReveal || c.soloLogo || c.slate)
      c.logoScale = clamp(
        (c.logoScale || 1) * (k === "logoSmall" ? 0.78 : 1.16),
        0.4,
        1.4,
      );
    return;
  }
  if (k === "reset") {
    Object.assign(c, {
      dx: 0,
      dy: 0,
      lineX: 0,
      lineY: 0,
      positions: {},
      logoScale: 1,
    });
    return;
  }
  if (c.slate || c.soloLogo) return;
  if (timing.includes(k)) {
    if (c.hookText || c.beforeCut) return;
    const other = p.clips.filter((x) => x.track === "text" && x.id !== c.id);
    const lo = Math.max(
      0,
      ...other.filter((x) => x.start < c.start).map((x) => x.end),
      ...p.clips.map((x) => x.hookBoundary || 0),
    );
    const hi = Math.min(
      c.end - 0.12,
      ...other.filter((x) => x.start > c.start).map((x) => x.start - 0.12),
    );
    const step =
      Number(n.request?.match(/(\d+(?:\.\d+)?)\s*(?:sec|s\b)/i)?.[1]) || 0.12;
    const next =
      k === "sync" ? c.voiceAt : c.start + (k === "earlier" ? -step : step);
    if (
      !Number.isFinite(next) ||
      hi < lo ||
      (k === "sync" && (next < lo || next > hi))
    )
      return;
    c.start = clamp(next, lo, hi);
    return;
  }
  if (k === "stamp") {
    if (!motionAllowed(c)) return;
    if (/^wrong\b/i.test(c.text)) {
      c.scene = "stamp";
      c.group = undefined;
      return;
    }
    c.verdict = {
      at: clamp((n.at - c.start) / span, 0.08, 0.76),
      x: n.box ? n.box.x + n.box.w / 2 : 0.5,
      y: n.box
        ? n.box.y + n.box.h / 2
        : /^(yes|no)\b/i.test(c.text)
          ? 0.565
          : 0.48,
      width: n.box ? clamp(n.box.w * 1.3, 0.42, 0.86) : 0.76,
    };
    return;
  }
  if (k === "simple" || k === "black") {
    Object.assign(c, {
      scene: undefined,
      anim: "Fade",
      verdict: undefined,
      stampBox: false,
      plain: k === "black" || c.plain,
    });
    return;
  }
  if (Object.hasOwn(scenes, k)) {
    if (!motionAllowed(c) || (k === "rate" && !percent(c.text))) return;
    c.scene = k;
    c.group = undefined;
    c.plain = false;
    return;
  }
  if (k === "bigger" || k === "smaller") {
    c.size = clamp(
      Math.round((c.size || 100) * (k === "bigger" ? 1.18 : 0.84)),
      28,
      270,
    );
    if (c.scene)
      c.motionScale = clamp(
        (c.motionScale || 1) * (k === "bigger" ? 1.12 : 0.89),
        0.6,
        1.5,
      );
  }
  if (k === "slow" || k === "fast") {
    c.speed = clamp((c.speed || 1) * (k === "slow" ? 0.7 : 1.35), 0.4, 2.8);
    if (c.scene === "rate" || c.scene === "quiz") c.reviewPace = c.speed;
  }
  if (
    [
      "left",
      "right",
      "center",
      "down",
      "up",
      "underline",
      "noLine",
      "redText",
      "whiteText",
    ].includes(k)
  ) {
    if (c.scene) {
      c.scene = undefined;
      c.anim = "Voice build";
    }
    if (["left", "right", "center"].includes(k)) {
      c.align = k;
      c.x = k === "center" ? 50 : 8;
      c.dx = 0;
      c.lineX = 0;
    }
    if (k === "up" || k === "down")
      c.dy = clamp((c.dy || 0) + (k === "up" ? -4 : 4), -65, 65);
    const words = c.text.trim().split(/\s+/);
    const selected =
      n.word != null && words[n.word] !== undefined
        ? [n.word]
        : /last word|aakhri/i.test(n.request)
          ? [words.length - 1]
          : words.map((_, i) => i);
    if (k === "underline" || k === "noLine") {
      c.underline = k === "underline";
      c.underlineAll = c.underline && selected.length === words.length;
      c.lineWords = selected;
    }
    if (k === "redText" || k === "whiteText") {
      c.redWords =
        k === "redText"
          ? [...new Set([...(c.redWords || []), ...selected])]
          : (c.redWords || []).filter((i) => !selected.includes(i));
      c.color = "#ffffff";
      c.accent = "#ed161f";
      c.highlight = false;
      c.punch = false;
    }
  }
}
function applyEdit(c, k, n, p) {
  if (
    !(n.end > n.at) ||
    !["text", "visual"].includes(c.track) ||
    timing.includes(k) ||
    sound.includes(k)
  )
    return change(c, k, n, p);
  const from = Math.max(n.at, c.start) - c.start,
    to = Math.min(n.end, c.end) - c.start;
  if (to <= from) return;
  if (!c.reviewStyles && !from && n.end >= c.end) return change(c, k, n, p);
  const points = [
    ...new Set([
      from,
      to,
      ...(c.reviewStyles || [])
        .flatMap((r) => [r.from, r.to])
        .filter((v) => v > from && v < to),
    ]),
  ].sort((a, b) => a - b);
  const styles = [];
  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1],
      end = points[i];
    const before = styledClip(c, c.start + (start + end) / 2);
    const after = { ...before };
    change(after, k, n, p);
    const set = {},
      clear = [];
    for (const key of Object.keys(after)) {
      if (after[key] === before[key]) continue;
      if (after[key] === undefined) clear.push(key);
      else set[key] = after[key];
    }
    if (Object.keys(set).length || clear.length)
      styles.push({ from: start, to: end, set, clear });
  }
  if (styles.length) c.reviewStyles = [...(c.reviewStyles || []), ...styles];
}
export function applyProposals(p, list) {
  const result = { ...p, clips: p.clips.map((c) => ({ ...c })) };
  for (const n of list) {
    for (const c of result.clips) {
      if (!n.targets.includes(c.id)) continue;
      if (n.adjustments) {
        const timing = n.adjustments.find((x) => x.id === c.id);
        if (timing) Object.assign(c, timing);
      } else for (const k of n.ops) applyEdit(c, k, n, result);
    }
  }
  return patchProject(result, list);
}
export function applicable(p, n) {
  const result = applyProposals(p, [n]);
  return (
    JSON.stringify(result.mute) !== JSON.stringify(p.mute) ||
    result.clips.some(
      (c, i) => JSON.stringify(c) !== JSON.stringify(p.clips[i]),
    )
  );
}
export function remembered(p, rules = []) {
  if (!Array.isArray(rules) || !rules.length) return p;
  const apply = (clips) => {
    const notes = rules
      .filter((r) => r && Array.isArray(r.ops))
      .slice(-32)
      .map((r) => ({
        ops: r.ops.filter(
          (k) =>
            reusable(k) && (!Object.hasOwn(scenes, k) || visualEnabled(p, k)),
        ),
        targets: clips.filter((c) => roleOf(c) === r.role).map((c) => c.id),
      }));
    const result = applyProposals({ ...p, clips }, notes).clips;
    applyTitleDirection(p, result);
    return result;
  };
  return {
    ...p,
    clips: apply(p.clips),
    run: p.run && {
      ...p.run,
      choices: p.run.choices.map((x) => ({ ...x, clips: apply(x.clips) })),
    },
  };
}

// A repair is one selectable unit per run. Moving just one boundary of a
// badly shifted run could otherwise invert or overlap its adjacent lines.
export function speechRepairs(p, rows, spoken) {
  const cues = scriptCues(p);
  const proposals = [];
  const editable = (c) =>
    c &&
    c.scriptIndex != null &&
    !c.synthetic &&
    !c.slate &&
    !c.soloLogo &&
    !c.beforeCut &&
    !c.hookText &&
    !c.sceneLock &&
    cues[c.scriptIndex]?.start == null &&
    (c.voiceAt == null || Math.abs(c.voiceAt - c.start) < 0.01);
  const candidate = (c) =>
    editable(c) &&
    Number.isFinite(spoken.get(c.id)) &&
    Math.abs(spoken.get(c.id) - c.start) >= 0.32;
  const minStart = Math.max(
    0,
    p.textStart || 0,
    ...p.clips.map((c) => c.hookBoundary || 0),
  );
  for (let i = 0; i < rows.length;) {
    const first = rows[i];
    if (!candidate(first)) {
      i++;
      continue;
    }
    const prev = rows[i - 1];
    let j = i + 1;
    while (
      j < rows.length &&
      candidate(rows[j]) &&
      Math.abs(rows[j - 1].end - rows[j].start) < 0.12
    )
      j++;
    const run = rows.slice(i, j);
    i = j;
    const starts = run.map((c) => spoken.get(c.id));
    if (
      starts[0] < minStart ||
      starts.some((t, k) => (starts[k + 1] ?? run.at(-1).end) - t < 0.24)
    )
      continue;
    const mutations = run.map((c, k) => ({
      id: c.id,
      start: starts[k],
      end: starts[k + 1] ?? c.end,
      voiceAt: starts[k],
    }));
    if (prev && Math.abs(prev.end - first.start) < 0.12 && editable(prev)) {
      if (starts[0] - prev.start < 0.24) continue;
      mutations.unshift({ id: prev.id, start: prev.start, end: starts[0] });
    } else if (prev && prev.end > starts[0]) continue;
    const label =
      "Align " +
      run.length +
      " caption start" +
      (run.length > 1 ? "s" : "") +
      " to speech at " +
      starts[0].toFixed(2) +
      "s";
    const note = makeProposal(
      p,
      {
        target: first.id,
        at: Math.min(starts[0], first.start),
        label,
        request: label,
      },
      ["sync"],
      "Check",
    );
    note.adjustments = mutations;
    note.targets = mutations.map((x) => x.id);
    proposals.push(note);
  }
  return proposals;
}
