import { callParser } from "./calls.js";
import { accents } from "./accents.js";
import { carRules } from "./vehicle.js";
import {
  locationsIn,
  locationNames,
  weatherIn,
  worldLight,
} from "./worldCatalog.js";
// One caption per spoken line. Pause boundaries can split audio without splitting text.
export const roles = ["Narrator", "Boy", "Girl"];
const speaker = {
  narrator: "Narrator",
  voiceover: "Narrator",
  boy: "Boy",
  girl: "Girl",
  wife: "Girl",
  girlfriend: "Girl",
  woman: "Girl",
  husband: "Boy",
  boyfriend: "Boy",
  man: "Boy",
};
export function parseStory(script) {
  // A named co-star beside one explicitly cast partner uses the free slot.
  // Never reinterpret an emotion, pause or sound tag as a name.
  const aliases = new Map(Object.entries(speaker));
  const tags = [
    ...script.matchAll(/^\s*\[([A-Z][A-Z'-]{1,24})(?:,.*?)?\]\s*$/gm),
  ].map((m) => m[1].toLowerCase());
  const named = [
    ...new Set(
      tags.filter(
        (x) =>
          !aliases.has(x) &&
          !/^(?:hook|outro|pause|beat|scene|laugh|chuckle|cough|sigh|gasp|sniff|groan|shush|sad|soft|happy|smirk|nervous|deadpan|shocked|confused|calm|angry|sarcastic|whisper|laughing|excited|suspicious|embarrassed)$/.test(
            x,
          ),
      ),
    ),
  ];
  const partner = script.match(
    /^\s*\[(wife|husband|boyfriend|girlfriend)(?:,.*?)?\]/im,
  );
  if (
    partner &&
    named.length === 1 &&
    !/^\s*\[(boy|girl)(?:,.*?)?\]/im.test(script)
  )
    aliases.set(
      named[0],
      speaker[partner[1].toLowerCase()] === "Girl" ? "Boy" : "Girl",
    );
  const calls = callParser();
  let message, groupNames,
    who = "Narrator",
    speakerName = "",
    marked = false,
    hook = !/\[hook\]/i.test(script) && /\[\/hook\]/i.test(script),
    outro = false,
    emotion = "",
    pending = 0,
    direction = "",
    scenePending = false,
    lines = [],
    section = 0;
  const pause = (seconds) => {
    const prev = lines.at(-1)?.pieces.at(-1);
    if (prev) prev.pause += seconds;
    else pending += seconds;
  };
  for (const raw of script.split(/\r?\n/)) {
    if (!raw.trim()) {
      section++;
      continue;
    }
    const pieces = [];
    let spoken = "",
      phrase = "";
    const flush = () => {
      if (phrase.trim()) pieces.push({ text: phrase.trim(), pause: 0 });
      phrase = "";
    };
    for (const token of raw.replace(/\\\s*$/, "").split(/(\[[^\]]+\])/g)) {
      if (!token.startsWith("[")) {
        spoken += token;
        phrase += token;
        continue;
      }
      const tag = token.slice(1, -1).trim().toLowerCase(),
        [name, ...moods] = tag.split(/,\s*/);
      if (name === "hook" || name === "/hook" || name === "outro") {
        calls.reset();
        groupNames = undefined;
        direction = "";
        scenePending = false;
        if (name !== "outro") marked = true;
        hook = name === "hook";
        outro = name === "outro";
        continue;
      }
      if (calls.tag(token.slice(1,-1))) continue;
      if (/^group\s*:/i.test(tag)) {
        groupNames = token.slice(token.indexOf(":")+1,-1).split("|").map(n=>n.trim());
        continue;
      }
      if (/^scene\s*:/i.test(tag)) {
        message = token.match(/\bmessage:\s*["“]?([^|"”\]]+)/i)?.[1]?.trim();
        direction = tag.slice(tag.indexOf(":") + 1).split("|").filter(x=>!/^\s*message\s*:/i.test(x)).join("|").trim();
        if (direction === "auto") direction = "";
        scenePending = true;
        continue;
      }
      const identity = token.slice(1,-1).split(",")[0].trim().match(/^(boy|girl|narrator)\s*:\s*(.{1,48})$/i);
      if (identity || aliases.has(name)) {
        // A [scene:] covers the speaker's whole block, including wrapped
        // captions. A new speaker tag starts a fresh block unless it follows
        // a pending direction of its own.
        if (!scenePending) direction = "";
        who = identity ? speaker[identity[1].toLowerCase()] : aliases.get(name);
        speakerName = identity?.[2].trim() || "";
        emotion = moods.join(", ");
        continue;
      }
      if (
        /^(laugh|chuckle|cough|sigh|gasp|sniff|groan|shush|clear throat)$/.test(
          tag,
        )
      ) {
        phrase += " [" + tag + "] ";
        continue;
      }
      const wait = tag.match(
        /^(?:(short|long) )?(?:beat|pause)(?:\s+(\d+(?:\.\d+)?)s?)?$/,
      );
      if (wait) {
        flush();
        const seconds = wait[2]
          ? Math.min(5, +wait[2])
          : wait[1] === "long"
            ? 0.85
            : wait[1] === "short"
              ? 0.28
              : 0.45;
        if (pieces.length) pieces.at(-1).pause += seconds;
        else pause(seconds);
        spoken += " ";
      } else if (/^[a-z -]+$/.test(tag)) emotion = tag;
    }
    flush();
    const text = spoken.trim().replace(/\s+/g, " ");
    if (text)
      (lines.push({
        ...(groupNames ? { groupNames } : {}),
        ...calls.turn(),
        who,
        ...(speakerName && {speakerName}),
        text,
        emotion,
        pieces,
        direction,
        ...(scenePending && message && { message }),
        sceneStart: scenePending && !!direction,
        ...(scenePending && !direction && { sceneReset: true }),
        hook,
        outro,
        section,
        lead: pending,
      }),
        (groupNames = undefined),
        (scenePending = false),
        (pending = 0));
    else if (pieces.length) {
      if (lines.length) lines.at(-1).pieces.push(...pieces);
      else throw Error("Place a sound tag beside a spoken line.");
    }
  }
  return { lines, marked };
}
export function hookTime(d, story, recording) {
  const { lines, marked } = story,
    { starts, duration } = recording;
  let end;
  if (d.mode === "Upload") end = d.trim || d.upload?.duration;
  else if (d.mode === "Seconds") end = Number(d.seconds);
  else if (marked || d.mode === "Tags") {
    const cut = lines.findIndex((l) => !l.hook);
    if (cut <= 0 || lines.slice(cut).some((l) => l.hook))
      throw Error(
        "Wrap the opening lines in [hook] and [/hook]. Leave at least one line after the hook.",
      );
    end = starts[cut];
  } else {
    const options = lines.flatMap((l, i) =>
      i && !lines[i - 1].outro ? [i] : [],
    );
    const target = Math.min(12, duration * 0.3);
    const score = (i) =>
      Math.abs(starts[i] - target) +
      (lines[i - 1].section === lines[i].section ? 1 : 0) +
      (/[.!?]["”]?$/.test(lines[i - 1].text) ? 0 : 1);
    end = starts[options.sort((a, b) => score(a) - score(b))[0]];
  }
  if (
    !(end > 0 && end < duration - 0.04) ||
    (d.mode === "Upload" && !(end <= d.upload?.duration))
  )
    throw Error(
      "Use a hook shorter than the voiceover and within the uploaded video.",
    );
  return Math.round(end * 1000) / 1000;
}
export const choices = {
  place: locationNames,
  action: [
    "Talk",
    "Listen",
    "React",
    "Turn",
    "Dance",
    "Toast",
    "Freeze",
    "Walk",
    "Run",
    "Sit",
    "Stand",
    "Phone",
    "Call",
    "Type",
    "Drink",
    "Open door",
    "Close door",
    ...carRules.map(([action]) => action),
    "Ride",
    "Wave",
    "Read",
    "Take seat",
    "Get up",
    "Point",
    "Selfie",
    "Hide phone",
    "Check phone",
    "Hold hands",
    "Hug",
    "Couple dance",
    "Clap",
    "Cheer",
    "Laugh",
    "Cry",
    "Argue",
    "Shrug",
    "Fold arms",
    "Jump",
    "Crouch",
    "Reach",
    "Pick up",
    "DJ",
    "Swim",
    "Lie down",
    "Enter car",
    "Exit car",
    "Sprint",
  ],
  actor: ["Boy", "Girl", "Both"],
  mood: [
    "Calm",
    "Happy",
    "Sad",
    "Angry",
    "Suspicious",
    "Shocked",
    "Deadpan",
    "Nervous",
    "Confused",
    "Smirk",
    "Sarcastic",
    "Laughing",
    "Embarrassed",
  ],
  lens: [
    "Medium",
    "Wide",
    "Close",
    "Extreme",
    "Shoulder",
    "Reveal",
    "Pan",
    "Push",
    "Track",
    "Reaction",
  ],
  light: ["Night", "Day", "Warm", "Dramatic"],
  focus: [
    "Performance",
    "Clock",
    "Espresso",
    "Guitar",
    "Story",
    "Book",
    "Map",
    "Silent",
  ],
  sound: [
    "None",
    "Chime",
    "Steps",
    "Buzz",
    "Chair",
    "Ice",
    "Pulse",
    "Door",
    "Engine",
    "Keys",
    "Steam",
    "Strum",
    "Paper",
    "Shutter",
    "Cup",
    "Whoosh",
    "Hit",
    "Applause",
    "Splash",
    "Bass",
    "Snap",
    "Laugh",
    "Keys jingle",
    "Car door",
    "Crowd",
    "Rise",
    "Rain",
    "Surf",
    ...accents,
  ],
};

// Read the complete hook before staging any shot. Quoted excuses, speculation
// and remote dialogue do not teleport a character to the place being discussed.
const plain = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const actionRules = [
  ...carRules,
  [
    "Couple dance",
    /\b(?:couple dance|slow[- ]danc\w*|danc\w* (?:together|with (?:him|her|each other)))\b/,
  ],
  [
    "Hold hands",
    /\b(?:hold\w* hands|held hands|takes? (?:his|her) hand|hand in hand)\b/,
  ],
  ["Hug", /\b(?:hug(?:ged|s|ging)?|embrace[sd]?|cuddle[sd]?)\b/],
  [
    "Selfie",
    /\b(?:selfies?|(?:takes?|took|taking) (?:a |the )?(?:photo|picture)|snaps? (?:a |the )?(?:pic|picture|photo))\b/,
  ],
  [
    "Hide phone",
    /\b(?:hid|hides?|hiding|conceals?|pockets?) (?:his |her |the )?(?:phone|screen)\b/,
  ],
  [
    "Check phone",
    /\b(?:checks?|checked|checking|looks? at) (?:his |her |the )?(?:phone|screen|messages)\b/,
  ],
  [
    "Enter car",
    /\b(?:enters?|gets? in(?:to)?|got in(?:to)?|climbs? into) (?:the |a |his |her )?(?:car|taxi|cab)\b/,
  ],
  [
    "Exit car",
    /\b(?:exits?|gets? out of|stepped out of|got out of) (?:the |a |his |her )?(?:car|taxi|cab)\b/,
  ],
  [
    "Lie down",
    /\b(?:lies? down|lying down|lay down|lying (?:on|in) (?:the |a )?(?:bed|sofa|sand)|asleep|sleeping)\b/,
  ],
  [
    "DJ",
    /\b(?:djing|djs? (?:on|at|plays?|mix\w*|spins?|drops?)|mix\w* (?:the |some )?(?:tracks?|beats?))\b/,
  ],
  [
    "Dance",
    /\b(?:dance(?! floor| club| music| class| party| studio)|dances|danced|dancing)\b/,
  ],
  ["Clap", /\bclap(?:ping|ped|s)?\b/],
  ["Cheer", /\b(?:cheer(?:ing|ed|s)?|celebrates?|celebrating)\b/],
  ["Laugh", /\b(?:laugh\w*|chuckle\w*|giggle\w*)\b/],
  ["Cry", /\b(?:cry|cries|crying|cried|sobbing|sobs)\b/],
  ["Argue", /\b(?:argue|argues|argued|arguing|yells?|yelling)\b/],
  ["Shrug", /\bshrug\w*\b/],
  ["Fold arms", /\b(?:fold\w*|cross\w*) (?:his |her |their )?arms\b/],
  ["Jump", /\b(?:jumps?|jumping|jumped|leaps?)\b/],
  ["Crouch", /\b(?:crouch\w*|kneels?|ducks? down)\b/],
  ["Pick up", /\bpick\w* up (?!the phone|his phone|her phone)/],
  ["Reach", /\breach\w* (?:for|out)\b/],
  ["Swim", /\b(?:swim|swims|swimming|swam)\b/],
  ["Sprint", /\bsprint\w*\b/],
  ["Stand", /\b(?:stands?|standing|stood) (?!up\b)/],
  [
    "Turn",
    /\b(?:turns?|turned|turning|looks?|looked) (?:around|back|over (?:his|her) shoulder)\b/,
  ],
  ["Get up", /\b(?:stood up|stands? up|gets? up|rises? from)\b/],
  ["Take seat", /\b(?:sits? down|sat down|takes? a seat)\b/],
  ["Open door", /\bopen\w* .*door/],
  ["Close door", /\b(?:clos|shut|slam)\w* .*door/],
  ["Ride", /\b(?:bik(?:es|ing)|cycl(?:es|ing)|rides?|rode)\b/],
  ["Type", /\b(?:laptop|keyboard|typing|typed)\b/],
  [
    "Call",
    /\b(?:answers? (?:his |her |the )?phone|calls?|calling|called|rang|phone (?:reaction|to (?:his |her |the )?ear|at (?:his |her |the )?ear)|on (?:the |a )?phone)\b/,
  ],
  [
    "Phone",
    /\b(?:texts?|texted|messages?|phone|swipe\w*|notif\w*|scroll\w*)\b/,
  ],
  ["Drink", /\b(?:drinks?|drinking|sips?|sipped|sipping)\b/],
  ["Run", /\b(?:ran|runs?|running|sprint\w*|dash(?:es|ed)?)\b/],
  ["Walk", /\b(?:walk\w*|stepped|steps? out|headed out|stroll\w*)\b/],
  ["Sit", /\b(?:sat|sits?|sitting)\b/],
  ["Read", /\b(?:read|reads|reading|studying)\b/],
  ["Point", /\bpoint(?:ed|ing|s)\b/],
  [
    "Wave",
    /\b(?:she|he|they|both|boy|girl|friend|we|i)\s+(?:(?:is|was|were|are|just) )?wav(?:e|es|ed|ing)\b|\bwav(?:e|es|ed|ing) (?:at|hello|goodbye|to|her hand|his hand)\b/,
  ],
];
const literal = (s, k) =>
  [...choices[k]]
    .sort((a, b) => b.length - a.length)
    .find((v) => new RegExp("\\b" + v.toLowerCase() + "\\b").test(s));
const setting = (t) =>
  locationsIn(t)[0] || (/\btrain\b/.test(t) ? "Station" : "");
export function cleanAction(text) {
  return text
    .replace(/\b(?:ocean|sea|sound|the) waves?\b/g, "")
    .replace(
      /\b(?:waves? (?:crash|break|roll)|dance floor|dance music|dance club|dancing crowd|swimming pool|jump scare|dj booth|dj stage|running late|running out of|running joke|runs out of|running water|walk in closet|laugh track|sitting room|phone booth)\b/g,
      "",
    );
}
// Calls are stateful. Lowering a handset is a single gesture, whereas
// "no phone" is an immediate cut with the handset already out of frame.
export function phoneEvent(text = "") {
  if (
    /\b(?:no|without|not on|off|away from)\s+(?:(?:a|the|his|her)\s+)?(?:phone|call)\b|\b(?:phone|call)\s+(?:is )?(?:off|over|gone)\b/i.test(
      text,
    )
  )
    return "off";
  if (
    /\b(?:hang(?:s|ing)? up|hung up|end(?:s|ing|ed)? (?:the |his |her )?call|call (?:ends?|ended|drops?|dropped)|phone (?:down|away)|(?:puts?|putting|sets?|setting) (?:down|away) (?:the |his |her )?phone|(?:hides?|hiding|pockets?|pocketed) (?:the |his |her )?phone)\b/i.test(
      text,
    )
  )
    return "hangup";
  if (
    /\b(?:calls? (?:back|again)|answers? (?:the |his |her )?phone|phone (?:call|reaction|to (?:his |her |the )?ear)|on (?:the |a )?(?:phone|call)|(?:starts?|resumes?) (?:the |a )?call)\b/i.test(
      text,
    ) ||
    /^call$/i.test(text.trim())
  )
    return "answer";
}

export function instructions(text) {
  const fields = {};
  if (typeof text !== "string") return fields;
  for (const chunk of plain(text || "").split(/[|,]/)) {
    if (/^\s*(set|motion|m2d|gesture|free hand|acting|gaze|energy|move)\s*:/.test(chunk))
      continue;
    const effect = chunk.trim().match(/^sfx\s*:\s*(.+)/);
    if (effect) {
      const sound = choices.sound.find(
        (v) => v.toLowerCase() === effect[1].trim(),
      );
      if (sound) fields.sound = sound;
      continue;
    }
    for (const key of Object.keys(choices)) {
      const clean =
        key === "action"
          ? cleanAction(chunk).replace(/\b(?:dj set|dance party)\b/g, "")
          : chunk;
      const natural =
        key === "action" &&
        clean.trim().includes(" ") &&
        !choices.action.some((a) => a.toLowerCase() === clean.trim())
          ? actionRules.find(([, re]) => re.test(clean))?.[0]
          : null;
      const match =
        natural ||
        (key === "place"
          ? locationsIn(chunk)[0]
          : key === "sound"
            ? choices.sound.find(
                (v) =>
                  v.toLowerCase() === chunk.trim() &&
                  !["rain", "crowd"].includes(chunk.trim()),
              )
            : literal(clean, key));
      if (match) fields[key] = match;
    }
    const event = phoneEvent(chunk);
    if (event === "hangup" || event === "off") {
      if (
        !fields.action ||
        ["Call", "Phone", "Hide phone"].includes(fields.action)
      )
        fields.action = event === "hangup" ? "Hide phone" : "Listen";
    }
    if (!fields.place && setting(chunk)) fields.place = setting(chunk);
    if (weatherIn(chunk)) fields.weather = weatherIn(chunk);
    if (/\bclear weather\b/.test(chunk)) fields.weather = "Clear";
    if (/\b(no crowd|empty|deserted)\b/.test(chunk)) fields.crowd = "Off";
    else if (/\b(busy|packed|crowded|crowd)\b/.test(chunk))
      fields.crowd = "Busy";
    if (/\b(dancing crowd|party crowd)\b/.test(chunk)) fields.crowd = "Party";
    if (/\blight crowd\b/.test(chunk)) fields.crowd = "Light";
    if (/\b(sunset|golden hour|sunrise)\b/.test(chunk)) fields.light = "Warm";
    // A cast-only token is a partial override. Writing action: undefined
    // here would erase the planned action when directBeat merges the tags.
    if (!fields.action && /^\s*(?:she|he|boy|girl|they|both)\b/.test(chunk)) {
      const action = actionRules.find(([, re]) =>
        re.test(cleanAction(chunk)),
      )?.[0];
      if (action) fields.action = action;
    }
  }
  return fields;
}
// Old drafts can contain an incomplete shot saved before hook encoding failed.
// Preserve locks, timing and every other choice when recovering it.
export function recoverShotAction(shot) {
  if (choices.action.includes(shot.action)) return shot;
  let action =
    instructions(shot.action).action ||
    instructions(shot.note).action ||
    instructions(shot.direction).action ||
    instructions(shot.cue).action ||
    (choices.action.includes(shot.timing?.fields?.action) &&
      shot.timing.fields.action) ||
    (choices.action.includes(shot.context?.act) && shot.context.act) ||
    (shot.context?.remote && shot.actor !== "Both"
      ? "Call"
      : shot.lens === "Reaction" || shot.beat === "Reaction"
        ? "React"
        : shot.offscreen || shot.who === "Narrator"
          ? "Listen"
          : "Talk");
  if (shot.context?.callEnded && action === "Call")
    action = shot.context.hangUp ? "Hide phone" : "Listen";
  return { ...shot, action };
}

const withoutClaims = (t) =>
  t.replace(
    /(?:\b(?:told|said|says?|claims?|pretend\w*|lies?|lied|supposedly|thought|thinks?|guess\w*)\b|["“]).*$/,
    "",
  );
export function readSetup(lines) {
  const narration = lines
    .filter((l) => l.who === "Narrator")
    .map((l) => plain(l.text));
  const text = lines.map((l) => plain(l.text)).join(" ");
  const time = text.match(/\b([0-2]?\d:[0-5]\d)\b/);
  const day = text.match(/\b(mon|tues|wednes|thurs|fri|satur|sun)day\b/);
  const light = /\b(night|midnight|tonight|evening|am at night)\b/.test(text)
    ? "Night"
    : /morning|afternoon|noon|sunny|daylight/.test(text)
      ? "Day"
      : null;
  const remote =
    /\b(phone|calls?|text\w*|messages?|silent|on speaker|voice note|facetime|tagged)\b/.test(
      text,
    ) &&
    lines.some((l) => l.who !== "Narrator") &&
    !/face to face|sat together|sitting together|across (?:the|a) table/.test(
      text,
    );
  const asserted = narration.map(withoutClaims);
  const reality = asserted.find((t) =>
    /coffee machine|cafe table|actually at|in fact|in reality/.test(t),
  );
  const base = reality
    ? /coffee machine|cafe table/.test(reality)
      ? "Cafe"
      : setting(reality)
    : asserted.map(setting).find(Boolean);
  const subject = narration.join(" ").match(/\b(he|she|the boy|the girl)\b/);
  const lead = subject
    ? /she|girl/.test(subject[1])
      ? "Girl"
      : "Boy"
    : lines.find((l) => l.who !== "Narrator")?.who || "Boy";
  return {
    base,
    lead,
    remote,
    time: time?.[0],
    day: day?.[0],
    light,
    hasMusic: /guitar|live music/.test(text),
    friend: /\b(?:friend|bestie|buddy|mate)\b/.test(text),
    period: /afternoon/.test(text)
      ? "AFTERNOON"
      : /morning/.test(text)
        ? "MORNING"
        : /evening/.test(text)
          ? "EVENING"
          : null,
  };
}
export function shotsFor(story, recording, end, plan) {
  const shots = [],
    // Hook time is rounded to milliseconds. Do not include a sub-ms
    // fragment of the first kinetic caption in the animated opening.
    lines = story.lines.filter((l, i) => recording.starts[i] < end - 0.0005),
    setup = readSetup(lines);
  if (plan) {
    setup.remote = plan.remote || plan.contact === "Phone";
    setup.lead = plan.lead;
    if (plan.location) setup.base = plan.location;
    if (plan.light) setup.light = plan.light;
  }
  const homes = {},
    moves = {};
  let subject = setup.lead;
  for (const [i, line] of lines.entries()) {
    const a = recording.starts[i],
      b =
        i === lines.length - 1
          ? end
          : Math.min(end, recording.starts[i + 1] ?? end);
    if (b <= a) continue;
    const tokens = line.text.split(/\s+/),
      spoken = recording.ends[i] - a;
    const points = tokens.map((word, j) => ({
      word,
      at: recording.wordTimes?.[i]?.[j] ?? a + (spoken * j) / tokens.length,
    }));
    const narrator = line.who === "Narrator",
      explicit = instructions(line.direction);
    const ends = [];
    for (let j = 1; j < points.length; j++) {
      const duration = points[j].at - (points[ends.at(-1) ?? 0]?.at ?? a);
      const boundary =
        /[.!?]["”]?$/.test(tokens[j - 1]) ||
        /^then$/i.test(tokens[j]) ||
        (/[,;]$/.test(tokens[j - 1]) &&
          (duration > 1.6 ||
            actionRules.some(([, re]) =>
              re.test(plain(tokens.slice(j, j + 4).join(" "))),
            )));
      if (
        !(i === 0 && setup.time && line.text.includes(setup.time) && j <= 1) &&
        !(plan?.remote && plan.staging?.stay) &&
        (boundary || duration > 3.6) &&
        duration >= 0.83 &&
        b - points[j].at >= 0.76 &&
        !/^[A-Z]\.$/.test(tokens[j - 1])
      )
        ends.push(j);
    }
    let lo = 0;
    for (const hi of [...ends, points.length]) {
      // The camera covers the silent lead-in. Keep aligned word cues on the audio clock.
      const start = shots.at(-1)?.end ?? 0,
        stop = hi === points.length ? b : points[hi].at;
      if (start >= stop) break;
      const part = tokens.slice(lo, hi).join(" ");
      const words = points.slice(lo, hi).filter((w) => w.at < stop);
      const attr = plain(part);
      const fact = withoutClaims(attr);
      const actionText = cleanAction(fact);
      if (narrator) {
        const who = attr.match(
          /^(?:(?:and |then |but |meanwhile,? )*)(she|the girl|her|he|the boy|his|they|both)\b/,
        )?.[1];
        if (who)
          subject =
            /both|they/.test(who) && !setup.remote
              ? "Both"
              : /she|girl|her/.test(who)
                ? "Girl"
                : /he|boy|his/.test(who)
                  ? "Boy"
                  : setup.lead;
      }
      let actor = explicit.actor || (narrator ? subject : line.who);
      const moved =
        /\b(?:later|meanwhile|next stop|now at|now in|cut to|heads? to|drives? to|at the|walks? (?:along|to)|enter\w*|left|arriv\w*|reached|walk\w* (?:in|into)|gets? to|sitting (?:in|at))\b/.test(
          fact,
        );
      const place =
        explicit.place ||
        (narrator && (moved || (!setup.remote && !plan?.fixed))
          ? setting(fact)
          : "");
      if (place && !explicit.place) homes[actor] = place;
      // A real arrival moves the scene. A location named inside an excuse does not.
      if (plan && place && moved && !setup.remote && !explicit.place) {
        setup.base = place;
        for (const id of ["Boy", "Girl", "Both"]) homes[id] = place;
      }
      let location =
        explicit.place ||
        plan?.forced ||
        homes[actor] ||
        (actor === setup.lead || !setup.remote
          ? setup.base
          : plan?.other || "Home");
      const physically =
        narrator &&
        !/\b(?:never|don.t|not|didn.t|won.t|would|could|no|wouldn.t)\b/.test(
          attr,
        );
      const act =
        explicit.action ||
        (physically &&
        !(setup.remote && location === "Cafe" && /study|read/.test(attr))
          ? actionRules.find(([, re]) => re.test(actionText))?.[0]
          : null);
      if (!explicit.place && !plan?.forced) {
        if (
          act === "Swim" &&
          ![
            "Beach",
            "Sunset Beach",
            "Island",
            "Pool Party",
            "Pool",
            "Lake",
            "River",
            "Waterfall",
            "Beach Party",
          ].includes(location)
        )
          location = "Pool";
        if (act === "DJ" && !location) location = "DJ Stage";
        if (
          ["Enter car", "Exit car"].includes(act) &&
          (!location || location === "Car Interior")
        )
          location = "Parking";
      }
      if (
        !explicit.actor &&
        !setup.remote &&
        ["Hold hands", "Couple dance", "Hug"].includes(act)
      )
        actor = "Both";
      if ((!explicit.action || plan) && (act === "Take seat" || act === "Sit"))
        moves[actor] = "Sit";
      if (
        (!explicit.action || plan) &&
        (act === "Get up" ||
          act === "Walk" ||
          act === "Run" ||
          act === "Stand" ||
          act === "Dance" ||
          act === "Couple dance" ||
          act === "Sprint" ||
          act === "Jump")
      )
        moves[actor] = "Stand";
      shots.push({
        line: i,
        who: line.who,
        text: part,
        moodHint: line.emotion,
        direction: line.direction,
        sceneStart: lo === 0 && line.sceneStart,
        ...(lo === 0 && line.sceneReset && { sceneReset: true }),
        words,
        start,
        end: stop,
        context: {
          ...setup,
          light:
            plan?.timeOverride ||
            (narrator && /\b(?:night|midnight|tonight)\b/.test(fact)
              ? "Night"
              : narrator && /\b(?:daytime|morning|daylight)\b/.test(fact)
                ? "Day"
                : null) ||
            worldLight(location) ||
            setup.light,
          actor,
          place: location,
          act,
          posture: moves[actor],
          weather:
            explicit.weather ||
            plan?.weatherOverride ||
            (narrator && weatherIn(fact)) ||
            plan?.weather ||
            "Auto",
          crowd: explicit.crowd || plan?.crowd || "Auto",
          ordinal: shots.length,
        },
      });
      lo = hi;
    }
  }
  return shots;
}
export const soundFor = (a) =>
  ({
    Selfie: "Shutter",
    Laugh: "Laugh",
    "Hide phone": "Snap",
    "Check phone": "Buzz",
    Clap: "Applause",
    Cheer: "Crowd",
    Jump: "Whoosh",
    Swim: "Splash",
    DJ: "Bass",
    Sprint: "Steps",
    "Enter car": "Car door",
    "Exit car": "Car door",
    "Pick up": "Keys jingle",
    Hug: "Rise",
    Turn: "Chair",
    Toast: "Ice",
    Freeze: "Pulse",
    Phone: "Chime",
    Call: "Chime",
    Walk: "Steps",
    Run: "Steps",
    "Open door": "Door",
    "Close door": "Door",
    Drive: "Engine",
    Ride: "Keys jingle",
    Type: "Keys",
    Drink: "Cup",
    React: "Hit",
    Espresso: "Steam",
    Guitar: "Strum",
    Book: "Paper",
    Story: "Shutter",
    Read: "Paper",
  })[a] || "None";
export function directShot(shot, pick = {}, prev) {
  const c = shot.context || {},
    s = plain(shot.text),
    narrator = shot.who === "Narrator";
  const hint = instructions(shot.direction);
  const manual = shot.note ? { ...pick, ...instructions(shot.note) } : {};
  const explicit = { ...hint, ...manual };
  const actor =
    explicit.actor || c.actor || (!narrator ? shot.who : pick.actor || "Boy");
  const isRemote = c.remote && actor !== "Both";
  const action =
    explicit.action ||
    c.act ||
    (!shot.context
      ? actionRules.find(([, re]) => re.test(cleanAction(s)))?.[0]
      : null) ||
    (isRemote
      ? /silent|post|tag|photo|story|check/.test(s)
        ? "Phone"
        : "Call"
      : narrator
        ? /drink|read|type|phone|listen|react|sit/i.test(pick.action)
          ? pick.action
          : "Listen"
        : "Talk");
  const place =
    explicit.place ||
    c.place ||
    prev?.place ||
    setting(s) ||
    pick.place ||
    "Cafe";
  let focus = "Performance";
  const negative =
    /\b(?:no|not|zero|never|wasn.t|didn.t|without|no more)\b/.test(s);
  if (narrator && c.time && s.includes(c.time)) focus = "Clock";
  else if (
    narrator &&
    /^(?:a|one|the) (?:cafe|coffee shop)\b/.test(s) &&
    s.split(/\s+/).length < 4 &&
    !negative
  )
    focus = "Espresso";
  else if (narrator && /coffee machine|espresso machine/.test(s))
    focus = "Espresso";
  else if (narrator && !negative && /live music|guitar/.test(s) && c.hasMusic)
    focus = "Guitar";
  else if (
    (narrator &&
      action !== "Selfie" &&
      /posting|tagged|selfie|uploaded/.test(s)) ||
    /photo says|tagged you|just tagged/.test(s)
  )
    focus = "Story";
  else if (narrator && /silent|muted/.test(s)) focus = "Silent";
  else if (narrator && /\bstudying\b/.test(s) && !negative) focus = "Book";
  else if (
    narrator &&
    /book|study|studying|chapter/.test(s) &&
    !/\b(no|zero|never|not|wasn.t)\b/.test(s) &&
    place !== "Cafe"
  )
    focus = "Book";
  else if (/\b(checks?|opened|look\w* at) (?:his |the |her )?map\b/.test(s))
    focus = "Map";
  focus =
    explicit.focus ||
    (hint.action || action === "Selfie" || instructions(shot.note).action
      ? "Performance"
      : focus);
  const mood =
    explicit.mood ||
    literal(plain(shot.moodHint || ""), "mood") ||
    {
      Laugh: "Laughing",
      Cry: "Sad",
      Argue: "Angry",
      Selfie: "Happy",
      "Hide phone": "Nervous",
      Cheer: "Happy",
      Dance: "Happy",
      Hug: "Happy",
      "Couple dance": "Happy",
      Shrug: "Confused",
      DJ: "Happy",
    }[action] ||
    (/\b(?:why|really|are you sure|trust me)\b/.test(s)
      ? "Suspicious"
      : /\.{3}|…|excuse|stammer|hesitat/.test(s)
        ? "Nervous"
        : /aesthetic|modern|anymore/.test(s)
          ? "Smirk"
          : /\b(zero|no distractions)\b/.test(s)
            ? "Deadpan"
            : /guitar|what\?/.test(s)
              ? "Confused"
              : pick.mood || "Calm");
  const lens =
    explicit.lens ||
    (["Walk", "Run", "Sprint", "Get up", "Take seat"].includes(action)
      ? "Track"
      : focus !== "Performance"
        ? "Close"
        : isRemote
          ? prev?.actor === actor && prev?.lens === "Close"
            ? "Push"
            : s.endsWith("?")
              ? "Close"
              : ["Medium", "Push", "Close", "Reaction"][c.ordinal % 4]
          : pick.lens || "Medium");
  const sound =
    explicit.sound ||
    (focus !== "Performance"
      ? soundFor(focus)
      : isRemote && ["Call", "Phone"].includes(action)
        ? /just tag|notification|ringing/.test(s)
          ? "Chime"
          : "None"
        : soundFor(action));
  return {
    ...shot,
    place,
    actor,
    action,
    mood,
    lens,
    light:
      explicit.light ||
      c.light ||
      worldLight(place) ||
      prev?.light ||
      pick.light ||
      "Warm",
    weather: explicit.weather || c.weather || "Auto",
    crowd: explicit.crowd || c.crowd || "Auto",
    focus,
    sound,
    version: 5,
  };
}
