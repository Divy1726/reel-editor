import React, { useEffect, useState, useRef } from "react";
import { choices } from "./story.js";
import {
  personalFiles,
  localFile,
  preferences,
  savePreferences,
  normalizeSample,
  defaults,
} from "./personal.js";

export function PersonalCast({ upload }) {
  const [names, setNames] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    personalFiles().then((files) =>
      setNames(files.filter((f) => f.endsWith(".glb"))),
    );
  }, []);
  if (!names.length) return null;
  return (
    <>
      <label>
        Personal avatars
        <select
          defaultValue=""
          onChange={async (e) => {
            const name = e.target.value;
            e.target.value = "";
            setError("");
            if (name)
              try {
                upload(await localFile(name));
              } catch (err) {
                setError(err.message);
              }
          }}
        >
          <option value="">Choose an installed avatar</option>
          {names.map((n) => (
            <option key={n} value={n}>
              {n.slice(0, -4)}
            </option>
          ))}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

export function PersonalSounds() {
  const [pref, set] = useState(),
    [files, setFiles] = useState([]),
    [cue, choose] = useState("Impact"),
    [q, search] = useState(""),
    [pick, select] = useState(""),
    [offset, page] = useState(0),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const player = useRef(null),
    generation = useRef(0);
  function stop() {
    generation.current++;
    if (player.current) {
      player.current.pause();
      URL.revokeObjectURL(player.current.src);
      player.current = null;
    }
  }
  useEffect(() => {
    personalFiles().then((all) =>
      setFiles(all.filter((f) => !f.endsWith(".glb"))),
    );
    preferences()
      .then(set)
      .catch((e) => fail(e.message));
    return stop;
  }, []);
  async function act(fn) {
    wait(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function save(next) {
    await savePreferences(next);
    set(next);
  }
  function assign(value) {
    return save({ ...pref, picks: { ...pref.picks, [cue]: value } });
  }
  const matches = files.filter((n) =>
    n.toLowerCase().includes(q.toLowerCase()),
  );
  const visible = matches.slice(offset, offset + 100);
  const name = visible.includes(pick) ? pick : visible[0];
  const current =
    pref?.picks[cue] ?? (files.includes(defaults[cue]) ? defaults[cue] : "");
  function listen(item) {
    act(async () => {
      stop();
      const token = generation.current;
      const file = typeof item === "string" ? await localFile(item) : item;
      if (token !== generation.current) return;
      const node = new Audio(URL.createObjectURL(file));
      node.volume = 0.32;
      player.current = node;
      node.onended = () => {
        if (player.current === node) stop();
      };
      await node.play();
    });
  }
  return (
    <details
      className="personal-sounds"
      onToggle={(e) => {
        if (!e.currentTarget.open) stop();
      }}
    >
      <summary>Personal sound library · {files.length} installed</summary>
      {pref && (
        <fieldset
          disabled={busy}
          style={{
            border: 0,
            padding: 0,
            minWidth: 0,
            display: "grid",
            gap: 12,
          }}
        >
          <label>
            <input
              type="checkbox"
              checked={pref.enabled}
              onChange={(e) =>
                act(() => save({ ...pref, enabled: e.target.checked }))
              }
            />{" "}
            Use samples for scene effects
          </label>
          <small>
            Changes save on this PC and apply to future scene previews and
            generations. Existing timelines keep their audio.
          </small>
          <label>
            Scene effect
            <select
              value={cue}
              onChange={(e) => {
                stop();
                choose(e.target.value);
              }}
            >
              {choices.sound.slice(1).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <small style={{ overflowWrap: "anywhere" }}>
            Assigned · {current?.name || current || "Synthesized"}
          </small>
          <div className="sr-row">
            {current && (
              <button onClick={() => listen(current)}>Play assigned</button>
            )}
            <button onClick={() => act(() => assign(""))}>Use synth</button>
            <button onClick={() => act(() => assign(null))}>Reset cue</button>
          </div>
          {files.length > 0 && (
            <>
              <input
                type="search"
                aria-label="Search installed sounds"
                placeholder="Search sounds or packs"
                value={q}
                onChange={(e) => {
                  page(0);
                  search(e.target.value);
                }}
              />
              {name ? (
                <>
                  <select
                    style={{ width: "100%", minWidth: 0 }}
                    aria-label="Installed sound"
                    value={name}
                    onChange={(e) => select(e.target.value)}
                  >
                    {visible.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <div className="sr-row">
                    <button
                      disabled={!offset}
                      onClick={() => page(offset - 100)}
                    >
                      Previous
                    </button>
                    <small>
                      {offset + 1}–{offset + visible.length} of {matches.length}
                    </small>
                    <button
                      disabled={offset + 100 >= matches.length}
                      onClick={() => page(offset + 100)}
                    >
                      Next
                    </button>
                  </div>
                  <div className="sr-row">
                    <button onClick={() => listen(name)}>Preview sample</button>
                    <button
                      onClick={() =>
                        act(async () => {
                          await normalizeSample(await localFile(name));
                          await assign(name);
                        })
                      }
                    >
                      Assign to {cue}
                    </button>
                  </div>
                </>
              ) : (
                <small>No matching samples</small>
              )}
            </>
          )}
          <label>
            Assign your own sound · 12 seconds / 4 MB
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const f = e.target.files[0];
                e.target.value = "";
                if (f) act(async () => assign(await normalizeSample(f)));
              }}
            />
          </label>
        </fieldset>
      )}
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
