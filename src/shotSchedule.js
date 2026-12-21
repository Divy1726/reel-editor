import { instructions, phoneEvent } from "./story.js";
import { locationsIn } from "./worldCatalog.js";

const clock = String.raw`(?:\d{1,2}:){0,2}\d+(?:\.\d+)?`;
const range = new RegExp(
  String.raw`^\s*(?:[-*•]\s*)?\[?(${clock})\s*(?:s(?:ec(?:onds?)?)?)?\s*(?:[-‐–—]|to|→)\s*(${clock})\s*(?:s(?:ec(?:onds?)?)?)?\s*(?:\]\s*[:\-–—]?|[:\-–—])\s*(.+)$`,
  "i",
);
const seconds = (value) =>
  value.split(":").reduce((n, x) => n * 60 + Number(x), 0);
const roleOf = (word) =>
  /^(?:girl|she|woman|her)$/i.test(word) ? "Girl" : "Boy";
const opposite = (actor) => (actor === "Boy" ? "Girl" : "Boy");
const revealCue =
  /\b(?:reveal|first (?:time|appears?|see|show)|finally (?:show|see|cut to))\b/i;
const visualReveal = (text) =>
  revealCue.test(text) &&
  !/\b(?:never|no|before|until|don't|do not)\s+(?:the )?reveal/i.test(text);
const statedTime = new RegExp(
  String.raw`\b(?:first appears?|first show|reveal|first seen)\b[^.,;\n\d]{0,24}?\b(?:at|after|from)\s*(${clock})\s*(?:s(?:ec(?:onds?)?)?)?\b`,
  "i",
);

export function sections(raw = "") {
  const general = [],
    rows = [];
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(range);
    if (!match) {
      general.push(line);
      continue;
    }
    const start = seconds(match[1]),
      end = seconds(match[2]);
    if (!(end > start)) continue;
    const text = match[3];
    // Speech labels are metadata, not the subject of the camera. Never
    // interpret an excuse spoken after e.g. "Boy:" as a change of set.
    const spoken = text.match(
      /(?:^|[.!?;|]\s*|\s+[-–—]\s+)(?:\[\s*)?(narrator|voiceover|boy|girl)\b[^:.!?;|]{0,52}:\s*(.+)$/i,
    );
    const quoted = !spoken && text.match(/[“"]([^"”]+)["”]/);
    const visual = (
      spoken ? text.slice(0, spoken.index) : text.replace(/[“"][^"”]*["”]/g, "")
    ).trim();
    const who = spoken
      ? /narrator|voiceover/i.test(spoken[1])
        ? "Narrator"
        : roleOf(spoken[1])
      : null;
    rows.push({
      start,
      end,
      visual,
      who,
      words: spoken?.[2] || quoted?.[1],
      reveal: visualReveal(visual),
    });
  }
  return { general: general.join("\n"), rows };
}

export function timingWarning(brief = "") {
  const { general, rows } = sections(brief);
  const marker = general.match(statedTime);
  const row = rows.find((r) => r.reveal);
  if (!marker || !row || Math.abs(row.start - seconds(marker[1])) < 0.05)
    return "";
  return (
    "The brief says " +
    seconds(marker[1]) +
    "s, but the reveal scene starts at " +
    row.start +
    "s. Scene tags and matching dialogue take priority. Actual timing follows the voice."
  );
}

const normalize = (value) =>
  (value || "")
    .normalize("NFD")
    .toLowerCase()
    .replace(/['’\p{M}]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// Use ordered speech anchors, not raw seconds, when the recorded lines
// finish earlier/later than the proposed shot list. A repeated short phrase
// must consume its own occurrence, without stealing the next line.
export function anchor(row, lines, from) {
  const words = normalize(row.words);
  if (!words) return;
  for (let first = from; first < lines.length; first++) {
    if (row.who && lines[first].who !== row.who) continue;
    let remainder = words + " ",
      last = first - 1;
    while (
      last + 1 < lines.length &&
      (!row.who || lines[last + 1].who === row.who)
    ) {
      const next = normalize(lines[last + 1].text) + " ";
      if (!remainder.startsWith(next)) break;
      remainder = remainder.slice(next.length);
      last++;
    }
    if (last >= first) return { first, last };
  }
}

export function familyFor(text = "") {
  const mother = /\b(?:mother|mom|mum)\b/i.test(text);
  const both = /\b(?:parents|family|father|dad)\b/i.test(text);
  if (
    !(mother || both) ||
    /\b(?:no|without|never show)\s+(?:his |her |the )?(?:family|parents|mother|mom|mum)\b/i.test(
      text,
    )
  )
    return {};
  return { family: true, motherOnly: mother && !both };
}

// Read only the visual portion of a timed direction. Background actions
// (friends dancing, a DJ booth) must never take over the lead character.
function readShot(row) {
  const { visual, start, end, reveal } = row;
  const clean = visual
    .replace(
      /\b(?:boy|girl|she|he|man|woman)\s+(?:is\s+)?(?:voice[ -]only|off[ -]?(?:screen|camera)|not on[- ]?screen|unseen)\b[^.;]*/gi,
      "",
    )
    .replace(/\b(?:no|not|never|without|avoid|don't|do not)\b[^.,;]*/gi, "");
  const subject = clean.match(/\b(boy|girl|she|he|man|woman)\b/i);
  const performer = clean
    .split(
      /[.,;]|\b(?:with|and)\s+(?:his |her |their )?(?:friends?|crowd|mom|mother|dad|father|family)\b/i,
    )
    .filter(
      (piece) =>
        !/\b(?:crowd|friends?|dancers?|extras?|background|booth|family|mother|mom|father|dad|behind)\b/i.test(
          piece,
        ),
    )
    .join(",");
  const parsed = instructions(performer);
  const fields = {};
  const place = locationsIn(clean)[0];
  if (subject) fields.actor = roleOf(subject[1]);
  if (
    /\b(?:both|couple|two[- ]shot|boy and girl|girl and boy)\b/i.test(performer)
  )
    fields.actor = "Both";
  if (place) fields.place = place;
  if (parsed.lens && parsed.lens !== "Reveal") fields.lens = parsed.lens;
  if (/\bestablishing\b/i.test(visual)) fields.lens = "Wide";
  if (parsed.light) fields.light = parsed.light;
  if (parsed.weather) fields.weather = parsed.weather;
  if (/\bno crowd\b/i.test(visual)) fields.crowd = "Off";
  else if (/\b(party crowd|crowd dancing|dancing crowd)\b/i.test(visual))
    fields.crowd = "Party";
  else if (/\bcrowd\b/i.test(clean)) fields.crowd = "Busy";
  if (parsed.action && !["DJ", "Drink", "Phone"].includes(parsed.action))
    fields.action = parsed.action;
  if (/\b(?:sitting|seated|on (?:the |a )?sofa)\b/i.test(performer))
    fields.action = "Sit";
  if (
    /\b(?:phone call|on (?:the )?phone|phone (?:to|at) (?:the |his |her )?ear|phone reaction)\b/i.test(
      performer,
    )
  )
    fields.action = "Call";
  if (parsed.mood) fields.mood = parsed.mood;
  if (/\b(?:smirking|smirks?)\b/i.test(performer)) fields.mood = "Smirk";
  else if (/\b(?:fully caught|frozen|stunned|shocked)\b/i.test(performer))
    fields.mood = "Shocked";
  else if (
    /\b(?:nervous|pleading|forcing (?:a )?smile|smile (?:drops|gone)|no smile)\b/i.test(
      visual,
    )
  )
    fields.mood = "Nervous";
  else if (/\b(?:smile still on|smiling|confident)\b/i.test(performer))
    fields.mood = "Happy";
  if (parsed.focus) fields.focus = parsed.focus;
  else if (fields.actor || fields.action || fields.lens)
    fields.focus = "Performance";
  return {
    start,
    end,
    reveal,
    fields,
    phone: phoneEvent(visual),
    ...familyFor(clean),
  };
}

export function splitSchedule(raw, lines) {
  const { general, rows } = sections(raw);
  let from = 0;
  const timed = [],
    notes = [];
  for (const row of rows) {
    if (
      /^(?:black (?:outro|screen)|outro\b|kinetic text|end slate)/i.test(
        row.visual,
      )
    )
      continue;
    const match = anchor(row, lines, from);
    if (match) {
      from = match.last + 1;
      const spoken = normalize(
        lines
          .slice(match.first, from)
          .map((l) => l.text)
          .join(" "),
      );
      notes.push(normalize(row.words).slice(spoken.length));
    }
    timed.push({ ...readShot(row), ...match });
  }
  // A production note can follow the dialogue on the same row. Only
  // recognize it after all matching words, so e.g. "I hear party music"
  // inside the spoken text cannot start the music itself.
  const visual = rows
    .map((r) => r.visual)
    .concat(notes)
    .join("\n");
  return { general, timed, visual };
}

export function bindSchedule(plan, { general, timed, visual }, lines) {
  const announced = general.match(statedTime);
  const spokenReveal = timed.find((r) => r.reveal);
  const named = general.match(
    /\b(?:boy|girl)\b(?=\s+(?:is\s+)?(?:the\s+)?only (?:one )?(?:visible|on[- ]?screen|in frame))/i,
  );

  if (timed.length) plan.timed = timed;
  if (!timed.length && !announced && !named && plan.contact !== "Hidden")
    return plan;
  const manual = lines.map((line, i) => ({
    ...instructions(plan.cues[i]),
    ...instructions(line.direction),
  }));
  // A reveal needs a subject. Do not invent a hidden second character
  // for a reveal of a product, a prop or a location in a solo performance.
  const revealActor = spokenReveal?.fields.actor;
  const opening = manual[0]?.actor || timed[0]?.fields.actor;
  const switching =
    revealActor && revealActor !== "Both" && opening === opposite(revealActor);
  if (named) plan.lead = roleOf(named[0]);
  else if (switching) plan.lead = opening;
  const lead = plan.lead,
    second = opposite(lead);
  const authoredReveal = manual.findIndex((r) => r.actor === second);
  const st = (plan.staging ??= { cast: { Boy: {}, Girl: {} } });
  if (named || (announced && (plan.two || switching)) || switching) {
    plan.contact = "Hidden";
    plan.fixed = true;
  }
  if (plan.contact === "Hidden") {
    if (authoredReveal >= 0) plan.reveal = authoredReveal;
    else if (spokenReveal?.first != null) plan.reveal = spokenReveal.first;
    else if (spokenReveal || announced) {
      plan.reveal = -1;
      plan.revealTime = spokenReveal?.start ?? seconds(announced[1]);
    } else if (named && !/\b(?:reveal|until|after)\b/i.test(general))
      plan.reveal = -1;
  }
  // Callers stay in their own sets even if the other speaker names that
  // place in a joke. Scene tags beat global predictions.
  const explicitCall =
    timed.some((r) => r.fields.action === "Call") ||
    manual.some((m) => m.action === "Call");
  if (explicitCall) plan.call = true;
  if (plan.contact === "Hidden") {
    const forRole = (role) =>
      manual.find((m) => m.actor === role && m.place)?.place ||
      st.cast[role].place ||
      timed.find((r) => r.fields.actor === role && r.fields.place)?.fields
        .place;
    const here = forRole(lead),
      there = forRole(second);
    if (here) {
      st.cast[lead].place = here;
      plan.location = plan.forced || here;
    }
    if (there) {
      st.cast[second].place = there;
      plan.other = there;
    }
    if (here || there) plan.route = [];
    if (
      (here && there && here !== there) ||
      (explicitCall && plan.pivot < 0 && (!there || here !== there))
    )
      plan.remote = true;
    if (plan.remote && plan.call) st.stay = true;
  }
  // Opening props persist across matching phone cuts, not on the other
  // end of the call. The actual dialogue never participates in this scan.
  if (timed.length && plan.contact === "Hidden" && plan.call) {
    const props = visual.split("\n")[0];
    if (
      /\bholiday shirt|beachwear|tropical shirt|hawaiian shirt|vacation (?:outfit|clothes)\b/i.test(
        props,
      )
    )
      st.wardrobe = true;
    if (/\bsunglasses\b/i.test(props) && !/no sunglasses/i.test(props))
      st.glasses = true;
    if (/\bdrinks? in hand|holding (?:a )?drink\b/i.test(props))
      st.drink = true;
    if (/\b(?:crowd dancing|party music|dj booth)\b/i.test(visual))
      st.party = true;
    if (/\b(?:friends|crowd) laughing\b/i.test(visual)) st.laugh = true;
    if (
      /\b(?:long pause|hold silence|silent beat|silence building)\b/i.test(
        visual,
      )
    )
      st.hold = true;
  }
  return plan;
}

export function scheduledShot(timed, s) {
  if (!timed?.length) return;
  return (
    timed.find((r) => s.line >= r.first && s.line <= r.last) ||
    timed.find((r) => r.first == null && s.start >= r.start && s.start < r.end)
  );
}
