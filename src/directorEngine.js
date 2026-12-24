import { instructions } from "./story.js";
import { locationsIn } from "./worldCatalog.js";

export const vibes = [
  "Auto",
  "Dry sarcasm",
  "Playful romance",
  "Quiet confession",
  "Suspense",
  "Punchy comedy",
  "Confident explainer",
];
export const intents = [
  "Neutral",
  "Tease",
  "Deflect",
  "Confess",
  "Reveal",
  "Challenge",
  "Comfort",
  "Explain",
  "Question",
  "Punchline",
];
export const pressures = ["Soft", "Normal", "Strong"];
export const motives = [
  "Establish",
  "Speaker",
  "Listen",
  "Pressure",
  "Detail",
  "Hold",
  "Payoff",
];
const norm = (t) =>
  String(t || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
const role = (t) => (/^(she|girl|woman|her)$/i.test(t) ? "Girl" : "Boy");
const tags =
  /\b(never|only|must|avoid|without|do not|don't|keep|until|always|no)\b/i;
const timeRange = /^\s*(\d+(?:\.\d+)?)s?\s*[-–—]\s*(\d+(?:\.\d+)?)s?\s*[:|]/i;
const subject = /\b(boy|girl|he|she|man|woman)\b/i;
const minutes = (t) => Number(t).toFixed(2) + "s";
const unique = (x) => Array.from(new Set(x));
export function directionBrief(d) {
  const parts = [d.brief?.trim()];
  if (d.profile && d.profile !== "default" && d.taste?.profile === d.profile) {
    const preferences = ["lens", "energy", "cameraMove"]
      .filter((k) => /^[a-z ]{1,24}$/i.test(d.taste[k] || ""))
      .map((k) => k + " " + d.taste[k]);
    if (preferences.length)
      parts.push("Optional style preferences: " + preferences.join(", "));
  }
  if (vibes.includes(d.vibe) && d.vibe !== "Auto")
    parts.push("Performance preference: " + d.vibe + ".");
  if (d.visualGuide)
    parts.push("Visual reference only: " + guideText(d.visualGuide));
  return parts.filter(Boolean).join("\n");
}
export function guideText(g) {
  if (!g?.pace)
    return g?.light === "Low" ? "Low-key lighting" : "Bright lighting";
  return [
    g?.pace === "Fast"
      ? "Quick cuts"
      : g?.pace === "Slow"
        ? "Longer holds"
        : "Balanced cuts",
    g?.light === "Low" ? "low-key lighting" : "bright lighting",
    g?.motion === "Still" ? "quiet camera" : "active camera",
  ].join(", ");
}
function intentFor(l) {
  const t = l.text;
  if (
    /\b(i miss|i was wrong|honestly|truth is|i lied|wanted like|sorry|i don't miss)\b/i.test(
      t,
    )
  )
    return "Confess";
  if (/\b(nobody|just a|neighbours?|nothing|it was just)\b/i.test(t))
    return "Deflect";
  if (
    /sarcas|smirk|teas|ironic/i.test(
      [l.moodHint, l.delivery, l.direction].join(" "),
    )
  )
    return "Tease";
  if (/\?$/.test(t)) return "Question";
  return l.who === "Narrator" ? "Explain" : "Neutral";
}
function factsOf(raw, lines) {
  const notes = [],
    warnings = [];
  let offset = 0,
    range = null;
  for (const rawLine of raw.split("\n")) {
    const m = rawLine.match(timeRange);
    if (m) range = [+m[1], +m[2]];
    if (/^[A-Z][A-Z &]{3,}$/.test(rawLine.trim())) range = null;
    const key = rawLine.match(/^\s*(?:@|line\s+)(\d+)\s*[:|-]/i);
    if (key || !rawLine.trim()) range = null;
    if (m && range[1] <= range[0])
      warnings.push("Invalid time range — " + rawLine.slice(0, 48));
    if (key && (!+key[1] || +key[1] > lines.length))
      warnings.push("Unknown line " + key[1]);
    for (const match of rawLine.matchAll(/.+?(?:[.!?](?=\s|$)|$)/gu)) {
      const text = match[0].trim();
      if (!text) continue;
      const who = text.match(subject)?.[1];
      const quote = text.match(
        /\b(after|before|when|during|until)\s+["“]([^"”]+)["”]/i,
      );
      const phrase = quote && norm(quote[2]);
      const exact = phrase
        ? lines.flatMap((l, i) => (norm(l.text) === phrase ? [i] : []))
        : [];
      const candidates = exact.length
        ? exact
        : phrase
          ? lines.flatMap((l, i) => (norm(l.text).includes(phrase) ? [i] : []))
          : [];
      if (quote && candidates.length > 1)
        warnings.push(
          "Ambiguous dialogue anchor — " + quote[2] + ". Use a line number.",
        );
      const line = quote
        ? candidates.length === 1
          ? candidates[0]
          : -1
        : key
          ? +key[1] - 1
          : null;
      const unsupported = text.match(
        /\b(?:location|set|place)\s*:\s*([^,;|.]+)/i,
      );
      const missing = unsupported && !locationsIn(unsupported[1]).length;
      const hard = tags.test(text);
      const recognized = !!(
        who ||
        quote ||
        range ||
        key ||
        locationsIn(text).length ||
        /\b(voice|quiet|camera|mood|light|wears|sound|narrator|crowd|beat|silence|reveal|gesture)\b/i.test(
          text,
        )
      );
      if (quote && !candidates.length)
        warnings.push("Missing dialogue anchor — " + quote[2]);
      if (missing) warnings.push("Unknown set — " + unsupported[1]);
      const from = offset + match.index + match[0].indexOf(text);
      notes.push({
        id: notes.length,
        from,
        to: from + text.length,
        text,
        hard,
        role: who ? role(who) : null,
        line,
        range,
        anchor: quote?.[1].toLowerCase(),
        status: missing
          ? "Unsupported"
          : line === -1 || !recognized
            ? "Review"
            : line != null || range
              ? "Scoped"
              : "Context",
      });
    }
    offset += rawLine.length + 1;
  }
  return { notes, warnings };
}
import {planBeats} from "./hookScore.js";
export function compileStory(d, story, plan) {
  const raw = d.brief || "",
    lines = story.lines;
  const { notes, warnings } = factsOf(raw, lines);
  const vibe = vibes.includes(d.vibe) ? d.vibe : "Auto";
  const turns = lines.map((l, i) => {
    const timed = plan.timed?.find(
      (r) => r.first != null && i >= r.first && i <= r.last,
    );
    const tagged = {
      ...timed?.fields,
      ...instructions(plan.cues?.[i]),
      ...instructions(l.direction),
    };
    const identity = l.speakerName || l.who;
    const hidden =
      plan.contact === "Hidden" && (plan.reveal < 0 || i < plan.reveal);
    const visible =
      tagged.actor ||
      (hidden
        ? plan.lead
        : plan.contact === "Hidden" && plan.reveal === i && l.who === "Narrator"
          ? plan.lead === "Girl"
            ? "Boy"
            : "Girl"
          : l.who === "Narrator"
            ? plan.lead
            : l.who);
    const intent = intentFor(l);
    const listener =
      visible !== "Both" && visible !== l.who && l.who !== "Narrator";
    const other = visible === "Girl" ? "Boy" : "Girl";
    const place =
      tagged.place ||
      plan.staging?.cast?.[visible]?.place ||
      (visible !== plan.lead && plan.remote ? plan.other : null) ||
      plan.location;
    const claimed = locationsIn(l.text).filter((p) => p !== place);
    const context = {
      i,
      opening: !l.outro && (!story.marked || l.hook),
      action:
        tagged.action ||
        (listener ? "Listen" : l.who === "Narrator" ? "Silent" : "Speak"),
      lens: tagged.lens || "Auto",
      timing: timed && [timed.start, timed.end],
      cast: l.groupNames || [],
      identity,
      visible,
      listener,
      other,
      place,
      intent,
      hidden,
      claimed,
      group: !!(l.call || l.groupNames?.length),
    };
    if (
      tagged.place &&
      plan.forced &&
      visible === plan.lead &&
      tagged.place !== plan.forced
    )
      warnings.push(
        "Line " +
          (i + 1) +
          " sets " +
          tagged.place +
          " while the main location is " +
          plan.forced +
          ". Check the explicit tag.",
      );
    if (
      hidden &&
      tagged.actor &&
      tagged.actor !== plan.lead &&
      !l.call &&
      !l.groupNames
    )
      warnings.push(
        "Line " +
          (i + 1) +
          " shows " +
          tagged.actor +
          " before the planned reveal. Check the scene tag.",
      );
    return context;
  });
  const asserted = [
    ...raw.matchAll(
      /\b(?:first appears?|reveal(?:s)?(?: at)?|first seen)(?: only)?(?: at)?\s*(\d+(?:\.\d+)?)\s*s\b/gi,
    ),
  ].map((m) => +m[1]);
  for (const note of notes)
    if (note.range && /\breveal\b/i.test(note.text) && /^\d/.test(note.text))
      asserted.push(note.range[0]);
  if (unique(asserted).length > 1 && d.planEdits?.reveal == null)
    warnings.push(
      "Conflicting reveal times — " +
        unique(asserted).map(minutes).join(" / ") +
        ". Choose a line under Fine-tune the plan.",
    );
  for (const note of notes) {
    if (
      note.line != null &&
      (!turns[note.line] || note.status === "Unsupported")
    )
      note.status = note.status === "Unsupported" ? "Unsupported" : "Review";
    if (note.range && note.range[1] <= note.range[0]) note.status = "Review";
  }
  const rules = notes.filter((n) => n.hard && !n.range && n.line == null);
  const always = [];
  for (const n of rules) {
    const m = n.text.match(
      /\b(boy|girl|he|she)(?:'s)?\s+(?:real\s+)?(?:location\s+)?(?:is\s+)?always\s+(?:at|in|on)?\s*(.+)/i,
    );
    const place = m && locationsIn(m[2])[0];
    if (place && !/never|except|until|before|after/i.test(n.text))
      always.push({ actor: role(m[1]), place, source: n.id });
  }
  const fixed = always.filter(
    (a) => !always.some((b) => a.actor === b.actor && a.place !== b.place),
  );
  if (fixed.length !== always.length && !plan.forced)
    warnings.push(
      "Conflicting permanent locations. Specify when the move happens.",
    );
  return {
    version: 3,
    beats: planBeats(story,plan,d),
    vibe,
    taste:
      d.profile && d.profile !== "default" && d.taste?.profile === d.profile
        ? d.taste
        : null,
    guide: d.visualGuide,
    turns,
    notes,
    warnings: unique(warnings),
    fixed,
  };
}
export function notesFor(ir, s) {
  if (!ir) return "";
  const local = [],
    global = [];
  for (const n of ir.notes) {
    if (n.status === "Unsupported" || (n.status === "Review" && n.line != null))
      continue;
    if (n.line != null) {
      if (n.line === -1) continue;
      const delta = s.line - n.line;
      if (
        n.anchor === "after"
          ? delta !== 1
          : n.anchor === "before"
            ? delta !== -1
            : n.anchor === "until"
              ? delta > 0
              : delta !== 0
      )
        continue;
    } else if (n.range) {
      if (n.range[0] >= s.end || n.range[1] <= s.start) continue;
    } else if (!n.hard && n.role !== s.who) continue;
    (n.range || n.line != null ? local : global).push(n);
  }
  const ordered = [
    ...local,
    ...global.filter((n) => n.hard),
    ...global.filter((n) => !n.hard),
  ];
  return ordered.map((n) => n.text).join(" ");
}
function anchor(s, listener) {
  const list = (s.words || []).filter((w) => w.at >= s.start && w.at < s.end);
  const strong = list.filter(
    (w) =>
      !/^(the|your|this|they|with|that|just|like|from|what|when|about|then|have|them)$/i.test(
        norm(w.word),
      ) && norm(w.word).length >= 3,
  );
  const word =
    strong.find((w) => /^[A-Z]{3,}[.!?]?$/.test(w.word) || /\d/.test(w.word)) ||
    strong.at(-1) ||
    list.at(-1);
  const span = Math.max(0.01, s.end - s.start);
  const at = word ? word.at - s.start : span * 0.42;
  return {
    word: word?.word || "",
    time: Math.min(span * 0.94, at + (listener ? 0.13 : 0.035)),
  };
}
const choicesForEnergy = ["Subtle", "Natural", "Expressive"];
const immutable = (s) =>
  s.locked ||
  s.edited ||
  s.regions?.length ||
  s.insert ||
  s.discussion ||
  s.call ||
  s.silentReveal;
export function directSequence(shots, ir, plan) {
  if (!ir) return shots;
  const states = new Map(),
    identities = new Map();
  return shots.map((raw, i) => {
    const s = { ...raw },
      turn = ir.turns[s.line];
    if (
      !turn ||
      turn.group ||
      s.insert ||
      s.discussion ||
      s.call ||
      s.silentReveal
    )
      return raw;
    const fixes = [],
      warnings = [],
      protectedShot = immutable(s);
    const fields = {
      ...s.timing?.fields,
      ...instructions(s.cue),
      ...instructions(s.direction),
      ...instructions(s.note),
    };
    function enforce(key, value, why) {
      if (!value || s[key] === value) return;
      if (protectedShot || fields[key]) {
        warnings.push(why + " · check " + key);
        return;
      }
      fixes.push({ key, before: s[key], after: value, why });
      s[key] = value;
    }
    if (s.hidden && !s.reveal) enforce("actor", plan.lead, "Hidden caller");
    const fixed = ir.fixed.find((f) => f.actor === s.actor);
    if (fixed && !plan.forced && !s.reveal)
      enforce("place", fixed.place, "Fixed location");
    if (s.who !== "Narrator") identities.set(s.who, turn.identity);
    const key = identities.get(s.actor) || s.actor;
    const prior = states.get(key);
    const same = prior && prior.place === s.place && !s.reveal;
    const remote =
      plan.call &&
      plan.remote &&
      !s.context?.callEnded &&
      !s.context?.hangUp &&
      !s.reveal;
    const action = s.action;
    const inRoom =
      plan.contact === "Together" &&
      !plan.call &&
      same &&
      prior.phone === "screen" &&
      !s.context?.callEnded &&
      !s.context?.act &&
      !s.reveal &&
      !s.family;
    if (
      inRoom &&
      ["Talk", "Stand", "Listen", "React"].includes(action) &&
      s.actor !== "Both" &&
      !/puts? (?:the )?phone|pocket|lower|release|hands? (?:it|the phone)|sets? (?:it|the phone)/i.test(
        [s.direction, s.note, s.cue, s.timing?.notes].join(" "),
      )
    )
      enforce("action", "Check phone", "Keep the handset with its owner");
    if (
      remote &&
      s.actor !== "Both" &&
      ["Talk", "Listen", "React", "Stand"].includes(action) &&
      (s.hidden || (same && prior.phone === "ear"))
    )
      enforce("action", "Call", "Keep phone at ear");
    if (
      !plan.call &&
      plan.contact === "Together" &&
      s.action === "Call" &&
      !s.context?.act
    )
      enforce(
        "action",
        /text|message|screen/i.test(s.text) ? "Check phone" : "Talk",
        "In-person conversation",
      );
    const phone =
      s.action === "Call"
        ? "ear"
        : ["Phone", "Check phone", "Selfie"].includes(s.action)
          ? "screen"
          : null;
    if (
      same &&
      prior.phone &&
      !phone &&
      !s.context?.callEnded &&
      !["Hide phone", "Hang up"].includes(s.action) &&
      remote
    )
      warnings.push("Check phone release");
    if (protectedShot) {
      states.set(key, {
        place: s.place,
        mood: s.mood,
        action: s.action,
        phone,
      });
      return raw;
    }
    const listener =
      s.who !== "Narrator" && s.actor !== "Both" && s.actor !== s.who;
    const intent =
      turn.intent !== "Neutral" && turn.intent !== "Explain"
        ? turn.intent
        : intents.includes(s.lineIntent) &&
            s.lineIntent !== "Neutral" &&
            !(
              s.who === "Narrator" &&
              s.lineIntent === "Tease" &&
              ir.vibe !== "Dry sarcasm"
            )
          ? s.lineIntent
          : turn.intent;
    const intensity =
      { Subtle: 0.42, Natural: 0.78, Expressive: 1 }[
        fields.energy || s.energy
      ] ||
      { Soft: 0.55, Normal: 0.82, Strong: 1 }[s.pressure] ||
      0.78;
    const quiet =
      intent === "Confess" ||
      ir.vibe === "Quiet confession" ||
      s.motive === "Hold";
    const dry =
      intent === "Tease" ||
      ir.vibe === "Dry sarcasm" ||
      /sarcas|deadpan/i.test(s.moodHint || "");
    const cue = anchor(s, listener);
    const stress = s.start + cue.time;
    const energy =
      fields.energy && fields.energy !== "Auto"
        ? intensity
        : quiet
          ? 0.38
          : ir.vibe === "Punchy comedy"
            ? 1
            : ir.vibe === "Playful romance"
              ? 0.65
              : intensity;
    const emotion = listener ? "Listen" : intent;
    s.offscreen = listener;
    if (i && shots[i - 1].actor === s.actor && shots[i - 1].place === s.place)
      s.previousAction = prior?.action || s.previousAction;
    if (
      !s.directed &&
      !s.reveal &&
      !s.family &&
      (!s.focus || s.focus === "Performance")
    ) {
      if (
        ir.taste?.energy &&
        choicesForEnergy.includes(ir.taste.energy) &&
        !s.energy
      )
        s.energy = ir.taste.energy;
      if (quiet || dry || listener) s.subtle = true;
      if (!s.energy || s.energy === "Auto")
        s.energy =
          quiet || listener
            ? "Subtle"
            : ir.vibe === "Punchy comedy"
              ? "Expressive"
              : "Auto";
      if (!s.cameraMove || s.cameraMove === "Auto") {
        if (quiet || ir.guide?.motion === "Still" || ir.guide?.pace === "Slow")
          s.cameraMove = "Steady";
        else if (
          (s.motive === "Pressure" || ir.vibe === "Suspense") &&
          s.lens === "Close"
        )
          s.cameraMove = "Push in";
      }
    }
    if (
      turn.timing &&
      Number.isFinite(turn.timing[0]) &&
      (s.start >= turn.timing[1] || s.end <= turn.timing[0])
    )
      warnings.push(
        "Voice outside the suggested " + turn.timing.join("–") + "s window",
      );
    s.directorBeat = {
      intent,
      emotion,
      energy,
      vibe: ir.vibe,
      dry,
      quiet,
      stress,
      word: cue.word,
      phone,
      listener,
      from: same ? prior.mood : null,
      purpose: listener ? "Listen" : quiet ? "Hold" : s.motive || "Speaker",
      fixes,
      warnings,
    };
    states.set(key, { place: s.place, mood: s.mood, action: s.action, phone });
    return s;
  });
}
