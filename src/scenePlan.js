import { accentFor } from "./accents.js";
import { playBeat } from "./shotPerformance.js";
import { carBeats, vehicleBeat, inCar, carSet } from "./vehicle.js";
import {
  bindSchedule,
  splitSchedule,
  scheduledShot,
  familyFor,
} from "./shotSchedule.js";
import { bindBrief, continuity } from "./briefReader.js";
import { locationsIn, weatherIn, worldLight } from "./worldCatalog.js";
import {
  actionRules,
  cleanAction,
  choices,
  readSetup,
  instructions,
  phoneEvent,
  directShot,
  soundFor,
} from "./story.js";

// The director can select from a closed vocabulary. No free text from the
// brief or the model can become dialogue, a caption or executable code.
export const planFields = {
  lead: ["Boy", "Girl"],
  location: ["Auto", ...choices.place],
  other: ["Auto", ...choices.place],
  contact: ["Auto", "Together", "Phone", "Hidden", "Solo"],
  tone: ["Natural", "Playful", "Tense", "Tender", "Dry", "Energetic", "Somber"],
  light: ["Auto", ...choices.light],
  pace: ["Balanced", "Slow", "Quick"],
};
export const beats = ["Perform", "Reaction", "Detail", "Hold", "Reveal"];
export const planKey = (d) =>
  JSON.stringify([
    12, !!d.onCameraNarrator, d.mode || "Auto",
    d.vibe || "Auto", d.visualGuide || null, d.profile || "default", d.taste ?? null, d.classicDirection,
    d.script,
    d.brief || "",
    d.world || "Auto",
    d.crowd || "Auto",
    d.weather || "Auto",
    d.worldTime || "Auto",
    ...(d.planEdits ? [d.planEdits] : []),
  ]);
const plain = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
const other = (a) => (a === "Girl" ? "Boy" : "Girl");
const reversal =
  /\b(?:turn (?:a?round|back)|look (?:behind you|back|over your shoulder)|right behind you)\b/;
const appearance =
  /\b(?:right |standing |sitting |seated |just |tables? |steps? )behind (?:him|her|them|me|you)\b|\b(?:from behind|came into view|there (?:he|she) was|appeared|emerged|stepped out|walked in)\b/;
const phone =
  /\b(?:phone call|on (?:the |a )?(?:phone|call)|over (?:the )?phone|texting|video call|facetime|long.distance)\b/;
const concealed =
  /\b(?:hid(?:e|ing|den)|unseen|out of (?:sight|frame)|off.screen|off camera|(?:he|she|boy|girl) (?:is |stands? |waits? )?(?:right )?behind (?:him|her|them|the)|keep .{0,16}hidden|surprise entrance)\b/;
const together =
  /\b(?:face.to.face|(?:both|they) (?:are |stay |remain |sit |stand )?together (?:at|in|on|inside|outside|beside|by)|sat together|sitting together|in person|across (?:a |the )?table|side by side|beside each other)\b/;
export function makePlan(story, brief = "", prediction = {}, options = {}) {
  const lines = story.lines;
  const active = lines.filter((l) => !l.outro && (!story.marked || l.hook));
  const schedule = splitSchedule(brief, active);
  const text = plain(schedule.general).replace(
    /^\s*(?:@|line\s+)\d+\s*[:|-].*$/gm,
    "",
  );
  const setup = readSetup(active);
  const chosen = (key) =>
    planFields[key].includes(prediction[key]) && prediction[key] !== "Auto"
      ? prediction[key]
      : null;
  const dialogue = active.filter((l) => l.who !== "Narrator");
  const find = (re) => active.findIndex((l) => re.test(plain(l.text)));
  const pivot = find(reversal),
    entrance = find(appearance);
  const multiple =
    new Set(dialogue.map((l) => l.who)).size > 1 ||
    (/\b(?:boy|he|him)\b/.test(text) && /\b(?:girl|she|her)\b/.test(text));
  // Off-camera narration says nothing about where the visible cast is.
  const stagingText = text.replace(
    /\bnarrator\s*(?::\s*)?(?:(?:is|stays|remains)\s+)?(?:voice.only[ ,]*(?:and )?(?:stays? )?)?(?:off[ -]?camera|off[ -]?screen|hidden|unseen)\b/g,
    "",
  );
  const inPerson = together.test(stagingText);
  const hidden =
    concealed.test(stagingText) ||
    /\breveal (?:on )?(?:line |#)\d+/.test(text) ||
    (multiple &&
      (pivot >= 0 || entrance >= 0 || (!inPerson && chosen("contact") === "Hidden")));
  const places = locationsIn(text).map((name) => [name]);
  const forced =
    options.world && options.world !== "Auto" ? options.world : null;
  const actual = text.match(
    /(?:real (?:location|setting)|actual (?:location|setting)|location|setting|actually (?:at|in)|takes place (?:at|in)|set (?:at|in)|really (?:at|in))\s*[:=-]?\s*([^.,;\n]{1,52})/,
  )?.[1];
  const place =
    (actual && instructions(actual).place) ||
    (places.length === 1 &&
    !/\b(?:claims?|lies?|lying|pretend\w*|says?)\b/.test(text)
      ? places[0][0]
      : null);
  // Ordered transitions in the silent brief fill the hook in beats. An explicit
  // numbered cue always takes precedence. Ignore destinations inside excuses.
  const itinerary =
    !forced &&
    !/\b(claims?|lies?|pretends?|lying|says?|instead of)\b/.test(text)
      ? text
          .split(/\s*(?:→|->|\bthen\b|\bcut to\b|\bnext stop\b|\bfinally\b)\s*/)
          .map((part) => locationsIn(part)[0])
          .filter(Boolean)
      : [];
  const route = itinerary.length > 1 ? itinerary : [];
  const location =
    forced ||
    route[0] ||
    place ||
    (brief.trim() && chosen("location")) ||
    setup.base ||
    chosen("location") ||
    places[0]?.[0] ||
    null;
  const lead = text.match(/\b(?:lead|protagonist)\s*[:=-]\s*(boy|girl)/)?.[1];
  const female = /\b(girl|woman|she|her|hers)\b/.test(text);
  const male = /\b(boy|man|he|his|him)\b/.test(text);
  const narrated = active
    .filter((l) => l.who === "Narrator")
    .map((l) => plain(l.text))
    .join(" ");
  const stated = /\b(he|she|the boy|the girl)\b/.test(narrated);
  const hero = lead
    ? lead === "boy"
      ? "Boy"
      : "Girl"
    : pivot >= 0 && active[pivot].who !== "Narrator"
      ? other(active[pivot].who)
      : female !== male
        ? female
          ? "Girl"
          : "Boy"
        : stated || dialogue.length
          ? setup.lead
          : chosen("lead") || setup.lead;
  const contact = hidden
    ? "Hidden"
    : inPerson
      ? "Together"
      : phone.test(text)
        ? "Phone"
        : setup.remote
          ? "Phone"
          : chosen("contact") === "Hidden"
            ? "Auto"
            : chosen("contact") || "Auto";
  const specified = +(
    text.match(/(?:reveal|show)\s+(?:on\s+)?(?:line\s*|#)(\d+)/)?.[1] || 0
  );
  const boundary =
    specified ||
    (pivot >= 0
      ? pivot + 2
      : entrance >= 0
        ? entrance + 1
        : Number(prediction.reveal));
  const reveal =
    hidden && boundary >= 1 && boundary <= active.length ? boundary - 1 : -1;
  const tone = /\b(?:satir(?:e|ical)|parody|dry sarcasm)\b/.test(text)
    ? "Dry"
    : /(?:thriller|suspense|tense|tension)/.test(text)
      ? "Tense"
      : /playful|flirty|cheeky/.test(text)
        ? "Playful"
        : /deadpan|dry comedy/.test(text)
          ? "Dry"
          : /tender|romantic/.test(text)
            ? "Tender"
            : chosen("tone") || "Natural";
  const hints = instructions(text);
  const actionText = cleanAction(text);
  const light =
    (options.worldTime !== "Auto" && options.worldTime) ||
    (schedule.timed[0]?.block && schedule.timed[0].fields.light) ||
    hints.light ||
    setup.light ||
    worldLight(location) ||
    chosen("light");
  const room = /\b(?:table|drink|latte|coffee|cup|tea|cafe|espresso)s?\b/.test(
    text + " " + plain(active.map((l) => l.text).join(" ")),
  );
  const plan = bindBrief(
    {
      vehicles: carBeats(text),
      lead: hero,
      location,
      forced,
      route,
      timeOverride:
        (options.worldTime !== "Auto" && options.worldTime) ||
        (schedule.timed[0]?.block && schedule.timed[0].fields.light) ||
        (!route.length && hints.light) ||
        null,
      weatherOverride: (options.weather !== "Auto" && options.weather) || null,
      weather:
        (options.weather !== "Auto" && options.weather) ||
        weatherIn(text) ||
        "Auto",
      crowdOverride:
        options.crowd && options.crowd !== "Auto" ? options.crowd : null,
      crowd:
        (options.crowd !== "Auto" && options.crowd) || hints.crowd || "Auto",
      other: chosen("other"),
      contact,
      tone,
      light,
      pace: /slow|lingering/.test(text)
        ? "Slow"
        : /snappy|fast.paced/.test(text)
          ? "Quick"
          : chosen("pace") || "Balanced",
      reveal,
      pivot,
      room,
      call:
        contact === "Phone" ||
        (hidden && (phone.test(text) || !!dialogue.length)),
      actions: actionRules
        .filter(([, re]) => re.test(actionText))
        .map(([name]) => name),
      fixed: !!(
        place ||
        hidden ||
        /\b(?:lie|lies|lying|excuse|bluff|pretend\w*)\b/.test(text) ||
        active.some((l) =>
          /\b(?:lie|lied|excuse|pretend\w*)\b/.test(plain(l.text)),
        )
      ),
      two: new Set(dialogue.map((l) => l.who)).size > 1,
      cues: Object.fromEntries(
        brief.split(/\r?\n/).flatMap((t) => {
          const m = t.match(/^\s*(?:@|line\s+)(\d+)\s*[:|-]\s*(.+)$/i);
          return m && +m[1] > 0 && +m[1] <= lines.length
            ? [[+m[1] - 1, m[2].trim()]]
            : [];
        }),
      ),
    },
    schedule.general,
    active,
  );
  const bound = bindSchedule(plan, schedule, active);
  const changes = options.planEdits;
  if (!changes) return bound;
  for (const key of ["tone", "pace", "light"])
    if (planFields[key].includes(changes[key]) && changes[key] !== "Auto")
      bound[key] = changes[key];
  if (changes.light && changes.light !== "Auto")
    bound.timeOverride = bound.light;
  if (
    changes.location &&
    changes.location !== "Auto" &&
    planFields.location.includes(changes.location)
  ) {
    bound.forced = bound.location = changes.location;
    bound.fixed = true;
    bound.route = [];
    bound.staging.cast[bound.lead].place = changes.location;
  }
  if (
    changes.reveal != null &&
    changes.reveal !== "" &&
    Number(changes.reveal) <= active.length
  ) {
    bound.contact = "Hidden";
    bound.fixed = true;
    bound.reveal = Number(changes.reveal) - 1;
    delete bound.revealTime;
  }
  return bound;
}

export function planShots(shots, plan) {
  let set,
    posture,
    previousTiming,
    callEnded = false;
  const revealLine =
    plan.revealTime == null
      ? plan.reveal
      : (shots.find((s) => s.start >= plan.revealTime - 0.001)?.line ?? -1);
  return shots.map((s, i) => {
    const context = { ...s.context };
    const cue = plan.cues[s.line];
    const timing = scheduledShot(plan.timed, s);
    // Resolve the call before directing batches. A director split, a
    // reaction or a wrapped caption cannot bring a finished call back.
    const command = s.sceneStart
      ? s.direction
      : shots[i - 1]?.line !== s.line
        ? cue
        : null;
    const narrated =
      s.who === "Narrator" &&
      !/\b(?:claims?|thought|said|says?|never|not|do[n]?['’]?t|didn['’]?t|doesn['’]?t|would|could|might|pretend\w*)\b|["“]/i.test(
        s.text,
      );
    const event =
      (command &&
        (phoneEvent(command) ||
          (instructions(command).action === "Call" && "answer"))) ||
      (timing !== previousTiming && timing?.phone) ||
      (narrated && phoneEvent(s.text));
    previousTiming = timing;
    if (event === "hangup" && !callEnded) context.hangUp = true;
    if (event) callEnded = event !== "answer";
    if (callEnded) context.callEnded = true;
    if (plan.route?.length) {
      const progress =
        shots.length === plan.route.length
          ? i / shots.length
          : s.start / Math.max(0.01, shots.at(-1).end);
      context.place =
        plan.route[
          Math.min(
            plan.route.length - 1,
            Math.floor(progress * plan.route.length),
          )
        ];
      context.light =
        plan.timeOverride || worldLight(context.place) || context.light;
    }
    if (timing) {
      const preset = {
        ...timing.fields,
        ...instructions(cue),
        ...instructions(s.direction),
      };
      if (preset.actor) context.actor = preset.actor;
      if (preset.place) context.place = preset.place;
      if (preset.action) context.act = preset.action;
    }
    const hidden =
      plan.contact === "Hidden" && (revealLine < 0 || s.line < revealLine);
    // Atmosphere belongs to the visible set, independent of voice changes.
    if (s.sceneStart || s.sceneReset) set = undefined;
    // A timed range or @line correction must not leak beyond its boundary.
    const fields = instructions(s.direction);
    if (fields.place && fields.place !== set?.place) set = undefined;
    if (fields.crowd || fields.light)
      set = {
        ...set,
        ...(fields.crowd && { crowd: fields.crowd }),
        ...(fields.light && { light: fields.light }),
        place: fields.place || set?.place || context.place,
      };
    if (set) context.set = set;
    const pivot = plan.pivot === s.line && reversal.test(plain(s.text));
    const reveal = revealLine === s.line && shots[i - 1]?.line !== s.line;
    const listening = hidden && s.who !== plan.lead && s.who !== "Narrator";
    if (context.actor === plan.lead && context.posture)
      posture = context.posture;
    if (hidden && (listening || context.actor !== plan.lead)) {
      context.actor = plan.lead;
      context.place = plan.location || context.place;
      context.posture = posture;
      context.act = null;
    }
    return {
      ...s,
      context,
      cue,
      timing,
      revealLine,
      hidden,
      pivot,
      reveal,
      nextText: shots[i + 1]?.text?.slice(0, 70),
      revealPending: pivot && i === shots.length - 1 && revealLine === -1,
      intent: plan.tone,
      pace: plan.pace,
    };
  });
}
const validPick = (p) =>
  Object.fromEntries(
    Object.entries(p || {}).filter(([k, v]) => choices[k]?.includes?.(v)),
  );
export function directBeat(shot, model, previous, plan) {
  const pick = validPick(model);
  const cue = instructions(shot.cue);
  const manual = {
    ...shot.timing?.fields,
    ...cue,
    ...instructions(shot.direction),
    ...instructions(shot.note),
  };
  const s = directShot({ ...shot, note: "" }, pick, previous);
  const text = plain(shot.text),
    narrator = shot.who === "Narrator";
  const dialogue = !narrator;
  const lead = plan.lead;
  const beverage =
    plan.room && ["Cafe", "Restaurant", "Kitchen", "Home"].includes(s.place);
  const warm = plan.tone === "Playful" || plan.tone === "Tender";
  const remote = plan.remote || plan.contact === "Phone";
  const listener = shot.hidden && dialogue && shot.who !== lead;
  const reaction =
    dialogue &&
    plan.two &&
    !remote &&
    !shot.hidden &&
    !shot.reveal &&
    (model?.beat === "Reaction" ||
      (/\b(?:what|really|you sure|seriously)\b.*\?/.test(text) &&
        previous?.who === other(shot.who))) &&
    !previous?.offscreen &&
    !shot.context.act;
  const supported =
    plan.actions?.includes(pick.action) &&
    !["Call", "Phone", "Turn"].includes(pick.action);
  if (
    !shot.context.act &&
    supported &&
    !listener &&
    !shot.pivot &&
    !shot.reveal &&
    !reaction
  ) {
    s.action = pick.action;
    s.focus = "Performance";
    s.sound = soundFor(pick.action);
    if (["Walk", "Run", "Dance", "Take seat", "Get up"].includes(s.action))
      s.lens = "Track";
  }
  const soft = !shot.context.act && !supported && s.focus === "Performance";
  if (!shot.moodHint && s.mood === "Calm" && plan.tone !== "Natural")
    s.mood =
      {
        Playful: "Smirk",
        Dry: "Deadpan",
        Tense: "Nervous",
        Tender: "Happy",
        Somber: "Sad",
        Energetic: "Happy",
      }[plan.tone] || s.mood;
  if (
    narrator &&
    soft &&
    shot.context.ordinal === 0 &&
    !shot.hidden &&
    plan.contact === "Together" &&
    plan.two
  )
    s.actor = "Both";
  if (
    narrator &&
    !shot.context.act &&
    !shot.hidden &&
    plan.contact === "Auto" &&
    pick.actor &&
    !/\b(he|his|him|she|her|boy|girl)\b/.test(text)
  )
    s.actor = pick.actor;
  if (plan.contact === "Solo" && !shot.hidden)
    s.actor = dialogue
      ? s.who
      : /\b(he|she|boy|girl)\b/.test(text)
        ? shot.context.actor
        : lead;
  if (
    narrator &&
    plan.fixed &&
    s.focus === "Book" &&
    !["Library", "Classroom"].includes(s.place) &&
    (/options|choices|chances|move|escape|excuses|odds/.test(
      plain(shot.nextText),
    ) ||
      !/\b(book|read\w*)\b/.test(text))
  ) {
    Object.assign(s, {
      actor: lead,
      action: "React",
      focus: "Performance",
      lens: "Push",
      mood: "Nervous",
      sound: "None",
    });
  }
  if (soft && shot.hidden && plan.call && dialogue && shot.who === lead)
    Object.assign(s, { action: "Call", sound: "None" });
  if (
    soft &&
    dialogue &&
    beverage &&
    /\b(?:bitter|sip|tastes?|delicious|cheers|too (?:hot|cold)|sweet enough)\b/.test(
      text,
    )
  )
    Object.assign(s, { action: "Freeze", lens: "Close", sound: "Cup" });
  if (soft && model?.beat === "Hold") s.lens = "Push";
  if (reaction || listener) {
    const target = listener ? lead : other(shot.who);
    Object.assign(s, {
      actor: target,
      action: plan.call ? "Call" : "Listen",
      focus: "Performance",
      mood: /\?|really|actually|never/.test(text)
        ? "Nervous"
        : warm
          ? "Happy"
          : "Confused",
      sound: "None",
      lens: previous?.lens === "Reaction" ? "Push" : "Reaction",
    });
  }
  if (shot.pivot)
    Object.assign(s, {
      actor: shot.hidden ? lead : s.actor,
      action: "Turn",
      mood: "Shocked",
      lens: "Push",
      sound: ["Cafe", "Restaurant", "Office", "Library", "Classroom"].includes(
        s.place,
      )
        ? "Chair"
        : "Whoosh",
      focus: "Performance",
    });
  if (shot.reveal) {
    Object.assign(s, {
      actor: other(lead),
      place: s.place || plan.location,
      action: beverage ? "Toast" : plan.tone === "Tense" ? "Listen" : "Wave",
      mood: warm ? "Smirk" : plan.tone === "Tense" ? "Suspicious" : "Happy",
      lens: "Reveal",
      sound: beverage ? "Ice" : "Pulse",
      focus: "Performance",
    });
  }
  if (!shot.reveal && s.lens === "Reveal") s.lens = "Medium";
  if (
    !shot.pivot &&
    !shot.reveal &&
    s.focus === "Performance" &&
    previous?.actor === s.actor &&
    previous?.lens === s.lens &&
    ["Close", "Medium", "Reaction"].includes(s.lens) &&
    plan.pace !== "Slow"
  )
    s.lens = s.lens === "Close" ? "Medium" : "Close";
  if (
    previous?.sound === s.sound &&
    ["Chime", "Hit", "Shutter", "Pulse", "Chair"].includes(s.sound)
  )
    s.sound = "None";
  continuity(s, plan, previous, manual);
  vehicleBeat(s, plan, previous);
  if (s.context.ordinal === 0 && plan.call && s.sound === "None")
    s.sound = "Buzz";
  const directed = shot.note ? { ...pick, ...manual } : manual;
  if (shot.timing?.block && !shot.note && !shot.direction && !shot.cue) {
    if (shot.hidden) directed.actor = lead;
    if (!directed.place && shot.hidden)
      directed.place = plan.location || s.place;
    if (
      !directed.action &&
      !shot.timing.phone &&
      plan.remote &&
      shot.who === "Narrator"
    )
      directed.action = "Listen";
    if (!directed.light && plan.timeOverride)
      directed.light = plan.timeOverride;
    if (
      previous?.timing?.first === shot.timing.first &&
      shot.timing.first != null
    )
      directed.sound = "None";
  }
  if (
    !shot.note &&
    s.context.callEnded &&
    (!directed.action || ["Call", "Hide phone"].includes(directed.action))
  ) {
    if (s.context.hangUp) directed.action = "Hide phone";
    else if (
      ["Call", "Phone", "Hide phone"].includes(directed.action || s.action)
    ) {
      directed.action = dialogue && s.who === s.actor ? "Talk" : "Listen";
    }
  }
  // A reaction shot changes the camera, not the prop. A new action,
  // a cut to a different person or a different set ends this carry.
  if (
    !s.context.callEnded &&
    !directed.action &&
    previous?.action === "Call" &&
    previous.actor === (directed.actor || s.actor) &&
    previous.place === (directed.place || s.place) &&
    /\breaction\b/i.test(shot.direction || shot.cue)
  )
    directed.action = "Call";
  if (directed.action && !directed.focus) s.focus = "Performance";
  if (directed.action === "Call")
    s.sound = s.context.ordinal === 0 ? "Buzz" : "None";
  else if (
    directed.action ||
    (directed.focus && directed.focus !== "Performance")
  )
    s.sound = soundFor(directed.action || directed.focus);
  Object.assign(s, directed);
  s.place =
    directed.place ||
    (plan.remote && s.actor !== lead && plan.staging?.cast?.[s.actor]?.place) ||
    plan.forced ||
    s.place;
  if (s.place === "Home") {
    const family = familyFor(
      [shot.direction, shot.cue, shot.note].filter(Boolean).join(" "),
    );
    if (family.family || shot.timing?.family) {
      s.family = true;
      s.motherOnly = family.motherOnly ?? shot.timing?.motherOnly;
      if (!directed.crowd) s.crowd = "Off";
      if (!directed.lens) s.lens = "Wide";
      s.focus = "Performance";
    }
  }
  if (s.action === "Sit") {
    s.context.posture = "Sit";
    if (
      plan.call &&
      plan.remote &&
      !s.context.callEnded &&
      !shot.note &&
      s.sofa &&
      !s.family
    )
      s.action = "Call";
  }
  if (
    s.sofa &&
    (s.place !== "Home" ||
      s.family ||
      !["Call", "Sit", "Listen", "Talk"].includes(s.action) ||
      s.context.posture !== "Sit")
  )
    delete s.sofa;
  if (s.sofa && !directed.lens) s.lens = "Medium";
  if (s.musicDrop) {
    s.holdReaction = true;
    if (!directed.sound) s.sound = "Bass";
  }
  if (inCar(s.action) && !directed.place && !plan.forced)
    s.place = carSet(s.action, s.place);
  if (directed.place && !directed.light)
    s.light = plan.timeOverride || worldLight(s.place) || s.light;
  if (
    ["Hold hands", "Hug", "Couple dance"].includes(s.action) &&
    !shot.hidden &&
    !directed.actor
  )
    s.actor = "Both";
  if (
    [
      "Sprint",
      "Jump",
      "Cheer",
      "DJ",
      "Hug",
      "Hold hands",
      "Lie down",
      "Couple dance",
    ].includes(s.action) &&
    !directed.lens
  )
    s.lens = "Wide";
  if (
    [
      "Selfie",
      "Hide phone",
      "Check phone",
      "Fold arms",
      "Clap",
      "Argue",
      "Shrug",
    ].includes(s.action) &&
    !directed.lens &&
    s.focus === "Performance"
  )
    s.lens = "Medium";
  if (s.context.set?.place === s.place) {
    if (!directed.crowd && s.context.set.crowd && !s.family)
      s.crowd = s.context.set.crowd;
    if (!directed.light && s.context.set.light) s.light = s.context.set.light;
  }
  s.lineIntent = model?.intent;
  s.motive = model?.motive;
  s.pressure = model?.pressure;
  s.directed = Object.keys(manual).length > 0;
  s.offscreen = dialogue && s.actor !== shot.who && s.actor !== "Both";
  s.note = shot.note;
  s.beat =
    s.lens === "Reveal"
      ? "Reveal"
      : s.offscreen
        ? "Reaction"
        : s.focus !== "Performance"
          ? "Detail"
          : s.action === "Turn"
            ? "Turn"
            : "Performance";
  playBeat(s, previous);
  if (
    !directed.sound &&
    !manual.sound &&
    s.sound === "None" &&
    !s.musicDrop &&
    !s.holdReaction &&
    !(shot.timing?.block && previous?.timing?.first === shot.timing.first) &&
    !s.hidden
  ) {
    const accent = accentFor(s);
    if (accent !== previous?.sound) s.sound = accent;
  }
  return s;
}
// On a long silent reaction, show the reveal inside the original hook.
// Both shots reference one spoken caption, with no change to its audio.
export function useReactionPause(shots, recording, plan) {
  const last = shots.at(-1);
  if (
    !last?.revealPending ||
    !last.hidden ||
    !plan.two ||
    last.direction ||
    last.cue
  )
    return shots;
  const speechEnd = recording.ends?.[last.line];
  if (
    !Number.isFinite(speechEnd) ||
    last.end - speechEnd < 0.8 ||
    speechEnd - last.start < 0.55
  )
    return shots;
  const cut = speechEnd + 0.21;
  const reveal = {
    ...last,
    words: [],
    start: cut,
    hidden: false,
    pivot: false,
    reveal: true,
    revealPending: false,
    silentReveal: true,
    context: {
      ...last.context,
      ordinal: last.context.ordinal + 1,
      actor: other(plan.lead),
      act: null,
    },
  };
  return [
    ...shots.slice(0, -1),
    { ...last, end: cut, revealPending: false },
    reveal,
  ];
}
