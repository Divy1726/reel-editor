import { starred, castOptions } from "./castChoices.js";
import React from "react";
import { speakerKey, matchingPerson } from "./speakers.js";
import { voicesFor } from "./castRoles.js";
import { menu } from "./ScriptFields.jsx";
import { acquire } from "./catalog.js";
export function Speakers({ d, lines, update, installed, run, favorites }) {
  const roles = new Map(
    lines.filter((l) => l.speakerName).map((l) => [speakerKey(l), l]),
  );
  if (!roles.size) return null;
  return (
    <section className="sr-library-tools">
      <strong>Named speakers</strong>
      <p>
        Each speaker keeps their own voice and character across cuts. Use
        [group: Arlo | Nia | Kian] before a line to show 2–5 named characters
        together. Repeat for each wide shot.
      </p>
      {[...roles].map(([key, line]) => {
        const binding = d.speakers?.[key] || {};
        const match = matchingPerson(d, line);
        const options = new Map(
          castOptions(d, installed, line.who).map((c) => [c.id, c]),
        );
        if (binding.person && options.has(binding.person.id))
          options.set(binding.person.id, binding.person);
        const set = (fields) =>
          update({
            speakers: { ...d.speakers, [key]: { ...binding, ...fields } },
          });
        const label = line.speakerName + " · " + line.who;
        const voices = voicesFor(d, line.who);
        return (
          <div key={key} className="sr-fields">
            {!d.track &&
              menu(
                label + " voice",
                voices.some((v) => v.id === binding.voice)
                  ? binding.voice
                  : "inherit",
                [{ id: "inherit", name: "Use role voice" }, ...voices],
                (v) => set({ voice: v === "inherit" ? null : v }),
              )}
            {line.who !== "Narrator" &&
              d.mode !== "Upload" &&
              menu(
                label + " character",
                binding.person?.id ||
                  (match && !binding.inherit ? "auto" : "inherit"),
                [
                  ...(match
                    ? [{ id: "auto", name: "Auto · " + match.name }]
                    : []),
                  { id: "inherit", name: "Use reel cast" },
                  ...starred(
                    [...options.values()],
                    favorites,
                    binding.person?.id,
                  ),
                ],
                (v) => {
                  const item = options.get(v);
                  if (!item || item.model || !installed.some((x) => x.id === v))
                    return set({ person: item, inherit: v === "inherit" });
                  run("Preparing " + item.name, async (signal) => {
                    const person = await acquire(item);
                    signal.throwIfAborted();
                    set({ person, inherit: false });
                  });
                },
              )}
          </div>
        );
      })}
    </section>
  );
}
