// Timeline checks are derived from the current cuts, including manual edits.
import { firstFrame } from "./patchFrames.js";
import { expandShots } from "./productionPlan.js";
import { resolveOutfit, wardrobePlan } from "./wardrobe.js";
export function sceneReview(shots, draft) {
  const seen = new Map(),
    rules = draft ? wardrobePlan({ ...draft, shots }) : [];
  const reports = [];
  let previous,
    run = 0;
  for (const shot of shots) {
    const issues = new Set([
      ...(shot.checks || []),
      ...(shot.directorBeat?.warnings || []),
    ]);
    if (shot.metrics?.occluded) issues.add("Check face hidden behind a prop");
    if (
      shot.metrics?.voiced >= 6 &&
      shot.metrics.opened < shot.metrics.voiced * 0.12
    )
      issues.add("Check closed mouth during speech");
    for(const issue of shot.metrics?.drawingIssues || [])issues.add(issue);
    if (shot.metrics?.spike > 1) issues.add("Review camera speed");
    if (shot.metrics?.slip > 0.01) issues.add("Review foot contact");
    if (shot.metrics?.grip > 0.008) issues.add("Review hand contact");
    for (const s of expandShots([shot])) {
      const gap = firstFrame(s.start) - firstFrame(previous?.end || 0);
      if (gap) issues.add(gap > 0 ? "Gap before cut" : "Overlapping cuts");
      if (
        !Number.isFinite(s.start + s.end) ||
        firstFrame(s.end) <= firstFrame(s.start)
      )
        issues.add("Cut has no visible frame");
      if (!s.insert && (!s.focus || s.focus === "Performance")) {
        if (s.score && !s.discussion && !s.call && s.actor !== "Both") {
          const key = s.roleCast?.[s.actor]?.id || s.actor;
          const prior = seen.get(key);
          const outfit = draft
            ? resolveOutfit(s, s.actor, draft, rules)
            : s.costumes?.[s.actor];
          if (
            prior &&
            prior.line !== s.line &&
            !s.reveal &&
            !s.edited &&
            !s.locked
          ) {
            if (
              prior.place === s.place &&
              prior.outfit &&
              outfit &&
              (prior.outfit.style !== outfit.style ||
                prior.outfit.color !== outfit.color)
            )
              issues.add("Check outfit change in the same location");
            if (
              prior.place !== s.place &&
              (s.hidden || s.context?.remote) &&
              !s.sceneStart &&
              !s.note &&
              !s.timing?.fields?.place
            )
              issues.add("Check caller location change");
          }
          seen.set(key, { line: s.line, place: s.place, outfit });
        }
        if (s.hidden && s.context?.lead && s.actor !== s.context.lead)
          issues.add("Check early reveal");
        if (s.context?.remote && s.actor === "Both" && !s.reveal)
          issues.add("Check remote cast");
        if (s.who !== "Narrator" && (s.actor === s.who || s.actor === "Both")) {
          if (!s.scoreCut && s.speechEnd <= s.start)
            issues.add("No speech in this cut");
          if (
            s.words?.some(
              (w, i, a) => !Number.isFinite(w.at) || w.at < a[i - 1]?.at,
            )
          )
            issues.add("Check spoken word timing");
        }
        if (
          s.directorBeat &&
          !s.scoreCut &&
          !shot.edited &&
          !shot.regions?.length &&
          !s.discussion &&
          !s.call
        ) {
          if (
            s.directorBeat.phone === "ear" &&
            s.action !== "Call" &&
            !s.context?.callEnded
          )
            issues.add("Check phone continuity");
          if (s.directorBeat.listener && !s.offscreen && s.actor !== "Both")
            issues.add("Check listener lip sync");
          if (
            s.directorBeat.stress < s.start - 0.001 ||
            s.directorBeat.stress > s.end + 0.001
          )
            issues.add("Check reaction timing");
        }
        const repeated =
          previous &&
          !previous.insert &&
          [
            "actor",
            "place",
            "action",
            "lens",
            "mood",
            "gesture",
            "focus",
            "cameraMove",
          ].every((k) => previous[k] === s[k]) &&
          previous.line !== s.line;
        run = repeated ? run + 1 : 1;
        if (run >= 4)
          issues.add("Repeated framing and acting across four lines");
      } else run = 0;
      previous = s;
    }
    reports.push([...issues]);
  }
  return reports;
}
