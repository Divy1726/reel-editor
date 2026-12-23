import { BodyEditor } from "./BodyEditor.jsx";
import React from "react";
import { menu } from "./ScriptFields.jsx";
export function ShirtEditor({ person, role, d, update, close }) {
  const key = role + ":" + person.id;
  const p = d.prints?.[key] || { text: "", side: "Front", color: "#ffffff" };
  const change = (fields) =>
    update({ prints: { ...d.prints, [key]: { ...p, ...fields } } });
  const flat = d.look === "Ink" && !person.model;
  return (
    <div className="sr-print">
      <div className="sr-row">
        <strong>{person.name} · Clothing print</strong>
        <b />
        <button type="button" onClick={close}>
          Done editing
        </button>
      </div>
      {person.model && !person.plainShirt ? (
        <p>
          This character has no separate printable shirt. Choose a character
          with a separate top or use a built-in character.
        </p>
      ) : (
        <>
          <label>
            Shirt text
            <input
              maxLength={24}
              value={p.text}
              placeholder="Name or short word"
              onChange={(e) => change({ text: e.target.value })}
            />
          </label>
          <div className="sr-fields">
            {menu(
              "Print placement",
              flat ? "Front" : p.side,
              flat ? ["Front"] : ["Front", "Back", "Both"],
              (side) => change({ side }),
            )}
            {menu(
              "Print color",
              p.color,
              [
                { id: "#ffffff", name: "White" },
                { id: "#111111", name: "Black" },
                { id: "#ff3939", name: "Red" },
                { id: "#ffd342", name: "Gold" },
              ],
              (color) => change({ color }),
            )}
          </div>
          <div className="sr-row">
            <small>
              {flat
                ? "Ink shows the front only."
                : "Drag the preview to check both sides."}{" "}
              Saved for this character in this role.
            </small>
            <b />
            <button onClick={() => change({ text: "" })}>Clear print</button>
          </div>
        </>
      )}
      <BodyEditor {...{ person, d, update }} />
      {person.installed && (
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
