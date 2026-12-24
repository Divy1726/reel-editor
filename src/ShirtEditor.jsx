import { flatCast } from "./characterLooks.js";
import { groupFor } from "./castChoices.js";
import { eveningFor, supportsEvening } from "./eveningLooks.js";
import { BodyEditor } from "./BodyEditor.jsx";
import React from "react";
import { menu } from "./ScriptFields.jsx";
const colors = [
  ["White", "#ffffff"],
  ["Black", "#111111"],
  ["Red", "#ff3939"],
  ["Gold", "#ffd342"],
  ["Orange", "#ff833b"],
  ["Pink", "#ff609f"],
  ["Purple", "#a779ff"],
  ["Blue", "#398aff"],
  ["Cyan", "#31daf5"],
  ["Green", "#32d680"],
  ["Silver", "#c5cbd5"],
].map(([name, id]) => ({ name, id }));

export function ShirtEditor({ person, role, d, update, close }) {
  const bottomOnly =
    supportsEvening(person, role) && eveningFor(d.wardrobe?.[role]?.style);
  const key = role + ":" + person.id;
  const p = d.prints?.[key] || { text: "", side: "Front", color: "#ffffff" };
  const change = (fields) =>
    update({ prints: { ...d.prints, [key]: { ...p, ...fields } } });
  const color = /^#[a-f0-9]{6}$/i.test(p.color)
    ? p.color.toLowerCase()
    : "#ffffff";
  const rgb = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16))
    .join(", ");
  const flat = flatCast(d.look, person);
  return (
    <div className="sr-print">
      <div className="sr-row">
        <strong>{person.name} · Clothing print</strong>
        <b />
        <button type="button" onClick={close}>
          Done editing
        </button>
      </div>
      <>
        <label>
          {bottomOnly || p.area === "Lower" ? "Lower text" : "Shirt text"}
          <input
            maxLength={24}
            value={p.text}
            placeholder="Name or short word"
            onChange={(e) => change({ text: e.target.value })}
          />
        </label>
        {bottomOnly ? (
          <small>
            This outfit prints on the bottom. Size and height adjust to fit the
            available fabric.
          </small>
        ) : (
          menu("Print area", p.area || "Shirt", ["Shirt", "Lower"], (area) =>
            change({ area }),
          )
        )}
        <div className="sr-fields">
          {menu(
            "Print placement",
            flat ? "Front" : p.side,
            flat ? ["Front"] : ["Front", "Back", "Both"],
            (side) => change({ side }),
          )}
          {menu(
            "Print color",
            color,
            colors.some((x) => x.id === color)
              ? colors
              : [...colors, { id: color, name: "Custom" }],
            (color) => change({ color }),
          )}
        </div>
        <label className="sr-ink-picker">
          <input
            type="color"
            aria-label="Custom print color"
            title="Pick a color or enter RGB values"
            value={color}
            onChange={(e) => change({ color: e.target.value })}
          />
          <span>
            Custom color{" "}
            <small>
              {color.toUpperCase()} · RGB({rgb})
            </small>
          </span>
        </label>
        <div className="sr-row">
          <small>
            {flat
              ? "The drawn character shows the front only."
              : "Drag the preview to check both sides."}{" "}
            Saved for this character in this role.
          </small>
          <b />
          <button onClick={() => change({ text: "" })}>Clear print</button>
        </div>
        <div className="sr-fields">
          {[
            ["size", "Print size", 50, 200, 100],
            ["height", "Print height", -100, 100, 0],
            ...(!flat ? [["relief", "Ink relief", 0, 100, 55]] : []),
          ].map(([key, title, min, max, start]) => (
            <label key={key}>
              {title} · {p[key] ?? start}
              {key === "size" ? "%" : ""}
              <input
                aria-label={title}
                type="range"
                min={min}
                max={max}
                value={p[key] ?? start}
                onChange={(e) => change({ [key]: +e.target.value })}
              />
              {key === "relief" && (
                <small>
                  Zero looks flat. Higher values make the edges look raised in
                  3D lighting.
                </small>
              )}
            </label>
          ))}
        </div>
      </>
      <BodyEditor {...{ person, d, update }} />
      {person.installed && groupFor({}, person) === "Undefined" && (
        <button
          onClick={() => {
            const cast = { ...d.cast };
            for (const r of ["Boy", "Girl"])
              if (cast[r] === person.id) cast[r] = r.toLowerCase();
            update({
              cast,
              castGroups: { ...d.castGroups, [person.id]: "Undefined" },
            });
            close();
          }}
        >
          Move to Undefined
        </button>
      )}
    </div>
  );
}
