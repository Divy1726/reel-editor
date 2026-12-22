import { instructions, phoneEvent } from "./story.js";
import { locationsIn } from "./worldCatalog.js";

const clock = String.raw`(?:\d{1,2}:){0,2}\d+(?:\.\d+)?`;
const range = new RegExp(
  String.raw`^\s*(?:[-*•]\s*)?\[?(${clock})\s*(?:s(?:ec(?:onds?)?)?)?\s*(?:[-‐–—]|to|→)\s*(${clock})\s*(?:s(?:ec(?:onds?)?)?)?\s*(?:\]\s*[:\-–—]?|[:|\-–—])\s*(.+)$`,
  "i",
);
const seconds = (value) =>
  value.split(":").reduce((n, x) => n * 60 + Number(x), 0);
const roleOf = (word) =>
  /^(?:girl|she|woman|her|wife)$/i.test(word) ? "Girl" : "Boy";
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

// Treat a pipe-delimited shot as a block. Quoted dialogue is an anchor,
// never a place, costume or camera instruction.
export function sections(raw = "") {
  const general = [],
    rows = [];
  let block;
  for (const source of raw.split(/\r?\n/)) {
    const line = source.trim();
    if (!line) {
      // A separated correction belongs to the brief, not the last shot.
      block = null;
      continue;
    }
    if (/^voiceover script\b/i.test(line) && rows.length) break;
    if (/^\[\/?hook\]$/i.test(line) || /^@?\d+\s*:\s*(?!\d)/.test(line))
      block = null;
    const m = line.match(range);
    if (m) {
      block = null;
      const start = seconds(m[1]),
        end = seconds(m[2]);
      if (!(end > start)) continue;
      block = { start, end, parts: [m[3]], multiline: line.includes("|") };
      rows.push(block);
    } else if (
      block &&
      (block.multiline ||
        /^(?:lines?|narrator|voiceover|boy|girl|wife|husband|dialogue)\s*:/i.test(
          line,
        )) &&
      !/^(?:@|line\s+\d|\[|rules for|global\b|correction)/i.test(line)
    ) {
      block.parts.push(line);
    } else {
      block = null;
      general.push(source);
    }
  }
  return {
    general: general.join("\n"),
    rows: rows.map(({ start, end, parts, multiline }) => {
      const visuals = [];
      let who = null,
        words;
      for (const part of parts) {
        const spoken =
          part.match(
            /(?:^|[.!?;|]\s*|\s+[-–—]\s+)(?:\[\s*)?(narrator|voiceover|boy|girl|wife|husband|lines?|dialogue|ceo)\b[^:.!?;|]{0,52}:\s*(.+)$/i,
          ) || part.match(/^([A-Za-z]{2,24}):\s*([“"].+)$/);
        if (spoken) {
          const role = spoken[1];
          who = /narrator|voiceover/i.test(role)
            ? "Narrator"
            : /^(boy|girl|wife|husband)$/i.test(role)
              ? roleOf(role)
              : null;
          words = spoken[2];
          visuals.push(part.slice(0, spoken.index));
        } else {
          const quote = part.match(/[“"]([^"”]+)["”]/);
          words ??= quote?.[1];
          visuals.push(part.replace(/[“"][^"”]*["”]/g, ""));
        }
      }
      const visual = visuals
        .join(multiline ? " | " : " ")
        .trim()
        .replace(/\s*\|\s*$/, "");
      return {
        start,
        end,
        visual,
        who,
        words,
        reveal: visualReveal(visual),
        multiline,
      };
    }),
  };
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
  const stamp = visual.match(
    /\b(?:time\s*stamp|on.screen time)[^|\n]{0,50}?(\d{1,2}:\d\d(?:\s?[ap]m)?)/i,
  )?.[1];
  const clean = visual
    .replace(
      /\b(?:boy|girl|she|he|man|woman)\s+(?:is\s+)?(?:voice[ -]only|off[ -]?(?:screen|camera)|not on[- ]?screen|unseen)\b[^.;|]*/gi,
      "",
    )
    .replace(/\b(?:no|not|never|without|avoid|don't|do not)\b[^.,;|]*/gi, "");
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
  // Looking at a door or hearing an elevator isn't a location change.
  const stage = row.multiline ? clean.split("|").slice(0, 2).join(" ") : clean;
  const place = locationsIn(
    stage.replace(
      /\b(?:looks? (?:at|toward)|glances? (?:at|toward)|background|then generic)\b[^|.;]*/gi,
      "",
    ),
  )[0];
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
  if (row.multiline) {
    if (/\bwide\b/i.test(stage)) fields.lens = "Wide";
    else if (/\bmedium close/i.test(stage)) fields.lens = "Medium";
    else if (/\b(?:close[- ]?up|close)\b/i.test(stage)) fields.lens = "Close";
    if (
      /\b(?:adjusts?|straightens?|looks? left|glances?|gestures?|looks? directly)\b/i.test(
        clean,
      ) &&
      !/\b(?:walks?|sits?|runs?)\b/i.test(clean)
    )
      fields.action = "Listen";
    if (/\b(?:walks?|walking)\b/i.test(performer)) fields.action = "Walk";
    if (
      /\b(?:phone (?:notification|glow)|notifications? exploding)\b/i.test(
        clean,
      )
    )
      fields.action = "Check phone";
    if (/\b(?:phone to (?:the |his |her )?ear|on the phone)\b/i.test(clean))
      fields.action = "Call";
    if (
      /\b(?:panicked|panicking|defensive|avoids? camera|fake (?:corporate )?confidence|swallows?|smile (?:slowly )?(?:dies|fades))\b/i.test(
        clean,
      )
    )
      fields.mood = "Nervous";
    if (
      /\b(?:stunned|frozen|freezes|caught|speechless|realizes)\b/i.test(clean)
    )
      fields.mood = "Shocked";
    // "Silent" is a muted-phone insert only when explicitly requested.
    fields.focus =
      /\b(?:insert|cutaway|detail)\b/i.test(clean) && parsed.focus
        ? parsed.focus
        : "Performance";
    if (/\bphone buzz/i.test(clean)) fields.sound = "Buzz";
    else if (/\bdings?\b/i.test(clean)) fields.sound = "Chime";
    else if (/\bdoor closes\b/i.test(clean)) fields.sound = "Door";
    else if (/\bnotifications?\b/i.test(clean)) fields.sound = "Buzz";
    if (/\b(?:red accent|dramatic lighting)\b/i.test(clean))
      fields.light = "Dramatic";
  } else if (parsed.focus) fields.focus = parsed.focus;
  else if (fields.actor || fields.action || fields.lens)
    fields.focus = "Performance";
  return {
    start,
    end,
    reveal,
    fields,
    notes: visual,
    block: row.multiline,
    ...(row.words && { quoted: true }),
    ...(/\b(?:music (?:cuts?|drops? out|stops?)|cut (?:the )?music)\b/i.test(
      visual,
    ) && { musicCut: true }),
    ...(stamp && { stamp: stamp.toUpperCase() }),
    phone: phoneEvent(visual),
    ...familyFor(clean),
  };
}

export function splitSchedule(raw, lines) {
  const { general: rawGeneral, rows } = sections(raw);
  const general = rawGeneral
    .replace(/\b(?:wife|girlfriend)\b/gi, "Girl")
    .replace(/\b(?:husband|boyfriend)\b/gi, "Boy");
  // Resolve a role title using the dialogue it actually spoke, not its gender.
  const titles = new Map();
  let nextTitle = 0;
  for (const row of rows) {
    const match = anchor(row, lines, nextTitle);
    if (match) nextTitle = match.last + 1;
    const name = row.visual.match(
      /^([a-z]+)\s+(?:only\s+)?on[- ]screen\s+speaking\b/i,
    )?.[1];
    const who = lines[match?.first]?.who;
    if (name && /^(Boy|Girl)$/.test(who) && !/^(boy|girl|he|she)$/i.test(name))
      titles.set(name.toLowerCase(), who);
  }
  const alias = (s) => {
    for (const [title, who] of titles)
      s = s.replace(new RegExp("\\b" + title + "\\b", "gi"), who);
    return s;
  };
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
    row.visual = alias(row.visual)
      .replace(/\b(?:wife|girlfriend)\b/gi, "Girl")
      .replace(/\b(?:husband|boyfriend)\b/gi, "Boy");
    timed.push({ ...readShot(row), ...match });
  }
  // A production note can follow the dialogue on the same row. Only
  // recognize it after all matching words, so e.g. "I hear party music"
  // inside the spoken text cannot start the music itself.
  const visual = rows
    .map((r) => r.visual)
    .concat(notes)
    .join("\n");
  return { general: alias(general), timed, visual };
}

export function bindSchedule(plan, { general, timed, visual }, lines) {
  const pinPair = visual.match(
    /\b(?:map |location )?pins?\b[^|\n:]{0,36}:\s*([\p{L} -]{1,28})\s*\/\s*([\p{L} -]{1,28})/iu,
  );
  if (pinPair)
    (plan.staging ??= { cast: { Boy: {}, Girl: {} } }).pins = pinPair
      .slice(1)
      .map((l) => l.trim());
  const announced = general.match(statedTime);
  const spokenReveal = timed.find((r) => r.reveal);
  const named = general.match(
    /\b(?:boy|girl)\b(?=\s+(?:is\s+)?(?:the\s+)?only (?:one )?(?:visible|on[- ]?screen|in frame))/i,
  );

  if (timed.length) plan.timed = timed;
  const fixedCaller = general.match(
    /\b(boy|girl)\b\s*[:,-]?\s*(?:is\s+)?(?:voice[ -]only|off[ -]screen)\b[^.\n]*(?:whole|entire|throughout)\b/i,
  );
  if (fixedCaller) {
    plan.contact = "Hidden";
    plan.reveal = -1;
    plan.fixed = true;
    plan.remote = plan.call || timed.some((t) => t.phone === "answer");
  }
  const openingLight = timed[0]?.fields.light;
  if (timed[0]?.block && openingLight && !plan.timeOverride)
    plan.light = openingLight;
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
  if (fixedCaller) plan.lead = opposite(roleOf(fixedCaller[1]));
  else if (named) plan.lead = roleOf(named[0]);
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
    else if (fixedCaller) plan.reveal = -1;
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
  // Preserve a continuous call through listening and gesture cues. The
  // initial pickup and the return to a phone screen are distinct actions.
  let onCall = false;
  for (const row of timed) {
    if (row.phone) onCall = row.phone === "answer";
    if (!row.block) continue;
    if (row.fields.action === "Check phone" && !row.phone) onCall = false;
    if (
      onCall &&
      (!row.fields.action ||
        ["Listen", "Laugh", "React", "Talk", "Freeze"].includes(
          row.fields.action,
        ))
    )
      row.fields.action = "Call";
    if (row.fields.action === "Listen" && /on screen speaking/i.test(row.notes))
      row.fields.action = "Talk";
  }
  if (plan.contact === "Hidden") {
    const forRole = (role) =>
      manual.find((m) => m.actor === role && m.place)?.place ||
      timed.find((r) => r.block && r.fields.actor === role && r.fields.place)
        ?.fields.place ||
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
