import { choices } from "./story.js";
import { partners } from "./worldActions.js";
import React, { useState } from "react";
import {
  Check,
  Globe2,
  ArrowRight,
  Search,
  Trash2,
  Sparkles,
  X,
} from "lucide-react";
import {
  library,
  weatherModes,
  crowdModes,
  worldInfo,
} from "./worldCatalog.js";
import { readWorld } from "./worldAssets.js";
import { menu, UploadFile } from "./ScriptFields.jsx";
import "./world-library.css";

import { drawnSets } from "./pure2d/catalog.js";
import { currentSet } from "./pure2d/selection.js";
const groups = ["All", ...new Set(library.map((w) => w.group))];
const imageUrl = (name) =>
  "/worlds/thumbs/" + name.toLowerCase().replaceAll(" ", "-") + ".webp";
export const worldName = (d, id) =>
  (id === d.world && currentSet(d)?.[1]) ||
  d.environments.find((w) => w.id === id)?.name ||
  id;
export function WorldLink({ d, open }) {
  return (
    <button className="wl-link" onClick={open}>
      {worldInfo(d.world) ? (
        <img src={imageUrl(d.world)} alt="" />
      ) : (
        <Globe2 size={18} />
      )}
      <span>World Library</span>
      <small>
        {d.world === "Auto" ? "Auto · Follow script" : worldName(d, d.world)}
      </small>
      <ArrowRight size={15} />
    </button>
  );
}

export function WorldLibrary({
  d,
  update,
  run,
  go,
  trial,
  changeTrial,
  scene,
}) {
  const [copied, setCopied] = useState("");
  const tag =
    "[scene: " +
    [
      scene.actor,
      worldInfo(d.world)?.name,
      currentSet(d) && "Set: " + d.drawnSet,
      scene.action,
      scene.lens,
      d.worldTime === "Auto" ? null : d.worldTime,
      d.crowd === "Auto"
        ? null
        : {
            Off: "No crowd",
            Party: "Party crowd",
            Busy: "Busy crowd",
            Light: "Light crowd",
          }[d.crowd],
      d.weather === "Auto"
        ? null
        : d.weather === "Clear"
          ? "Clear weather"
          : d.weather,
    ]
      .filter(Boolean)
      .join(" | ") +
    "]";

  const [filter, setFilter] = useState("All"),
    [query, setQuery] = useState("");
  const id = d.world,
    active = d.environments.find((item) => item.id === id);
  const updateItem = (fields) =>
    update({
      environments: d.environments.map((w) =>
        w === active ? { ...w, ...fields } : w,
      ),
    });
  const match = (terms) =>
    terms.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const results = library.filter(
    (item) => (filter === "All" || filter === item.group) && match(item.terms),
  );
  const imported = d.environments.filter((w) => match([w.name]));
  const choose = (world) => update({ world, drawnSet: null });
  const illustrated = d.look === "M2D";
  const sets =
    illustrated && (filter === "M2D" || filter === "All")
      ? drawnSets.filter((row) => match(row))
      : [];
  const drawn = currentSet(d);
  return (
    <>
      <div className="sr-row">
        <h2>World Library</h2>
        <b />
        <button onClick={() => go("Create")}>
          Back to Create <ArrowRight size={14} />
        </button>
      </div>
      <p>
        Auto follows the story. Pick one set to keep it throughout the opening.
        Scene directions can still change individual shots.
      </p>
      <div className="wl-current">
        <button aria-pressed={id === "Auto"} onClick={() => choose("Auto")}>
          <Sparkles size={15} />
          Auto
        </button>
        <strong>{id === "Auto" ? "Follow script" : worldName(d, id)}</strong>
        <UploadFile
          title="Import GLB"
          accept=".glb"
          onFile={(file) =>
            run("Checking the set", async () => {
              const item = {
                ...(await readWorld(file)),
                id: "custom-" + crypto.randomUUID(),
              };
              update({
                world: item.id,
                drawnSet: null,
                environments: [...d.environments, item],
              });
              setFilter("All");
              setQuery("");
            })
          }
        />
      </div>
      {active && (
        <>
          <div className="sr-fields">
            <label>
              Backdrop scale · {active.scale.toFixed(1)}×
              <input
                type="range"
                min=".3"
                max="2"
                step=".1"
                value={active.scale}
                onChange={(e) => updateItem({ scale: +e.target.value })}
              />
            </label>
            <label>
              Rotation · {active.turn}°
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={active.turn}
                onChange={(e) => updateItem({ turn: +e.target.value })}
              />
            </label>
          </div>
          {active.walkable && (
            <label className="sr-check">
              <input
                type="checkbox"
                checked={!active.backdropOnly}
                onChange={(e) =>
                  updateItem({ backdropOnly: !e.target.checked })
                }
              />{" "}
              Follow imported floor and path
            </label>
          )}
          <button
            disabled={d.shots.some((s) => s.place === id)}
            onClick={() => {
              if (
                window.confirm("Remove this local backdrop from the library?")
              )
                update({
                  world: "Auto",
                  environments: d.environments.filter((w) => w.id !== id),
                });
            }}
          >
            <Trash2 size={14} />
            Remove backdrop
          </button>
          {d.shots.some((s) => s.place === id) && (
            <small>
              {" "}
              Change the shots using this backdrop before removing it.
            </small>
          )}
        </>
      )}
      <div className="wl-settings">
        {menu("Crowd", d.crowd, crowdModes, (crowd) => update({ crowd }))}
        {menu("Weather", d.weather, weatherModes, (weather) =>
          update({ weather }),
        )}
        {menu(
          "Lighting",
          d.worldTime,
          ["Auto", "Day", "Warm", "Night", "Dramatic"],
          (worldTime) => update({ worldTime }),
        )}
      </div>
      <label className="sr-check">
        <input
          type="checkbox"
          checked={d.ambience}
          onChange={(e) => update({ ambience: e.target.checked })}
        />
        Location sounds{" "}
        {d.ambience && !d.sfx && (
          <small>Enable sound effects in Settings</small>
        )}
      </label>
      {d.mode === "Upload" && (
        <p className="sr-notice">
          An uploaded opening is selected. Switch to a generated opening in
          Create to use these sets.
        </p>
      )}
      <details
        className="wl-trial"
        onToggle={(e) => {
          if (!e.currentTarget.open)
            changeTrial({ actor: "Auto", action: "Auto", lens: "Wide" });
        }}
      >
        <summary>Try an action</summary>
        <div className="wl-settings">
          {partners.includes(scene.action) ? (
            <label>
              Preview cast
              <select disabled aria-label="Preview cast">
                <option>Both</option>
              </select>
            </label>
          ) : (
            menu(
              "Preview cast",
              trial.actor,
              ["Auto", ...choices.actor],
              (actor) => changeTrial({ actor }),
            )
          )}
          {menu(
            "Preview action",
            trial.action,
            ["Auto", ...choices.action],
            (action) => changeTrial({ action }),
          )}
          {menu(
            "Preview camera",
            trial.lens,
            choices.lens.filter((x) => x !== "Reveal"),
            (lens) => changeTrial({ lens }),
          )}
        </div>
        <p>
          Preview only. Paste this tag before a spoken line to direct that shot.
        </p>
        <div className="sr-row">
          <input
            aria-label="Scene tag"
            readOnly
            onFocus={(e) => e.target.select()}
            value={tag}
          />
          <button
            onClick={async (e) => {
              const input = e.currentTarget.previousElementSibling;
              try {
                await navigator.clipboard.writeText(tag);
                setCopied(tag);
              } catch {
                input.focus();
                input.select();
              }
            }}
          >
            {copied === tag ? "Copied" : "Copy tag"}
          </button>
        </div>
      </details>
      {illustrated && (
        <label>
          Illustrated set
          <select
            aria-label="Illustrated set"
            value={drawn?.[0] || ""}
            onChange={(event) => {
              const row = drawnSets.find((x) => x[0] === event.target.value);
              if (row) update({ world: row[2], drawnSet: row[0] });
              else choose("Auto");
            }}
          >
            <option value="">Auto · Follow script</option>
            {[...new Set(drawnSets.map((x) => x[3]))].map((group) => (
              <optgroup label={group} key={group}>
                {drawnSets
                  .filter((row) => row[3] === group)
                  .map(([id, name]) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      <div className="wl-search">
        <Search size={16} />
        <input
          aria-label="Search locations"
          placeholder={
            "Search " + library.length + " sets · beach, club, airport…"
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setFilter("All");
          }}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => setQuery("")}>
            <X size={14} />
          </button>
        )}
      </div>
      {imported.length > 0 && (
        <div className="wl-groups">
          {imported.map((w) => (
            <button
              key={w.id}
              aria-pressed={id === w.id}
              onClick={() => choose(w.id)}
            >
              {w.name}
            </button>
          ))}
        </div>
      )}
      <div className="wl-groups">
        {(illustrated ? ["All", "M2D", ...groups.slice(1)] : groups).map(
          (group) => (
            <button
              key={group}
              aria-pressed={group === filter}
              onClick={() => {
                setFilter(group);
                setQuery("");
              }}
            >
              {group}
            </button>
          ),
        )}
      </div>
      {illustrated && (filter === "M2D" || query.trim()) && (
        <div className="wl-grid">
          {sets.map(([key, name, world]) => (
            <button
              key={key}
              aria-pressed={drawn?.[0] === key}
              onClick={() => update({ world, drawnSet: key })}
            >
              <img loading="lazy" alt="" src={"/worlds/m2d/" + key + ".webp"} />
              <span>{name}</span>
              {drawn?.[0] === key && <Check size={19} />}
            </button>
          ))}
        </div>
      )}
      <div className="wl-grid">
        {results.map((w) => (
          <button
            key={w.name}
            aria-pressed={!drawn && id === w.name}
            onClick={() => choose(w.name)}
            title={w.name + " · " + w.ambience}
          >
            <img src={imageUrl(w.name)} alt="" loading="lazy" />
            <span>{w.name}</span>
            {id === w.name && <Check size={19} />}
          </button>
        ))}
      </div>
      {!results.length &&
        !imported.length &&
        (!sets.length || (!query.trim() && filter !== "M2D")) && (
          <p>
            No matching locations. Try a different search or import a backdrop.
          </p>
        )}
      <p>
        Custom backdrops stay on this PC. Use a self-contained GLB up to 32 MB.
        Faces, objects and moving parts inside the backdrop stay fixed.
      </p>
    </>
  );
}
