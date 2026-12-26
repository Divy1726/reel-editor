import {beatChoices,readBeat} from "./performance/lineBeat.js";
import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  Play,
  Square,
  Flag,
  Mic,
  RefreshCw,
  Check,
  Film,
  WandSparkles,
  LoaderCircle,
} from "lucide-react";
import { audio } from "./media.js";
import { choices } from "./story.js";
import { speechGroups } from "./speechGroups.js";
import { menu, UploadFile } from "./ScriptFields.jsx";
import { voicesFor } from "./castRoles.js";
import { HandMenu, ActingMenu, DirectionMenu } from "./CastBench.jsx";
import { changeDirection, expandShots } from "./productionPlan.js";
import { resolveShot } from "./shotRecipe.js";
import { inspectClip, checkLength } from "./clipSource.js";
import { wardrobePlan } from "./wardrobe.js";
import { crowdModes, weatherModes } from "./worldCatalog.js";

const time = (t) => t.toFixed(2) + "s";
function usePlayer(pcm) {
  const node = useRef(null),
    token = useRef(0);
  const [playback, set] = useState(0);
  const stop = () => {
    token.current++;
    if (node.current) {
      node.current.onended = null;
      node.current.stop();
      node.current.disconnect();
      node.current = null;
    }
    set(0);
  };
  useEffect(() => () => stop(), [pcm]);
  async function play(from, to) {
    stop();
    const serial = token.current;
    await audio.resume();
    if (serial !== token.current) return;
    const part = pcm.subarray(Math.floor(from * 24000), Math.ceil(to * 24000));
    if (!part.length) return;
    const source = audio.createBufferSource();
    const buffer = audio.createBuffer(1, part.length, 24000);
    buffer.copyToChannel(
      Float32Array.from(part, (n) => n / 32768),
      0,
    );
    source.buffer = buffer;
    source.connect(audio.destination);
    node.current = source;
    source.onended = () => {
      if (node.current === source) stop();
    };
    const start = audio.currentTime;
    set(start - from);
    source.start(start);
  }
  return { playback, play, stop };
}
function Wave({
  pcm,
  start,
  end,
  player,
  from = start,
  to = end,
  choose,
  position,
}) {
  const ref = useRef();
  const [cursor, set] = useState(from);
  useEffect(() => {
    let frame;
    function tick() {
      if (!player.playback) {
        set(from);
        return;
      }
      set(audio.currentTime - player.playback);
      frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [player.playback, from]);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.clearRect(0, 0, 900, 84);
    ctx.fillStyle = "#b9b8c4";
    const step = ((end - start) * 24000) / 180;
    for (let i = 0; i < 180; i++) {
      let value = 0;
      for (
        let j = Math.floor(start * 24000 + i * step);
        j < start * 24000 + (i + 1) * step;
        j += Math.max(1, Math.floor(step / 80))
      )
        value = Math.max(value, Math.abs(pcm[j] || 0));
      const h = Math.min(80, 3 + value / 340);
      ctx.fillRect(i * 5, 42 - h / 2, 3, h);
    }
  }, [pcm, start, end]);
  const per = (n) =>
    Math.max(0, Math.min(100, (100 * (n - start)) / (end - start))) + "%";
  return (
    <div
      className="pr-wave"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const t = start + ((e.clientX - box.left) / box.width) * (end - start);
        choose?.(t);
        if (!choose) player.play(t, end);
      }}
    >
      <canvas ref={ref} width="900" height="84" />
      <div style={{ left: per(from), right: per(start + end - to) }} />
      <i style={{ left: per(position ?? cursor) }} />
    </div>
  );
}
function List({ items, index, select, flags, toggle }) {
  return (
    <div className="pr-list">
      {items.map((s, i) => (
        <div key={i} className={i === index ? "pr-selected" : ""}>
          <button
            onClick={() => select(i)}
            aria-label={"Select " + s.type + " " + (i + 1)}
          >
            <small>
              {i + 1} · {s.title} · {time(s.start)} – {time(s.end)}
            </small>
            <strong>{s.text}</strong>
            {s.warning && <small className="pr-red">{s.warning}</small>}
          </button>
          <button
            title="Flag for review"
            aria-label={"Flag " + s.type + " " + (i + 1)}
            aria-pressed={!!flags[i]}
            onClick={() => toggle({ ...flags, [i]: !flags[i] })}
          >
            <Flag size={15} fill={flags[i] ? "currentColor" : "none"} />
          </button>
        </div>
      ))}
    </div>
  );
}
function Waiting({ title }) {
  return (
    <div className="pr-center pr-box">
      <LoaderCircle size={24} className="rs-spin" />
      <strong>{title}</strong>
      <small>Ready items will appear here automatically.</small>
    </div>
  );
}
export function VoiceReview({
  draft,
  story,
  record,
  partial,
  retake,
  flags,
  toggle,
}) {
  const r = record || partial?.r;
  const [index, setIndex] = useState(0),
    [changes, set] = useState({});
  const player = usePlayer(r?.pcm);
  const groups = useMemo(
    () =>
      draft.track
        ? story.lines.map((l, i) => ({ ...l, first: i, last: i }))
        : speechGroups(story.lines),
    [story, draft.track],
  );
  if (!r) return <Waiting title="Preparing the first takes" />;
  const items = groups
    .slice(0, record ? groups.length : partial.count)
    .map((g, i) => ({
      type: "take",
      title: g.who,
      text: g.text,
      start: r.starts[record ? g.first : i],
      end: r.ends[record ? g.last : i],
      warning: r.speechReview?.some((n) => n > g.first && n <= g.last)
        ? "Check pronunciation"
        : "",
    }));
  const g = groups[index],
    s = items[index];
  const reading = changes[index] ||
    draft.readings?.[g.first] || {
      text: g.text,
      who: g.who,
      parts: g.pieces.map((p) => p.text),
    };
  const change = (fields) =>
    set({ ...changes, [index]: { ...reading, ...fields } });
  const playing = !!player.playback;
  const marker = flags[index]?.at;
  const point = marker == null ? null : s.start + marker * (s.end - s.start);
  function markAt(t) {
    const i = items.findIndex((item) => t >= item.start && t < item.end);
    if (i < 0) return;
    const target = items[i];
    toggle({
      ...flags,
      [i]: { at: (t - target.start) / (target.end - target.start) },
    });
    setIndex(i);
  }
  return (
    <div className="pr-pair">
      <div className="pr-stack">
        <div className="sr-row">
          <Mic size={16} />
          <strong>
            {items.length} / {groups.length} takes
          </strong>
          <b />
          <button
            onClick={() =>
              playing ? player.stop() : player.play(0, r.duration)
            }
          >
            {playing ? <Square size={13} /> : <Play size={13} />}
            {playing ? "Stop" : "Play all"}
          </button>
        </div>
        <List
          {...{ items, index, flags, toggle }}
          select={(i) => {
            player.stop();
            setIndex(i);
          }}
        />
      </div>
      <div className="pr-inspector">
        <div className="pr-eyebrow">
          TAKE {index + 1} · {g.who} · {time(s.start)} – {time(s.end)}
        </div>
        <h2>{s.text}</h2>
        <Wave
          pcm={r.pcm}
          start={s.start}
          end={s.end}
          player={player}
          position={playing ? null : point}
          choose={(t) => {
            markAt(t);
            player.play(t, s.end);
          }}
        />
        <div className="sr-row">
          <button
            onClick={() =>
              playing ? player.stop() : player.play(s.start, s.end)
            }
          >
            {playing ? <Square size={13} /> : <Play size={13} />}
            {playing ? "Stop playback" : "Play take"}
          </button>
          <small>
            {record
              ? "Click the waveform to mark a word."
              : "First pass · checking speech"}
          </small>
        </div>
        {point != null && (
          <button
            onClick={() => player.play(Math.max(s.start, point - 0.15), s.end)}
          >
            <Flag size={14} />
            Replay from {time(point)}
          </button>
        )}
        {draft.track ? (
          <p>
            Using your uploaded narration. Replace it in Settings to change the
            recording.
          </p>
        ) : (
          <>
            {menu(
              "Voice for this take",
              reading.voice || draft.map[g.who],
              voicesFor(draft, g.who),
              (voice) => change({ voice }),
            )}
            {reading.parts.map((part, i) => (
              <label key={i}>
                Spoken pronunciation {reading.parts.length > 1 ? i + 1 : ""}
                <input
                  aria-label={"Spoken pronunciation " + (i + 1)}
                  value={part}
                  onChange={(e) =>
                    change({
                      parts: reading.parts.map((p, j) =>
                        j === i ? e.target.value : p,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <small>
              Captions keep the original script.{" "}
              {g.first !== g.last
                ? "Lines " +
                  (g.first + 1) +
                  "–" +
                  (g.last + 1) +
                  " share this take. "
                : ""}
              Timing and lip sync follow the new recording.
            </small>
            <div className="pr-actions">
              <button disabled={!record} onClick={() => retake("all")}>
                <RefreshCw size={14} />
                Regenerate all voices
              </button>
              <button
                className="sr-primary"
                disabled={!record || reading.parts.some((v) => !v.trim())}
                onClick={() => retake(g.first, reading)}
              >
                Regenerate take
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function MotionReview({
  flags,
  toggle,
  draft,
  cast,
  shots,
  record,
  Player,
  View,
  edit,
  redirect,
}) {
  const [index, select] = useState(0);
  if (draft.mode === "Upload")
    return (
      <div className="sr-view pr-upload">
        <Player file={draft.upload} />
      </div>
    );
  if (!shots.length) return <Waiting title="Directing the opening" />;
  const items = shots.map((s) => ({
    ...s,
    type: "shot",
    title: s.actor + " · " + s.action,
    warning: s.locked
      ? "Locked"
      : s.regions?.length
        ? "Edited"
        : s.checks?.join(" · "),
  }));
  return (
    <div className="pr-motion">
      <div className="pr-stack">
        <div className="sr-row">
          <Film size={16} />
          <strong>Opening shots</strong>
          <b />
          <small>{time(shots.at(-1).end)}</small>
        </div>
        <List {...{ items, index, flags, toggle, select }} />
      </div>
      <ShotDetail
        key={index}
        {...{ draft, cast, shots, index, record, View, edit, redirect }}
      />
    </div>
  );
}

function ShotDetail({
  draft,
  cast,
  shots,
  index,
  record,
  View,
  edit,
  redirect,
}) {
  const shot = shots[index],
    { start, end } = shot;
  const [from, setFrom] = useState(start),
    [to, setTo] = useState(end),
    [seek, setSeek] = useState(null);
  const [patch, change] = useState({}),
    [note, write] = useState(""),
    [error, fail] = useState(""),
    [thinking, wait] = useState(false);
  const ctrl = useRef();
  useEffect(() => () => ctrl.current?.abort(), []);
  const player = usePlayer(record.pcm);
  const pending = Object.keys(patch).length > 0;
  const cuts = useMemo(
    () =>
      expandShots([
        pending
          ? {
              ...shot,
              regions: [
                ...(shot.regions || []),
                {
                  from: (from - start) / (end - start),
                  to: (to - start) / (end - start),
                  fields: patch,
                },
              ],
            }
          : shot,
      ]),
    [shot, from, to, patch],
  );
  const [at, clock] = useState(start);
  useEffect(() => {
    if (!player.playback) return;
    let frame;
    function tick() {
      clock(audio.currentTime - player.playback);
      frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [player.playback]);
  const cursor = player.playback ? at : (seek ?? from);
  const selected = cuts.find((s) => s.end > cursor) || cuts.at(-1);
  const scene = useMemo(() => {
    const s = { ...selected };
    s.offscreen =
      s.who !== "Narrator" && s.who !== s.actor && s.actor !== "Both";
    return resolveShot(s, draft, wardrobePlan({ ...draft, shots }));
  }, [selected, draft, shots]);
  function scrub(t) {
    player.stop();
    setSeek(Math.max(start, Math.min(t, end)));
  }
  const update = (k, v) => {
    change({ ...patch, ...changeDirection(scene, k, v) });
    fail("");
    setSeek(null);
    player.stop();
  };
  const step = Math.min(end - start, 1 / 30);
  const fields = {
    actor: "Cast",
    action: "Action",
    lens: "Camera",
    mood: "Expression",
    place: "Location",
    focus: "Cutaway",
    sound: "Sound effect",
    light: "Lighting",
    crowd: "Crowd",
    weather: "Weather",
  };
  async function chooseClip(file) {
    const job = (ctrl.current = new AbortController());
    player.stop();
    wait(true);
    fail("");
    try {
      const insert = await inspectClip(file, to - from, job.signal);
      if (!job.signal.aborted) update("insert", insert);
    } catch (e) {
      if (!job.signal.aborted) fail(e.message);
    } finally {
      if (!job.signal.aborted) wait(false);
    }
  }
  async function suggest() {
    const job = (ctrl.current = new AbortController());
    wait(true);
    fail("");
    try {
      const pick = await redirect(index, note, job.signal);
      if (!job.signal.aborted) {
        change({ ...pick, note });
        player.stop();
        setSeek(null);
      }
    } catch (e) {
      if (!job.signal.aborted) fail(e.message);
    } finally {
      if (!job.signal.aborted) wait(false);
    }
  }
  return (
    <>
      <div className="pr-monitor">
        <div className="sr-row">
          <strong>Shot {index + 1}</strong>
          <b />
          <small>
            {scene.actor} · {scene.place}
          </small>
        </div>
        <div className="sr-view">
          <View
            shot={scene}
            cast={cast}
            ratio={draft.ratio}
            pcm={record.pcm}
            playback={player.playback ? player.playback + selected.start : 0}
            seek={seek == null ? null : seek - selected.start}
          />
        </div>
        <div>
          <Wave
            pcm={record.pcm}
            start={start}
            end={end}
            from={from}
            to={to}
            player={player}
            choose={scrub}
            position={cursor}
          />
          <input
            type="range"
            aria-label="Seek shot"
            min={start}
            max={end}
            step={0.001}
            value={cursor}
            onChange={(e) => scrub(+e.target.value)}
          />
          <div className="sr-row">
            <button
              onClick={() => {
                if (player.playback) player.stop();
                else {
                  clock(from);
                  setSeek(null);
                  player.play(from, to);
                }
              }}
            >
              {player.playback ? <Square size={14} /> : <Play size={14} />}
              {player.playback ? "Stop" : "Play range"}
            </button>
            <b />
            <small>{time(cursor)}</small>
            <button
              onClick={() => {
                player.stop();
                setSeek(null);
              }}
            >
              Loop
            </button>
          </div>
        </div>
      </div>
      <div className="pr-inspector">
        <div className="pr-eyebrow">EDIT THIS SHOT</div>
        <h3>{shot.text}</h3>
        {shot.directorBeat && (
          <details className="rf-report">
            <summary>
              {shot.directorBeat.intent} · {shot.directorBeat.purpose} ·{" "}
              {shot.actor}
            </summary>
            <p>
              {shot.who} speaking · {shot.place} · {shot.action} · {shot.lens}
            </p>
            {shot.directorBeat.word && (
              <p>
                Accent on “{shot.directorBeat.word}” at{" "}
                {shot.directorBeat.stress.toFixed(2)}s
              </p>
            )}
            {shot.directorBeat.fixes.map((f) => (
              <p key={f.key}>
                {f.why} · {f.before} → {f.after}
              </p>
            ))}
            {shot.directorBeat.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
            {shot.cameraTrials?.length > 0 && (
              <>
                <b>Framing checks · lower penalty is better</b>
                {shot.cameraTrials.map((trial, i) => (
                  <p key={i}>
                    {trial.lens} · {trial.move} · {trial.frames} frames ·{" "}
                    {trial.cost}
                  </p>
                ))}
              </>
            )}
          </details>
        )}
        {shot.metrics && (
          <small>
            {shot.metrics.frames} frames checked
            {shot.metrics.grip > 0.008 ? " · Check grip" : ""}
            {shot.metrics.slip > 0.01 ? " · Check foot contact" : ""}
            {shot.metrics.reframed ? " · Framing adjusted" : ""}
            {shot.metrics.spike > 1 ? " · Check camera speed" : ""}
          </small>
        )}
        {!!shot.regions?.length && !shot.locked && (
          <button
            onClick={() => {
              edit(index, null, null, null);
              change({});
              scrub(start);
            }}
          >
            Undo range edit
          </button>
        )}
        {shot.locked && <p>Unlock this shot in Scenes to change it.</p>}
        <fieldset disabled={shot.locked || thinking}>
          <div className="pr-controls">
            {[
              [
                "From",
                from,
                (v) => setFrom(Math.max(start, Math.min(to - step, v))),
              ],
              ["To", to, (v) => setTo(Math.min(end, Math.max(from + step, v)))],
            ].map(([name, value, set]) => (
              <label key={name}>
                {name} (seconds)
                <input
                  type="number"
                  aria-label={name + " seconds"}
                  min={start}
                  max={end}
                  step={0.01}
                  value={+value.toFixed(4)}
                  onChange={(e) => {
                    if (e.target.value !== "") set(+e.target.value);
                  }}
                />
                <button onClick={() => set(cursor)}>
                  Set {name.toLowerCase()} here
                </button>
              </label>
            ))}
          </div>
          <small>
            Drag the playhead, then set the start and end. The blue band shows
            the selected interval.
          </small>
          <details open={scene.insert ? true : undefined}>
            <summary>Local clip · optional</summary>
            <p>
              Use a finished shot from any renderer. Video fills this range from
              the start of the file. Narration, captions and effects stay on the
              timeline.
            </p>
            <div className="sr-row">
              <UploadFile
                title="Choose local clip"
                accept="video/mp4,video/webm"
                onFile={chooseClip}
                busy={thinking}
              />
              {scene.insert && (
                <button onClick={() => update("insert", null)}>
                  Restore animation
                </button>
              )}
            </div>
            <small>
              {scene.insert
                ? scene.insert.file.name + " · " + time(scene.insert.duration)
                : "MP4 or WebM · up to 1080p, 64 MB · audio muted"}
            </small>
          </details>
          {!scene.insert && (
            <>
              <div className="pr-controls">
                {Object.keys(fields).map((k) => (
                  <React.Fragment key={k}>
                    {menu(
                      fields[k],
                      scene[k] || "Auto",
                      k === "place"
                        ? [...choices.place, ...draft.environments]
                        : k === "weather"
                          ? weatherModes
                          : k === "crowd"
                            ? crowdModes
                            : choices[k],
                      (v) => update(k, v),
                    )}
                  </React.Fragment>
                ))}
                {(!scene.focus || scene.focus === "Performance") && (
                  <>
                    <DirectionMenu
                      shot={scene}
                      change={(fields) => update(...Object.entries(fields)[0])}
                    />
                    {["Ink","Toon","M2D"].includes(scene.look??draft.look) &&
                      ["eyes","brow","listener","head","fingers","diction","beat"].map(key=>
                       <React.Fragment key={key}>
                         {menu(({eyes:"Eyes",brow:"Brow",listener:"Listener reaction",head:"Head beat",fingers:"Fingers",diction:"Diction",beat:"Acting beat"})[key],
                           readBeat(scene)[key]||"Auto",beatChoices[key],
                           value=>update("beatOverrides",{...scene.beatOverrides,[key]:value}))}
                       </React.Fragment>)}
                    <ActingMenu
                      shot={scene}
                      change={({ actingCue }) => update("actingCue", actingCue)}
                    />
                  </>
                )}
                {(!scene.focus || scene.focus === "Performance") &&
                  ["Stand", "Talk", "Call", "React", "Listen"].includes(
                    scene.action,
                  ) &&
                  (!cast[scene.actor]?.model ||
                    cast[scene.actor]?.hasFingerRig) && (
                    <HandMenu
                      shot={scene}
                      change={({ gesture }) => update("gesture", gesture)}
                    />
                  )}
              </div>
              {["Walk", "Run", "Sprint"].includes(scene.action) && (
                <label>
                  Stride speed · {scene.cadence || 1}×
                  <input
                    type="range"
                    aria-label="Stride speed"
                    min=".55"
                    max="1.5"
                    step=".05"
                    value={scene.cadence || 1}
                    onChange={(e) => update("cadence", +e.target.value)}
                  />
                </label>
              )}
              <label>
                Direction for this range
                <input
                  value={note}
                  maxLength={350}
                  placeholder="Close shot, nervous smile"
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <button onClick={suggest} disabled={!note.trim()}>
                <WandSparkles size={14} />
                {thinking ? "Directing…" : "Preview AI direction"}
              </button>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="pr-actions">
            <button
              disabled={!pending}
              onClick={() => {
                change({});
                write("");
              }}
            >
              Reset preview
            </button>
            <button
              className="sr-primary"
              disabled={!pending}
              onClick={() => {
                try {
                  if (patch.insert)
                    checkLength(patch.insert.duration, to - from);
                  edit(index, from, to, patch);
                  change({});
                  write("");
                  scrub(from);
                  fail("");
                } catch (e) {
                  fail(e.message);
                }
              }}
            >
              <Check size={15} />
              Apply range
            </button>
          </div>
        </fieldset>
      </div>
    </>
  );
}
