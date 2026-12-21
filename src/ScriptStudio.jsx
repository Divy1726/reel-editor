import React, { useRef, useEffect, useState } from "react";
import {
  Clapperboard,
  Mic,
  Box,
  Film,
  SlidersHorizontal,
  Upload,
  Trash2,
  RefreshCw,
  Plus,
  Check,
  Play,
  Lock,
  Unlock,
  ArrowRight,
  AudioLines,
  LoaderCircle,
  Download,
} from "lucide-react";
import { audio, importFile, prepare, cache, store } from "./media.js";
import { empty, ratios, id, dimensions } from "./model.js";
import { activeProfile, original } from "./learning.js";
import { localRequest, rememberTranscript } from "./director.js";
import { roles, parseStory, choices, soundFor } from "./story.js";
import {
  originals,
  guestCast,
  readCharacter,
  characterFile,
} from "./characters.js";
import {
  narration,
  readNarration,
  voiceSample,
  speak,
  wav,
  storyboard,
  outlineFor,
  direct,
} from "./narration.js";
import { planKey } from "./scenePlan.js";
import { stage } from "./clayStage.js";
import { mouth, renderHook } from "./hookMovie.js";
import "./script-studio.css";
const tabs = {
  Create: Clapperboard,
  Voices: Mic,
  Characters: Box,
  Scenes: Film,
  Settings: SlidersHorizontal,
};
const defaults = { id: "default", name: "Turbo original" };
const demo = {
  actor: "Boy",
  place: "Cafe",
  action: "Phone",
  mood: "Nervous",
  lens: "Medium",
  light: "Night",
  start: 0,
  end: 4,
};
const draftKey = "script-draft-v1";
const initial = {
  ratio: "9:16",
  profile: "default",
  script: "",
  brief: "",
  voices: [],
  people: [],
  linked: {},
  map: { Boy: "default", Girl: "default", Narrator: "default" },
  cast: { Boy: "boy", Girl: "girl" },
  speed: 1,
  gap: 0.13,
  dictionary: "",
  mode: "Auto",
  seconds: 8,
  quality: 1080,
  shots: [],
  bed: true,
  sfx: true,
  look: "Clay",
  marks: true,
  captions: true,
  ending: true,
};
const briefExample =
  "Dry romantic comedy. The boy is at a warm café, lying about being home. They're on a call. Keep the camera on him when she catches him. Let his smile fade.";
const example =
  "[hook]\n[boy, nervous] I'm already home.\n[girl, suspicious] Then why are you at a café?\n[/hook]\n[narrator] His excuse was creative.\nThe map was more creative.\n\n[outro]\nT. Y. P.\nDiscover what you miss.\nAvailable on iOS and Android.";
const voiceKey = (d) =>
  JSON.stringify([
    d.script,
    d.track?.id,
    d.map,
    d.voices.map((v) => v.version),
    d.gap,
    d.speed,
    d.dictionary,
  ]);
function menu(label, value, list, change) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {list.map((o) => (
          <option key={o.id ?? o} value={o.id ?? o}>
            {o.name ?? o}
          </option>
        ))}
      </select>
    </label>
  );
}
function UploadFile({ title, accept, onFile, busy }) {
  const el = useRef();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => el.current.click()}>
        <Upload size={15} />
        {title}
      </button>
      <input
        hidden
        ref={el}
        type="file"
        accept={accept}
        aria-label={title}
        onChange={(e) => {
          const f = e.target.files[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
    </>
  );
}
function saveFile(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Player({ file }) {
  const [src, set] = useState();
  useEffect(() => {
    let url;
    let active = true;
    store(file.id).then((blob) => {
      if (active && blob) set((url = URL.createObjectURL(blob)));
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);
  return <video controls playsInline muted src={src} />;
}
function View({ shot, cast, inspect, ratio, pcm, playback, paused }) {
  const el = useRef(),
    angle = useRef(0),
    drag = useRef(),
    timer = useRef(),
    [error, fail] = useState("");
  const live = useRef();
  live.current = { playback, pcm, paused };
  const renderer = useRef();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    el.current.replaceChildren(canvas);
    const [w, h] = dimensions(ratio, 360);
    try {
      const view = stage(canvas, w, h);
      renderer.current = { view, queue: Promise.resolve() };
      return () => {
        renderer.current = null;
        view.close();
      };
    } catch (e) {
      fail(e.message + " · Enable graphics acceleration or upload a hook.");
    }
  }, [ratio]);
  useEffect(() => {
    let dead = false,
      raf;
    const rendererJob = renderer.current;
    if (!rendererJob) return;
    fail("");
    async function start() {
      if (dead) return;
      const draw = await rendererJob.view.load(shot, cast, inspect);
      if (dead) return;
      const begin = performance.now();
      const tick = (now) => {
        if (dead) return;
        raf = requestAnimationFrame(tick);
        if (now - timer.current < 31 || document.hidden || live.current.paused)
          return;
        timer.current = now;
        const { playback, pcm } = live.current;
        const duration = Math.max(0.01, shot.end - shot.start);
        const t = playback
          ? Math.max(0, audio.currentTime - playback)
          : ((now - begin) / 1000) % duration;
        draw(
          Math.min(t, duration),
          pcm ? mouth(pcm, shot.start + t) : 0.22 + 0.2 * Math.sin(t * 9),
          angle.current,
        );
      };
      tick(begin);
    }
    rendererJob.queue = rendererJob.queue.then(start).catch((e) => {
      if (!dead)
        fail(e.message + " · Enable graphics acceleration or upload a hook.");
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [shot, cast.Boy, cast.Girl, inspect, ratio]);
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div
        className="sr-frame"
        ref={el}
        style={{
          aspectRatio: ratio.replace(":", "/"),
          cursor: inspect ? "grab" : "default",
        }}
        onPointerDown={(e) => {
          if (inspect) {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (drag.current != null) {
            angle.current += (e.clientX - drag.current) * 0.016;
            drag.current = e.clientX;
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
      />
    </>
  );
}
export default function ScriptStudio({ studio, ratio, close, build }) {
  const form = useRef();
  const [draft, set] = useState(null),
    [error, fail] = useState(""),
    [status, setStatus] = useState({}),
    [busy, stageText] = useState(""),
    [tab, open] = useState("Create");
  const [voice, selectVoice] = useState("default"),
    [actor, selectActor] = useState("boy"),
    [index, select] = useState(0),
    [preview, setPreview] = useState(null),
    [playback, setPlayback] = useState(0);
  const [sample, setSample] = useState(
      "There's always more to discover about the person you love.",
    ),
    [name, setName] = useState(""),
    [consent, authorize] = useState(false),
    [saved, setSaved] = useState(true);
  const ctrl = useRef(),
    player = useRef(),
    schedule = useRef([]);
  const d = draft || initial;
  useEffect(() => {
    if (error || !busy) form.current?.scrollTo(0, 0);
  }, [error, tab]);
  const update = (fields) => {
    setSaved(false);
    set((old) => ({ ...old, ...fields }));
  };
  const voices = [defaults, ...d.voices],
    people = [...originals, ...guestCast, ...d.people];
  const person = people.find((c) => c.id === actor) || originals[0],
    v = voices.find((x) => x.id === voice) || defaults;
  const cast = Object.fromEntries(
    ["Boy", "Girl"].map((r, i) => [
      r,
      people.find((c) => c.id === d.cast[r]) || originals[i],
    ]),
  );
  const inspect = tab === "Characters",
    slot = ["bob", "bun", "braid"].includes(person.style) ? "Girl" : "Boy";
  const changed = !!d.shots.length && d.analysis?.key !== planKey(d);
  const shot = d.shots[index];
  const plan = changed ? null : d.analysis?.plan;
  const scene = React.useMemo(
    () =>
      inspect
        ? {
            ...demo,
            actor: slot,
            place: "Home",
            action: "Stand",
            mood: "Happy",
            lens: "Wide",
          }
        : { ...(shot || demo), look: d.look, marks: d.marks },
    [slot, shot, inspect, d.look, d.marks],
  );
  const active = activeProfile(studio);
  const recording = preview?.key === voiceKey(d) ? preview.recording : null;
  let story;
  try {
    story = parseStory(d.script);
  } catch {}
  const lines = story?.lines || [];
  function stop() {
    schedule.current.forEach(clearTimeout);
    schedule.current = [];
    player.current?.stop();
    player.current = null;
    setPlayback(0);
  }
  function go(t) {
    if (!busy) {
      stop();
      fail("");
      open(t);
    }
  }
  async function play(pcm, from = 0, to = pcm.length / 24000) {
    stop();
    await audio.resume();
    const node = audio.createBufferSource(),
      buffer = audio.createBuffer(1, pcm.length, 24000);
    buffer.copyToChannel(
      Float32Array.from(pcm, (x) => x / 32768),
      0,
    );
    node.buffer = buffer;
    node.connect(audio.destination);
    node.onended = () => {
      node.disconnect();
      if (player.current === node) {
        player.current = null;
        setPlayback(0);
      }
    };
    player.current = node;
    const started = audio.currentTime;
    setPlayback(started);
    if (
      tab === "Scenes" &&
      from === 0 &&
      to === pcm.length / 24000 &&
      !uploads
    ) {
      select(0);
      for (const [i, s] of d.shots.entries())
        if (i)
          schedule.current.push(
            setTimeout(() => {
              if (player.current === node) {
                select(i);
                setPlayback(started + s.start);
              }
            }, s.start * 1000),
          );
    }
    node.start(0, from, to - from);
  }
  useEffect(() => {
    store(draftKey)
      .then((old) =>
        set({
          ...initial,
          ratio,
          ...old,
          profile:
            old?.sourceProfile === active.id &&
            [original, ...studio.profiles].some((p) => p.id === old.profile)
              ? old.profile
              : active.id,
          sourceProfile: active.id,
        }),
      )
      .catch(() => fail("Unable to read local draft storage."));
    localRequest("status")
      .then(setStatus)
      .catch((e) => fail(e.message));
    return () => {
      ctrl.current?.abort();
      schedule.current.forEach(clearTimeout);
      player.current?.stop();
    };
  }, []);
  useEffect(() => {
    if (!draft || saved) return;
    let stale = false;
    const task = setTimeout(
      () =>
        store(draftKey, d)
          .then(() => {
            if (!stale) setSaved(true);
          })
          .catch(() => fail("Draft storage full. Free space before closing.")),
      500,
    );
    return () => {
      stale = true;
      clearTimeout(task);
    };
  }, [draft, saved]);
  async function run(label, fn) {
    if (ctrl.current) return;
    stop();
    stageText(label);
    fail("");
    const job = (ctrl.current = new AbortController());
    try {
      await fn(job.signal);
    } catch (e) {
      fail(
        job.signal.aborted
          ? "Cancelled. Your timeline is unchanged."
          : e.message,
      );
    } finally {
      ctrl.current = null;
      stageText("");
    }
  }
  const ready = (d.track || status.speech) && status.director && status.voice;
  const voicesFor = (role) =>
    menu(role + " voice", d.map[role], voices, (value) =>
      update({ map: { ...d.map, [role]: value } }),
    );
  function assign(role, value) {
    const linked = d.linked[value];
    update({
      cast: { ...d.cast, [role]: value },
      ...(linked ? { map: { ...d.map, [role]: linked } } : {}),
    });
  }
  const casting = (role) =>
    menu(role + " character", d.cast[role], people, (value) =>
      assign(role, value),
    );
  const setVoice = (fields) =>
    update({
      voices: d.voices.map((x) => (x.id === voice ? { ...x, ...fields } : x)),
    });
  const setPerson = (fields) =>
    update({
      people: d.people.map((x) => (x.id === actor ? { ...x, ...fields } : x)),
    });
  function addVoice(file, replace = false) {
    run("Checking audio", async (signal) => {
      const clip = await voiceSample(file);
      signal.throwIfAborted();
      if (replace) setVoice(clip);
      else {
        const item = {
          ...clip,
          name: name.trim() || file.name.replace(/\.\w+$/, ""),
          id: id(),
        };
        update({ voices: [...d.voices, item] });
        selectVoice(item.id);
      }
      authorize(false);
      setName("");
    });
  }
  function addPerson(file, replace = false) {
    run("Checking character rig", async (signal) => {
      const c = await readCharacter(file);
      signal.throwIfAborted();
      if (replace)
        update({
          people: d.people.map((x) =>
            x.id === actor ? { ...c, id: actor, voice: x.voice } : x,
          ),
        });
      else {
        const item = { ...c, id: id() };
        update({ people: [...d.people, item] });
        selectActor(item.id);
      }
    });
  }
  function remove(kind) {
    const isVoice = kind === "voice",
      item = isVoice ? v : person;
    if (
      !confirm(
        'Delete "' +
          item.name +
          '" from this library? Existing renders will stay in your projects.',
      )
    )
      return;
    if (isVoice) {
      const map = { ...d.map };
      for (const r of roles) if (map[r] === voice) map[r] = "default";
      update({
        map,
        voices: d.voices.filter((x) => x.id !== voice),
        linked: Object.fromEntries(
          Object.entries(d.linked).filter(([, id]) => id !== voice),
        ),
      });
      selectVoice("default");
    } else {
      const cast = { ...d.cast };
      for (const r of ["Boy", "Girl"])
        if (cast[r] === actor) cast[r] = r.toLowerCase();
      const linked = { ...d.linked };
      delete linked[actor];
      update({ cast, linked, people: d.people.filter((x) => x.id !== actor) });
      selectActor("boy");
    }
  }
  function changeShot(fields) {
    update({
      shots: d.shots.map((s, i) =>
        i === index
          ? {
              ...s,
              ...fields,
              ...("locked" in fields
                ? {}
                : { edited: true, metrics: undefined, checks: [] }),
            }
          : s,
      ),
    });
  }

  function generate(finish, redo) {
    run("Preparing script", async (signal) => {
      if (!ready)
        throw Error(
          "Run Install Local AI.cmd and Install Script to Reel.cmd, then reopen this workspace.",
        );
      if (d.mode === "Upload" && !d.upload)
        throw Error("Choose a hook video first.");
      const result = await narration(
        d,
        studio.settings,
        signal,
        stageText,
        redo,
      );
      signal.throwIfAborted();
      const { recording: r, story, analysis } = result;

      const { duration, shots } = await storyboard(
        { ...d, mouthReady: status.mouth },
        result,
        studio.settings,
        signal,
        stageText,
      );
      signal.throwIfAborted();
      setPreview({ key: voiceKey(d), recording: r });
      const next = {
        ...d,
        analysis,
        shots:
          d.mode === "Upload"
            ? d.shots.filter(
                (s) => s.locked || d.analysis?.key === analysis.key,
              )
            : shots,
      };
      set(next);
      select(
        redo != null
          ? Math.max(
              0,
              shots.findIndex((s) => s.line === redo),
            )
          : 0,
      );
      await store(draftKey, next);
      setSaved(true);
      if (!finish) {
        open("Scenes");
        return;
      }
      let hook = d.upload;
      if (d.mode === "Upload") await prepare(hook);
      else {
        const movie = await renderHook(
          shots,
          cast,
          r.pcm,
          d,
          signal,
          stageText,
        );
        signal.throwIfAborted();
        hook = await importFile(movie);
        const checked = shots.map((s, i) => ({
          ...s,
          metrics: movie.shotReports?.[i],
        }));
        await store(draftKey, { ...next, shots: checked });
      }
      const voice = await importFile(
        d.track
          ? new File([wav(r.pcm)], "Imported narration.wav", {
              type: "audio/wav",
            })
          : wav(r.pcm),
      );
      rememberTranscript(
        cache.get(voice.id).buffer,
        r.transcript,
        studio.settings,
      );
      const mixed = d.track && d.mixed;
      signal.throwIfAborted();
      const project = {
        ...empty(),
        name: story.lines[0].text.slice(0, 47),
        script: d.script,
        ratio: d.ratio,
        voice: voice.id,
        assets: [hook, voice],
        hook: hook.id,
        hookEnd: duration,
        hookCaptions: d.captions,
        bed: !mixed && d.bed,
        effectsEnabled: !mixed && d.sfx,
        ending: d.ending,
        anchors: { ...r.starts },
        sceneAsset: hook.id,
        generatedHookFps: d.mode === "Upload" ? undefined : 30,
        storyBrief: d.brief?.trim() || undefined,
        storyTone: analysis.plan.tone,
        sceneSounds: shots.map(
          ({ start, end, sound, action, pace, speechEnd }) => ({
            pace,
            speechEnd,
            start,
            end,
            sound,
            action,
          }),
        ),
      };
      await build(project, { ...studio, active: d.profile }, signal, stageText);
    });
  }
  const generateButton = (
    <button
      className="sr-primary"
      disabled={!ready || !lines.length}
      onClick={() => generate(true)}
    >
      <Clapperboard size={17} />
      Generate complete reel
    </button>
  );
  const uploads = d.mode === "Upload";
  const voiceHint =
    !d.track &&
    lines.some((l) => l.who === "Girl") &&
    lines.some((l) => l.who === "Boy") &&
    d.map.Boy === d.map.Girl;
  const castFields = (
    <div className="sr-fields">
      {!d.track && voicesFor("Narrator")}
      {menu(
        "AI Studio profile",
        d.profile,
        [original, ...studio.profiles],
        (profile) => update({ profile }),
      )}
      {!d.track && voicesFor("Boy")}
      {casting("Boy")}
      {!d.track && voicesFor("Girl")}
      {casting("Girl")}
    </div>
  );
  return (
    <div
      className="sr-shell"
      role="dialog"
      aria-modal="true"
      aria-label="Script to Reel"
      onKeyDown={(e) => {
        if (e.key === "Escape" && draft && !busy)
          run("Saving draft", async () => {
            await store(draftKey, d);
            close();
          });
      }}
    >
      <div className="sr-top">
        <Clapperboard size={21} />
        <strong>Script to Reel</strong>
        <span>{saved ? "Saved locally" : "Saving…"}</span>
        <b />
        <span className={ready ? "sr-ready" : ""}>
          {ready
            ? "Local AI ready"
            : status.speech === false
              ? "Setup required"
              : "Checking local AI"}
        </span>
        <button
          disabled={!!busy || !draft}
          onClick={() =>
            run("Saving draft", async () => {
              await store(draftKey, d);
              close();
            })
          }
        >
          Done <Check size={15} />
        </button>
      </div>
      <div className="sr-layout">
        <div className="sr-nav">
          {Object.entries(tabs).map(([title, Icon]) => (
            <button
              key={title}
              aria-current={tab === title}
              onClick={() => go(title)}
              disabled={!!busy}
            >
              <Icon size={17} />
              {title}
            </button>
          ))}
        </div>
        <div className="sr-form" ref={form}>
          {error && <div role="alert">{error}</div>}
          {(status.voice === false || status.director === false) && (
            <p className="sr-warning">
              Run <strong>Install Local AI.cmd</strong> for Whisper and Qwen.
            </p>
          )}
          {!d.track && status.speech === false && (
            <p className="sr-warning">
              Run <strong>Install Script to Reel.cmd</strong> once to set up
              English Turbo. Reopen this panel after installation.
            </p>
          )}
          <fieldset key={tab} disabled={!!busy || !draft}>
            {tab === "Create" && (
              <>
                <h2>Start with a script</h2>
                <p>
                  Describe the story, then paste the words you want to hear.
                </p>
                <label className="sr-brief">
                  Creative brief{" "}
                  <small>Optional · {d.brief.length} / 2400</small>
                  <textarea
                    aria-label="Creative brief"
                    aria-describedby="sr-brief-help"
                    rows={3}
                    maxLength={2400}
                    placeholder="What's really happening? Describe the mood, setting, who is on screen and when to reveal the twist."
                    value={d.brief}
                    onChange={(e) => update({ brief: e.target.value })}
                  />
                </label>
                <div className="sr-hint" id="sr-brief-help">
                  <span>Direction only</span>Never spoken or shown in captions.
                </div>
                <label>
                  Voiceover script <small>{lines.length} / 80 lines</small>
                  <textarea
                    aria-label="Full script"
                    rows={8}
                    value={d.script}
                    onChange={(e) => update({ script: e.target.value })}
                    placeholder={example}
                  />
                </label>
                <div className="sr-row">
                  <span>One line per caption · [boy] [girl] [narrator]</span>
                  <b />
                  {!d.track && (
                    <button onClick={() => go("Voices")}>
                      <Plus size={14} />
                      Add voice
                    </button>
                  )}
                  {!d.script && (
                    <button
                      onClick={() =>
                        update({
                          script: example,
                          brief: d.brief || briefExample,
                        })
                      }
                    >
                      Try example
                    </button>
                  )}
                </div>
                <details>
                  <summary>Script tags &amp; scene tips</summary>
                  <p>
                    Use the brief for the real location, genre, relationships
                    and emotions. For example, “Setting: Office. Lead: Girl. A
                    tense call. She says she is home. Show his reaction only
                    after the surprise.”
                  </p>
                  <p>
                    For extra control, add a brief line like{" "}
                    <code>@2: Girl | Office | Turn | Close</code>. Count spoken
                    lines only. Use “Reveal on line 5” to introduce a hidden
                    character. Keep the reveal inside the hook.
                  </p>
                  <p>
                    For precise staging, put [scene: Boy | Cafe | Call | Close]
                    on its own line before the words. It directs the next line
                    only. Try [scene: Girl | Park | Run | Track] or [scene:
                    Espresso]. Directions stay silent.
                  </p>
                  <p>
                    Use [boy], [girl] and [narrator] to switch voices. Try
                    [girl, suspicious] for expressions. Add [short pause], [long
                    pause], [laugh] or [chuckle]. Put [outro] before your
                    ending.
                  </p>
                  <p>
                    Wrap your first lines in [hook] and [/hook] to choose where
                    the 3D opening ends.
                  </p>
                </details>
                {lines.some((l) => l.text.split(/\s+/).length > 12) && (
                  <p>
                    Long lines stay editable as one caption. Use short lines to
                    control each cut.
                  </p>
                )}
                <div className="sr-row">
                  {d.track ? (
                    <>
                      <strong>{d.track.name}</strong>
                      <b />
                      <button
                        onClick={() => update({ track: null, mixed: false })}
                      >
                        Use Turbo voices
                      </button>
                    </>
                  ) : (
                    <UploadFile
                      title="Use existing narration"
                      accept="audio/*,video/*"
                      onFile={(file) =>
                        run("Checking the recording", async (signal) => {
                          const track = await readNarration(file);
                          signal.throwIfAborted();
                          update({
                            track,
                            mixed: file.type.startsWith("video/"),
                          });
                        })
                      }
                    />
                  )}
                </div>
                {d.track && (
                  <>
                    <p>
                      Using your recording for all speakers. Match the spoken
                      words in order, including the ending.
                    </p>
                    <label className="sr-check">
                      <input
                        type="checkbox"
                        checked={!!d.mixed}
                        onChange={(e) => update({ mixed: e.target.checked })}
                      />
                      Already mixed · skip extra music and effects
                    </label>
                  </>
                )}
                {!uploads && (
                  <div className="sr-fields">
                    {menu(
                      "Visual style",
                      d.look,
                      [
                        { id: "Clay", name: "Clay 3D" },
                        { id: "Ink", name: "Ink · 2D cast in 3D" },
                        { id: "Facet", name: "Low poly 3D" },
                      ],
                      (look) => update({ look }),
                    )}
                    {d.look === "Ink" && (
                      <label className="sr-check">
                        <input
                          type="checkbox"
                          checked={d.marks}
                          onChange={(e) => update({ marks: e.target.checked })}
                        />
                        Comic reactions
                      </label>
                    )}
                  </div>
                )}
                {castFields}
                {!uploads &&
                  d.look === "Ink" &&
                  Object.values(cast).some((c) => c.model) && (
                    <p>
                      Custom 3D models keep their own rig. Choose a built-in
                      character for drawn animation.
                    </p>
                  )}
                {voiceHint && (
                  <p>
                    Boy and Girl share one voice. Add recordings in Voices for
                    distinct speakers.
                  </p>
                )}
                <div className="sr-fields">
                  {menu(
                    "Opening hook",
                    d.mode,
                    ["Auto", "Tags", "Seconds", "Upload"],
                    (mode) => update({ mode }),
                  )}
                  {menu("Aspect ratio", d.ratio, Object.keys(ratios), (ratio) =>
                    update({ ratio }),
                  )}
                </div>
                {d.mode === "Auto" && (
                  <p>
                    {story?.marked
                      ? "Using your hook tags."
                      : "Auto chooses a spoken line break near the first third, targeting up to 12 seconds."}
                  </p>
                )}
                {d.mode === "Tags" && (
                  <p>
                    Start with [hook] and add [/hook] before the first kinetic
                    caption.
                  </p>
                )}
                {uploads && (
                  <UploadFile
                    title={d.upload?.name || "Upload hook video"}
                    accept="video/*"
                    onFile={(file) =>
                      run("Importing opening", async () => {
                        const upload = await importFile(file);
                        if (upload.type !== "video")
                          throw Error("Select a video.");
                        update({ upload, trim: upload.duration });
                      })
                    }
                  />
                )}
                {(d.mode === "Seconds" || (uploads && d.upload)) && (
                  <label>
                    Hook end in seconds
                    <input
                      type="number"
                      min=".1"
                      step=".01"
                      value={uploads ? d.trim : d.seconds}
                      onChange={(e) =>
                        update({
                          [uploads ? "trim" : "seconds"]: +e.target.value,
                        })
                      }
                    />
                  </label>
                )}
                <div className="sr-row sr-actions">
                  <button
                    disabled={!ready || !lines.length}
                    onClick={() => generate(false)}
                  >
                    Preview scenes
                  </button>
                  {generateButton}
                </div>
                <p>
                  Generating replaces the current timeline. Undo restores it.
                </p>
              </>
            )}
            {tab === "Voices" && (
              <>
                <h2>Voice library</h2>
                <p>
                  Chatterbox Turbo · English. A profile uses a voice sample from
                  this browser. All roles use the same voice until you assign
                  different recordings.
                </p>
                {menu("Voice profile", v.id, voices, selectVoice)}
                {v.pcm && (
                  <>
                    <label>
                      Profile name
                      <input
                        value={v.name}
                        onChange={(e) => setVoice({ name: e.target.value })}
                      />
                    </label>
                    <div className="sr-row">
                      <button onClick={() => play(v.pcm)}>
                        <Play size={14} />
                        Sample · {v.duration.toFixed(1)}s
                      </button>
                      <button onClick={() => remove("voice")}>
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </>
                )}
                <label>
                  Test line
                  <input
                    value={sample}
                    maxLength={175}
                    onChange={(e) => setSample(e.target.value)}
                  />
                </label>
                <div className="sr-row">
                  <button
                    disabled={!status.speech || !sample.trim()}
                    onClick={() =>
                      run("Generating English preview", async (signal) => {
                        const [pcm] = await speak(
                          [{ voice: v.id, text: sample, speed: d.speed }],
                          d.voices,
                          signal,
                          studio.settings,
                        );
                        signal.throwIfAborted();
                        await play(pcm);
                      })
                    }
                  >
                    <AudioLines size={14} />
                    Test voice
                  </button>
                  <button
                    onClick={() =>
                      update({ map: { ...d.map, Narrator: v.id } })
                    }
                  >
                    Set as narrator
                  </button>
                </div>
                <hr />
                <h3>New voice profile</h3>
                <p>
                  Choose 6–30 seconds of clear speech. Aim for 10–20 seconds
                  with no music or other voices.
                </p>
                <label>
                  New profile name
                  <input
                    placeholder="Use recording name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label className="sr-check">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => authorize(e.target.checked)}
                  />
                  I have permission to use this voice.
                </label>
                <div className="sr-row">
                  <UploadFile
                    title="Upload recording"
                    accept="audio/*,video/mp4"
                    busy={!consent}
                    onFile={(f) => addVoice(f)}
                  />
                  {v.pcm && (
                    <UploadFile
                      title="Replace sample"
                      accept="audio/*,video/mp4"
                      busy={!consent}
                      onFile={(f) => addVoice(f, true)}
                    />
                  )}
                </div>
                <hr />
                <h3>Voice assignments</h3>
                <div className="sr-fields">
                  {roles.map((r) => (
                    <React.Fragment key={r}>{voicesFor(r)}</React.Fragment>
                  ))}
                </div>
              </>
            )}
            {inspect && (
              <>
                <h2>Characters</h2>
                <p>
                  Drag the preview to turn your character. Cast the same
                  character across every shot.
                </p>
                {menu("Character", person.id, people, selectActor)}
                {menu(
                  "Default voice",
                  d.linked[actor] || "",
                  [{ id: "", name: "Keep role voice" }, ...voices],
                  (value) => {
                    const map = { ...d.map };
                    if (value)
                      for (const r of ["Boy", "Girl"])
                        if (d.cast[r] === actor) map[r] = value;
                    update({ linked: { ...d.linked, [actor]: value }, map });
                  },
                )}
                {d.people.includes(person) && (
                  <>
                    <label>
                      Character name
                      <input
                        value={person.name}
                        onChange={(e) => setPerson({ name: e.target.value })}
                      />
                    </label>

                    {!person.model && (
                      <div className="sr-row">
                        {["skin", "hair", "jacket", "shirt"].map((k) => (
                          <label key={k}>
                            {k}
                            <input
                              type="color"
                              value={person[k]}
                              onChange={(e) =>
                                setPerson({ [k]: e.target.value })
                              }
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </>
                )}
                <div className="sr-row">
                  {["Boy", "Girl"].map((r) => (
                    <button key={r} onClick={() => assign(r, actor)}>
                      {d.cast[r] === actor && <Check size={14} />}Cast as{" "}
                      {r.toLowerCase()}
                    </button>
                  ))}
                  <button
                    onClick={() =>
                      saveFile(
                        characterFile(person),
                        person.name + (person.model ? ".zip" : ".json"),
                      )
                    }
                  >
                    <Download size={15} />
                    Export character
                  </button>
                </div>
                <hr />
                <h3>Import a character</h3>
                <p>
                  Edit an exported JSON design or import a ZIP containing
                  character.json and a rigged model.glb. Only data files are
                  supported.
                </p>
                <div className="sr-row">
                  <UploadFile
                    title="Import character"
                    accept=".json,.zip"
                    onFile={(f) => addPerson(f)}
                  />
                  {d.people.includes(person) && (
                    <>
                      <UploadFile
                        title="Replace character"
                        accept=".json,.zip"
                        onFile={(f) => addPerson(f, true)}
                      />
                      <button onClick={() => remove("character")}>
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </>
                  )}
                </div>
                <div className="sr-fields">
                  {casting("Boy")}
                  {casting("Girl")}
                </div>
              </>
            )}

            {tab === "Scenes" && (
              <>
                <h2>Scene direction</h2>
                <p>
                  {uploads
                    ? "Your uploaded clip replaces the 3D opening."
                    : "Direct the opening here. The main editor handles captions and everything after the hook."}
                </p>
                {changed && (
                  <div className="sr-notice">
                    The brief or script changed. Update scenes to see the new
                    direction. Matching locked shots stay in place.
                  </div>
                )}
                {!uploads && plan && (
                  <div className="sr-plan">
                    <strong>
                      {[
                        plan.tone,
                        plan.location,
                        plan.contact !== "Auto" && plan.contact,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </strong>
                    <span>
                      {plan.pace} pacing
                      {plan.reveal >= 0
                        ? " · Reveal on line " + (plan.reveal + 1)
                        : ""}{" "}
                      ·{" "}
                      {d.shots.some((x) => x.mouthCues?.length)
                        ? "Rhubarb lip sync"
                        : "Word timing"}
                    </span>
                  </div>
                )}
                <div className="sr-row">
                  <button
                    disabled={!lines.length || !ready}
                    onClick={() => generate(false)}
                  >
                    <RefreshCw size={14} />
                    {recording ? "Update scenes" : "Build preview"}
                  </button>
                  {recording && (
                    <button onClick={() => play(recording.pcm)}>
                      <Play size={14} />
                      Full narration
                    </button>
                  )}
                </div>
                {!uploads && shot && (
                  <>
                    <div className="sr-strip">
                      {d.shots.map((s, i) => (
                        <button
                          key={i}
                          aria-current={index === i}
                          onClick={() => {
                            stop();
                            select(i);
                          }}
                        >
                          <small>
                            {s.locked ? "Locked · " : ""}
                            {s.start.toFixed(2)}s
                          </small>
                          {s.place} ·{" "}
                          {s.focus && s.focus !== "Performance"
                            ? s.focus
                            : s.action}
                        </button>
                      ))}
                    </div>
                    <div className="sr-row">
                      <h3>Shot {index + 1}</h3>
                      <b />
                      {recording && (
                        <button
                          onClick={() =>
                            play(recording.pcm, shot.start, shot.end)
                          }
                        >
                          <Play size={14} />
                          Play shot
                        </button>
                      )}
                      <button
                        onClick={() => changeShot({ locked: !shot.locked })}
                      >
                        {shot.locked ? (
                          <Unlock size={14} />
                        ) : (
                          <Lock size={14} />
                        )}
                        {shot.locked ? "Unlock" : "Lock"}
                      </button>
                    </div>
                    <blockquote>{shot.text}</blockquote>
                    <div className="sr-hint">
                      <span>{shot.who} voice</span>
                      {shot.focus === "Performance"
                        ? shot.actor === "Both"
                          ? "Both on camera"
                          : shot.actor + " on camera"
                        : shot.focus + " insert"}
                      {shot.who !== "Narrator" &&
                      shot.actor !== "Both" &&
                      shot.actor !== shot.who
                        ? " · Offscreen dialogue"
                        : ""}
                    </div>
                    {shot.checks?.length > 0 && (
                      <div className="sr-notice">{shot.checks.join(" · ")}</div>
                    )}
                    {shot.metrics && (
                      <p>
                        {shot.metrics.frames} frames checked
                        {shot.metrics.reframed ? " · Framing adjusted" : ""}
                        {shot.metrics.slip > 0.01
                          ? " · Review foot contact"
                          : ""}
                        {shot.metrics.grip > 0.008
                          ? " · Review hand contact"
                          : ""}
                        {shot.metrics.spike > 1 ? " · Review camera speed" : ""}
                      </p>
                    )}
                    {recording?.review?.includes(shot.line + 1) && (
                      <p className="sr-warning">
                        Check the timing on line {shot.line + 1}. Some spoken
                        words were unclear.
                      </p>
                    )}
                    <fieldset disabled={shot.locked}>
                      <div className="sr-fields">
                        {Object.entries(choices).map(([k, list]) => (
                          <React.Fragment key={k}>
                            {menu(
                              {
                                actor: "Cast",
                                focus: "Cutaway",
                                lens: "Camera",
                                place: "Location",
                                sound: "Sound effect",
                                light: "Lighting",
                                mood: "Expression",
                              }[k] || "Action",
                              shot[k] ?? list[0],
                              list,
                              (value) =>
                                changeShot({
                                  [k]: value,
                                  ...(k === "action"
                                    ? {
                                        sound: soundFor(value),
                                        focus: "Performance",
                                      }
                                    : k === "focus"
                                      ? {
                                          sound: soundFor(
                                            value === "Performance"
                                              ? shot.action
                                              : value,
                                          ),
                                        }
                                      : {}),
                                }),
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                      <label>
                        Direct this shot
                        <input
                          value={shot.note || ""}
                          maxLength={350}
                          placeholder="Show her checking her phone at night"
                          onChange={(e) => changeShot({ note: e.target.value })}
                        />
                      </label>
                      <button
                        disabled={!status.director || changed}
                        onClick={() =>
                          run("Directing this shot", async (signal) => {
                            const [pick] = await direct(
                              [shot],
                              d.shots[index - 1],
                              signal,
                              studio.settings,
                              outlineFor(story),
                              d.brief,
                              plan,
                            );
                            signal.throwIfAborted();
                            changeShot(pick);
                          })
                        }
                      >
                        <RefreshCw size={14} />
                        Regenerate shot
                      </button>
                    </fieldset>
                    <p>
                      Existing shots keep their edits when timing changes.
                      Rewriting a line creates a new shot.
                    </p>
                  </>
                )}
                {recording && (
                  <details>
                    <summary>Dialogue · {lines.length} lines</summary>
                    {lines.map((l, i) => (
                      <div key={i} className="sr-row sr-line">
                        <span>
                          {l.who} · {l.text}
                        </span>
                        <button
                          aria-label={"Listen to line " + (i + 1)}
                          onClick={() =>
                            play(
                              recording.pcm,
                              recording.starts[i],
                              recording.ends[i],
                            )
                          }
                        >
                          <Play size={14} />
                        </button>
                        <button
                          disabled={!!d.track}
                          title={
                            d.track
                              ? "Using your recording"
                              : "Regenerate dialogue"
                          }
                          aria-label={"Regenerate line " + (i + 1)}
                          onClick={() => generate(false, i)}
                        >
                          <RefreshCw size={14} />
                        </button>
                      </div>
                    ))}
                  </details>
                )}
                {generateButton}
              </>
            )}
            {tab === "Settings" && (
              <>
                <h2>Settings</h2>
                <p>
                  Local English speech · Chatterbox Turbo on CPU. Scene
                  direction uses AI Studio’s performance settings.
                </p>
                <div className="sr-fields">
                  {[
                    ["Voice speed", "speed", 0.75, 1.25],
                    ["Line pause (seconds)", "gap", 0, 1],
                  ].map(([title, k, min, max]) => (
                    <label key={k}>
                      {title} · {d[k]}
                      <input
                        type="range"
                        min={min}
                        max={max}
                        step=".01"
                        value={d[k]}
                        onChange={(e) => update({ [k]: +e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  Pronunciation rules
                  <textarea
                    rows={4}
                    value={d.dictionary}
                    placeholder={"TYP = Tee Why Pee\nOne spelling per line"}
                    onChange={(e) => update({ dictionary: e.target.value })}
                  />
                </label>
                <p>
                  Changes the narration only. Captions keep your original words.
                </p>
                {menu(
                  "3D hook resolution",
                  d.quality,
                  [
                    { id: 1080, name: "1080p · Full" },
                    { id: 720, name: "720p · Faster" },
                  ],
                  (v) => update({ quality: +v }),
                )}
                {[
                  ["captions", "Hook captions"],
                  ["sfx", "Scene and text sound effects"],
                  ["bed", "Background music"],
                  ["ending", "TYP · iOS + Android ending"],
                ].map(([k, title]) => (
                  <label className="sr-check" key={k}>
                    <input
                      type="checkbox"
                      disabled={
                        !!(d.track && d.mixed && ["sfx", "bed"].includes(k))
                      }
                      checked={
                        d.track && d.mixed && ["sfx", "bed"].includes(k)
                          ? false
                          : d[k]
                      }
                      onChange={(e) => update({ [k]: e.target.checked })}
                    />
                    {title}
                  </label>
                ))}
                <hr />
                <h3>Local storage</h3>
                <button
                  onClick={() =>
                    run("Clearing generated dialogue", async () => {
                      await store("turbo-cache", null);
                      setPreview(null);
                    })
                  }
                >
                  Clear generated dialogue
                </button>
                <p>
                  Saved projects, voice profiles and characters stay in this
                  browser.
                </p>
              </>
            )}
          </fieldset>
          {busy && (
            <div className="sr-wait" role="status">
              <LoaderCircle size={17} className="rs-spin" />
              {busy}
              <b />
              <button onClick={() => ctrl.current?.abort()}>Cancel</button>
            </div>
          )}
        </div>
        <div className="sr-preview">
          <div className="sr-row">
            <strong>
              {inspect
                ? person.name
                : uploads
                  ? "Uploaded opening"
                  : shot
                    ? changed
                      ? "Previous direction"
                      : "Shot " + (index + 1) + " · " + shot.place
                    : "Clay cast preview"}
            </strong>
            <b />
            <span>{inspect ? "360°" : d.ratio}</span>
          </div>
          <div className="sr-view">
            {!inspect && uploads ? (
              d.upload ? (
                <Player file={d.upload} />
              ) : (
                <p>Add a hook in Create.</p>
              )
            ) : (
              <View
                shot={scene}
                cast={inspect ? { ...cast, [slot]: person } : cast}
                inspect={inspect}
                ratio={inspect ? "9:16" : d.ratio}
                pcm={shot && !inspect ? recording?.pcm : null}
                playback={tab === "Scenes" ? playback : 0}
                paused={!!busy}
              />
            )}
          </div>
          <div className="sr-row">
            {playback ? (
              <button onClick={stop}>Stop playback</button>
            ) : inspect ? (
              <span>Drag to rotate</span>
            ) : !uploads && shot ? (
              <>
                <span>
                  {shot.start.toFixed(2)} – {shot.end.toFixed(2)}s
                </span>
                <b />
                <button onClick={() => go("Scenes")}>
                  Edit scenes <ArrowRight size={14} />
                </button>
              </>
            ) : (
              <span>
                {uploads
                  ? "The voiceover replaces hook audio."
                  : "Preview only · Generate to match your script"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
