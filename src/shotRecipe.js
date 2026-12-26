import { isSitcomActor } from "./rig/sitcom.js";
import { flatCast } from "./characterLooks.js";
import { speakerVoice } from "./speakers.js";
import { lessonFor } from "./lesson.js";
import { wardrobePlan, dressShot } from "./wardrobe.js";
import { shotWorld } from "./worldCatalog.js";
import { expandShots } from "./productionPlan.js";
import { sceneReview } from "./sceneReview.js";
import { direction } from "./direction.js";
import { handPlan } from "./rig/hands.js";
export function resolveShot(shot, d, rules) {
  const s = shotWorld(shot, d);
  const theme =
    s.place === "Lab"
      ? [d.brief, d.script, ...(d.shots || []).map((x) => x.text), s.text].join(
          " ",
        )
      : "";
  if (
    s.place === "Lab" &&
    s.actor !== "Both" &&
    !s.family &&
    !s.sofa &&
    !s.customWorld &&
    !s.insert &&
    /\b(robot(?:s|ic|ics)?|lidar|webots|isaac sim)\b/i.test(theme)
  ) {
    const t = s.text || "";
    s.labBeat = /\?/.test(t)
      ? "question"
      : /lidar|obstacle|scan/i.test(t)
        ? "scan"
        : /webots|modelling|models/i.test(t)
          ? "model"
          : /isaac|realistic/i.test(t)
            ? "world"
            : /gazebo|movement|ros ?2/i.test(t)
              ? "motion"
              : /sensor|workflow/i.test(t)
                ? "sensor"
                : /without|mistake|error/i.test(t)
                  ? "fault"
                  : /build/i.test(t)
                    ? "build"
                    : "intro";
  }
  if (
    s.place === "Lab" &&
    s.actor !== "Both" &&
    !s.customWorld &&
    !s.insert &&
    !s.family &&
    !s.sofa &&
    ["Type", "Talk", "Point", "Stand", "React", "Listen"].includes(s.action)
  ) {
    const lesson = lessonFor(d.brief, s.line ?? 0);
    if (lesson) {
      s.lesson = lesson;
      s.labBeat = "lesson";
    }
  }
  return dressShot({ ...s, ...direction(s) }, d, rules);
}
// A binary model, custom world or replacement clip must never alias another
// object just because JSON.stringify serializes both of them to {}.
const assets = new WeakMap();
let next = 0;
function identify(key, value) {
  if (
    value instanceof ArrayBuffer ||
    value instanceof Blob ||
    ArrayBuffer.isView(value)
  ) {
    if (!assets.has(value)) assets.set(value, ++next);
    return { binary: assets.get(value) };
  }
  return value;
}
export function renderKey(first, last, levels, scene, cast, config) {
  const { metrics, checks, cameraTrials, ...shot } = scene;
  const visible =
    scene.actor === "Both" ||
    scene.lens === "Reveal" ||
    scene.family ||
    scene.focus !== "Performance"
      ? cast
      : cast[scene.actor];
  const signature = visible === cast
    ? Object.values(cast).some(isSitcomActor)
    : isSitcomActor(visible);
  return JSON.stringify(
    [
      ["M2D", "Ink", "Toon"].includes(scene.look) ? (signature ? "stage-v34" : "stage-v33") : scene.performanceLayer ? "stage-v18" : "stage-v16",
      first,
      last,
      config,
      shot,
      scene.insert ? null : visible,
      scene.insert ? null : levels,
    ],
    identify,
  );
}
export function combineReports(originals, cuts, reports) {
  return originals.map((s) => {
    const list = reports.filter(
      (r, i) => r && cuts[i].start >= s.start && cuts[i].start < s.end,
    );
    if (!list.length) return;
    return list.reduce(
      (a, r) => ({
        frames: a.frames + (r.frames || 0),
        ...(a.occluded || r.occluded
          ? { occluded: (a.occluded || 0) + (r.occluded || 0) }
          : {}),
        ...(a.voiced || r.voiced ? { voiced:(a.voiced||0)+(r.voiced||0), opened:(a.opened||0)+(r.opened||0) } : {}),
        ...(a.drawingIssues || r.drawingIssues ? {drawingIssues:[...new Set([...(a.drawingIssues||[]),...(r.drawingIssues||[])])]} : {}),
        reframed: a.reframed + (r.reframed || 0),
        external: a.external + (r.external || 0),
        slip: Math.max(a.slip, r.slip || 0),
        grip: Math.max(a.grip, r.grip || 0),
        spike: Math.max(a.spike, r.spike || 0),
      }),
      { frames: 0, reframed: 0, external: 0, slip: 0, grip: 0, spike: 0 },
    );
  });
}
export function shotManifest(d, cast, shots) {
  const checks = sceneReview(shots,d);
  const rules = wardrobePlan({ ...d, shots });
  return {
    schema: "ReelForge/shots/1",
    director: d.analysis?.ir && {
      version: d.analysis.ir.version,
      vibe: d.analysis.ir.vibe,
      visualGuide: d.analysis.ir.guide,
      notes: d.analysis.ir.notes.map(
        ({ id, from, to, line, hard, range, status }) => ({
          id,
          from,
          to,
          line,
          hard,
          range,
          status,
        }),
      ),
      warnings: d.analysis.ir.warnings,
    },
    fps: 30,
    ratio: d.ratio,
    quality: d.quality,
    shots: shots.map((shot, index) => ({
      id: index + 1,
      start: shot.start,
      end: shot.end,
      checks: checks[index],
      measurements: shot.metrics,
      scriptLine: Number.isInteger(shot.line) ? shot.line + 1 : undefined,
      trials: shot.cameraTrials,
      performance: shot.directorBeat,
      cuts: expandShots([shot]).map((cut) => {
        const s = resolveShot(cut, d, rules);
        const effective = { ...cast, ...s.roleCast };
        const roles =
          s.actor === "Both" || s.lens === "Reveal"
            ? ["Boy", "Girl"]
            : [s.actor];
        return {
          start: s.start,
          end: s.end,
          source: s.insert
            ? {
                type: "clip",
                name: s.insert.file.name,
                offset: s.insertOffset || 0,
              }
            : { type: d.look },
          ...(s.call && {call:s.call}),
          actors: s.insert
            ? []
            : s.discussion && s.actor==="Both" && s.focus==="Performance"
            ? s.discussion.map(({role,person,name,speaking,outfit,place,light},index)=>({
                ...(s.call && {place:place||s.place,light:light||s.light}),
                role,speakerName:name,speaking,actorInstanceId:"group-"+index+"-"+person.id,
                definitionId:person.id,id:person.id,name:person.name,wardrobe:person.model?"Embedded":outfit
              }))
            : roles.map((role) => ({
                role,
                actorInstanceId: s.roleCast?.[role]
                  ? role + "-" + effective[role].id
                  : role,
                definitionId: effective[role]?.id,
                id: effective[role]?.id,
                name: effective[role]?.name,
                wardrobe: effective[role]?.model && !s.costumes[role]?.bottom
                  ? "Embedded"
                  : s.costumes[role],
              })),
          animal:
            s.fox && s.fox !== "None"
              ? { model: "Fox", clip: s.fox }
              : undefined,
          supporting: s.extra
            ? {
                actorInstanceId: "support-" + s.extra.person.id,
                definitionId: s.extra.person.id,
                name: s.extra.person.name,
                side: s.extra.side,
                action: s.extra.action,
                mood: s.extra.mood,
              }
            : undefined,
          movement: s.action,
          gesture: s.insert
            ? []
            : [-1, 1].map(
                (q) =>
                  handPlan({ ...s, side: s.actor }, q, flatCast(s.look, effective[s.actor])).name,
              ),
          expression: s.expression || s.mood,
          acting: s.actingCue,
          gaze: s.gazeTarget,
          energy: s.energy,
          cut: s.scoreCut,
          camera: { lens: s.lens, move: s.cameraMove, focus: s.focus },
          environment: {
            place: s.place,
            light: s.light,
            crowd: s.crowd,
            weather: s.weather,
          },
          speech: {
            role: s.who,
            name: s.speakerName,
            voice: d.map && speakerVoice(d, s),
            text: s.text,
            delivery: s.moodHint,
            offscreen:
              !!s.insert ||
              (s.focus && s.focus !== "Performance") ||
              s.scoreCut === "simulation" ||
              (!s.score?.presenter && (s.who === "Narrator" ||
              (s.actor !== "Both" && s.actor !== s.who))),
            words: (s.words || []).filter(
              (w) => w.at >= s.start && w.at < s.end,
            ),
            mouthCues: (s.mouthCues || [])
              .filter(([a, b]) => a < s.end && b > s.start)
              .map(([a, b, v]) => [
                Math.max(a, s.start),
                Math.min(b, s.end),
                v,
              ]),
          },
          sound: s.sound,
          soundLevel: s.soundLevel,
          soundAt: s.soundAt,
          diagram: s.lesson,
        };
      }),
    })),
  };
}
