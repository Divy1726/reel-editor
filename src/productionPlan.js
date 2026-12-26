import { parseStory, soundFor } from "./story.js";
import { carSet, inCar } from "./vehicle.js";
import { worldLight } from "./worldCatalog.js";
import { partners } from "./worldActions.js";

export function readScript(d) {
  const story = parseStory(d.script);
  const { lines, marked } = story;
  if (!lines.length || lines.length > 80 || d.script.length > 10000)
    throw Error("Use 1–80 spoken lines and up to 10,000 characters.");
  if (d.mode === "Upload" && !d.upload)
    throw Error("Choose an opening video in Create first.");
  if (
    d.mode !== "Upload" &&
    d.mode !== "Seconds" &&
    (marked || d.mode === "Tags")
  ) {
    const cut = lines.findIndex((l) => !l.hook);
    if (cut <= 0 || lines.slice(cut).some((l) => l.hook))
      throw Error(
        "Wrap the opening lines in [hook] and [/hook]. Leave at least one line after the hook.",
      );
  }
  return story;
}

export function reviewNotes(d, plan) {
  if (!plan || d.mode === "Upload") return {};
  const timed = plan.timed || [];
  const matching = timed.filter((row) => row.first != null);
  const unmatched = timed.filter((row) => row.quoted && row.first == null);
  const style = d.brief
    ?.match(/\b(?:style|look)\s*[:=-]\s*(?:3d\s+)?(m2d|clay|ink|low poly|pure 2d|2d|toon)\b/i)?.[1]
    ?.toLowerCase();
  const preferred = { m2d:"M2D", toon:"Toon", "pure 2d":"Toon", "2d":"Toon", clay: "Clay", ink: "Ink", "low poly": "Facet" }[style];
  const mismatch = preferred && preferred !== d.look && preferred;
  const cues = new Map();
  for (const shot of matching) {
    const f = shot.fields;
    const description = [
      f.actor,
      f.place,
      f.action,
      f.lens,
      f.mood,
      shot.stamp,
      shot.musicCut && "Music cut",
    ]
      .filter(Boolean)
      .join(" · ");
    if (description) cues.set(shot.first, description);
  }
  return {
    mismatch,
    cues,
    coverage: timed.length
      ? matching.length +
        " of " +
        timed.length +
        " timed scenes matched to dialogue." +
        (matching.length < timed.length
          ? " Other scenes use the brief clock."
          : "")
      : null,
    warning: [
      mismatch &&
        "The brief asks for " +
          (mismatch === "Facet" ? "low poly" : mismatch) +
          ". The selected style is " +
          d.look +
          ".",
      unmatched.length > 0 &&
        "Check dialogue at " +
          unmatched.map((row) => row.start + "s").join(", ") +
          ". The quoted words did not match the script.",
    ]
      .filter(Boolean)
      .join(" "),
  };
}
export function describePlan(d, story, plan) {
  const other = plan.lead === "Boy" ? "Girl" : "Boy";
  const lines = story.lines;
  const reveal =
    plan.revealTime != null
      ? plan.revealTime + "s"
      : plan.reveal >= 0 && lines[plan.reveal]
        ? "line " + (plan.reveal + 1) + " (“" + lines[plan.reveal].text + "”)"
        : null;
  const hook = lines.filter((l) => l.hook).length;
  const place = plan.location ? " at " + plan.location : "";
  const hidden = plan.contact === "Hidden";
  const intro =
    d.mode === "Upload"
      ? "Use the uploaded opening with its audio muted."
      : "Open on " +
        plan.lead +
        place +
        (plan.light ? " in " + plan.light.toLowerCase() + " lighting" : "") +
        ".";
  const contact = hidden
    ? "Keep " +
      other +
      " off camera " +
      (reveal ? "until " + reveal : "throughout the opening") +
      "."
    : hook === 1 && story.marked
      ? ""
      : plan.contact === "Together"
        ? "Show both characters together."
        : plan.remote
          ? "Cut between the two sides of the call."
          : plan.call
            ? "Stage a phone call."
            : "";
  const cast = plan.staging?.cast?.[plan.lead];
  const arc = Array.isArray(cast?.arc)
    ? cast.arc.filter((x) => typeof x === "string").join(" → ")
    : "";
  const boundary =
    d.mode === "Upload"
      ? (d.trim || d.upload?.duration) + "s video"
      : d.mode === "Seconds"
        ? d.seconds + "s opening"
        : hook
          ? hook + (hook === 1 ? " opening line" : " opening lines")
          : "Auto cut after voice timing";
  return {
    intro,
    contact: d.mode === "Upload" ? "" : contact,
    boundary,
    arc,
    other,
    ending: lines.findLast((l) => !l.outro)?.text,
    turns: lines.reduce((counts, l) => {
      const key = l.speakerName ? l.speakerName + " · " + l.who : l.who;
      return { ...counts, [key]: (counts[key] || 0) + 1 };
    }, {}),
  };
}

export function changeDirection(shot, key, value) {
  const patch = { [key]: value };
  if (key === "mood") patch.expression = value;
  if (key === "place")
    Object.assign(patch, {
      light: worldLight(value) || shot.light,
      family: false,
      sofa: false,
    });
  if (key === "action") {
    Object.assign(patch, { focus: "Performance", sound: soundFor(value) });
    if (inCar(value))
      Object.assign(patch, {
        place: carSet(value, shot.place),
        family: false,
        lens: "Wide",
      });
    if (partners.includes(value)) patch.actor = "Both";
    if (["Walk", "Run", "Sprint"].includes(value)) patch.lens = "Track";
  }
  if (key === "focus")
    patch.sound = soundFor(value === "Performance" ? shot.action : value);
  return patch;
}

// Store marks in the original shot's local time so a voice retake can
// move a shot without moving an edit into a neighbouring line.
export function addRange(shot, from, to, fields) {
  if (shot.locked) throw Error("Unlock this shot in Scenes before editing.");
  const span = shot.end - shot.start;
  if (!(
    from >= shot.start - 1e-6 &&
    to <= shot.end + 1e-6 &&
    to - from >= Math.min(span, 1 / 30) - 1e-6
  ))
    throw Error("Select at least one frame inside this shot.");
  const range = {
    from: (from - shot.start) / span,
    to: (to - shot.start) / span,
    fields,
  };
  return {
    ...shot,
    metrics: undefined,
    regions: [...(shot.regions || []), range],
  };
}

import {cutBeat} from "./hookScore.js";
export function expandShots(shots) {
  return shots.flatMap((shot) => {
    if (!shot.regions?.length) return cutBeat(shot);
    const { regions, ...base } = shot;
    const planned = cutBeat(base);
    const span = shot.end-shot.start;
    const points = [
      ...new Set([0, 1, ...planned.slice(1).map(c=>(c.start-shot.start)/span), ...regions.flatMap((r) => [r.from, r.to])]),
    ].sort((a, b) => a - b);
    const at = (x) =>
      x === 0
        ? shot.start
        : x === 1
          ? shot.end
          : shot.start + (shot.end - shot.start) * x;
    return points.slice(1).map((b, index) => {
      const a = points[index];
      const edits = regions.filter((r) => r.from <= a && r.to >= b);
      const view = planned.find(c=>c.end>at((a+b)/2)) || base;
      const s = Object.assign({}, view, ...edits.map((r) => r.fields), {
        start: at(a),
        end: at(b),
      });
      s.beatWindow = {start:shot.start,end:shot.end}
      // A camera cut inside a gesture must not restart the gesture.
      for (const [field, key] of [
        ["beatOverrides", "beatWindow"],
        ["actingCue", "actingWindow"],
        ["gesture", "gestureWindow"],
        ["cameraMove", "cameraWindow"],
      ]) {
        const region = edits.findLast((r) => Object.hasOwn(r.fields, field));
        if (region) s[key] = { start: at(region.from), end: at(region.to) };
      }
      s.offscreen =
        s.who !== "Narrator" && s.actor !== s.who && s.actor !== "Both";
      const insert = edits.findLast((r) => Object.hasOwn(r.fields, "insert"));
      if (s.insert) s.insertOffset = at(a) - at(insert?.from ?? 0);
      if (s.action === base.action)
        s.motionWindow = { start: base.start, end: base.end };
      else {
        const motion = edits.findLast((r) => Object.hasOwn(r.fields, "action"));
        s.motionWindow = { start: at(motion.from), end: at(motion.to) };
        s.strideOffset = 0;
        delete s.travelCenter;
      }
      if (planned.length>1 && !edits.some(r=>Object.hasOwn(r.fields,"sound"))) {
        const cue=view.start+(view.soundAt??.24)*(view.end-view.start);
        if(cue<s.start || cue>=s.end) s.sound="None";
        else s.soundAt=(cue-s.start)/(s.end-s.start);
      } else if (index && s.sound === shot.sound) s.sound = "None";
      return s;
    });
  });
}
