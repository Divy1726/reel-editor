import { applyTitleDirection } from "./titleDirection.js";
import { id, clamp, animations, fonts, dimensions } from "./model.js";

import { limitVisuals } from "./motion.js";
import { kinetic } from "./kinetic.js";
import { storyboard, treatments } from "./storyboards.js";
export const modes = [
  "My Style",
  "Balanced",
  "Creative",
  "Director’s Choice",
  "Reference",
];
export const traits = [
  "Typography",
  "Animation",
  "Transitions",
  "Editing pace",
  "Music timing",
  "Meme placement",
];
export const profile = (name, key = id()) => ({
  name,
  id: key,
  mode: "Balanced",
  freedom: 40,
  maximum: false,
  brief: "",
  refs: {},
  history: [],
  learnEdits: true,
  learnExports: true,
  experiments: true,
  remember: false,
});
// Default is the original director path. It is never stored in the editable
// profile collection, so imports, resets and automatic learning cannot alter it.
export const original = Object.freeze({
  ...profile("Default", "default"),
  refs: Object.freeze({}),
  history: Object.freeze([]),
  learnEdits: false,
  learnExports: false,
  experiments: false,
});
export const freshStudio = () => ({
  version: 1,
  active: original.id,
  hasDefault: true,
  profiles: [profile("TYP Original", "typ")],
  settings: { threads: 4, beam: 4 },
  library: [],
});
export function upgradeStudio(s) {
  if (!s) return freshStudio();
  if (s.hasDefault) return s;
  // Keep explicitly selected custom profiles. Preserve the old TYP library.
  return {
    ...s,
    hasDefault: true,
    active: s.active === "typ" ? original.id : s.active,
    profiles: s.profiles.map((x) =>
      x.name.trim().toLowerCase() === "default"
        ? { ...x, name: x.name + " (custom)" }
        : x,
    ),
  };
}
export const activeProfile = (s) =>
  s.profiles.find((x) => x.id === s.active) || original;
export function nextStyle(s) {
  const taken = new Set(s.profiles.map((x) => x.name.trim().toLowerCase()));
  let n = 1;
  while (taken.has("my style " + n)) n++;
  return { ...profile("My style " + n), newStyle: true };
}
// A shared analysis is immutable. Each profile owns its saved list, assigned
// traits and notes. Older projects may still point at an alternate export.
export const catalogVersion = 3;
export function resolveReference(library, id) {
  return library.find((r) => r.id === id || r.variants?.includes(id));
}
function resolveTraits(refs, library) {
  const merged = new Map();
  for (const [id, parts] of Object.entries(refs || {})) {
    const key = resolveReference(library, id)?.id ?? id;
    merged.set(key, [...new Set([...(merged.get(key) || []), ...parts])]);
  }
  return Object.fromEntries(merged);
}
export function reelRules(p, a, library = []) {
  if (a === original) return {};
  const one =
    p.studioDirections?.[a.id] ?? (a.newStyle ? {} : p.direction || {});
  return one.refs ? { ...one, refs: resolveTraits(one.refs, library) } : one;
}
export function hasReference(a, one, id) {
  return !!(a.refs[id] || one.refs?.[id] || a.uploads?.includes(id));
}
export function saveReference(s, profileId, item) {
  const prior = resolveReference(s.library, item.id);
  const id = prior?.id ?? item.id;
  return {
    ...s,
    library: prior ? s.library : [item, ...s.library],
    profiles: s.profiles.map((a) =>
      a.id !== profileId
        ? a
        : { ...a, uploads: [...new Set([...(a.uploads || []), id])] },
    ),
  };
}
export function unlinkReference(s, profileId, id) {
  return {
    ...s,
    profiles: s.profiles.map((a) => {
      if (a.id !== profileId) return a;
      const refs = { ...a.refs },
        notes = { ...a.notes };
      delete refs[id];
      delete notes[id];
      return {
        ...a,
        refs,
        notes,
        uploads: (a.uploads || []).filter((k) => k !== id),
      };
    }),
  };
}
export function addSeeds(s, refs) {
  if (!refs.length || s.seeded === catalogVersion) return s;
  // Repair the old global delete once, including the case where the same file
  // was reuploaded without its original title, analysis or TYP assignment.
  const library = refs.map((seed) => {
    const old = s.library.find((r) => r.id === seed.id);
    const customNote =
      old?.note && old.note !== seed.note ? old.note : undefined;
    return {
      ...seed,
      starter: true,
      ...(customNote ? { personalNote: customNote } : {}),
    };
  });
  const extras = s.library.filter((r) => !resolveReference(library, r.id));
  library.push(...extras);
  const profiles = s.profiles.map((a) => {
    const links = resolveTraits(a.refs, library);
    if (a.id === "typ") for (const r of refs) links[r.id] ??= traits;
    return { ...a, refs: links };
  });
  return { ...s, seeded: catalogVersion, profiles, library };
}

const mean = (xs, d) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : d;
const words = (str) =>
  new Set(str.toLowerCase().match(/[\p{L}\d]{4,}/gu) || []);
const recent = (a, b) => a.time - b.time;
function role(c) {
  return c.track === "music"
    ? "music"
    : c.insert
      ? "insert"
      : c.isHook
        ? "opening"
        : c.hookText
          ? "caption"
          : c.slate
            ? "slate"
            : c.soloLogo
              ? "logo"
              : c.synthetic
                ? null
                : c.role;
}
const learnedKeys = [
  "font",
  "size",
  "color",
  "accent",
  "x",
  "y",
  "dx",
  "dy",
  "align",
  "anim",
  "speed",
  "spacing",
  "upper",
  "underline",
  "motion",
  "transition",
  "volume",
  "dark",
  "band",
  "outline",
  "focusBoost",
  "fit",
  "panX",
  "panY",
  "scale",
  "bandFull",
  "bandHeight",
  "bandOpacity",
  "bandColor",
  "underlineAll",
  "shadow",
  "positions",
];
const snap = (c) =>
  Object.fromEntries(
    learnedKeys.filter((k) => c[k] != null).map((k) => [k, c[k]]),
  );
export function corrections(project) {
  const run = project.run,
    source = run?.choices[run.selected];
  if (!source) return [];
  const changes = [];
  const duration = project.clips.find((c) => c.track === "voice")?.end || 1;
  for (const c of project.clips) {
    const old = source.clips.find((x) => x.id === c.id);
    if (!old || !role(old)) continue;
    const before = snap(old),
      after = snap(c);
    const diff = Object.fromEntries(
      Object.entries(after).filter(
        ([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k]),
      ),
    );
    if (
      c.track === "text" &&
      c.text === old.text &&
      c.lineWords &&
      JSON.stringify(c.lineWords) !== JSON.stringify(old.lineWords)
    )
      diff.underlined = c.lineWords.map(
        (i) => i / Math.max(1, c.text.trim().split(/\s+/).length - 1),
      );
    if (c.insert && Math.abs(c.start - old.start) > 0.01)
      diff.reaction = clamp(c.start / duration, 0, 1);
    if (
      c.track === "text" &&
      c.text === old.text &&
      JSON.stringify(c.redWords) !== JSON.stringify(old.redWords) &&
      c.redWords
    ) {
      diff.focus = c.redWords.map(
        (i) => i / Math.max(1, c.text.trim().split(/\s+/).length - 1),
      );
    }
    if (Object.keys(diff).length)
      changes.push({
        role: role(old),
        text: old.text,
        before: { ...before, redWords: old.redWords, lineWords: old.lineWords },
        after: diff,
      });
  }
  if (project.transition !== source.transition)
    changes.push({
      role: "cut",
      before: { transition: source.transition },
      after: { transition: project.transition },
    });
  return changes;
}
export function learn(s, p, via) {
  if (activeProfile(s) === original) return s;
  const a = s.profiles.find((a) => a.id === p.run?.profileId);
  if (
    !a ||
    (via === "export" && !a.learnExports) ||
    (via === "save" && !a.learnEdits)
  )
    return s;
  const changes = corrections(p);
  const prior = a.history.find((h) => h.run === p.run.id);
  if (!changes.length && !prior) return s;
  if (JSON.stringify(prior?.changes) === JSON.stringify(changes)) return s;
  const history = a.history.filter((h) => h !== prior);
  if (changes.length)
    history.unshift({
      run: p.run.id,
      name: p.name,
      via,
      time: Date.now(),
      changes,
    });
  return {
    ...s,
    profiles: s.profiles.map((x) =>
      x === a ? { ...x, history: history.slice(0, 100) } : x,
    ),
  };
}
function preferences(a) {
  const votes = new Map(),
    result = {};
  for (const [i, h] of [...a.history].sort(recent).entries()) {
    for (const entry of h.changes) {
      for (const [key, v] of Object.entries(entry.after)) {
        const pair = entry.role + ":" + key;
        const counts = votes.get(pair) || new Map();
        const value = JSON.stringify(v);
        counts.set(
          value,
          (counts.get(value) || 0) + 1 + (i + 1) / a.history.length,
        );
        votes.set(pair, counts);
      }
    }
  }
  for (const [pair, counts] of votes) {
    const [r, k] = pair.split(":");
    (result[r] ??= {})[k] = JSON.parse(
      [...counts].sort((a, b) => b[1] - a[1])[0][0],
    );
  }
  return result;
}
export function direction(s, p) {
  const a = activeProfile(s);
  if (a === original) return null;
  const one = reelRules(p, a, s.library);
  const mode = one.mode || a.mode;
  const freedom = (one.freedom ?? a.freedom) / 100;
  const strength =
    {
      "My Style": 0,
      Balanced: 0.4,
      Creative: 0.85,
      "Director’s Choice": 1,
      Reference: 0.05,
    }[mode] * freedom;
  const brief = [a.brief, one.brief].filter(Boolean).join("\n");
  const query = words(p.script + " " + brief);
  const ranked = s.library
    .map((r) => {
      const set = words([r.title, r.note, r.transcript].join(" "));
      let score =
        [...query].filter((w) => set.has(w)).length / Math.sqrt(set.size || 1);
      if (r.format && r.format === p.directorFormat) score += 2;
      if (
        (a.refs[r.id] || one.refs?.[r.id]) &&
        r.title &&
        brief.toLowerCase().includes(r.title.toLowerCase())
      )
        score += 8;

      return { r, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.r);
  const picked = new Map();
  const pools = traits.map((t) => {
    const choose = (refs) => ranked.filter((r) => refs?.[r.id]?.includes(t));
    const once = choose(one.refs),
      perm = choose(a.refs);
    const pool = once.length
      ? once
      : perm.slice(0, mode === "Reference" ? 1 : mode === "My Style" ? 8 : 4);
    for (const r of pool) picked.set(r.id, r);
    return pool;
  });
  const metric = (index, k, d) =>
    mean(
      pools[index]
        .map((r) => r.metrics[k] ?? r.audio[k])
        .filter(Number.isFinite),
      d,
    );
  const [type, anim, trans, pace, music, memes] = pools;
  const freq = (key) =>
    mean(
      type.map((r) => Number(r.metrics.align === key)),
      0,
    );
  const pref = preferences(a);
  const refs = [...picked.values()];
  const focus =
    mode === "Reference" ||
    type.some((r) => one.refs?.[r.id]?.includes("Typography"));
  const camera = anim.find(
    (r) => r.metrics.camera && r.metrics.camera !== "Still",
  )?.metrics.camera;
  const rhythm = music.find((r) => r.audio.accentTimes?.length)?.id;
  const musicRef = music.find((r) => r.id === rhythm);
  const pulses = musicRef
    ? musicRef.audio.accentTimes.map((t) => t / musicRef.duration)
    : [];
  const target = {
    camera,
    pulses,
    scale: type.length ? clamp(metric(0, "size", 105) / 106, 0.78, 1.36) : 1,
    accent: metric(0, "accent", 0.32),
    color: type.find((r) => r.metrics.color)?.metrics.color,
    align: type.length ? (freq("center") > 0.55 ? "center" : "left") : null,
    x: metric(0, "x", 8),
    y: metric(0, "y", 25),
    hookY: metric(0, "hookY", 76.5),
    underline: metric(0, "underline", 0.2),
    motion: anim.length ? metric(1, "motion", 0.2) : null,
    build: metric(1, "build", 0.2),
    transition: trans.length
      ? metric(2, "flashes", 0) >= 1
        ? "Flash"
        : metric(2, "hold", 2) < 1.45
          ? "Cut"
          : "Fade"
      : null,
    speed: pace.length
      ? clamp(1.85 / Math.max(0.4, metric(3, "hold", 2)), 0.72, 1.5)
      : 1,
    beat: music.length ? metric(4, "beatMatch", 0) : null,
    bpm: metric(4, "bpm", 110),
    reaction:
      pref.insert?.reaction ??
      (memes.length ? metric(5, "reaction", 0.42) : null),
  };
  // Only pass visual choices to the director. Reference notes, names and OCR
  // can contain quotes, numbers and instructions from a completely different reel.
  const prompt = [
    "Use only the submitted script for story, claims, dialogue and focus words. Preserve each line.",
    "Mode " + mode + ", creative freedom " + Math.round(strength * 100) + "%.",
    target.align && "Prefer " + target.align + " alignment.",
    target.scale > 1.15
      ? "Large type."
      : target.scale < 0.9
        ? "Small type."
        : "",
    "Target accent density " +
      Math.round(target.accent * 100) +
      "%. " +
      (target.speed > 1.2 ? "Fast rhythm." : ""),
    "Edited preferences: " + JSON.stringify(pref).slice(0, 170),
    a.brief.slice(0, 425),
    one.brief?.slice(0, 425),
  ]
    .filter(Boolean)
    .join("\n");
  return {
    a,
    mode,
    strength,
    maximum: one.maximum ?? a.maximum ?? false,
    brief,
    target,
    pref,
    focus,
    preferPlacement:
      mode === "Reference" ||
      memes.some((r) => one.refs?.[r.id]?.includes("Meme placement")),
    refs: refs.map((r) => ({ id: r.id, title: r.title })),
    prompt,
    temperature: strength * 0.78,
  };
}
export function placeInserts(timing, decisions, context) {
  const fraction = context.target.reaction;
  if (fraction == null) return decisions;
  const placements = (decisions.placements || []).map((line, i, all) => {
    const target = clamp(fraction + (i - (all.length - 1) / 2) * 0.18, 0, 1);
    const cost = (c, j) =>
      Math.abs(c.start / timing.length - target) -
      (line === j + 1
        ? context.preferPlacement || context.pref.insert?.reaction != null
          ? 0.08
          : 0.4
        : 0) -
      (["punch", "reaction", "product"].includes(decisions.cues[j].role)
        ? 0.1
        : 0);
    const best = timing.timed
      .map((c, j) => ({ c, j, score: cost(c, j) }))
      .filter(({ c }) => c.start >= timing.until && !c.slate)
      .sort((x, y) => x.score - y.score)[0];
    return best ? best.j + 1 : line;
  });
  return { ...decisions, placements };
}

// Apply a short, explicit role or line instruction after the softer model and
// profile preferences. Keep the complete free-form brief in the Qwen prompt.
function instructionsFor(brief, c) {
  const tag =
    /\b(setup|pivot|dialogue|question|punch(?:line)?|reaction|product|verdict|callback|close|line\s+(\d+))\b/i;
  return brief
    .split(/[,;\n.!]+/)
    .filter((part) => {
      const match = part.match(tag);
      if (!match) return true;
      if (match[2]) return Number(match[2]) === c.scriptIndex + 1;
      return match[1].toLowerCase().replace("punchline", "punch") === c.role;
    })
    .join("\n");
}
function applyLook(c, context, style, variation) {
  const { target: t, pref, strength, focus } = context;
  const brief = instructionsFor(context.brief, c);
  const key = role(c);
  if (!key) return;
  const [alignment, scale, emphasis, motion] = style || [];
  const weight = focus ? 0.93 : 0.52;
  const tweak = variation * (0.12 + 0.16 * strength);
  const learned = { ...pref[key] };
  delete learned.reaction;
  const red = learned.focus,
    underlined = learned.underlined;
  delete learned.underlined;
  delete learned.focus;
  if (c.slate || c.soloLogo) {
    Object.assign(c, learned);
    return;
  }
  if (c.insert) {
    if (c.fit !== "Contain" && t.motion != null)
      c.motion = t.camera || (t.motion + tweak > 0.3 ? "Zoom in" : "Still");
    if (t.transition) c.transition = t.transition;
    if (variation > 0 && strength > 0.25) c.transition = "Slide";
  } else if (c.track === "music" && t.beat !== null) {
    c.accents = t.pulses.map((v) => v * c.end);
    c.volume = clamp(0.15 + t.beat * 0.12, 0.15, 0.27);
  } else if (c.hookText) {
    if (c.y === 76.5) c.y = clamp(t.hookY, 12, 88);
  } else if (c.track === "text") {
    if (c.beforeCut) applyLook(c.beforeCut, context, style, variation);
    const ws = c.text.trim().split(/\s+/);
    const priority = [
      "punch",
      "pivot",
      "verdict",
      "product",
      "callback",
    ].includes(key);
    const strong = priority || key === "reaction";
    const align =
      (alignment !== "natural" && alignment) ||
      (focus || !strong ? t.align : null);
    if (!c.shadow && !c.logoReveal && !c.stampBox) {
      if (align) {
        c.align = align;
        c.topAnchor = align !== "center";
      }
      if (t.align) {
        c.x = Math.round(c.x * (1 - weight) + t.x * weight);
        const y = c.align === "center" ? clamp(t.y + 14, 32, 60) : t.y;
        c.y = Math.round(c.y * (1 - weight) + y * weight);
      }
    }
    const factor = scale === "small" ? 0.9 : scale === "large" ? 1.12 : 1;
    c.size = Math.round(
      clamp(
        c.size *
          (1 + (t.scale - 1) * weight) *
          factor *
          (1 + tweak * (strong ? 1 : 0.45)),
        60,
        c.shadow ? 94 : 190,
      ),
    );
    const calm =
      motion === "calm" || /\b(calm|soft|slow|subtle)\b/i.test(brief);
    const fast = motion === "snappy" || /\b(fast|tez|energetic)\b/i.test(brief);
    c.speed = clamp(
      t.speed * (1 + tweak) * (fast ? 1.25 : calm ? 0.74 : 1),
      0.6,
      1.85,
    );
    if (ws.length <= 4 && !c.logoReveal) {
      if (calm || variation === -1) c.anim = "Fade";
      else if (strong && (fast || variation > 0 || t.motion > 0.42))
        c.anim = "Impact";
      else if (t.build > 0.3) c.anim = "Voice build";
    } else if (t.build > 0.3) c.reveal = "words";
    const density = clamp(
      t.accent +
        tweak * 0.48 +
        (emphasis === "minimal" ? -0.18 : emphasis === "bold" ? 0.18 : 0),
      0.05,
      0.85,
    );
    if (t.color && c.accent !== "#47dc93" && focus) c.accent = t.color;
    const caps = /\b[A-Z]{2,}\b/.test(c.text);
    if (
      !caps &&
      !priority &&
      (density < 0.23 || /\b(less red|red kam|minimal red)\b/i.test(brief))
    )
      c.redWords = [];
    if (!c.redWords?.length && density > 0.42 && (strong || key === "question"))
      c.redWords = [ws.length - 1];
    if (red)
      c.redWords = [
        ...new Set(red.map((v) => Math.round(v * (ws.length - 1)))),
      ];
    if (!c.underlineAll) {
      // Plain captions (including custom outros) may have no accent selection.
      if (!Array.isArray(c.redWords)) c.redWords = [];
      c.lineWords = c.redWords;
      if (!c.redWords.length || t.underline < 0.06) c.underline = false;
      else if (t.underline > 0.4 && priority) c.underline = true;
    }
    if (t.beat != null && strong) c.soundHit = t.beat > 0.3 && t.bpm >= 85;
  }
  Object.assign(c, learned);
  if (c.track === "text" && !c.hookText) {
    if (underlined)
      c.lineWords = [
        ...new Set(
          underlined.map((v) =>
            Math.round(v * (c.text.trim().split(/\s+/).length - 1)),
          ),
        ),
      ];
    if (c.underlineAll) c.lineWords = undefined;
    const force = brief
      .match(/\b(left|center|centre|right)\b/gi)
      ?.at(-1)
      ?.toLowerCase()
      .replace("centre", "center");
    if (force && !c.shadow && !c.logoReveal && !c.stampBox) {
      c.align = force;
      c.topAnchor = force !== "center";
      c.dx = 0;
      if (force === "center" && c.y < 30) c.y = 43;
    }
    const size = brief
      .match(
        /\b(big(?:ger)?|large|bada|badi|small(?:er)?|chota|chhota|choti|\d{2,3}\s*px)\b/gi,
      )
      ?.at(-1);
    if (size) {
      const n = parseInt(size, 10);
      const amount =
        n ||
        (/^(small|ch)/i.test(size) ? 0.85 : 1.18) *
          (learned.size ||
            c.size / (scale === "small" ? 0.9 : scale === "large" ? 1.12 : 1));
      c.size = clamp(Math.round(amount), 36, c.shadow ? 94 : 210);
    }
    const line = brief
      .match(
        /\b(no underline|without underline|underline (off|nahi|nai|mat|on)|add underline)\b/gi,
      )
      ?.at(-1);
    if (line) {
      c.underline = /\bon\b|add/i.test(line);
      if (c.underline && !c.lineWords?.length) {
        c.underlineAll = true;
        c.lineWords = undefined;
      }
    }
    const redRule = brief
      .match(/\b(no red|white only|sirf white|red only|sirf red|all red)\b/gi)
      ?.at(-1);
    if (redRule) {
      if (/white|no red/i.test(redRule)) {
        c.redWords = [];
        c.color = "#ffffff";
      } else {
        c.redWords = c.text
          .trim()
          .split(/\s+/)
          .map((_, i) => i);
        c.accent = "#ed161f";
      }
      if (!underlined && !c.underlineAll) c.lineWords = c.redWords;
    }
    const tint = brief.match(/#[0-9a-f]{6}\b/gi)?.at(-1);
    if (tint) c.accent = tint;
  }
}
export function review(p, layout) {
  const rows = p.clips
    .filter((c) => c.track === "text")
    .sort((a, b) => a.start - b.start);
  const issues = [];
  function flag(label, clips) {
    if (clips.length)
      issues.push({
        label,
        count: clips.length,
        id: clips[0].id,
        at: clips[0].start,
      });
  }
  flag(
    "Check voice match",
    rows.filter((c) => c.review),
  );
  flag(
    "Overlapping captions",
    rows.filter(
      (c, i) =>
        i &&
        c.start < rows[i - 1].end - 0.01 &&
        (!c.group || c.group !== rows[i - 1].group),
    ),
  );
  flag(
    "Fast reading",
    rows.filter(
      (c) =>
        !c.slate &&
        c.text.length > 12 &&
        (c.end - c.start) * 24 < c.text.length,
    ),
  );
  const ctx =
    layout && typeof document !== "undefined"
      ? document.createElement("canvas").getContext("2d")
      : null;
  const [w, h] = dimensions(p.ratio || "9:16");
  flag(
    "Small type",
    rows.filter((c) => {
      if (c.slate || c.soloLogo) return false;
      const fit = ctx
        ? ((
            kinetic(ctx, p, c, w, h, c.end - 0.001, true, true) ||
            layout(ctx, p, c, w, h, c.end - 0.001)
          )?.fit ?? 1)
        : 1;
      return c.size * fit < (c.hookText ? 32 : 49);
    }),
  );
  flag(
    "Check logo",
    rows.filter((c) => (c.slate || c.soloLogo) && !p.logo),
  );
  const hook = p.clips.find((c) => c.isHook);
  if (
    hook &&
    hook.end < hook.hookBoundary - 0.15 &&
    !p.clips.some(
      (c) =>
        c.insert &&
        c.start <= hook.end + 0.1 &&
        c.end >= hook.hookBoundary - 0.1,
    )
  )
    flag("Unfilled hook gap", [hook]);
  const body = rows.filter((c) => !c.hookText && !c.slate);
  const variety = new Set(body.map((c) => c.scene || c.anim)).size;
  if (body.length >= 6 && variety < 2)
    flag("Repeated animation", body.slice(0, 1));
  return {
    issues,
    score: Math.max(
      0,
      100 - issues.reduce((n, x) => n + Math.min(18, x.count * 3), 0),
    ),
  };
}
export function drafts(cut, context, decisions, layout, cues = []) {
  const { a, mode, refs, strength, target } = context;
  const aim =
    mode === "Creative"
      ? Math.min(1, strength + 0.26)
      : mode === "Director’s Choice"
        ? decisions.style?.[3] === "calm"
          ? -1
          : strength
        : 0;
  const choices = (
    context.maximum ? [0, 0, 1, 1, -1] : a.experiments ? [0, -1, 1] : [0]
  )
    .map((v, index) => {
      const clips = structuredClone(cut.clips);
      for (const c of clips) applyLook(c, context, decisions.style, v);
      if (context.maximum && cut.autoVisuals !== false)
        storyboard(clips, index, cues, decisions, context);
      limitVisuals(cut, clips);
      applyTitleDirection(cut, clips);
      const transition =
        context.pref.cut?.transition ??
        (target.transition === "Cut" || v === -1 ? "Cut" : cut.transition);
      const checks = review({ ...cut, clips, transition }, layout);
      return {
        name: context.maximum
          ? treatments[index]
          : ["Soft cut", "Signature", "High impact"][v + 1],
        clips,
        transition,
        ...checks,
        score: context.maximum
          ? checks.score
          : Math.max(0, checks.score - Math.round(Math.abs(v - aim) * 6)),
      };
    })
    .sort((a, b) => b.score - a.score);
  const run = {
    id: id(),
    profileId: a.id,
    profileName: a.name,
    mode,
    refs,
    choices,
    selected: 0,
  };
  return selectCut({ ...cut, run }, 0);
}
export function selectCut(p, i) {
  const { clips, transition } = p.run.choices[i];
  return {
    ...p,
    clips: structuredClone(clips),
    transition,
    run: { ...p.run, selected: i },
  };
}
export function dataset(s) {
  return s.profiles
    .flatMap((a) =>
      a.history.flatMap((h) =>
        h.changes.map((c) =>
          JSON.stringify({
            profile: a.name,
            source: h.via,
            project: h.name,
            at: h.time,
            ...c,
          }),
        ),
      ),
    )
    .join("\n");
}

export function readBackup(raw) {
  const withoutTimes = ({ accentTimes, ...other }) => other;
  const s = JSON.parse(raw, (k, v) =>
    ["__proto__", "prototype", "constructor"].includes(k) ? undefined : v,
  );
  const check = (x) => {
    if (!x) throw Error("Choose a ReelForge Studio backup (.json).");
  };
  const text = (x) => typeof x === "string";
  const key = (x) =>
    text(x) &&
    /^[a-z0-9-]{1,80}$/i.test(x) &&
    !Object.hasOwn(Object.prototype, x);
  const list = (x) => Array.isArray(x);
  check(
    s?.version === 1 &&
      list(s.profiles) &&
      s.profiles.length &&
      list(s.library) &&
      (s.active === original.id || s.profiles.some((a) => a.id === s.active)),
  );
  check(new Set(s.profiles.map((a) => a.id)).size === s.profiles.length);
  for (const r of s.library) {
    check(
      key(r.id) &&
        (r.variants == null || (list(r.variants) && r.variants.every(key))) &&
        text(r.personalNote ?? "") &&
        text(r.title) &&
        text(r.name) &&
        text(r.transcript) &&
        text(r.note ?? "") &&
        text(r.format ?? "") &&
        list(r.cuts) &&
        r.cuts.every(Number.isFinite) &&
        Number.isFinite(r.duration) &&
        list(r.scenes) &&
        r.scenes.every(
          (x) =>
            Number.isFinite(x.at) &&
            text(x.text) &&
            text(x.kind) &&
            /^data:image\/jpeg;base64,/.test(x.image),
        ),
    );
    check(
      [
        r.frames,
        r.samples,
        r.vision,
        r.metrics.size,
        r.metrics.hold,
        r.metrics.accent,
        r.metrics.motion,
      ].every(Number.isFinite) &&
        (!r.metrics.color || /^#[0-9a-f]{6}$/i.test(r.metrics.color)) &&
        r.audio &&
        r.labels,
    );
    if (r.audio.accentTimes)
      check(
        list(r.audio.accentTimes) && r.audio.accentTimes.every(Number.isFinite),
      );
    if (r.metrics.camera)
      check(["Still", "Zoom in", "Zoom out", "Pan"].includes(r.metrics.camera));
    for (const obj of [r.metrics, withoutTimes(r.audio), r.labels])
      check(
        Object.values(obj).every(
          (v) =>
            v == null || ["boolean", "number", "string"].includes(typeof v),
        ),
      );
  }
  for (const a of s.profiles) {
    check(
      key(a.id) &&
        (!s.hasDefault || String(a.name).trim().toLowerCase() !== "default") &&
        a.id !== original.id &&
        a.id !== "new" &&
        text(a.name) &&
        text(a.brief) &&
        modes.includes(a.mode) &&
        Number.isFinite(a.freedom) &&
        list(a.history) &&
        a.refs,
    );
    if (a.reviewRules != null)
      check(
        list(a.reviewRules) &&
          a.reviewRules.length <= 32 &&
          a.reviewRules.every(
            (r) =>
              r &&
              text(r.role) &&
              list(r.ops) &&
              r.ops.length <= 24 &&
              r.ops.every(text),
          ),
      );
    if (a.uploads != null) check(list(a.uploads) && a.uploads.every(key));
    if (a.notes != null)
      check(Object.entries(a.notes).every(([k, v]) => key(k) && text(v)));
    for (const [k, v] of Object.entries(a.refs))
      check(key(k) && list(v) && v.every((t) => traits.includes(t)));
    for (const h of a.history) {
      check(
        key(h.run) &&
          text(h.name) &&
          text(h.via) &&
          Number.isFinite(h.time) &&
          list(h.changes),
      );
      for (const c of h.changes) {
        check(key(c.role) && text(c.text ?? "") && c.before && c.after);
        for (const [k, v] of Object.entries(c.after)) {
          const enums = {
            anim: animations,
            font: fonts,
            align: ["left", "center", "right"],
            motion: ["Still", "Pan", "Zoom in", "Zoom out"],
            transition: ["Cut", "Fade", "Slide", "Flash", "Red sweep"],
            band: ["None", "Frosted", "Solid", "Gradient", "Accent"],
            fit: ["Contain", "Cover", "Stretch"],
          };
          check(
            k === "positions"
              ? v &&
                  Object.values(v).every(
                    (pos) => pos && Object.values(pos).every(Number.isFinite),
                  )
              : k === "focus" || k === "underlined"
                ? list(v) && v.every((n) => n >= 0 && n <= 1)
                : k === "reaction"
                  ? Number.isFinite(v)
                  : learnedKeys.includes(k) &&
                    (enums[k]
                      ? enums[k].includes(v)
                      : ["color", "accent", "bandColor"].includes(k)
                        ? /^#[0-9a-f]{6}$/i.test(v)
                        : typeof v === "boolean" ||
                          (Number.isFinite(v) && Math.abs(v) < 2000)),
          );
        }
      }
    }
  }
  check(
    Number.isInteger(s.settings.threads) && Number.isInteger(s.settings.beam),
  );
  return upgradeStudio(s);
}
