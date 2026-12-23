import React, { useEffect, useState } from "react";
import { active } from "./model.js";
import { frameAt, firstFrame } from "./patchFrames.js";
import {
  controls,
  labels,
  parseFields,
  describeFields,
  outfitName,
} from "./directorCommands.js";
import { directorInfo, castChoices } from "./directorRender.js";

const sections = [
  [
    "Cast & wardrobe",
    [
      "actor",
      "Boy",
      "Girl",
      "wardrobeRole",
      "outfit",
      "color",
      "accent",
      "glasses",
    ],
  ],
  [
    "Acting & movement",
    [
      "action",
      "mood",
      "actingCue",
      "gesture",
      "gazeTarget",
      "energy",
      "cadence",
      "drink",
      "marks",
      "blink",
    ],
  ],
  [
    "Camera & setting",
    [
      "place",
      "lens",
      "cameraMove","grade",
      "focus",
      "light",
      "crowd",
      "weather",
      "prop",
      "propSide",
      "propScale",
      "look",
    ],
  ],
];

export default function DirectorPanel({
  p,
  at,
  end,
  request,
  fields,
  setFields,
  suggest,
  setSuggest,
  ai,
  scope,
  match,
  setMatch,
}) {
  const [state, set] = useState({});
  useEffect(() => {
    let active = true;
    directorInfo(p)
      .then((info) => {
        if (active) set(info);
      })
      .catch((e) => {
        if (active) set({ error: e.message });
      });
    return () => {
      active = false;
    };
  }, [p]);
  const clip = active(p, "visual", at);
  const offset = (clip?.start || 0) - (clip?.offset || 0);
  const frame = frameAt(at - offset);
  const source = state.source;
  const shot = source?.shots.find(
    (s) => frame >= firstFrame(s.start) && frame < firstFrame(s.end),
  );
  if (state.error) return <small role="alert">{state.error}</small>;
  if (!source) return <small>Reading original shots…</small>;
  if (!clip?.isHook || clip.asset !== p.sceneAsset || !shot)
    return <small>Move into the generated opening to direct a shot.</small>;
  let read = {},
    warning;
  try {
    read = parseFields(request, true);
  } catch (e) {
    warning = e.message;
  }
  const merged = fields.restore ? fields : { ...read, ...fields };
  const update = (k, v) => {
    const next = { ...fields };
    delete next.restore;
    if (!v) delete next[k];
    else next[k] = v;
    setFields(next);
  };
  const count = firstFrame(+end - offset) - firstFrame(at - offset);
  const history =
    clip.renders
      ?.flatMap((r) => r.changes)
      .filter((r) => r.first <= frame && frame < r.last)
      .map((r) => describeFields(r.fields)) || [];
  const prior = history.slice(
    history.lastIndexOf(describeFields({ restore: "Original" })) + 1,
  );
  return (
    <div className="rv-director">
      <strong>
        Shot {source.shots.indexOf(shot) + 1} · {shot.actor} · {shot.place}
      </strong>
      <small>
        Original · {shot.action} / {shot.mood} / {shot.lens}
      </small>
      {!!prior.length && <small>Applied · {prior.join(" + ")}</small>}
      {state.recovery && (
        <small>
          Recovered from the matching local draft. Check the cast and look
          before accepting.
        </small>
      )}
      <small>
        {end !== ""
          ? count + " frames at 30 fps"
          : scope === "This reel only"
            ? "All generated frames in this clip"
            : scope === "Apply to similar scenes"
              ? "Shots with the same cast and location"
              : "Whole shot · " +
                (shot.start + offset).toFixed(2) +
                "–" +
                (shot.end + offset).toFixed(2) +
                "s"}
      </small>
      {shot.insert || shot.locked ? (
        <small role="alert">
          {shot.insert
            ? "Inserted footage has no 3D controls."
            : "This shot is locked."}
        </small>
      ) : (
        <>
          {sections.map(([title, keys]) => (
            <details key={title}>
              <summary>{title}</summary>
              <div className="rv-grid">
                {keys.map((k) => (
                  <label key={k}>
                    {labels[k]}
                    <select
                      aria-label={"Director " + labels[k]}
                      value={fields[k] || ""}
                      onChange={(e) => update(k, e.target.value)}
                    >
                      <option value="">
                        {read[k] ? "From note · " + read[k] : "Keep current"}
                      </option>
                      {controls[k]
                        ? controls[k].map((v) => (
                            <option key={v} value={v}>
                              {k === "outfit"
                                ? outfitName(v)
                                : v.replaceAll("_", " ")}
                            </option>
                          ))
                        : castChoices.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                    </select>
                  </label>
                ))}
              </div>
            </details>
          ))}
          <label>
            <input
              type="checkbox"
              checked={suggest}
              disabled={!ai}
              onChange={(e) => setSuggest(e.target.checked)}
            />{" "}
            Ask Qwen for expression and framing
          </label>
          {merged.mood && ai && (
            <label>
              <input
                type="checkbox"
                checked={match}
                onChange={(e) => setMatch(e.target.checked)}
              />{" "}
              Retake speaker with this emotion
              <small>
                Includes lip movement. Select a complete spoken line. Voice and
                picture are accepted together.
              </small>
            </label>
          )}
          {warning && !fields.restore && <small role="alert">{warning}</small>}
          {Object.keys(merged).length > 0 && (
            <small className="rv-direction">{describeFields(merged)}</small>
          )}
          <div className="rv-row">
            <button
              onClick={() => {
                setFields({});
                setSuggest(false);
                setMatch(false);
              }}
            >
              Reset controls
            </button>
            {prior.length > 0 && (
              <button
                onClick={() => {
                  setFields({ restore: "Original" });
                  setMatch(false);
                  setSuggest(false);
                }}
              >
                Restore original
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
