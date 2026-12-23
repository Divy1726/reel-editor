import React from "react";
import { directing, direction } from "./direction.js";
export function DirectionMenu({ shot, change }) {
  const options = direction(shot);
  return (
    <>
      {Object.entries({
        cameraMove: "Camera move",
        gazeTarget: "Eye line",
        energy: "Acting intensity",
      }).map(([key, label]) => (
        <React.Fragment key={key}>
          {menu(label, options[key], directing[key], (v) =>
            change({ [key]: v }),
          )}
        </React.Fragment>
      ))}
    </>
  );
}
import { Copy, RotateCcw } from "lucide-react";
import { id } from "./model.js";
import { menu } from "./ScriptFields.jsx";
import { choices } from "./story.js";
import { controls, designFor, hairstyles } from "./rig/design.js";
import { actingOptions } from "./rig/nuance.js";
import bank from "./rig/handBank.js";
const title = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const motions = Object.entries(bank).map(([id, x]) => ({ id, name: x.label }));
export const rehearsal = { action: "Stand", mood: "Happy", gesture: "Auto" };
const cues = [
  "Auto",
  "Off",
  ...actingOptions.map((id) => ({ id, name: title(id.replaceAll("_", " ")) })),
];
export function ActingMenu({ shot, change }) {
  return menu("Acting cue", shot.actingCue || "Auto", cues, (actingCue) =>
    change({ actingCue }),
  );
}
export function HandMenu({ shot, change }) {
  return menu(
    "Free hand",
    shot.gesture || "Auto",
    ["Auto", ...motions],
    (gesture) => change({ gesture }),
  );
}
export function CastBench({ d, role, person, update, trial, setTrial }) {
  const own = d.people.includes(person),
    design = designFor(person);
  function edit(fields) {
    if (!own) return;
    update({
      people: d.people.map((p) => (p === person ? { ...p, ...fields } : p)),
    });
  }
  function duplicate() {
    const key = id();
    const copy = {
      ...person,
      id: key,
      name: person.name.slice(0, 35) + " copy",
      roles: [role],
    };
    update({
      people: [...d.people, copy],
      cast: { ...d.cast, [role]: key },
      ...(d.linked?.[person.id]
        ? { linked: { ...d.linked, [key]: d.linked[person.id] } }
        : {}),
    });
  }
  return (
    <div className="sr-bench">
      <div className="sr-row">
        <strong>Try a performance</strong>
        <b />
        <button onClick={() => setTrial(rehearsal)}>
          <RotateCcw size={13} /> Reset preview
        </button>
      </div>
      <div className="sr-fields">
        {menu(
          "Preview action",
          trial.action,
          [
            "Stand",
            "Talk",
            "Listen",
            "Call",
            "Wave",
            "Point",
            "Drink",
            "Type",
            "Dance",
            "Laugh",
            "Shrug",
            "Cheer",
            "Clap",
            "Jump",
            "Walk",
            "Run",
          ],
          (action) => setTrial({ ...trial, action, gesture: "Auto" }),
        )}
        {menu("Preview emotion", trial.mood, choices.mood, (mood) =>
          setTrial({ ...trial, mood }),
        )}
        <ActingMenu
          shot={trial}
          change={(patch) => setTrial({ ...trial, ...patch })}
        />
        {(!person.model || person.hasFingerRig) && (
          <HandMenu
            shot={trial}
            change={(patch) =>
              setTrial({
                ...trial,
                action: ["Call", "Talk", "Listen", "React"].includes(
                  trial.action,
                )
                  ? trial.action
                  : "Talk",
                ...patch,
              })
            }
          />
        )}
      </div>
      <p>
        {person.model
          ? "Imported rigs play matching clips and facial shapes. Embedded finger animation takes priority."
          : "Preview only. Choose a gesture in Scenes to use it in your reel."}
      </p>
      {!person.model && (
        <details open={own}>
          <summary>Customize appearance</summary>
          <div className="sr-row">
            <strong>{person.name}</strong>
            <b />
            <button onClick={duplicate}>
              <Copy size={14} />
              {own ? "Duplicate character" : "Customize a copy"}
            </button>
          </div>
          {!own ? (
            <p>Make an editable copy to keep the original intact.</p>
          ) : (
            <>
              {!person.portrait && (
                <div className="sr-fields">
                  {menu(
                    "Hairstyle",
                    person.style,
                    hairstyles.map((id) => ({ id, name: title(id) })),
                    (style) => edit({ style }),
                  )}
                  <label className="sr-check">
                    <input
                      type="checkbox"
                      checked={!!person.stubble}
                      onChange={(e) => edit({ stubble: e.target.checked })}
                    />
                    Stubble
                  </label>
                </div>
              )}
              <label className="sr-check">
                <input
                  type="checkbox"
                  checked={trial.originalId === person.id}
                  onChange={(e) =>
                    setTrial({
                      ...trial,
                      originalId: e.target.checked ? person.id : null,
                    })
                  }
                />
                Preview original colors
              </label>
              <div className="sr-palette">
                {["skin", "hair", "jacket", "shirt"].map((key) => (
                  <label key={key}>
                    <input
                      type="color"
                      aria-label={title(key) + " color"}
                      value={person[key]}
                      onChange={(e) => {
                        if (key === "shirt" || key === "jacket")
                          setTrial({ ...trial, originalId: person.id });
                        edit({ [key]: e.target.value });
                      }}
                    />
                    {title(key)}
                  </label>
                ))}
              </div>
              <p>
                Wardrobe can override jacket and shirt colors. Select Character
                original in Wardrobe to keep these colors in a reel.
              </p>
              <div className="sr-fields">
                {Object.entries(controls).map(([key, [name, min, max]]) => (
                  <label key={key}>
                    <span>
                      {name}
                      <span className="sr-value" aria-hidden="true">
                        {design[key]}
                      </span>
                    </span>
                    <input
                      type="range"
                      aria-label={name}
                      min={min}
                      max={max}
                      style={{
                        "--fill":
                          ((design[key] - min) / (max - min)) * 100 + "%",
                      }}
                      value={design[key]}
                      onChange={(e) =>
                        edit({
                          design: { ...design, [key]: Number(e.target.value) },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              <button onClick={() => edit({ design: designFor({}) })}>
                Reset sliders
              </button>
            </>
          )}
        </details>
      )}
    </div>
  );
}
