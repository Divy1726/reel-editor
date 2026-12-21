// One caption per spoken line. Pause boundaries can split audio without splitting text.
export const roles = ["Narrator", "Boy", "Girl"];
const speaker = {
  narrator: "Narrator",
  voiceover: "Narrator",
  boy: "Boy",
  girl: "Girl",
};
export function parseStory(script) {
  let who = "Narrator",
    marked = false,
    hook = false,
    outro = false,
    emotion = "",
    pending = 0,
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
        [name, mood] = tag.split(/,\s*/);
      if (name === "hook" || name === "/hook" || name === "outro") {
        if (name !== "outro") marked = true;
        hook = name === "hook";
        outro = name === "outro";
        continue;
      }
      if (speaker[name]) {
        who = speaker[name];
        emotion = mood || "";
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
        who,
        text,
        emotion,
        pieces,
        hook,
        outro,
        section,
        lead: pending,
      }),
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
  place: [
    "Cafe",
    "Home",
    "Bedroom",
    "Office",
    "Restaurant",
    "Kitchen",
    "Classroom",
    "Street",
    "Highway",
    "Park",
    "Parking",
    "Station",
    "Beach",
  ],
  action: [
    "Talk",
    "Listen",
    "React",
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
    "Drive",
    "Ride",
    "Wave",
    "Point",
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
    "Laughing",
    "Embarrassed",
  ],
  lens: [
    "Medium",
    "Wide",
    "Close",
    "Extreme",
    "Shoulder",
    "Pan",
    "Push",
    "Track",
    "Reaction",
  ],
  light: ["Night", "Day", "Warm", "Dramatic"],
  sound: [
    "None",
    "Chime",
    "Steps",
    "Door",
    "Engine",
    "Keys",
    "Cup",
    "Whoosh",
    "Hit",
  ],
};

export function shotsFor(story, recording, end) {
  const shots = [];
  for (const [i, line] of story.lines.entries()) {
    const a = recording.starts[i],
      b = Math.min(end, recording.starts[i + 1] ?? end);
    if (a >= end) break;
    const parts = line.text.split(/(?<=[,;.!?])\s+|\s+(?:and )?then\s+/i);
    let at = a,
      n = 0;
    const words = line.text.split(/\s+/).length;
    for (const [partIndex, part] of parts.entries()) {
      const next =
        partIndex === parts.length - 1
          ? b
          : Math.min(
              b,
              a +
                ((recording.ends[i] - a) * (n + part.split(/\s+/).length)) /
                  words,
            );
      n += part.split(/\s+/).length;
      if (next - at < 0.75 && shots.length && shots.at(-1).line === i) {
        shots.at(-1).end = next;
        shots.at(-1).text += " " + part;
      } else
        shots.push({
          line: i,
          start: shots.length ? at : 0,
          end: next,
          who: line.who,
          moodHint: line.emotion,
          text: part,
        });
      at = next;
      if (at >= b) break;
    }
  }
  return shots;
}
const actions = [
  ["Open door", /\bopen.*door/],
  ["Close door", /\b(?:clos|shut|slam).*door/],
  ["Drive", /\b(?:drov|driv|car|taxi|cab)/],
  ["Ride", /\bbike|cycl/],
  ["Type", /laptop|keyboar|typing/],
  ["Call", /\bcall|rang/],
  ["Phone", /text|messag|phon|swip|notif/],
  ["Drink", /drink|sipp?|cup/],
  ["Run", /\bran\b|\brun/],
  ["Walk", /\bwalk|stepp|head(?:s|ed) out/],
  ["Sit", /\bsat|sits?\b/],
  ["Point", /point/],
  ["Wave", /wav(?:e|ing)/],
];
export const soundFor = (a) =>
  ({
    Phone: "Chime",
    Call: "Chime",
    Walk: "Steps",
    Run: "Steps",
    "Open door": "Door",
    "Close door": "Door",
    Drive: "Engine",
    Type: "Keys",
    Drink: "Cup",
    React: "Hit",
  })[a] || "None";
export function directShot(shot, pick = {}, prev) {
  const s = (shot.note || shot.text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  const attr = (field, source = s) =>
    choices[field].find((v) => source.includes(v.toLowerCase()));
  const place =
    attr("place") ||
    (/house|door/.test(s)
      ? "Home"
      : /road/.test(s)
        ? "Street"
        : /train/.test(s)
          ? "Station"
          : undefined);
  const action =
    actions.find(([, re]) => re.test(s))?.[0] || pick.action || "Talk";
  const actor =
    shot.who !== "Narrator" && !shot.note
      ? shot.who
      : attr("actor") || pick.actor || prev?.actor || "Boy";
  return {
    ...shot,
    place: place || pick.place || prev?.place || "Cafe",
    actor,
    action,
    mood:
      attr("mood", shot.note ? s : shot.moodHint || "") || pick.mood || "Calm",
    lens: attr("lens") || pick.lens || "Medium",
    light: attr("light") || pick.light || prev?.light || "Warm",
    sound: soundFor(action),
  };
}
