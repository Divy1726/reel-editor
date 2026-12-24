import { FPS, firstFrame, frameAt } from "./patchFrames.js";
import { controls, describeFields } from "./directorCommands.js";
import { colors } from "./wardrobe.js";
import { partners } from "./worldActions.js";
import { inCar, carSet } from "./vehicle.js";

export function editRanges(source, clip, n) {
  const origin = clip.start - (clip.offset || 0);
  const low = firstFrame(clip.start - origin),
    high = firstFrame(Math.min(source.duration, clip.end - origin));
  const current = frameAt(n.at - origin);
  const part = source.shots.find(
    (s) => firstFrame(s.start) <= current && current < firstFrame(s.end),
  );
  if (!part || n.at < clip.start || n.at >= clip.end)
    throw Error("Move the playhead into the generated opening.");
  const select = (a, b) => ({
    first: Math.max(low, firstFrame(a)),
    last: Math.min(high, firstFrame(b)),
    fields: n.fields,
  });
  let ranges;
  if (n.end != null) {
    if (!Number.isFinite(n.end) || n.end <= n.at || n.end > clip.end + 0.00001)
      throw Error("Keep the range inside this generated clip.");
    ranges = [select(n.at - origin, n.end - origin)];
  } else if (n.scope === "This reel only")
    ranges = [{ first: low, last: high, fields: n.fields }];
  else if (n.scope === "Apply to similar scenes")
    ranges = source.shots
      .filter((s) => s.actor === part.actor && s.place === part.place)
      .map((s) => select(s.start, s.end))
      .filter((r) => r.last > r.first);
  else ranges = [select(part.start, part.end)];
  if (ranges.some((r) => r.last <= r.first))
    throw Error("Select at least one frame at 30 fps.");
  return ranges;
}

// Coalesce overlapping requests into a single selectable result. Otherwise
// unchecking one proposal could still leave its pixels in another proposal.
export function combineRanges(list) {
  const groups = [];
  for (const range of [...list].sort((a, b) => a.first - b.first)) {
    const prev = groups.at(-1);
    if (prev && prev.last > range.first) {
      prev.last = Math.max(prev.last, range.last);
      prev.changes.push(range);
    } else
      groups.push({ first: range.first, last: range.last, changes: [range] });
  }
  for (const group of groups) group.changes.sort((a, b) => a.order - b.order);
  return groups;
}
function modify(scene, change, people, cast) {
  const f = change.fields;
  for (const [k, v] of Object.entries(f)) {
    if (k === "Boy" || k === "Girl") {
      if (!people.some((p) => p.id === v))
        throw Error("Choose an available character.");
    } else if (!controls[k]?.includes(v))
      throw Error("Unsupported direction for " + k);
  }
  const s = { ...scene };
  if (f.place && f.place !== s.place) {
    s.place = f.place;
    delete s.customWorld;
    s.sofa = false;
    s.family = false;
    s.party = f.place === "Beach Party";
  }
  if (f.actor && f.actor !== s.actor) {
    s.actor = f.actor;
    s.hidden = false;
    s.family = false;
    s.sofa = false;
  }
  const win = { start: change.first / FPS, end: change.last / FPS };
  if (f.action) {
    if (f.action !== s.action) {
      s.motionWindow = {
        start: Math.max(scene.motionWindow?.start ?? scene.start, win.start),
        end: Math.min(scene.motionWindow?.end ?? scene.end, win.end),
      };
      s.strideOffset = 0;
      delete s.travelCenter;
      s.sofa = false;
      s.family = false;
      s.hidden = false;
      s.holdReaction = false;
      s.performance = undefined;
    }
    s.action = f.action;
    s.focus = "Performance";
    if (inCar(f.action)) s.place = carSet(f.action, s.place);
    if (partners.includes(f.action)) s.actor = "Both";
  }
  if (f.mood) {
    s.expression = f.mood;
    s.holdReaction = false;
    s.performance = undefined;
    s.actingCue = "Off";
  }
  if (
    f.mood ||
    f.actingCue ||
    f.gesture ||
    f.actor ||
    f.blink ||
    f.prop ||
    f.outfit ||
    f.Boy ||
    f.Girl
  )
    s.focus = "Performance";
  for (const k of [
    "prop",
    "propSide",
    "propScale",
    "mood",
    "actingCue",
    "gesture",
    "lens",
    "cameraMove","grade",
    "gazeTarget",
    "energy",
    "light",
    "crowd",
    "weather",
    "look",
    "focus",
  ])
    if (f[k]) s[k] = f[k];
  if (f.look && f.look !== scene.look) s.performanceLayer = f.look === "M2D";
  if (f.cadence) s.cadence = Number(f.cadence);
  if (f.drink) s.drink = f.drink === "On";
  if (f.marks) {
    s.marks = f.marks === "On";
    s.subtle = !s.marks;
  }
  if (f.blink)
    s.blinkAt = f.blink === "On" ? (win.start + win.end) / 2 : undefined;
  if (f.actingCue) s.actingWindow = win;
  if (f.gesture) s.gestureWindow = win;
  if (f.cameraMove) s.cameraWindow = win;
  s.offscreen = s.who !== "Narrator" && s.who !== s.actor && s.actor !== "Both";
  const visible = s.actor === "Both" ? ["Boy", "Girl"] : [s.actor];
  s.replacements = { ...s.replacements };
  s.costumes = { ...s.costumes };
  for (const role of ["Boy", "Girl"]) {
    if (f[role]) {
      if (!visible.includes(role))
        throw Error(role + " is off screen. Choose On screen too.");
      s.replacements[role] = people.find((v) => v.id === f[role]);
    }
  }
  if (f.outfit || f.glasses || f.color || f.accent) {
    const targets =
      f.wardrobeRole && f.wardrobeRole !== "Both" ? [f.wardrobeRole] : visible;
    for (const role of targets) {
      if (!visible.includes(role))
        throw Error(
          role +
            " is off screen. Select a shot with " +
            role +
            " or change On screen.",
        );
      if ((s.replacements[role] || cast[role])?.model)
        throw Error(
          "This imported model has embedded clothing. Choose a built-in character to change outfits.",
        );
      const outfit = { ...s.costumes[role] };
      if (f.outfit) {
        outfit.style = f.outfit;
        delete outfit.color;
        delete outfit.accent;
      }
      if (f.color) outfit.color = colors[f.color];
      if (f.accent) outfit.accent = colors[f.accent];
      if (f.glasses) outfit.sunglasses = f.glasses === "On";
      s.costumes[role] = outfit;
    }
  }
  return s;
}

export function buildCuts(source, clip, range, people) {
  const { first, last, changes } = range;
  const edits = [...(clip.renders || []).flatMap((r) => r.changes), ...changes];
  const points = [
    ...new Set([
      first,
      last,
      ...edits.flatMap((r) => [r.first, r.last]),
      ...source.shots.flatMap((s) => [firstFrame(s.start), firstFrame(s.end)]),
    ]),
  ]
    .filter((x) => x >= first && x <= last)
    .sort((a, b) => a - b);
  return points.slice(1).map((b, i) => {
    const a = points[i];
    const base = source.shots.find(
      (s) => firstFrame(s.start) <= a && firstFrame(s.end) >= b,
    );
    if (!base) throw Error("The saved shot data does not cover this frame.");
    if (base.insert)
      throw Error(
        "This part is an inserted video. Select an animated shot instead.",
      );
    if (base.locked)
      throw Error("A selected shot is locked. Choose an unlocked range.");
    let s = base;
    for (const edit of edits)
      if (edit.first <= a && edit.last >= b) {
        s = edit.fields.restore ? base : modify(s, edit, people, source.cast);
      }
    const touched = changes.filter((c) => c.first <= a && c.last >= b);
    if (
      touched.some((c) => c.fields.gesture) &&
      !["Stand", "Talk", "Call", "React", "Listen"].includes(s.action)
    )
      throw Error(
        "A free-hand gesture needs Stand, Talk, Call, React or Listen.",
      );
    if (touched.some((c) => c.fields.drink === "On") && s.action !== "Call")
      throw Error(
        "Choose Call for the extra drink, or use Drink as the action.",
      );
    if (
      touched.some((c) => c.fields.cadence) &&
      !["Walk", "Run", "Sprint"].includes(s.action)
    )
      throw Error("Stride speed needs Walk, Run or Sprint.");
    if (
      touched.some((c) => c.fields.propSide || c.fields.propScale) &&
      (!s.prop || s.prop === "None")
    )
      throw Error("Choose a set prop before setting placement.");
    if (partners.includes(s.action) && s.actor !== "Both")
      throw Error("Choose a solo action for a single actor.");
    if (inCar(s.action) && carSet(s.action, s.place) !== s.place)
      throw Error("Choose a road or parking location for this action.");
    return { ...s, firstFrame: a, lastFrame: b };
  });
}
export function summarize(group) {
  return group.changes.map((c) => describeFields(c.fields)).join(" + ");
}
