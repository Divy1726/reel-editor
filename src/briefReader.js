import weights from "./briefWeights.json" with { type: "json" };
import { classify } from "./briefFeatures.js";
import { locationsIn } from "./worldCatalog.js";

import { expressionOf, styleOf, faceFor, castingNotes } from "./delivery.js";
export const intentOf = (text) => classify(weights.intent, text);
export { expressionOf };
const normalize = (t) =>
  t
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const opposite = (actor) => (actor === "Girl" ? "Boy" : "Girl");
const character = (t) =>
  /\b(girl|woman|she|her|hers|girlfriend|wife|female)\b/i.test(t)
    ? "Girl"
    : "Boy";
const speaker =
  /\b(boy|girl|woman|man|he|she|him|her|his|girlfriend|boyfriend|wife|husband)\b/i;
const clauseBreak = /(?<=[.!?;])\s+|\n+/;
const encoder = new TextEncoder();
const size = (t) => encoder.encode(t).length;

// Every part goes through the local film pass, even if it has no punctuation.
// The limits here are per inference, not limits on the saved brief.
export function briefPages(raw, budget = 4700) {
  if (size(raw) <= budget) return [raw];
  const out = [];
  let page = "",
    bytes = 0;
  for (const sentence of raw.split(/(?<=[.!?;\n])(?=\s|$)/)) {
    for (const t of size(sentence) > budget
      ? sentence.split(/(\s+)/u)
      : [sentence]) {
      const n = size(t);
      if (bytes + n > budget && page) {
        out.push(page);
        page = "";
        bytes = 0;
      }
      if (n <= budget) {
        page += t;
        bytes += n;
        continue;
      }
      for (const ch of t) {
        const k = size(ch);
        if (bytes + k > budget) {
          out.push(page);
          page = "";
          bytes = 0;
        }
        page += ch;
        bytes += k;
      }
    }
  }
  if (page) out.push(page);
  return out;
}
// Retrieve relevant directions for a specific set of shots or the title pass.
// Keep the original order after ranking. The complete cue list is bound separately.
export function briefContext(raw = "", near = "", budget = 3050) {
  if (size(raw) <= budget) return raw;
  const query = new Set(
    normalize(near)
      .split(" ")
      .filter((x) => x.length >= 4),
  );
  const unique = new Set();
  const clauses = raw
    .split(clauseBreak)
    .flatMap((t) => briefPages(t, Math.min(budget, 550)));
  const ranked = [];
  for (const [i, t] of clauses.entries()) {
    const key = normalize(t);
    if (!key || unique.has(key)) continue;
    unique.add(key);
    const overlap = [...new Set(key.split(" "))].filter((x) =>
      query.has(x),
    ).length;
    const special =
      /\b(?:reveal|avoid|never|actually|secretly|hidden|lead|off screen|instead|real|camera|only|do not)\b/.test(
        key,
      );
    ranked.push({
      i,
      t,
      score:
        overlap * 4 +
        Number(special) * 3 +
        Number(i === 0 || i === clauses.length - 1) * 2 +
        intentOf(t).confidence,
    });
  }
  let left = budget;
  return ranked
    .sort((a, b) => b.score - a.score || b.i - a.i)
    .filter(({ t }) => {
      const cost = size(t) + 1;
      if (cost > left) return false;
      left -= cost;
      return true;
    })
    .sort((a, b) => a.i - b.i)
    .map((x) => x.t)
    .join("\n");
}

function spokenIndex(lines, phrase) {
  const key = normalize(phrase);
  if (!key) return -1;
  const matches = lines.flatMap((l, i) =>
    (" " + normalize(l.text) + " ").includes(" " + key + " ") ? [i] : [],
  );
  if (matches.length) return matches.at(-1);
  // A quote may span several caption lines.
  let joined = "";
  for (const [i, line] of lines.entries()) {
    joined += " " + normalize(line.text);
    if ((joined + " ").includes(" " + key + " ")) return i;
  }
  return -1;
}

function performance(tag) {
  return faceFor(styleOf(tag));
}
const negative =
  /\b(never|not|isn't|isn’t|don't|don’t|no|avoid|without|forbid|exclude)\b/i;
const excuse =
  /\b(claims?|lies?|lying|excuses?|pretend\w*|sarcas\w*|imagina\w*|allegedly|says?|said|tells?|metaphor|joke|cover story|alibi)\b/i;
const factual =
  /\b(?:is|stays?|remains?|sits?|seated|sitting|stands?|standing|actual\w*|reall?y?|secretly|physically|show|keep|waiting|filmed?|at|in|inside|outside)\b/i;
const filming =
  /\b(?:show|see|film|frame|reveal|cut to|stay on|camera|close on)\b/i;

// The scene ledger is built on the full text, independently of the Qwen context.
// Exclusions belong to a person. One person's lie can be the other's real set.
// Keep line-specific beats out of the actor's default expression. Resolve
// dialogue against captions before the director splits the story into batches.
function performanceBeats(raw, lines) {
  const beats = {};
  for (const paragraph of raw.split(/\n+/)) {
    const cue = paragraph.match(
      /\b(?:when|during|after|on)\s+(?:(?:she|he|the boy|the girl)\s+(?:says|mentions|asks|says the words)\s+)?(?:["“]([^"”]+)["”]|(?:the |if it is )?([^,.;]+)),?\s*(.*)/i,
    );
    if (!cue) continue;
    const index = spokenIndex(lines, cue[1] || cue[2]);
    if (index < 0) continue;
    const note = cue[3];
    const beat = (beats[index] ??= {});
    if (/\b(?:pause|silence|silent|hold (?:the |a )?beat)\b/i.test(note))
      beat.hold = true;
    if (
      /\b(?:reduce|cut|drop|mute|stop|fade)\b.{0,28}\b(?:music|ambience|sound)\b/i.test(
        paragraph,
      )
    )
      beat.duck = true;
    const mood = /eyes widen|shocked|realizes/i.test(note)
      ? "Shocked"
      : /confused|puzzled/i.test(note)
        ? "Confused"
        : /nervous|defensive|eyes move sideways/i.test(note)
          ? "Nervous"
          : /smile (?:briefly )?(?:disappears|drops|fades)|suspicious/i.test(
                note,
              )
            ? "Suspicious"
            : /smiling|confident|happy/i.test(note)
              ? "Happy"
              : null;
    if (mood) beat.mood = mood;
    else if (!beat.mood && !beat.duck && !beat.hold) delete beats[index];
  }
  return beats;
}

export function bindBrief(plan, raw, lines) {
  if (!raw.trim()) return plan;
  plan.voices = castingNotes(raw);
  for (const [role, note] of Object.entries(plan.voices)) {
    if (!note.arc) continue;
    const turns = lines.flatMap((line, i) => (line.who === role ? [i] : []));
    turns.forEach((i, k) => {
      (plan.delivery ??= {})[i] =
        note.arc[
          Math.round(
            (k * (note.arc.length - 1)) / Math.max(1, turns.length - 1),
          )
        ];
    });
  }
  const parts = raw
    .replace(/^\s*(?:@|line\s+)\d+\s*[:|-].*$/gim, "")
    .split(clauseBreak);
  const cast = { Boy: {}, Girl: {} },
    blocked = { Boy: new Set(), Girl: new Set() };
  let follow,
    hide,
    boundary,
    hold = false,
    wide = false,
    stay = false,
    phone = false,
    arc = [],
    score = 0;
  let pins,
    quietLine = -1,
    party = false,
    laugh = false,
    wardrobe,
    glasses,
    drink,
    subject;
  const candidates = [];
  for (const sentence of parts) {
    const t = sentence.trim();
    // A declared real set ("Girl location always Home") is stronger
    // than a later line about what the other person claims on the call.
    const location = t.match(
      /\b(boy|girl|man|woman)(?:['’]s)?\s+(?:(?:real|actual)\s+)?(?:location|setting|set)\s*(?:[:=-]\s*)?(?:is\s+)?(?:always\s+)?([^.,;]+)/i,
    );
    if (location && !negative.test(t)) {
      const owner = character(location[1]),
        place = locationsIn(location[2])[0];
      if (place) candidates.push({ owner, place, weight: 10 });
    }
    const cam = t.match(
      /\b(?:keep|stay|hold|focus|remain|lock|follow)\b.{0,32}?\b(?:on|with|follow)\s+(?:the )?(boy|girl|man|woman|him|her|his)\b/i,
    );
    if (cam && !negative.test(t.slice(0, cam.index))) {
      follow = character(cam[1]);
      stay = true;
    }
    if (
      /\b(?:phone|call|facetime|remote|video chat|over the line)\b/i.test(t) &&
      !/\b(?:no|without) (?:a |the )?(?:phone|call)/i.test(t)
    )
      phone = true;
    if (
      /\b(?:wide|establishing)\b/i.test(t) &&
      /\b(?:opening|first|start|begin|establishing|open)\b/i.test(t) &&
      !negative.test(t)
    )
      wide = true;
    const hidden = t.match(
      /\b(?:hide|offscreen|off.camera|only|never (?:show|see)|do not (?:clearly )?(?:show|reveal|cut to)|keep|don['’]t show)\b.{0,24}?\b(girl|boy|woman|man|him|her|she|he)\b/i,
    );
    if (
      hidden &&
      (!locationsIn(t).length ||
        /before|until|off.?screen|out of frame/i.test(t)) &&
      /\b(hidden|off.screen|offscreen|off.camera|voice|hide|never show|before|until|do not|don.t show|out of frame)\b/i.test(
        t,
      )
    )
      hide = character(hidden[1]);
    const unseen = t.match(
      /\b(girl|boy|woman|man|she|he)\b.{0,22}?\b(?:hidden|unseen|off.screen|offscreen|off.camera|voice.only|out of frame)\b/i,
    );
    if (unseen) hide = character(unseen[1]);
    const reveal =
      /\b(reveal|hidden|cut to|off.screen|offscreen|unseen|until|before showing|first see|first show)\b/i.test(
        t,
      );
    if (reveal) {
      if (
        /\b(?:until|on|at) (?:the )?(?:very )?(?:last|final) (?:hook )?line/i.test(
          t,
        ) &&
        score < 3
      ) {
        boundary = lines.length - 1;
        score = 2;
      }
      const m = t.match(
        /\b(after|once|on|at|when|until|before)\b[^“"]{0,44}[“"]([^"”]+)[”"]/i,
      );
      if (m) {
        const idx = spokenIndex(lines, m[2]);
        if (idx >= 0 && score <= 4) {
          boundary = idx + Number(/after|once/i.test(m[1]));
          score = 4;
        }
      }
      const line = t.match(
        /\b(?:until|on|at|when|after) (?:the )?([\w-]+) line\b/i,
      );
      if (line && score < 2) {
        const idx = spokenIndex(lines, line[1]);
        if (idx >= 0) {
          boundary = idx + Number(/^after/i.test(line[0]));
          score = 1;
        }
      }
      const number = t.match(
        /\b(after|until|on|at|reveal|show)\s+(?:line\s*|#)(\d+)/i,
      );
      if (number) {
        boundary = +number[2] - Number(number[1].toLowerCase() !== "after");
        score = 5;
      }
    }
    if (
      /\b(hold silence|hold the silence|hold a beat|silent beat|smile (?:gone|disappears|fades)|pause before|silent reaction)\b/i.test(
        t,
      )
    )
      hold = true;
    if (
      /\b(?:mood|arc|emotion|expression|progression|goes from|starts? (?:out|off))\b/i.test(
        t,
      ) &&
      /\bthen\b|→|->/i.test(t)
    ) {
      const seq = t
        .split(/\bthen\b|→|->/i)
        .map((x) => performance(x.split(":").at(-1)))
        .filter(Boolean);
      if (seq.length >= 2) {
        const owner = t.match(speaker)?.[0];
        if (owner) cast[character(owner)].arc = seq;
        else arc = seq;
      }
    }
    if (/\b(?:sound|music|audio|ambien\w*|laugh\w*)\b/i.test(t)) {
      if (
        /\b(?:party|dj|club|dance)\b/i.test(t) &&
        !/\bno (?:party )?music/i.test(t)
      )
        party = true;
      if (/\b(?:crowd|friends|people)\b.{0,20}laugh/i.test(t)) laugh = true;
      const louder = t.match(
        /\b(?:clearer|louder|swell|lift|up|stronger)\b.*?\b(?:says?|line|on|during|speaks?)\s*[:“"]?(.+)/i,
      );
      if (louder)
        quietLine = spokenIndex(lines, louder[1].replace(/\band\b/gi, " "));
    }
    if (
      /\b(?:holiday (?:clothes|shirt)|vacation (?:outfit|clothes)|hawaiian shirt|beachwear|tropical shirt|beach outfit)\b/i.test(
        t,
      )
    )
      wardrobe = true;
    if (/sunglasses/i.test(t) && !/(?:no|without) sunglasses/i.test(t))
      glasses = true;
    if (
      !negative.test(t) &&
      /\b(?:drinks? in (?:one |his |her )?hand|(?:holds?|holding) (?:a |his |her )?(?:drink|cocktail))\b/i.test(
        t,
      )
    ) {
      const owner = t.match(
        /\b(boy|girl|woman|man|he|she|girlfriend|boyfriend|wife|husband)\b/i,
      );
      if (owner) cast[character(owner[0])].drink = true;
      else drink = true;
    }
    if (/\b(?:location |map )?pins?\b/i.test(t)) {
      const labels = [
        ...t.matchAll(
          /\b(?:one|another|other|first|second)\s+(?:in|at|on|for)\s+([\p{L} -]+?)(?=\s+(?:and|then|with)|[,.;]|$)/giu,
        ),
      ]
        .map((x) => x[1].trim())
        .filter((x) => x.length <= 28);
      if (labels.length === 2) pins = labels;
    }
    if (
      /^\s*(?:purpose|punch\s*line|ending|finish|logo|sound design|tone|narrator|transition)\b/i.test(
        t,
      ) ||
      /["“].+["”] (?:is|means)/i.test(t)
    )
      continue;
    const cleaned = t
      .replace(/^real locations?:\s*/i, "")
      .replace(/["“][^"”]*["”]/g, "");
    let owner;
    for (const piece of cleaned.split(
      /\s*(?:,|\bbut\b|\bwhile\b|\bwhereas\b|\band (?=(?:the )?(?:he|she|girl|boy)\b))\s*/i,
    )) {
      const role = piece.match(speaker);
      if (role && (!owner || role.index < 6 || filming.test(piece)))
        owner = character(role[0]);
      if (!owner || (/^then /i.test(piece) && !role)) continue;
      const actor = cast[owner];
      const places = locationsIn(piece);
      const intent = intentOf(piece);
      if (
        negative.test(piece) ||
        excuse.test(piece) ||
        (intent.confidence > 0.65 && ["avoid", "claim"].includes(intent.label))
      ) {
        if (
          negative.test(piece) &&
          !/\b(before|until|reveal|voice)\b/i.test(piece)
        )
          for (const place of places) blocked[owner].add(place);
        continue;
      }
      if (/\b(?:sitting|seated|on (?:a|the) sofa)\b/i.test(piece))
        actor.seated = true;
      if (actor.seated && /\b(?:sofa|couch)\b/i.test(piece)) actor.sofa = true;
      if (
        /\bwith (?:his |her |the |their )?(?:family|parents|mom and dad)\b/i.test(
          piece,
        ) &&
        !reveal
      )
        actor.family = true;
      if (
        /\b(?:with|beside|next to) (?:his |her |the |their )?(?:mom|mother|mum)\b/i.test(
          piece,
        ) &&
        !/\b(?:dad|father|family|parents)\b/i.test(piece)
      ) {
        actor.family = true;
        actor.motherOnly = true;
      }
      if (
        !/\b(when|during|while|then|until|after|before|mood|arc|says|starts?|finally|gradually)\b/i.test(
          t,
        )
      ) {
        const mood = expressionOf(piece);
        if (
          !/friends?|crowd|dancers?|extras?|background/i.test(piece) &&
          mood.confidence > 0.65 &&
          (mood.label !== "Calm" || !actor.mood)
        )
          actor.mood = faceFor(mood.label);
      }
      if (
        !places.length ||
        /\b(?:behind|background|speaks|under|before|until|reveal|reaction)\b/i.test(
          piece,
        )
      )
        continue;
      if (
        !factual.test(piece) &&
        !/(boy|girl)\s*[:=-]/i.test(piece) &&
        intent.label !== "real"
      )
        continue;
      const weight =
        (/\b(?:actually|really|physically|secretly|real|show|keep)\b/i.test(
          piece,
        )
          ? 4
          : 2) + Number(intent.label === "real");
      candidates.push({ owner, place: places[0], weight });
      subject ??= owner;
    }
  }
  if (
    !plan.route.length ||
    (!/(→|->|\bnext stop\b)/i.test(raw) &&
      new Set(candidates.map((c) => c.owner)).size > 1)
  ) {
    for (const c of candidates.sort((a, b) => a.weight - b.weight)) {
      if (!blocked[c.owner].has(c.place)) cast[c.owner].place = c.place;
    }
  }
  const lead =
    follow ||
    (hide ? opposite(hide) : null) ||
    (/\b(?:lead|protagonist)\s*[:=-]/i.test(raw) ? plan.lead : null) ||
    subject ||
    plan.lead;
  const other = opposite(lead);
  if (cast[lead].place || cast[other].place) {
    plan.route = [];
    plan.fixed = true;
    plan.location = plan.forced || cast[lead].place || plan.location;
    plan.other = cast[other].place || plan.other;
  }
  if (!plan.forced && blocked[lead].has(plan.location))
    plan.location = [...locationsIn(raw), "Cafe", "Park", "Studio"].find(
      (x) => !blocked[lead].has(x),
    );
  const separate = !!(
    plan.other &&
    plan.location &&
    plan.other !== plan.location &&
    cast[other].place
  );
  plan.lead = lead;
  if (
    stay &&
    phone &&
    plan.tone === "Playful" &&
    /\b(?:teasing|amused|smirk|sly|flirty)\b/i.test(raw) &&
    (!cast[other].mood || cast[other].mood === "Calm")
  )
    cast[other].mood = "Smirk";
  if (
    hide ||
    score >= 2 ||
    (stay && phone && /\b(?:reaction|while|speaks|voice.only)\b/i.test(raw))
  ) {
    plan.contact = "Hidden";
    plan.fixed = true;
    if (boundary != null)
      plan.reveal = boundary >= 0 && boundary < lines.length ? boundary : -1;
    else if ((hide || (stay && phone)) && !/\b(reveal|until)\b/i.test(raw))
      plan.reveal = -1;
  }
  // A phone call can end with the second caller already in the room.
  const sameRoom =
    plan.pivot >= 0 ||
    /\b(?:same (?:table|room|cafe|place)|(?:tables?|steps?|right|sitting|standing) behind (?:him|her|them)|in person)\b/i.test(
      raw,
    );
  plan.remote =
    separate ||
    plan.contact === "Phone" ||
    (phone && plan.contact === "Hidden" && !sameRoom);
  if (!plan.remote && sameRoom && plan.contact === "Hidden")
    plan.other = plan.location;
  if (separate && plan.contact !== "Hidden") plan.contact = "Phone";
  plan.call ||= phone && plan.contact !== "Together";
  for (const [, role, desc] of raw.matchAll(
    /\b(boy|girl|he|she|man|woman) starts? (?:out |off )?([^.!?;\n]+)/gi,
  )) {
    const opening = desc.split(/,|then|gradually|before/i)[0];
    const mood = /\b(?:happy|confident|charming|cheerful)\b/i.test(opening)
      ? "Happy"
      : performance(opening);
    if (
      mood &&
      !/\b(?:driving|walking|moving|running|playing|at|in|on)\b/i.test(opening)
    )
      cast[character(role)].mood = mood;
  }
  if (arc.length) cast[lead].arc = arc;
  plan.lastHook = lines.length - 1;
  plan.staging = {
    spire: /\b(?:Dubai|Burj Khalifa)\b/i.test(raw),
    beats: performanceBeats(raw, lines),
    cast,
    wide,
    stay,
    hold,
    pins,
    quietLine,
    party,
    laugh,
    wardrobe,
    glasses,
    drink,
  };
  return plan;
}
// Applied after model suggestions but before explicit line directions and locks.
export function continuity(s, plan, previous, manual = {}) {
  const st = plan.staging;
  if (!st) {
    emote(s, plan);
    return;
  }
  const { cast, wide, stay, hold, party, laugh, glasses, wardrobe, drink } = st;
  const { lead, remote } = plan;
  const reveal = s.revealLine ?? plan.reveal;
  const secondary = opposite(lead);
  const after = plan.contact === "Hidden" && reveal >= 0 && s.line >= reveal;
  const dialogue = s.who !== "Narrator";
  if (s.hidden || (stay && !after && dialogue && remote)) s.actor = lead;
  if (after && remote) {
    s.actor = s.reveal
      ? secondary
      : dialogue
        ? s.who
        : previous?.actor || secondary;
  }
  if (manual.actor) s.actor = manual.actor;
  const actor = cast[s.actor];
  if (!actor) return;
  const main = s.actor === lead;
  const place = main ? plan.forced || actor.place : actor.place;
  if (place && !plan.route.length) s.place = place;
  if (remote && plan.contact === "Hidden") {
    s.place = main ? plan.location || s.place : plan.other || s.place;
    s.focus = "Performance";
    s.action = plan.call ? "Call" : "Listen";
    s.sound = "None";
    s.context.posture = actor.seated ? "Sit" : "Stand";
    if (s.reveal) s.lens = "Medium";
    else if (stay && main)
      s.lens = !dialogue ? "Medium" : s.who !== s.actor ? "Reaction" : "Close";
    if (stay && main && previous?.actor === s.actor && previous.line === s.line)
      s.lens = previous.lens;
  }
  if (
    main &&
    wide &&
    (s.context.ordinal === 0 || (s.start < 1.38 && !dialogue))
  ) {
    s.lens = "Wide";
    s.focus = "Performance";
  }
  if (actor.sofa && s.place === "Home") s.sofa = true;
  if (actor.drink) s.drink = true;
  if (
    remote &&
    !main &&
    s.place !== plan.location &&
    !manual.crowd &&
    !plan.crowdOverride
  )
    s.crowd = "Auto";
  if (actor.seated && !s.context.act) s.context.posture = "Sit";
  if (actor.family && s.place === "Home" && !s.hidden) {
    s.family = true;
    if (actor.motherOnly) s.motherOnly = true;
    s.crowd = "Off";
    s.lens = "Wide";
    s.focus = "Performance";
  }
  if (main) {
    if (glasses) s.sunglasses = true;
    if (wardrobe) s.vacation = true;
    if (st.spire && s.place === "Rooftop Party") s.spire = true;
    if (drink) s.drink = true;
    if (party) s.party = true;
    if (laugh) s.laughter = true;
    if (s.line === st.quietLine) {
      s.lift = true;
      if (party) s.lens = "Wide";
    }
  }
  // A deadpan narrator is not a direction to reset a listener’s face.
  if (
    s.hidden &&
    !dialogue &&
    previous?.actor === s.actor &&
    !actor.arc?.length &&
    !actor.mood &&
    !manual.mood
  )
    s.mood = previous.mood;
  emote(s, plan, actor);
  const beat = st.beats?.[s.line];
  if (
    stay &&
    main &&
    s.hidden &&
    previous?.actor === s.actor &&
    s.who !== s.actor &&
    !actor.arc?.length &&
    !manual.mood
  )
    s.mood = previous.mood;
  if (beat?.mood && !manual.mood) s.mood = beat.mood;
  if (beat?.duck) s.musicDrop = true;
  if (beat?.hold && !manual.mood) s.holdReaction = true;
  if (hold && s.hidden && s.line === reveal - 1) {
    s.holdReaction = true;
    s.mood = "Shocked";
    s.lens = "Reaction";
    s.sound = "None";
  }
  if (stay && remote) s.subtle = true;
}

function emote(s, plan, actor = {}) {
  const role = plan.voices?.[s.actor];
  const style =
    (s.who === s.actor && (styleOf(s.moodHint) || plan.delivery?.[s.line])) ||
    role?.style;
  if (style) s.expression = style;
  if (style && s.actor === s.who) s.mood = faceFor(style);
  else if (actor.arc?.length) {
    const fraction =
      s.line / Math.max(1, plan.reveal > 0 ? plan.reveal - 1 : plan.lastHook);
    const index = Math.min(
      actor.arc.length - 1,
      Math.floor(fraction * (actor.arc.length - 1) + 0.02),
    );
    s.mood = actor.arc[index];
  } else if (actor.mood && plan.remote) s.mood = actor.mood;
  else if (style && plan.remote) s.mood = style;
}
