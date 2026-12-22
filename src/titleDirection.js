import { sections, anchor } from "./shotSchedule.js";
// Apply explicit post-hook directions after automatic styling. Dialogue quoted
// in the brief is never a layout instruction, nor a source of caption copy.
export function titleDirection(brief = "") {
  const rules = {};
  for (const line of brief.split(/\r?\n/)) {
    const visual = line
      .replace(/["“][^"”]*["”]/g, "")
      .split(/\b(?:narrator|voiceover|boy|girl)\b[^.!?:;\n]{0,36}:\s+/i)[0];
    const emphasis = visual.match(
      /\b(?:emphasi[sz]e|highlight|colour|color)\s+([^.!?;]+?)\s+in red\b/i,
    );
    if (
      emphasis &&
      !/\b(?:never|don't|do not|avoid)\b/i.test(visual.slice(0, emphasis.index))
    ) {
      for (const key of emphasis[1].split(/,|\band\b/i)) {
        const words = key.trim().toLowerCase();
        if (/^(?:the )?(?:final )?punch\s*line$/.test(words))
          rules.redFinal = true;
        else if (words) (rules.red ??= []).push(words);
      }
    }
    for (const t of visual.toLowerCase().split(/[.!?;]+/)) {
      const center =
        /\bcent(?:er|re)(?:d|ed)?\b/.test(t) &&
        !/\b(?:not|never|don't|do not)\s+cent/.test(t);
      const end = /\b(?:logo|outro|end card|end slate|closing card)\b/.test(t);
      if (end && center && !/\b(?:no|without) (?:\w+ )?logo\b/.test(t))
        rules.centerBrand = true;
      if (
        /\b(?:no|without|skip|never show|omit|do not show)\s+(?:the |a |any )?(?:location )?(?:map|pins?)\b/.test(
          t,
        )
      )
        rules.noMap = true;
      if (
        end ||
        !/\b(?:type|typography|text|titles?)\b/.test(t) ||
        /\b(?:before the hook|during the hook|hook (?:text|captions?))\b/.test(
          t,
        )
      )
        continue;
      if (
        /\b(?:only (?:kinetic |animated )?(?:type|typography|text|titles?)|(?:type|text|typography|titles?)[ -]only)\b/.test(
          t,
        ) &&
        !/\b(?:not|avoid|don't use) (?:only |kinetic )?(?:type|text|typography|titles?)\b/.test(
          t,
        )
      )
        rules.typeOnly = true;
      if (center) rules.center = true;
      if (/\bblack\b/.test(t)) rules.black = true;
    }
  }
  return rules;
}

// Match a brief's explicit word list against the existing caption tokens.
// This also works when a phrase straddles two caption breaks.
const wordKey = (word) =>
  word
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
function markWords(project, clips, visual) {
  const requests = [];
  for (const line of visual.split(/[\n|]/)) {
    const match = line.match(
      /\bred (punch words?|underline (?:under|on))\s*:?\s+([^.;!?|]+)/i,
    );
    if (
      !match ||
      /\b(?:no|not|never|avoid|without|do not|don't)\s+(?:a\s+)?$/i.test(
        line.slice(0, match.index),
      )
    )
      continue;
    for (const phrase of match[2].split(",")) {
      const words = phrase.trim().split(/\s+/).map(wordKey).filter(Boolean);
      if (words.length)
        requests.push({ words, underline: /underline/i.test(match[1]) });
    }
  }
  if (!requests.length) return;
  const tokens = clips
    .filter((c) => c.track === "text")
    .flatMap((c) =>
      c.text
        .trim()
        .split(/\s+/)
        .map((word, index) => ({ word: wordKey(word), index, c })),
    );
  const marks = new Map();
  for (const { words, underline } of requests) {
    for (let i = 0; i <= tokens.length - words.length; i++) {
      if (!words.every((word, j) => tokens[i + j].word === word)) continue;
      for (const { index, c } of tokens.slice(i, i + words.length)) {
        if (c.slate || c.soloLogo || c.explicitScene || c.beforeCut) continue;
        if (!marks.has(c)) marks.set(c, { red: new Set(), line: new Set() });
        const mark = marks.get(c);
        mark.red.add(index);
        if (underline) mark.line.add(index);
      }
    }
  }
  for (const [c, mark] of marks) {
    c.accent = project.brandColor || "#ed161f";
    c.redWords = [...mark.red].sort((a, b) => a - b);
    c.highlight = true;
    c.lineWords = mark.line.size
      ? [...mark.line].sort((a, b) => a - b)
      : c.redWords;
    if (mark.line.size) c.underline = true;
  }
}
export function applyTitleDirection(project, clips = project.clips) {
  if (!project.sceneAsset || !project.storyBrief) return;
  const { general, rows: timed } = sections(project.storyBrief);
  const base = titleDirection(general);
  const explicitWords = [
    general
      .replace(/["“][^"”]*["”]/g, "")
      .replace(
        /^\s*(?:boy|girl|wife|husband|voiceover|narrator)\s*:.*$/gim,
        "",
      ),
    ...timed.map((r) => r.visual),
  ].join("\n");
  const rows = clips.filter(
    (c) => c.track === "text" && !c.hookText && !c.beforeCut,
  );
  if (!rows.length) return markWords(project, clips, explicitWords);
  // Match complete caption lines before falling back to clock ranges. This
  // also handles a shorter recording. An outro belongs to the final card.
  const cues = rows.map((c) => ({ text: c.text }));
  const perLine = new Map();
  let from = 0;
  for (const row of timed) {
    const rules = titleDirection(row.visual);
    if (rules.centerBrand) {
      base.centerBrand = true;
      delete rules.centerBrand;
    }
    if (!Object.keys(rules).length) continue;
    const match = row.words && anchor({ ...row, who: null }, cues, from);
    if (match) from = match.last + 1;
    for (const [i, c] of rows.entries()) {
      if (
        match
          ? i >= match.first && i <= match.last
          : c.start >= row.start && c.start < row.end
      )
        perLine.set(i, { ...perLine.get(i), ...rules });
    }
  }
  if (!perLine.size && !Object.keys(base).length)
    return markWords(project, clips, explicitWords);
  const last = rows.at(-1);
  const logo = rows.findLastIndex((c) => c.soloLogo);
  const start =
    logo >= 0 && last.slate && rows.length - logo <= 4 ? logo : rows.length - 1;
  const finalText = rows.findLastIndex(
    (c, i) => !c.slate && !c.soloLogo && (!last.slate || i < start),
  );
  for (const [i, c] of rows.entries()) {
    if (c.explicitScene) continue;
    const r = perLine.has(i) ? { ...base, ...perLine.get(i) } : base;
    const centered =
      r.centerBrand &&
      project.logo &&
      ((i >= start && last.slate) || c.soloLogo);
    if (!centered && (c.slate || c.soloLogo)) continue;
    const removeMap = r.noMap && c.scene === "location";
    if (r.typeOnly || centered || removeMap) {
      delete c.scene;
      delete c.sceneLock;
      delete c.verdict;
      delete c.stampBox;
      delete c.framing;
      c.anim = "Voice build";
      c.group = undefined;
      c.logoReveal = false;
    }
    if (!centered && i <= finalText && (r.red || r.redFinal)) {
      const words = c.text
        .toLowerCase()
        .split(/\s+/)
        .map((w) => w.replace(/^\W+|\W+$/g, ""));
      const indices = new Set();
      if (r.redFinal && i === finalText)
        words.forEach((_, j) => indices.add(j));
      for (const phrase of r.red || []) {
        const n = phrase.split(/\s+/).length;
        for (let j = 0; j <= words.length - n; j++)
          if (words.slice(j, j + n).join(" ") === phrase)
            for (let k = j; k < j + n; k++) indices.add(k);
      }
      if (indices.size || r.typeOnly) {
        c.redWords = [...indices];
        c.lineWords = [...indices];
        c.highlight = !!indices.size;
        c.underline = !!indices.size && c.underline;
      }
    }
    if (centered || r.black) c.plain = true;
    if (centered || r.center) {
      c.align = "center";
      c.topAnchor = false;
      c.x = 0;
      c.y = centered ? 58 : 50;
      c.dx = c.dy = 0;
    }
    if (centered) {
      c.centerBrand = true;
      c.brandAt = rows[c.soloLogo ? i : start].start;
      if (!c.slate && !c.soloLogo) {
        c.size = Math.min(115, c.size || 105);
        c.focusBoost = 1;
        c.underline = false;
        c.redWords = [];
        c.highlight = false;
      }
    }
  }
  markWords(project, clips, explicitWords);
}
