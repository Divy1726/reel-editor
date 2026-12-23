import React, { useState, useEffect } from "react";
import { stagePreset } from "./staging.js";
import { objects } from "./directorObjects.js";
import { menu } from "./ScriptFields.jsx";
import { store } from "./media.js";
import { lighting, lightingFor } from "./cinema.js";
const key = "rf-stage-presets-v1";
export function SetControls({ shot, change, apply, run }) {
  const [name, set] = useState(""),
    [list, show] = useState([]),
    items = shot.decor || [];
  useEffect(() => {
    store(key).then((rows) => show(rows || []));
  }, []);
  function save(remove) {
    const title = (remove || name).trim();
    if (!title) return;
    run("Saving scene presets", async () => {
      const rows = ((await store(key)) || []).filter((p) => p.title !== title);
      if (!remove) rows.unshift({ title, fields: stagePreset(shot) });
      await store(key, rows);
      show(rows);
      set("");
    });
  }
  function edit(i, fields) {
    change({
      decor: fields
        ? items.map((p, j) => (i === j ? { ...p, ...fields } : p))
        : items.filter((p, j) => i !== j),
    });
  }
  return (
    <details className="sr-library-tools">
      <summary>Set, lighting & sound · {items.length} props</summary>
      <div className="sr-fields">
        {menu("Light treatment", lightingFor(shot), lighting, (grade) =>
          change({ grade }),
        )}
        {menu(
          "Add prop",
          "add",
          [
            {
              id: "add",
              name: items.length === 8 ? "8 props placed" : "Choose a prop",
            },
            ...Object.keys(objects),
          ],
          (kind) => {
            if (items.length < 8 && kind !== "add")
              change({
                decor: [
                  ...items,
                  {
                    kind,
                    x: items.length % 2 ? 1.4 : -1.4,
                    z: -1.65 - Math.floor(items.length / 2) * 0.7,
                    yaw: 0,
                    scale: 1,
                  },
                ],
              });
          },
        )}
        <label>
          Ambience · {Math.round((shot.ambienceLevel ?? 1) * 100)}%
          <input
            type="range"
            min="0"
            max="150"
            value={Math.round((shot.ambienceLevel ?? 1) * 100)}
            onChange={(e) =>
              change({ ambienceLevel: Number(e.target.value) / 100 })
            }
          />
        </label>
        <label>
          Effect pan ·{" "}
          {shot.soundPan
            ? Math.round(100 * Math.abs(shot.soundPan)) +
              "% " +
              (shot.soundPan < 0 ? "left" : "right")
            : "Center"}
          <input
            type="range"
            min="-100"
            max="100"
            value={Math.round(100 * (shot.soundPan || 0))}
            onChange={(e) => change({ soundPan: Number(e.target.value) / 100 })}
          />
        </label>
      </div>
      {items.map((p, i) => (
        <details key={i + "-" + p.kind} open>
          <summary>
            {p.kind} · {i + 1}
          </summary>
          <div className="sr-fields">
            {[
              ["x", "Horizontal", -6, 6, 0.05],
              ["z", "Depth", -5, 1, 0.05],
              ["yaw", "Rotation", -180, 180, 5],
              ["scale", "Scale", 0.4, 1.6, 0.05],
            ].map(([field, label, min, max, step]) => (
              <label key={field}>
                {label} · {p[field]}
                <input
                  type="range"
                  {...{ min, max, step }}
                  value={p[field]}
                  onChange={(e) => edit(i, { [field]: Number(e.target.value) })}
                />
              </label>
            ))}
          </div>
          <button onClick={() => edit(i)}>Remove {p.kind}</button>
        </details>
      ))}
      <p>
        Walk and run paths curve around placed props. Apply copies the layout
        and look to unlocked shots in this location.
      </p>
      <button onClick={() => apply(stagePreset(shot))}>
        Apply to this location
      </button>
      <div className="sr-row">
        <input
          aria-label="Preset name"
          placeholder="Preset name"
          value={name}
          maxLength={48}
          onChange={(e) => set(e.target.value)}
        />
        <button disabled={!name.trim()} onClick={() => save()}>
          {list.some((x) => x.title === name.trim())
            ? "Update preset"
            : "Save preset"}
        </button>
      </div>
      {list.map((p) => (
        <div className="sr-row" key={p.title}>
          <button onClick={() => change(p.fields)}>{p.title}</button>
          <b />
          <button
            aria-label={"Remove preset " + p.title}
            onClick={() => save(p.title)}
          >
            Remove
          </button>
        </div>
      ))}
    </details>
  );
}
