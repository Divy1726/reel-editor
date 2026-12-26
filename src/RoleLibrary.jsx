import { stageTwoPlates } from "./pure2d/stageTwoPlates.js";
import { characterLooks } from "./characterLooks.js";
import React, { useState } from "react";
import {
  AudioLines,
  Check,
  ChevronDown,
  Download,
  Mic,
  Play,
  Plus,
  Square,
  Star,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { collection, politicalCast } from "./politicalCast.js";
import { id } from "./model.js";
import { CastShelf } from "./CastShelf.jsx";
import { characterFile, readCharacter } from "./characters.js";
import { RecordingInput } from "./VoiceRecorder.jsx";
import { speak, pronounce } from "./narration.js";
import {
  castRoles,
  speakerRoles,
  turbo,
  changeRoles,
  voicesFor,
  charactersFor,
} from "./castRoles.js";
import { UploadFile } from "./ScriptFields.jsx";

function saveFile(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

function RoleEditor({ item, roles, onSave }) {
  const [chosen, set] = useState(item.roles);
  return (
    <div className="sr-members">
      <strong>Show in</strong>
      {roles.map((role) => (
        <label key={role} className="sr-check">
          <input
            type="checkbox"
            checked={chosen.includes(role)}
            onChange={(e) =>
              set(
                e.target.checked
                  ? [...chosen, role]
                  : chosen.filter((r) => r !== role),
              )
            }
          />
          {role}
        </label>
      ))}
      <button
        disabled={
          !chosen.length ||
          roles.every((r) => chosen.includes(r) === item.roles.includes(r))
        }
        onClick={() => onSave(chosen)}
      >
        Save roles
      </button>
    </div>
  );
}


export function RoleLibrary({
  favorites,
  toggleStar,
  d,
  update,
  role,
  changeRole,
  voice,
  adding,
  toggle,
  run,
  play,
  stop,
  settings,
  installed,
  selectActor,
  refresh,
}) {
  const [name, setName] = useState("");
  const card = (item) =>
    item.stageTwo ? stageTwoPlates[item.id]?.src || "/" + item.card :
    d.look === "Toon" || d.look === "M2D" || d.look === "Facet"
      ? "/cast/" + d.look + "/" + item.id + ".webp"
      : item.thumbnail || "/cast/" + item.id + ".webp";
  const kind = voice ? "voices" : "people";
  const noun = voice ? "voice" : "character";
  const roles = voice ? speakerRoles : castRoles;
  const itemsFor = voice ? voicesFor : charactersFor;
  const options = itemsFor(d, role);
  // Legacy GLB imports have no card portrait. Keep their original IDs and
  // edits accessible without duplicating the installed portrait shelf.
  const directImports = voice
    ? []
    : options.filter(
        (x) =>
          d.people.includes(x) &&
          (x.model || !x.jacket) &&
          (!x.installed || !installed.some((a) => a.id === x.id)),
      );
  const assignments = voice ? d.map : d.cast;
  const current = options.find((x) => x.id === assignments[role]);
  const imported = current && !current.installed && d[kind].includes(current);
  const unassigned = d[kind].filter((x) => !x.roles.length);
  const updatedItem = (fields) => ({
    [kind]: d[kind].map((x) => (x === current ? { ...x, ...fields } : x)),
  });
  function choose(value) {
    stop();
    if (!voice) return selectActor(role, value);
    update({ map: { ...d.map, [role]: value } });
  }
  function upload(file, replace = false) {
    run(voice ? "Checking audio" : "Checking character rig", async (signal) => {
      const data = voice
        ? { pcm: file.pcm, duration: file.duration, version: id() }
        : await readCharacter(file);
      signal.throwIfAborted();
      if (replace) {
        if (voice) update(updatedItem(data));
        else
          update({
            people: d.people.map((x) =>
              x === current ? { ...data, id: x.id, roles: x.roles } : x,
            ),
          });
        return;
      }
      const item = { ...data, id: id(), roles: [role] };
      if (voice) item.name = name.trim() || file.name.replace(/\.\w+$/, "");
      const key = voice ? "map" : "cast";
      update({
        [kind]: [...d[kind], item],
        [key]: { ...assignments, [role]: item.id },
      });
      setName("");
      toggle(false);
    });
  }
  function remove(item) {
    if (
      !confirm(
        'Delete "' +
          item.name +
          '" from this library? Existing renders will stay in your projects.',
      )
    )
      return;
    stop();
    update(changeRoles(d, kind, item.id, null));
  }
  return (
    <>
      <div className="sr-library-title">
        <h2>{voice ? "Voices" : "Characters"}</h2>
        {!voice && (
          <div className="sr-look-switch" role="group" aria-label="Character style">
            {characterLooks.map(({ id, label, name }) => (
              <button
                key={id}
                type="button"
                title={name}
                aria-pressed={d.look === id || (id === "Toon" && d.look === "Ink")}
                onClick={() => {
                  if (d.look !== id) update({ look: id });
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <button
          className={adding ? "" : "sr-new"}
          onClick={() => {
            stop();
            setName("");
            toggle(!adding);
          }}
        >
          {adding ? <X size={15} /> : <Plus size={16} />}
          {adding ? "Cancel" : "New " + noun}
        </button>
      </div>
      <p>
        {adding
          ? "Choose a role for the new " + noun + "."
          : voice && role !== "Narrator" && options.length > 1
            ? "Star a voice to make it available in Narrator."
            : "Choose a role, then select a " + noun + " to use in your reel."}
      </p>
      <div
        className="sr-roles"
        role="group"
        aria-label={voice ? "Voice role" : "Character role"}
      >
        {roles.map((r) => (
          <button
            key={r}
            aria-label={r}
            aria-pressed={r === role}
            onClick={() => changeRole(r)}
          >
            {r}
            <small>
              {itemsFor(d, r).find((i) => i.id === assignments[r])?.name ||
                "Select " + noun}
            </small>
          </button>
        ))}
      </div>
      {voice && d.track && (
        <div className="sr-recording">
          This reel uses your uploaded recording.
          <button onClick={settings}>Manage recording</button>
        </div>
      )}
      {adding ? (
        <section className="sr-import">
          <h3>
            New {noun} for {role}
          </h3>
          {voice ? (
            <>
              <p>
                Use 6–60 seconds of clear English speech from one person,
                without music.
              </p>
              <label>
                Voice name <small>Optional</small>
                <input
                  placeholder="Use recording name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <RecordingInput stop={stop} onFile={upload} />
            </>
          ) : (
            <>
              <p>
                Use a ReelForge JSON, VRM 1.0 avatar, rigged GLB with head and
                hips, or a ZIP with character.json and model.glb. Imported
                models use their own animation clips and facial shapes.
              </p>

              <UploadFile
                title="Import character"
                accept=".json,.zip,.glb,.vrm"
                onFile={upload}
              />
            </>
          )}
        </section>
      ) : (
        <>
          <div
            className={voice ? "sr-voice-list" : "sr-cast-grid"}
            role="group"
            aria-label={role + (voice ? " voices" : " characters")}
          >
            {options
              .filter((x) => !politicalCast.includes(x))
              .filter(
                (x) =>
                  voice ||
                  (!directImports.includes(x) &&
                    (!x.installed || !installed.some((a) => a.id === x.id))),
              )
              .map((item) => {
                const button = (
                  <button
                    key={item.id}
                    className="sr-choice"
                    aria-pressed={item === current}
                    aria-label={item.name}
                    onClick={() => choose(item.id)}
                  >
                    {voice ? (
                      <span className="sr-sound-icon">
                        {item === turbo ? (
                          <Mic size={19} />
                        ) : (
                          <AudioLines size={20} />
                        )}
                      </span>
                    ) : d.people.includes(item) ? (
                      <span
                        className="sr-custom-face"
                        style={{ backgroundColor: item.jacket }}
                      >
                        <UserRound size={32} />
                      </span>
                    ) : (
                      <img className={item.stageTwo ? "stage-card" : undefined} src={card(item)} alt="" />
                    )}
                    <span className="sr-choice-label">
                      {item.name || "Untitled"}
                      {item.stageTwo && <small title="Front artwork with articulated movement. Side and back views are approximate.">{item.show} · Front rig</small>}
                      {voice && (
                        <small>
                          {item === turbo
                            ? "Built-in · English"
                            : item.duration.toFixed(1) + "s sample"}
                        </small>
                      )}
                    </span>
                    {item === current && (
                      <span className="sr-tick">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
                if (voice) {
                  if (item === turbo || role === "Narrator") return button;
                  const shared = item.roles.includes("Narrator");
                  const active = d.map.Narrator === item.id;
                  const hint = !shared
                    ? "Show in Narrator"
                    : active
                      ? "Remove from Narrator and switch narration to Turbo original"
                      : "Remove from Narrator";
                  return (
                    <div className="sr-voice-row" key={item.id}>
                      {button}
                      <button
                        type="button"
                        className="sr-voice-star"
                        aria-label={"Share " + item.name + " with Narrator"}
                        aria-pressed={shared}
                        title={hint}
                        onClick={() => {
                          const next = shared
                            ? item.roles.filter((r) => r !== "Narrator")
                            : [...item.roles, "Narrator"];
                          update(changeRoles(d, "voices", item.id, next));
                        }}
                      >
                        <Star size={18} fill={shared ? "currentColor" : "none"} />
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="cast-tile" key={item.id}>
                    {button}
                    <button
                      className="cast-star"
                      aria-label={"Favorite " + item.name}
                      aria-pressed={favorites.includes(item.id)}
                      onClick={() => toggleStar(item.id)}
                    >
                      {favorites.includes(item.id) ? "★" : "☆"}
                    </button>
                  </div>
                );
              })}
          </div>
          {directImports.length > 0 && (
            <details>
              <summary>Saved imports</summary>
              <label>
                Imported character
                <select
                  aria-label="Imported character"
                  value={directImports.includes(current) ? current.id : ""}
                  onChange={(event) => choose(event.target.value)}
                >
                  <option value="" disabled>
                    Choose an imported character
                  </option>
                  {directImports.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </details>
          )}
          {!voice && (
            <CastShelf
              {...{ favorites, toggleStar }}
              run={run}
              look={d.look}
              items={installed}
              choose={choose}
              role={role}
              current={assignments[role]}
              refresh={refresh}
            />
          )}
          {!current && (
            <p>
              Choose a {noun} for {role}. Your previous selection is still in
              use.
            </p>
          )}
          {current && !voice && (
            <label>
              Voice for {current.name}
              <select
                aria-label="Default voice"
                value={d.linked[current.id] || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  update({
                    linked: { ...d.linked, [current.id]: value },
                    ...(value ? { map: { ...d.map, [role]: value } } : {}),
                  });
                }}
              >
                <option value="">Use {role} voice</option>
                {voicesFor(d, role).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {current && (!voice || imported) && (
            <details className="sr-library-tools" key={current.id}>
              <summary>
                {voice ? "Edit voice" : "Character options"}
                <ChevronDown size={15} />
              </summary>
              {imported && (
                <>
                  <label>
                    {voice ? "Profile name" : "Character name"}
                    <input
                      value={current.name}
                      onChange={(e) =>
                        update(updatedItem({ name: e.target.value }))
                      }
                    />
                  </label>
                  {!voice && !current.model && (
                    <div className="sr-row">
                      {["skin", "hair", "jacket", "shirt"].map((k) => (
                        <label key={k}>
                          {k[0].toUpperCase() + k.slice(1)}
                          <input
                            type="color"
                            value={current[k]}
                            onChange={(e) =>
                              update(updatedItem({ [k]: e.target.value }))
                            }
                          />
                        </label>
                      ))}
                    </div>
                  )}
                  <RoleEditor
                    key={current.roles.join("|")}
                    item={current}
                    roles={roles}
                    onSave={(chosen) => {
                      stop();
                      update(changeRoles(d, kind, current.id, chosen));
                      if (!chosen.includes(role)) changeRole(chosen[0]);
                    }}
                  />
                  {voice && (
                    <RecordingInput
                      stop={stop}
                      replace
                      onFile={(file) => upload(file, true)}
                    />
                  )}
                </>
              )}
              <div className="sr-row">
                {!voice && !current.installed && (
                  <button
                    onClick={() =>
                      saveFile(
                        characterFile(current),
                        current.name + (current.model ? ".zip" : ".json"),
                      )
                    }
                  >
                    <Download size={15} />
                    Export character
                  </button>
                )}
                {imported && !voice && (
                  <UploadFile
                    title="Replace character"
                    accept=".json,.zip,.glb,.vrm"
                    onFile={(file) => upload(file, true)}
                  />
                )}
                {imported && (
                  <button className="sr-delete" onClick={() => remove(current)}>
                    <Trash2 size={14} />
                    Delete
                  </button>
                )}
              </div>
            </details>
          )}
          {unassigned.length > 0 && (
            <details className="sr-library-tools">
              <summary>
                Unassigned {voice ? "voices" : "characters"} (
                {unassigned.length})<ChevronDown size={15} />
              </summary>
              {unassigned.map((item) => (
                <div className="sr-row" key={item.id}>
                  <span className="truncate">{item.name}</span>
                  <b />
                  {voice && (
                    <button onClick={() => play(item.pcm)}>
                      <Play size={13} />
                      Sample
                    </button>
                  )}
                  <button
                    onClick={() => {
                      stop();
                      update({
                        ...changeRoles(d, kind, item.id, [role]),
                        [voice ? "map" : "cast"]: {
                          ...assignments,
                          [role]: item.id,
                        },
                      });
                    }}
                  >
                    Assign to {role}
                  </button>
                </div>
              ))}
            </details>
          )}
          {!voice && role === "Boy" && (
            <details className="sr-library-tools">
              <summary>
                {collection}
                <ChevronDown size={15} />
              </summary>
              <div
                role="group"
                aria-label={collection}
                className="sr-cast-grid sr-portraits"
              >
                {politicalCast.map((x) => (
                  <div key={x.id} className="cast-tile">
                    <button
                      type="button"
                      className="sr-choice"
                      aria-label={x.name}
                      aria-pressed={current === x}
                      onClick={() => choose(x.id)}
                    >
                      <img loading="lazy" alt="" src={card(x)} />
                      <span className="sr-choice-label">
                        {x.name}
                        <small>{x.country}</small>
                      </span>
                    </button>
                    <button
                      className="cast-star"
                      aria-label={"Favorite " + x.name}
                      aria-pressed={favorites.includes(x.id)}
                      onClick={() => toggleStar(x.id)}
                    >
                      {favorites.includes(x.id) ? "★" : "☆"}
                    </button>
                  </div>
                ))}
              </div>
              {current?.portrait && (
                <small>{current.notes} · Six outfits</small>
              )}
            </details>
          )}
        </>
      )}
    </>
  );
}

function Waveform({ pcm }) {
  const bars = React.useMemo(() => {
    if (!pcm) return null;
    const count = 72,
      step = pcm.length / count;
    return Array.from({ length: count }, (_, i) => {
      let peak = 0;
      for (
        let n = Math.floor(i * step);
        n < (i + 1) * step && n < pcm.length;
        n += 5
      )
        peak = Math.max(peak, Math.abs(pcm[n]) / 32768);
      const height = Math.max(2, Math.sqrt(peak) * 64);
      return (
        <rect
          key={i}
          x={i * 5}
          width="2.7"
          y={(68 - height) / 2}
          height={height}
          rx="1.35"
        />
      );
    });
  }, [pcm]);
  return bars ? (
    <svg
      className="sr-wave"
      viewBox="0 0 360 68"
      aria-hidden="true"
      fill="currentColor"
    >
      {bars}
    </svg>
  ) : (
    <AudioLines className="sr-voice-symbol" size={70} strokeWidth={1.6} />
  );
}
export function VoicePreview({
  d,
  role,
  run,
  play,
  stop,
  playback,
  sample,
  setSample,
  speech,
  busy,
  settings,
}) {
  const v = voicesFor(d, role).find((x) => x.id === d.map[role]) || turbo;
  return (
    <div className="sr-preview sr-voice-preview">
      <div className="sr-row">
        <strong>Voice preview</strong>
        <b />
        <span>Chatterbox Turbo · English</span>
      </div>
      <div className="sr-audition">
        <Waveform pcm={v.pcm} />
        <small>{role}</small>
        <h2>{v.name || "Untitled"}</h2>
        {v === turbo && (
          <p>
            Turbo original is the shared built-in voice. Add a recording for a
            distinct voice.
          </p>
        )}
        <label>
          Test line
          <textarea
            rows={2}
            maxLength={175}
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            disabled={busy}
          />
        </label>
        <div className="sr-row">
          {playback ? (
            <button className="sr-primary" onClick={stop}>
              <Square size={14} />
              Stop playback
            </button>
          ) : (
            <>
              {v.pcm && (
                <button disabled={busy} onClick={() => play(v.pcm)}>
                  <Play size={14} />
                  Play sample
                </button>
              )}
              <button
                className="sr-primary"
                disabled={busy || !speech || !sample.trim()}
                onClick={() =>
                  run("Generating English preview", async (signal) => {
                    const [pcm] = await speak(
                      [
                        {
                          voice: v.id,
                          text: pronounce(sample, d.dictionary),
                          speed: d.speed,
                        },
                      ],
                      d.voices,
                      signal,
                      settings,
                    );
                    signal.throwIfAborted();
                    await play(pcm);
                  })
                }
              >
                <AudioLines size={16} />
                Test voice
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
