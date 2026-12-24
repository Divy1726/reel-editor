import {lighting} from "./cinema.js";
import { objects } from "./directorObjects.js";
import { choices, actionRules } from "./story.js";
import { outfits, clothing, colors } from "./wardrobe.js";
import { directing } from "./direction.js";
import { actingOptions } from "./rig/nuance.js";
import { gestures } from "./rig/hands.js";
import { crowdModes, weatherModes } from "./worldCatalog.js";

export const controls = {
  prop: ["None", ...Object.keys(objects)],
  propSide: ["Left", "Right"],
  propScale: ["0.65", "0.8", "1", "1.2", "1.5"],
  blink: ["On", "Off"],
  actor: choices.actor,
  place: choices.place,
  action: choices.action,
  lens: choices.lens,
  cameraMove: directing.cameraMove,grade: lighting,
  focus: choices.focus,
  mood: choices.mood,
  actingCue: ["Off", ...actingOptions],
  gazeTarget: directing.gazeTarget,
  energy: directing.energy,
  gesture: ["Auto", ...gestures],
  cadence: ["0.6", "0.8", "1", "1.2", "1.5"],
  light: choices.light,
  crowd: crowdModes,
  weather: weatherModes,
  look: ["Clay", "Ink", "Facet", "Toon", "M2D"],
  marks: ["On", "Off"],
  drink: ["On", "Off"],
  outfit: outfits.map((o) => o.id),
  glasses: ["On", "Off"],
  wardrobeRole: ["Boy", "Girl", "Both"],
  color: Object.keys(colors),
  accent: Object.keys(colors),
};
export { labels } from "./directorIntent.js";
export const outfitName = (id) => outfits.find((o) => o.id === id)?.name || id;
export const describeFields = (f) =>
  Object.entries(f)
    .filter(([, v]) => v != null && v !== "")
    .map(
      ([k, v]) =>
        (labels[k] || k) + " · " + (k === "outfit" ? outfitName(v) : v),
    )
    .join("  /  ");
const word = (s, value) =>
  new RegExp("\\b" + value.replaceAll("_", "[ _-]") + "\\b", "i").test(s);
function find(s, options) {
  return [...options]
    .sort((a, b) => b.length - a.length)
    .find((v) => word(s, v));
}
import {
  labels,
  controlList,
  rangePattern,
  wardrobeTerms,
} from "./directorIntent.js";
export function parseFields(request, strict = false) {
  const list = controlList(request);
  if (list) {
    const parsed = {};
    const clean = (v) => v.toLowerCase().replaceAll("_", " ");
    for (const [key, value, name] of list) {
      const item = controls[key]?.find(
        (v) =>
          clean(v) === clean(value) ||
          (key === "outfit" && clean(outfitName(v)) === clean(value)),
      );
      if (item == null) {
        if (strict)
          throw Error(
            "Check " +
              (labels[key] || name || "field") +
              ". Choose a value from Full Reel Director.",
          );
        return {};
      }
      parsed[key] = item;
    }
    return parsed;
  }
  const s = request
    .toLowerCase()
    .replace(rangePattern, "")
    .replace(/ladk[ae]/g, "boy")
    .replace(/ladki/g, "girl")
    .replace(/sarcasm/g, "sarcastic");
  const f = {};
  if (/\bblink\b/.test(s))
    f.blink = /no blink|blink off|remove blink/.test(s) ? "Off" : "On";
  const object = find(s, Object.keys(objects));
  if (/remove (?:the )?(?:set )?prop/.test(s)) f.prop = "None";
  else if (
    object &&
    /\b(add|place|put|prop|behind|background|rakho)\b/.test(s)
  ) {
    f.prop = object;
    if (/\bleft\b/.test(s)) f.propSide = "Left";
    else if (/\bright\b/.test(s)) f.propSide = "Right";
  }
  const dress = wardrobeTerms.test(s) || /\bwearing\b/.test(s);
  const subject = find(s, choices.actor);
  if (
    subject &&
    (!dress || /\b(show|replace|swap|only|cast|visible|dikha\w*)\b/.test(s))
  )
    f.actor = subject;
  if (dress) {
    const hint = clothing(s);
    if (subject) f.wardrobeRole = subject;
    if (hint?.style) f.outfit = hint.style;
    const color = find(s, Object.keys(colors));
    if (color) f.color = color;
    if (hint?.glasses) f.glasses = hint.glasses;
  }
  const location = find(
    s.replace(
      /\b(?:lab coat|cafe apron|beach shirt|party dress|gym outfit|office shirt|bar grip)\b/g,
      "",
    ),
    choices.place,
  );
  if (location && location !== f.prop) f.place = location;
  const mood = find(s, choices.mood);
  if (mood) f.mood = mood;
  else if (/smil|khush/.test(s))
    f.mood = /no smile|stop smiling|remove smile/.test(s) ? "Deadpan" : "Happy";
  else if (/panic|ghabra/.test(s)) f.mood = "Nervous";
  else if (/gussa/.test(s)) f.mood = "Angry";
  const light = find(s, choices.light);
  if (light && !/light crowd/.test(s)) f.light = light;
  if (/\bcrowd\b/.test(s))
    f.crowd =
      /no crowd|without crowd|empty|remove (?:the )?crowd|hide (?:the )?crowd|crowd (?:hata|off|nahi|nai|mat)/.test(
        s,
      )
        ? "Off"
        : /less|reduce|small|fewer|light|kam|sparse/.test(s)
          ? "Light"
          : /party|danc/.test(s)
            ? "Party"
            : "Busy";
  if (/\b(rain|raining|snow|snowing|fog|foggy|clear weather)\b/.test(s))
    f.weather = /no rain|no snow|clear weather|remove fog/.test(s)
      ? "Clear"
      : /rain/.test(s)
        ? "Rain"
        : /snow/.test(s)
          ? "Snow"
          : "Fog";
  const lens = find(
    s.replace(/close door/g, "").replace(/close[- ]?up/g, "close"),
    choices.lens,
  );
  if (lens && !(lens === "Push" && /push in/.test(s))) f.lens = lens;
  for(const name of lighting.slice(1))if(s.includes(name.toLowerCase()))f.grade=name;
  if(/dolly zoom|vertigo effect/.test(s))f.cameraMove="Dolly zoom";
  else if(/crane down/.test(s))f.cameraMove="Crane down";
  else if(/orbit reveal/.test(s))f.cameraMove="Orbit reveal";
  else if(/tracking shot|follow camera|camera follow/.test(s))f.cameraMove="Follow";
  else if (/zoom in|push in|dolly in|closer/.test(s)) f.cameraMove = "Push in";
  else if (/zoom out|pull back|dolly out/.test(s)) f.cameraMove = "Pull back";
  else if (/steady|static camera|stop zoom/.test(s)) f.cameraMove = "Steady";
  else if (/arc left|orbit left/.test(s)) f.cameraMove = "Arc left";
  else if (/arc right|orbit right/.test(s)) f.cameraMove = "Arc right";
  const gaze = s.match(
    /(?:gaze|look(?:s|ing)?|eyes?)\s*(?:at|towards?|to|:)?\s*(?:the |his |her )?(camera|phone|partner|down|away)\b/,
  );
  if (gaze) f.gazeTarget = find(gaze[1], directing.gazeTarget);
  const cue = find(s.replace(/eye roll/g, "eyeroll"), actingOptions);
  if (cue) f.actingCue = cue;
  const energy = find(s, directing.energy.slice(1));
  if (energy) f.energy = energy;
  const gesture = find(s.replace(/\bfree hand\b/, ""), gestures);
  if (
    gesture &&
    (/hand|gesture|finger/.test(s) ||
      ["Halt", "Hesitate", "Fidget", "Beckon", "Approve", "Quotation"].includes(
        gesture,
      ))
  )
    f.gesture = gesture;
  if (/comic (marks|reactions?)/.test(s))
    f.marks = /off|remove|no comic/.test(s) ? "Off" : "On";
  if (/\b(m2d|ink|clay|low poly|pure 2d|2d|toon)\b/.test(s))
    f.look = /m2d/.test(s) ? "M2D" : /2d|toon/.test(s) ? "Toon" : /ink/.test(s) ? "Ink" : /clay/.test(s) ? "Clay" : "Facet";
  const acts = (
    f.prop && object ? s.replace(object.toLowerCase(), "") : s
  ).replace(
    /(?:party|dancing) crowd|crowd dancing|dj stage|close[- ]?up|hand gesture|comic reactions?|(?:hand|gesture):?\s+\w+|(?:gaze|look)\s*(?:at|:)?\s*(?:the )?phone/g,
    "",
  );
  const action =
    actionRules.find(([, re]) => re.test(acts))?.[0] ||
    find(acts, choices.action);
  if (action && !(action === "Phone" && /gaze|look at/.test(s)))
    f.action = action;
  if (
    /phone.*(?:ear|kaan)|(?:ear|kaan).*phone|on (?:a )?call|phone call|answer (?:the )?phone/.test(
      s,
    )
  )
    f.action = "Call";
  if (/hang up|no phone|remove phone|phone hata/.test(s))
    f.action = "Hide phone";
  if (f.action === "Call" && /drink/.test(s))
    f.drink = /no drink|without drink/.test(s) ? "Off" : "On";
  if (/\b(?:cutaway|insert|focus)\b/.test(s)) {
    const focus = find(s, choices.focus);
    if (focus) f.focus = focus;
  }
  if (/restore original (?:animation|scene|shot)/.test(s))
    return { restore: "Original" };
  return f;
}
