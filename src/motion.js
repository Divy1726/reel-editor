// Motion never owns the script. Previous lines are resolved from live clips,
// so editing a quote also edits the later stamp/strike.
export const scenes = {
  build: "Word build",
  location: "Map pins",
  impact: "Impact",
  strike: "Strike & reply",
  stamp: "Verdict stamp",
  rate: "Percentage countdown",
  quiz: "Quiz timer",
  split: "Split verdict",
  verdict: "Red / green",
  scan: "Target scan",
  glitch: "Signal glitch",
  type: "Typewriter",
  wipe: "Red wipe",
  red: "Red screen",
  paper: "White screen",
  file: "Numbered file",
  translate: "Translation",
  score: "Score ladder",
  choice: "Choice boxes",
  editorial: "Editorial",
  confidence: "Prediction",
};
// Apply project choices only while generating. Later manual edits in the
// timeline and the already generated cut remain independent of these switches.
export function visualEnabled(project, key) {
  return (
    project.autoVisuals !== false && project.visualEffects?.[key] !== false
  );
}
// Only full-screen motion scenes belong to these switches. Keep the original
// caption style, hook entrance and Game answer box for the standard renderer.
export function limitVisuals(project, clips) {
  for (const c of clips) {
    if (c.track !== "text" || !c.scene) continue;
    if (
      visualEnabled(project, c.scene) &&
      visualEnabled(project, sceneType(c))
    ) {
      c.group = undefined;
    } else {
      delete c.scene;
      delete c.framing;
      delete c.sceneLock;
    }
  }
}

export const unit = (x) => Math.min(1, Math.max(0, x));
export const percent = (text) =>
  text.match(/(?<![\d.,-])(?:100(?:\.0+)?|\d{1,2}(?:\.\d+)?)\s*%/u);
export const motionAllowed = (c) =>
  c.track === "text" &&
  !c.hookText &&
  !c.slate &&
  !c.synthetic &&
  !c.beforeCut &&
  !c.soloLogo &&
  !c.logoReveal &&
  !c.stamp &&
  !c.shadow;
export function naturalScene(c, prev, next) {
  const t = c.text.trim(),
    a = prev?.text || "",
    b = next?.text || "";
  if (/^(?:wrong|incorrect|false|busted|wrong again|galat)[!. ]*$/i.test(t))
    return "stamp";
  if (/^(?:red|green)(?: flag)?[.! ]*$/i.test(t)) return "verdict";
  if (/^(?:dono|both)[.! ]*$/i.test(t)) return "split";
  if (
    percent(t) &&
    /\bsure\b/i.test(t) &&
    /^(yes|no|true|false)[.! ]*$/i.test(a)
  )
    return "confidence";
  if (/^match rate[.: ]*$/i.test(t) && percent(b)) return "build";
  if (percent(t) && !/\bsure\b/i.test(t)) return "rate";
  if (/\b(?:scan|scanning|target locked|detecting)\b/i.test(t)) return "scan";
  if (/^(?:me\s*(?:or|\/|\|)\s*partner|yes\s*(?:or|\/|\|)\s*no)$/i.test(t))
    return "choice";
  if (/^(?:score yourself|\d+[-–]\d+[. :]|0[. :])/i.test(t)) return "score";
  if (/^(?:lie|file|case|round)\s*#?\d/i.test(t)) return "file";
  if (/^(?:translation|meant|actually meant)\b/i.test(t)) return "translate";
  if (
    /^(?:nahi tha|nahi thi|not true|actually[,.:]|he wasn't|she wasn't|they weren't|you did\b)/i.test(
      t,
    ) &&
    a
  )
    return "strike";
  if (/^(?:red|green|both|dono)(?: flag)?[.! ]*$/i.test(b) && t.length > 10)
    return "quiz";
  if (/^(?:yes|no)[.! ]*$/i.test(t)) return "impact";
  if (
    /^["“].+["”]$/.test(a) &&
    !/^["“]/.test(t) &&
    t.length < 60 &&
    !/\?$/.test(t)
  )
    return "translate";
  if (
    /^(?:i['’]m fine|i trust you|i['’]m over them|i['’]m not mad)[.! ]*$/i.test(
      a,
    ) &&
    /^(?:but|no[, .]|you (?:did|checked|didn['’]t)|the (?:dishes|receipts))\b/i.test(
      t,
    )
  )
    return "strike";
}
export const readingTime = (c, project = {}) => {
  const treatment = c.sceneHint || naturalScene(c);
  const s = visualEnabled(project, treatment) ? treatment : null;
  return (
    Math.max(
      {
        quiz: 2.85,
        rate: 2.35,
        scan: 1.65,
        stamp: 1.08,
        strike: 1.32,
        translate: 1.48,
        score: 1.1,
      }[s] || 0.86,
      0.46 + c.text.length / 17 + c.text.split(/\s+/).length * 0.066,
    ) + (c.pause || 0)
  );
};
export function silentTiming(cues, until = 0, start, project = {}) {
  const rows = cues.map((c, i) => ({
    ...c,
    sceneHint: c.sceneHint || naturalScene(c, cues[i - 1], cues[i + 1]),
  }));
  rows[0].start ??= start ?? until;
  if (rows[0].start < until)
    throw Error("Start text at or after the hook in Text + SFX mode.");
  for (let i = 0; i < rows.length;) {
    let j = i + 1;
    while (j < rows.length && rows[j].start == null) j++;
    const times = rows.slice(i, j).map((c) => readingTime(c, project));
    let t = rows[i].start;
    const scale =
      j === rows.length
        ? 1
        : (rows[j].start - t) / times.reduce((a, b) => a + b);
    for (let n = i; n < j; n++) {
      const row = rows[n];
      row.start = t;
      row.end ??= t + times[n - i] * scale;
      if (
        row.end <= t + 0.08 ||
        row.end > (rows[j]?.start ?? 600) + 0.001 ||
        row.end > 600
      )
        throw Error(
          "Check timestamps. Use increasing times within 10 minutes.",
        );
      t = row.end;
      const words = row.text.split(/\s+/);
      let sum = 0;
      const total = words.reduce((v, w) => v + Math.sqrt(w.length), 0);
      row.wordStarts = words.map((w) => {
        const f = sum / total;
        sum += Math.sqrt(w.length);
        return f * 0.78;
      });
    }
    i = j;
  }
  return rows;
}

export function previousLines(p, c, count = 1) {
  const items = [];
  let edge = c.start;
  const candidates = p.clips
    .filter((x) => x.track === "text" && x.start < c.start)
    .sort((a, b) => b.start - a.start);
  for (const x of candidates) {
    if (!motionAllowed(x) || edge - x.end > 0.55 || items.length >= count)
      break;
    items.unshift(x);
    edge = x.start;
  }
  return items;
}
export function sceneType(c) {
  if (!scenes[c.scene] || !motionAllowed(c)) return null;
  if (c.scene === "rate" && !percent(c.text)) return "impact";
  return c.scene;
}
// The renderer and audio scheduler share phase boundaries in fractional clip time.
export const beats = {
  lock: 0.76,
  stamp: 0.14,
  reply: 0.16,
  flip: 0.11,
  scan: 0.72,
  choice: 0.62,
};
export const rateLock = (c) =>
  Math.max(0.44, Math.min(0.92, beats.lock / (c.reviewPace || 1)));
export const quizStart = (c) =>
  Math.max(0.2, Math.min(0.65, 1 - 0.57 / (c.reviewPace || 1)));
export function soundEvents(c) {
  const type = sceneType(c),
    span = c.end - c.start;
  if (!type) return [];
  const events = [];
  const hit = (kind, f = 0) => events.push({ kind, at: c.start + f * span });
  switch (type) {
    case "location":
      hit("tick", 0.14);
      hit("lock", 0.52);
      break;
    case "rate":
      for (let i = 0; i < 9; i++) hit("tick", rateLock(c) * (i / 9) ** 1.48);
      hit("lock", rateLock(c));
      break;
    case "quiz":
      for (let i = 0; i < 3; i++)
        hit("tick", quizStart(c) + (i * (1 - quizStart(c))) / 3);
      break;
    case "strike":
      hit("scratch");
      hit("bass", beats.reply);
      break;
    case "stamp":
      hit("stamp", beats.stamp);
      break;
    case "scan":
      hit("sweep");
      hit("lock", beats.scan);
      break;
    case "choice":
      hit("tick");
      hit("lock", beats.choice);
      break;
    case "glitch":
      hit("glitch");
      break;
    case "wipe":
    case "paper":
    case "red":
      hit("sweep");
      hit("bass", beats.flip);
      break;
    case "verdict":
      hit(/^green/i.test(c.text) ? "bell" : "stamp");
      break;
    case "translate":
      hit("tick");
      hit("bell", beats.reply);
      break;
    case "file":
    case "type":
    case "build": {
      const times = c.wordStarts || [0];
      let prev = -1;
      times.forEach((f) => {
        if ((f - prev) * span > 0.09 || prev < 0) {
          hit(type === "type" ? "key" : "tap", f);
          prev = f;
        }
      });
      break;
    }
    case "editorial":
      hit("tap");
      break;
    case "score":
      hit("bell");
      break;
    default:
      hit("bass");
  }
  return events;
}

// For plain narration use the timing map already edited by the user or
// matched by Whisper. Keep space between hits even in rapid dialogue.
export function captionEvents(c) {
  if (
    c.track !== "text" ||
    c.slate ||
    c.soloLogo ||
    c.logoReveal ||
    !c.text?.trim()
  )
    return [];
  const length = c.end - c.start;
  const starts = c.wordStarts?.length ? c.wordStarts : [0];
  const focus = c.hitWord >= 0 ? c.hitWord : c.redWords?.[0];
  const emphasis = !!(
    c.soundHit ||
    c.stampBox ||
    c.underline ||
    c.redWords?.length
  );
  const onset = c.start + length * (starts[focus] ?? starts[0]);
  const primary = c.hookText
    ? "tap"
    : c.anim === "Glitch"
      ? "glitch"
      : c.stampBox
        ? "stamp"
        : emphasis || c.anim === "Impact"
          ? "bass"
          : c.anim === "Typewriter"
            ? "key"
            : "tap";
  const cues = [{ kind: primary, at: onset }];
  if (c.hookText) return cues;
  for (const [i, start] of starts.entries()) {
    const at = c.start + start * length;
    if (
      i > 0 &&
      c.anim !== "Typewriter" &&
      c.anim !== "Voice build" &&
      c.anim !== "Word pop"
    )
      break;
    if (cues.length >= 4) break;
    if (cues.every((x) => Math.abs(at - x.at) > 0.35))
      cues.push({ at, kind: c.anim === "Typewriter" ? "key" : "tap" });
  }
  return cues.sort((a, b) => a.at - b.at);
}
export function sfxGain(p) {
  return Math.min(
    1,
    Math.max(0, (p.sfxVolume ?? (p.textOnly ? 100 : 55)) / 100),
  );
}

// The checker and renderer must agree on the cues present in this edit.
export function sceneCues(p, c) {
  if (
    !p.sfx ||
    p.mute?.text ||
    c.track !== "text" ||
    c.fxMuted ||
    p.sfxVolume === 0 ||
    (p.mute?.music && !p.autoSfx)
  )
    return [];
  const events = c.scene ? soundEvents(c) : p.autoSfx ? captionEvents(c) : [];
  if (c.extraHit)
    events.push({
      kind: c.extraHit,
      at: c.start + (c.extraAt || 0) * (c.end - c.start),
    });
  if (c.verdict)
    events.push({
      kind: "stamp",
      at: c.start + c.verdict.at * (c.end - c.start),
    });
  return events;
}
