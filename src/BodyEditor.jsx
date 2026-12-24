import { flatCast } from "./characterLooks.js";
import React from "react";
import { supportsEvening } from "./eveningLooks.js";
import { presets, shapeFields, shapeFor, contours } from "./bodyShape.js";
export function BodyEditor({ person, d, update }) {
  const value = shapeFor(person, d.fits?.[person.id]);
  const set = (shape) => update({ fits: { ...d.fits, [person.id]: shape } });
  return (
    <details className="sr-library-tools">
      <summary>Body shape · {person.name}</summary>
      <p>
        Saved for this character across roles in this draft. Use Original to reset.
      </p>
      <div className="sr-row">
        {Object.entries(
          supportsEvening(person, "Girl")
            ? { ...presets, Curvy: contours }
            : presets,
        ).map(([name, shape]) => (
          <button
            type="button"
            key={name}
            aria-pressed={Object.keys(shapeFields).every(
              (k) => value[k] === shape[k],
            )}
            onClick={() => set(shape)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="sr-fields">
        {Object.entries(shapeFields).map(([key, label]) => (
          <label key={key}>
            {label} · {value[key]}
            <input
              aria-label={label}
              type="range"
              min="-100"
              max="100"
              step="1"
              value={value[key]}
              onChange={(e) => set({ ...value, [key]: +e.target.value })}
            />
          </label>
        ))}
      </div>
      <small>
        {flatCast(d.look, person)
          ? "2D shows the front silhouette. Switch to 3D to inspect depth."
          : "Drag the preview to inspect the fit. Rigid armor may limit changes."}
      </small>
    </details>
  );
}
