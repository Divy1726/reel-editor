import { beatWarnings } from "./performance/lineBeat.js";
import { actingEnabled, actingStrength } from "./performance/strength.js";
import { createLooks, flatCast } from "./characterLooks.js";
import { BodyEditor } from "./BodyEditor.jsx";
import { ShirtEditor } from "./ShirtEditor.jsx";
import { Pencil } from "lucide-react";
import { starred, castOptions, groupFor, repairCast } from "./castChoices.js";
import { Speakers } from "./Speakers.jsx";
import { speakerVoice, discussion } from "./speakers.js";
import { catalog, acquire } from "./catalog.js";
import { ShotView } from "./ShotView.jsx";
import { sceneReview } from "./sceneReview.js";
import { shotManifest } from "./shotRecipe.js";
import { download } from "./media.js";
import { MotionLibrary } from "./MotionLibrary.jsx";
import { SetControls } from "./SetControls.jsx";
import { DirectionMenu } from "./CastBench.jsx";
import { carSet, inCar } from "./vehicle.js";
import { dressShot, wardrobePlan, wardrobeKey } from "./wardrobe.js";
import { CastBench, rehearsal, HandMenu, ActingMenu } from "./CastBench.jsx";
import { Wardrobe } from "./Wardrobe.jsx";
import "./wardrobe.css";
import { partners } from "./worldActions.js";
import { PersonalSounds } from "./PersonalLibrary.jsx";
import { previewCues } from "./personal.js";
import { effects } from "./audioTools.js";
import { soundLayers } from "./worldAudio.js";
import { WorldLibrary, WorldLink, worldName } from "./WorldLibrary.jsx";
import {
  shotWorld,
  worldLight,
  worldInfo,
  crowdModes,
  weatherModes,
} from "./worldCatalog.js";
import React, { useRef, useEffect, useState } from "react";
import {
  Clapperboard,
  Globe2,
  Mic,
  Box,
  Film,
  SlidersHorizontal,
  RefreshCw,
  Plus,
  Check,
  Play,
  Lock,
  Unlock,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { audio, importFile, store, flushOnExit } from "./media.js";
import { ratios, dimensions } from "./model.js";
import { activeProfile, original } from "./learning.js";
import { localRequest } from "./director.js";
import { parseStory, choices, soundFor, recoverShotAction } from "./story.js";
import {politicalCast} from "./politicalCast.js";
import { stageTwoCast } from "./stageTwoCast.js";
import { originals, guestCast } from "./characters.js";
import {
  narration,
  readNarration,
  storyboard,
  outlineFor,
  direct,
} from "./narration.js";
import { DirectorControls, profileDirection } from "./DirectorControls.jsx";
import { learnShot, tasteFor } from "./visualGuide.js";
import { planKey } from "./scenePlan.js";
import { timingWarning } from "./shotSchedule.js";
import { stage } from "./clayStage.js";
import { mouth } from "./hookMovie.js";
import Production from "./Production.jsx";
import { RoleLibrary, VoicePreview } from "./RoleLibrary.jsx";
import {
  voicesFor,
  chooseCharacter,
  withLibraryRoles,
} from "./castRoles.js";
import { menu, UploadFile } from "./ScriptFields.jsx";
import "./script-studio.css";
const tabs = {
  Create: Clapperboard,
  Voices: Mic,
  Characters: Box,
  "World Library": Globe2,
  Scenes: Film,
  Settings: SlidersHorizontal,
};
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
  world: "Auto",
  weather: "Auto",
  crowd: "Auto",
  worldTime: "Auto",
  ambience: true,
  environments: [],
  ratio: "9:16",
  profile: "default",
  script: "",
  brief: "",
  voices: [],
  people: [],
  linked: {},
  map: { Boy: "default", Girl: "default", Narrator: "default" },
  cast: { Boy: "boy", Girl: "girl" },
  wardrobe: {},
  speed: 1,
  gap: 0.13,
  dictionary: "",
  mode: "Auto",
  seconds: 8,
  quality: 720,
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
    d.track ? null : d.brief,
    d.track ? null : planKey(d),
    d.track?.id,
    d.map,
    d.voices.map((v) => v.version),
    d.gap,
    d.speed,
    d.dictionary,
    d.readings,
    d.maxThink,
    Object.entries(d.speakers || {}).map(([key, value]) => [key, value.voice]),
    d.planEdits,
  ]);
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
function View(props) {
  return <ShotView {...props} renderer={StageView} />;
}
function StageView({
  shot,
  cast,
  inspect,
  ratio,
  pcm,
  playback,
  paused,
  seek,
}) {
  const rotate = inspect && !flatCast(shot.look, cast[shot.actor]);
  const el = useRef(),
    angle = useRef(0),
    drag = useRef(),
    timer = useRef(),
    [error, fail] = useState("");
  const live = useRef();
  live.current = { playback, pcm, paused, seek };
  const renderer = useRef();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    el.current.replaceChildren(canvas);
    const [w, h] = dimensions(ratio, 360);
    try {
      const view = stage(canvas, w, h, false, true, true);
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
    angle.current = 0;
    fail("");
    async function start() {
      if (dead) return;
      const draw = await rendererJob.view.load(shot, cast, inspect);
      if (dead) return;
      const begin = performance.now();
      let previousFrame, previousAngle;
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
          : (live.current.seek ?? ((now - begin) / 1000) % duration);
        const frame = Math.min(duration, Math.max(0, t));
        if (frame === previousFrame && angle.current === previousAngle) return;
        previousFrame = frame;
        previousAngle = angle.current;
        draw(
          frame,
          pcm ? mouth(pcm, shot.start + frame) : 0.22 + 0.2 * Math.sin(t * 9),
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
          cursor: rotate ? "grab" : "default",
        }}
        onPointerDown={(e) => {
          if (rotate) {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (rotate && drag.current != null) {
            angle.current += (e.clientX - drag.current) * 0.016;
            drag.current = e.clientX;
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
      />
    </>
  );
}
// Mount the editor only after ownership so a queued tab reads a fresh
// IndexedDB snapshot, even when the first tab is generating in the background.
export default function ScriptStudio(props) {
  const [state, setState] = useState("opening");
  useEffect(() => {
    if (!navigator.locks?.request) {
      setState("active");
      return;
    }
    let release;
    const hold = new Promise((resolve) => {
      release = resolve;
    });
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => setState("waiting"), 350);
    navigator.locks
      .request("reelforge:" + draftKey, { signal }, () => {
        clearTimeout(timer);
        if (signal.aborted) return;
        setState("active");
        return hold;
      })
      .catch(() => {
        clearTimeout(timer);
        if (!signal.aborted) setState("error");
      });
    return () => {
      clearTimeout(timer);
      controller.abort();
      release();
    };
  }, []);
  if (state === "active") return <ScriptEditor {...props} />;
  return (
    <div
      className="sr-shell"
      role="dialog"
      aria-label="Script to Reel"
      aria-modal="true"
    >
      <div className="sr-top">
        <Clapperboard size={21} />
        <strong>Script to Reel</strong>
        <span role="status">
          {state === "waiting"
            ? "Draft open in another tab. Choose Done there to continue here."
            : state === "error"
              ? "Could not open the draft safely. Close and try again."
              : "Opening draft…"}
        </span>
        <b />
        <button onClick={() => props.close()}>Close</button>
      </div>
    </div>
  );
}
function ScriptEditor({ studio, ratio, close, build }) {
  const form = useRef();
  const [production, showProduction] = useState(false);
  const [draft, set] = useState(null),
    [error, fail] = useState(""),
    [status, setStatus] = useState({}),
    [busy, stageText] = useState(""),
    [tab, open] = useState("Create");
  const [detail, zoom] = useState(false);
  const [pose, setPose] = useState(rehearsal);
  const [role, setRole] = useState("Boy"),
    [adding, toggle] = useState(false),
    [showCast, showCharacter] = useState(false),
    [index, select] = useState(0),
    [preview, setPreview] = useState(null),
    [playback, setPlayback] = useState(0);
  const [sample, setSample] = useState(
      "There's always more to discover about the person you love.",
    ),
    [saved, setSaved] = useState(true);
  const previewSounds = useRef([]);
  const ctrl = useRef(),
    player = useRef(),
    schedule = useRef([]);
  const d = draft || initial;
  useEffect(() => {
    if (error || !busy) form.current?.scrollTo(0, 0);
  }, [error, tab]);
  const update = (fields) => {
    setSaved(false);
    set((old) => {
      const next = { ...old, ...fields };
      if (old?.script !== next.script || old?.brief !== next.brief)
        delete next.maxReport;
      if (old?.script !== next.script) delete next.readings;
      if (
        old?.script !== next.script ||
        old?.brief !== next.brief ||
        old?.drawnSet !== next.drawnSet ||
        old?.world !== next.world ||
        old?.worldTime !== next.worldTime
      )
        delete next.planEdits;
      if (old?.voiceChecks?.length && voiceKey(old) !== voiceKey(next))
        delete next.voiceChecks;
      return next;
    });
  };
  const [installed, setInstalled] = useState([]);
  const [favorites, stars] = useState([]);
  const [printing, editPrint] = useState(false);
  const [candidate, auditionActor] = useState(null);
  useEffect(() => {
    store("character-browse-v1")
      .then((ids) => stars(ids || []))
      .catch(() => {});
  }, []);
  function toggleStar(id) {
    const next = favorites.includes(id)
      ? favorites.filter((k) => k !== id)
      : [id, ...favorites];
    stars(next);
    store("character-browse-v1", next).catch(() =>
      fail("Could not save favorites."),
    );
  }
  const refresh = React.useCallback(
    () =>
      catalog()
        .then(setInstalled)
        .catch((e) => fail(e.message)),
    [],
  );
  useEffect(() => {
    refresh();
  }, [refresh, tab === "Characters"]);
  useEffect(() => {
    if (!draft) return;
    const fields = repairCast(d, installed);
    if (fields) update(fields);
  }, [draft, installed]);
  function selectActor(role, value, assignment) {
    const item = installed.find((x) => x.id === value);
    if (item) {
      const group = groupFor(d, item);
      if (group === "Undefined") assignment = true;
      else if (group !== role) {
        role = group;
        setRole(group);
      }
    }
    const apply = (actor) => {
      const fields = chooseCharacter(d, role, value);
      if (tab === "Characters" && stageTwoCast.some(c => c.id === value)) {
        setPose(rehearsal);
        zoom(false);
      }
      const keep = new Set(Object.values(fields.cast));
      const people = d.people.filter((c) => !c.installed || keep.has(c.id));
      if (actor) people.push(actor);
      update({
        ...fields,
        people,
        ...(assignment
          ? { castGroups: { ...d.castGroups, [value]: role } }
          : {}),
      });
      if (assignment) {
        auditionActor(null);
        setRole(role);
        showCharacter(true);
      }
      if (item)
        store("cast-recent")
          .then((old) =>
            store(
              "cast-recent",
              [value, ...(old || []).filter((x) => x !== value)].slice(0, 10),
            ),
          )
          .catch(() => {});
    };
    if (!item || d.people.some((c) => c.id === value)) return apply();
    if (assignment && candidate?.id === value) return apply(candidate);
    run("Preparing " + item.name, async (signal) => {
      const actor = await acquire(item);
      signal.throwIfAborted();
      apply(actor);
    });
  }
  const people = [...originals, ...guestCast, ...stageTwoCast, ...politicalCast, ...d.people];
  const cast = Object.fromEntries(
    ["Boy", "Girl"].map((r, i) => [
      r,
      people.find((c) => c.id === d.cast[r]) || originals[i],
    ]),
  );
  const inspect = tab === "Characters";
  const person = cast[role];
  const tryingCast = tab === "Create" && showCast && !!person;
  const changed = !!d.shots.length && d.analysis?.key !== planKey(d);
  const accents = React.useMemo(() => beatWarnings(d.script, d.brief), [d.script, d.brief]);
  const conflict = React.useMemo(() => timingWarning(d.brief), [d.brief]);
  const shot = d.shots[index];
  const shotIssues = React.useMemo(() => sceneReview(d.shots,d), [d.shots,d.wardrobe,d.brief,d.script,d.analysis]);
  const reviewIndices = React.useMemo(
    () => shotIssues.flatMap((issues, i) => (issues.length ? [i] : [])),
    [shotIssues],
  );
  const plan = changed ? null : d.analysis?.plan;
  const browsing = tab === "World Library";
  const [trial, setTrial] = useState({
    actor: "Auto",
    action: "Auto",
    lens: "Wide",
  });

  const audition =
    browsing ||
    (tab === "Create" &&
      !tryingCast &&
      d.mode !== "Upload" &&
      d.world !== "Auto" &&
      (!shot || changed));
  const chosen = d.world === "Auto" ? "Beach Party" : d.world;
  const wardrobeRules = React.useMemo(
    () =>
      wardrobePlan({
        brief: d.brief,
        analysis: changed ? null : d.analysis,
        shots: changed ? [] : d.shots,
      }),
    [d.brief, d.shots, changed, d.analysis],
  );
  // Preview the actual role's set. A phone listener never borrows the
  // caller's clothing, props or location just because that shot was selected.
  const fittingShot = React.useCallback(
    (r) => {
      if ((inspect || tryingCast) && cast[r]?.stageTwo)
        return { ...demo, place: cast[r].previewPlace, actor: r, who: r, locked: false };
      const visible = (s) =>
        s &&
        (s.actor === r || s.actor === "Both") &&
        (!s.focus || s.focus === "Performance");
      const sameSet =
        shot?.locked &&
        !shot.lockedOutfits &&
        !shot.hidden &&
        !shot.context?.remote &&
        !shot.family &&
        !plan?.remote &&
        (!shot.focus || shot.focus === "Performance");
      const saved = sameSet
        ? shot
        : !changed && (visible(shot) ? shot : d.shots.find(visible));
      const place =
        saved?.place ||
        plan?.staging?.cast?.[r]?.place ||
        (d.world !== "Auto" ? d.world :
          wardrobeRules.find(rule => rule.role === r && rule.places.length && (!rule.range || rule.range[0] === 0))?.places[0] ||
          cast[r]?.previewPlace || (inspect ? "Home" : "Cafe"));
      return {
        ...demo,
        ...(saved || {}),
        place,
        actor: r,
        who: r,
        locked: !!(sameSet && !d.wardrobe?.[wardrobeKey(r, cast[r])] && !printing),
        wardrobe: undefined,
      };
    },
    [d.shots, shot, changed, d.world, plan, inspect, tryingCast, d.wardrobe, printing, wardrobeRules, cast.Boy, cast.Girl],
  );
  const setup = React.useMemo(() => {
    if (audition) {
      const action =
        browsing && trial.action !== "Auto"
          ? trial.action
          : worldInfo(chosen)?.crowd === "Party"
            ? "Dance"
            : "Stand";
      const actor = partners.includes(action)
        ? "Both"
        : browsing && trial.actor !== "Auto"
          ? trial.actor
          : role === "Girl"
            ? "Girl"
            : "Boy";
      return shotWorld(
        {
          ...demo,
          actor,
          place: chosen,
          action,
          sound: soundFor(action),
          mood:
            {
              Cry: "Sad",
              Laugh: "Laughing",
              Argue: "Angry",
              "Hide phone": "Nervous",
              Shrug: "Confused",
            }[action] || "Happy",
          lens: browsing ? trial.lens : "Wide",
          light:
            d.worldTime !== "Auto" ? d.worldTime : worldLight(chosen) || "Day",
          crowd: d.crowd,
          weather: d.weather,
        },
        d,
      );
    }
    if (inspect || tryingCast) {
      const fitted = fittingShot(role);
      const demoPose = inspect ? pose : rehearsal;
      // Keep a locked performance pose, but audition the chosen actor alone.
      if (tryingCast && fitted.locked && !printing)
        return {
          ...shotWorld(fitted, d),
          actor: role,
          who: role,
          roleCast: undefined,
          discussion: undefined,
          extra: undefined,
          insert: false,
          fox: undefined,
          hidden: false,
          offscreen: false,
          lens: fitted.lens === "Reveal" ? "Wide" : fitted.lens,
        };
      return {
        ...shotWorld(fitted, d),
        actor: role,
        who: role,
        roleCast: undefined,
        discussion: undefined,
        fox: undefined,
        extra: undefined,
        portrait: true,
        insert: false,
        regions: [],
        cameraPath: undefined,
        locked: false,
        previousAction: undefined,
        action: "Stand",
        lens: "Wide",
        focus: "Performance",
        mood: "Happy",
        family: false,
        hidden: false,
        drink: false,
        offscreen: false,
        context: { lead: fitted.context?.lead },
        mouthCues: [],
        words: [],
        marks: false,
        performanceLayer: actingEnabled(d),
        ...(inspect || (tryingCast && person?.stageTwo)
          ? {
              look: d.look,
              crowd: "Off",
              ...demoPose,
              inspectDetail: inspect && detail,
              cardPreview: !!person?.stageTwo && demoPose === rehearsal,
              expression: demoPose.mood,
              performance: null,
              holdReaction: false,
              sofa: false,
              subtle: false,
              context: {},
              text: "",
              note: "",
              direction: "",
              moodHint: "",
              timing: null,
              gestureWindow: null,
              actingWindow: null,
              actingCue: demoPose.actingCue || "Auto",
              motionWindow: null,
              start: 0,
              end: 3,
              speechEnd: 3,
              who: demoPose.action === "Listen" ? "Narrator" : role,
            }
          : {}),
      };
    }
    return shotWorld(shot || demo, d);
  }, [
    role,
    shot,
    inspect,
    tryingCast,
    printing,
    d.mode,
    d.look,
    d.lipLeadMs,
    d.performanceLayer,
    d.actingStrength,
    d.marks,
    chosen,
    audition,
    browsing,
    trial,
    d.drawnSet,
    d.worldTime,
    d.weather,
    d.crowd,
    d.environments,
    fittingShot,
    detail,
    pose,
  ]);
  const scene = React.useMemo(() => {
    const dressed = dressShot(
      setup,
      candidate && tryingCast
        ? { ...d, cast: { ...d.cast, [role]: candidate.id } }
        : d,
      (inspect || tryingCast) && person?.stageTwo ? [] : wardrobeRules,
    );
    if (inspect && person && pose.originalId === person.id)
      dressed.costumes[role] = {
        ...dressed.costumes[role],
        style: "original",
        color: undefined,
        accent: undefined,
      };
    return dressed;
  }, [
    setup,
    d.wardrobe,
    d.prints,
    d.cast,
    d.fits,
    candidate,
    tryingCast,
    d.analysis,
    wardrobeRules,
    inspect,
    person,
    pose.originalId,
    role,
  ]);
  const wardrobeFields = { d, cast, rules: (inspect || tryingCast) && person?.stageTwo ? [] : wardrobeRules, scene: fittingShot };
  const active = activeProfile(studio);
  const recording = preview?.key === voiceKey(d) ? preview.recording : null;
  let story;
  try {
    story = parseStory(d.script);
  } catch {}
  const lines = story?.lines || [];
  let groupIssue="";
  if(d.mode!=="Upload")try { discussion(lines,d); }catch(error){groupIssue=error.message}
  function silence() {
    for (const node of previewSounds.current) {
      node.stop();
      node.disconnect();
    }
    previewSounds.current = [];
  }
  const playGeneration = useRef(0);
  function stop() {
    playGeneration.current++;
    silence();
    schedule.current.forEach(clearTimeout);
    schedule.current = [];
    player.current?.stop();
    player.current = null;
    setPlayback(0);
  }
  function go(t, create = false) {
    if (!busy) {
      stop();
      editPrint(false);
      auditionActor(null);
      fail("");
      toggle(create);
      if (browsing && t !== tab)
        setTrial({ actor: "Auto", action: "Auto", lens: "Wide" });
      showCharacter(t === "Create" && tab === "Characters");
      if (t === "Characters" && role === "Narrator") setRole("Boy");
      open(t);
    }
  }
  async function play(pcm, from = 0, to = pcm.length / 24000) {
    stop();
    const token = playGeneration.current;
    await audio.resume();
    let samples;
    if (
      browsing ||
      (tab === "Scenes" && d.sfx && !uploads && !(d.track && d.mixed))
    ) {
      try {
        samples = await previewCues(browsing ? [scene] : d.shots);
      } catch (err) {
        fail(err.message);
        return;
      }
    }
    if (token !== playGeneration.current) return;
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
        silence();
        player.current = null;
        setPlayback(0);
      }
    };
    player.current = node;
    if (
      browsing ||
      (tab === "Scenes" && d.sfx && !uploads && !(d.track && d.mixed))
    ) {
      const events = browsing ? [{ ...scene, start: 0, end: to }] : d.shots;
      const end = Math.min(to, events.at(-1)?.end ?? 0);
      if (end > from)
        effects(
          {
            mute: {},
            sceneAsset: "preview",
            clips: [
              {
                asset: "preview",
                isHook: true,
                start: 0,
                end,
                track: "visual",
              },
            ],
            sfx: true,
            bed: d.bed,
            sfxVolume: d.sfxVolume ?? 55,
            voice: browsing ? undefined : "narration",
            sceneSounds: events.map((s) => ({
              ...s,
              ambience: d.ambience ? "Auto" : "Off",
            })),
          },
          audio,
          from,
          previewSounds.current,
          (e) => samples?.get(e.sound),
        );
    }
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
        set(
          withLibraryRoles({
            ...initial,
            ratio,
            ...old,
            shots: (old?.shots ?? []).map(recoverShotAction),
            ...(old?.sourceProfile === active.id &&
            [original, ...studio.profiles].some((p) => p.id === old.profile)
              ? { profile: old.profile, taste: tasteFor(old.profile) }
              : profileDirection(active.id)),
            sourceProfile: active.id,
          }),
        ),
      )
      .catch(() => fail("Unable to read local draft storage."));
    localRequest("status")
      .then(setStatus)
      .catch((e) => {
        setStatus({ voice: false, director: false });
        fail(e.message);
      });
    return () => {
      ctrl.current?.abort();
      playGeneration.current++;
      silence();
      schedule.current.forEach(clearTimeout);
      player.current?.stop();
    };
  }, []);
  React.useLayoutEffect(() => {
    if (!draft || saved) return;
    let stale = false,
      saving;
    const flush = () =>
      (saving ??= store(draftKey, d)
        .then(() => {
          if (!stale) setSaved(true);
        })
        .catch(() => {
          if (!stale) fail("Draft storage full. Free space before closing.");
          saving = undefined;
        }));
    const task = setTimeout(flush, 500);
    const unsubscribe = flushOnExit(flush);
    import.meta.hot?.on("reelforge:stop", flush);
    return () => {
      stale = true;
      clearTimeout(task);
      unsubscribe();
      import.meta.hot?.off("reelforge:stop", flush);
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
  const voiceMenu = (role) =>
    menu(role + " voice", d.map[role], voicesFor(d, role), (value) =>
      update({ map: { ...d.map, [role]: value } }),
    );
  const personRole = role;
  const casting = (role) => {
    const options = castOptions(d, installed, role);
    const current = cast[role];
    if (
      !options.some((x) => x.id === current.id) &&
      current.installed &&
      !installed.some((x) => x.id === current.id) &&
      [role, "Undefined"].includes(groupFor(d, current))
    )
      options.unshift(current);
    function previewRole() {
      auditionActor(null);
      setRole(role);
      showCharacter(true);
    }
    return (
      <div className="sr-cast-field">
        <button
          type="button"
          className="sr-pencil"
          aria-label={"Edit " + role + " clothing print"}
          title="Clothing print"
          aria-expanded={printing && role === personRole}
          onClick={() => {
            previewRole();
            editPrint(!(printing && role === personRole));
          }}
        >
          <Pencil size={14} />
        </button>
        {menu(
          role + " character",
          d.cast[role],
          starred(options, favorites, d.cast[role]),
          (value) => {
            previewRole();
            selectActor(role, value);
          },
          previewRole,
        )}
      </div>
    );
  };
  function supportingActor(id) {
    const assign = (person) =>
      changeShot({
        extra: person
          ? {
              person,
              action: shot.extra?.action || "Stand",
              side: shot.extra?.side || "Right",
              mood: shot.extra?.mood || "Calm",
            }
          : undefined,
        ...(person
          ? { lens: "Wide", focus: "Performance", cameraMove: "Steady" }
          : {}),
      });
    if (id === "none") return assign(null);
    const known = people.find((x) => x.id === id);
    if (known) return assign(known);
    run("Preparing supporting character", async (signal) => {
      const actor = await acquire(installed.find((x) => x.id === id));
      signal.throwIfAborted();
      assign(actor);
    });
  }
  function localActor(role, id) {
    const overrides = { ...shot.roleCast };
    if (!id) {
      delete overrides[role];
      changeShot({
        roleCast: overrides,
        autoSpeaker: { ...shot.autoSpeaker, [role]: null },
      });
      return;
    }
    const known = people.find((x) => x.id === id);
    if (known) {
      changeShot({
        roleCast: { ...overrides, [role]: known },
        autoSpeaker: { ...shot.autoSpeaker, [role]: null },
      });
      return;
    }
    run("Preparing scene character", async (signal) => {
      const actor = await acquire(installed.find((i) => i.id === id));
      signal.throwIfAborted();
      changeShot({
        roleCast: { ...overrides, [role]: actor },
        autoSpeaker: { ...shot.autoSpeaker, [role]: null },
      });
    });
  }
  function changeShot(fields) {
    if (!d.classicDirection) learnShot(d.profile, fields);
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

  function previewScenes(redo) {
    run("Preparing script", async (signal) => {
      if (!ready)
        throw Error(
          "Run Install Local AI.cmd and Install Script to Reel.cmd, then reopen this workspace.",
        );
      if (d.mode === "Upload" && !d.upload)
        throw Error("Choose a hook video first.");
      const settings = d.maxThink
        ? { ...studio.settings, beam: Math.max(5, studio.settings.beam || 4) }
        : studio.settings;
      const result = await narration(d, settings, signal, stageText, redo);
      signal.throwIfAborted();
      const { recording: r, analysis } = result;

      let { shots } = await storyboard(
        { ...d, mouthReady: status.mouth },
        result,
        settings,
        signal,
        stageText,
      );
      let maxReport = d.maxReport;
      if (d.maxThink && redo == null) {
        const { cameraReview, maxSummary } = await import("./maxThink.js");
        const review = shots.length
          ? await cameraReview(
              { ...d, analysis, shots, reviewPCM: r.pcm },
              cast,
              signal,
              stageText,
            )
          : null;
        if (review) shots = review.shots;
        maxReport = maxSummary(r.takeAudit, review?.stats);
      }
      signal.throwIfAborted();
      setPreview({ key: voiceKey(d), recording: r });
      const next = {
        ...d,
        analysis,
        maxReport,
        voiceChecks: r.speechReview,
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
      open("Scenes");
    });
  }
  const generateButton = (
    <button
      className="sr-primary"
      disabled={!ready || !lines.length || !!groupIssue}
      onClick={() => {
        stop();
        fail("");
        showProduction(true);
      }}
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
    new Set(
      lines.filter((l) => l.who !== "Narrator").map((l) => speakerVoice(d, l)),
    ).size === 1;
  const unknown = starred(
    installed.filter((x) => !x.error && groupFor(d, x) === "Undefined"),
    favorites,
  );
  const castFields = (
    <div className="sr-fields">
      {!d.track && voiceMenu("Narrator")}
      {menu(
        "AI Studio profile",
        d.profile,
        [original, ...studio.profiles],
        (profile) => update(profileDirection(profile)),
      )}
      {!d.track && voiceMenu("Boy")}
      {casting("Boy")}
      {!d.track && voiceMenu("Girl")}
      {casting("Girl")}
    </div>
  );
  // Never expose a blank draft during a lock handover or storage read.
  // If loading fails, leave the saved draft untouched and allow closing.
  if (!draft)
    return (
      <div className="sr-shell" role="dialog" aria-modal="true" aria-label="Script to Reel">
        <div className="sr-top">
          <Clapperboard size={21} />
          <strong>Script to Reel</strong>
          <span role={error ? "alert" : "status"}>{error || "Loading saved draft…"}</span>
          <b />
          <button onClick={close}>Close</button>
        </div>
      </div>
    );
  if (production)
    return (
      <Production
        initial={d}
        studio={studio}
        status={status}
        cast={cast}
        View={View}
        Player={Player}
        build={build}
        persist={(next) => store(draftKey, next)}
        save={(next, r) => {
          set(next);
          setSaved(false);
          if (r) setPreview({ key: voiceKey(next), recording: r });
        }}
        back={() => {
          select(0);
          showProduction(false);
        }}
      />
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
            : status.director === false || status.voice === false || (!d.track && status.speech === false)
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
            {browsing && (
              <WorldLibrary
                scene={scene}
                trial={trial}
                changeTrial={(fields) => {
                  stop();
                  setTrial({ ...trial, ...fields });
                }}
                d={d}
                update={(fields) => {
                  stop();
                  update(fields);
                }}
                run={run}
                go={go}
              />
            )}
            {tab === "Create" && (
              <>
                <h2>Start with a script</h2>
                <p>
                  Describe the story, then paste the words you want to hear.
                </p>
                <label className="sr-brief">
                  Creative brief{" "}
                  <small>
                    Optional ·{" "}
                    {(d.brief.match(/\S+/g) || []).length.toLocaleString(
                      "en-US",
                    )}{" "}
                    words
                  </small>
                  <textarea
                    aria-label="Creative brief"
                    aria-describedby="sr-brief-help"
                    rows={3}
                    placeholder="What's really happening? Describe the mood, setting, who is on screen and when to reveal the twist."
                    value={d.brief}
                    onChange={(e) => update({ brief: e.target.value })}
                  />
                </label>
                <div className="sr-hint" id="sr-brief-help">
                  <span>Direction only</span>Never spoken or shown in captions.
                  Long briefs are read in sections. Give each person a real
                  location. For a timed reveal, write{" "}
                  <b>Reveal after “exact dialogue”.</b>
                </div>
                <DirectorControls d={d} update={update} key={d.profile} />
                {conflict && (
                  <p role="note" className="sr-warning">
                    {conflict}
                  </p>
                )}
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
                {accents.length > 0 && (
                  <details className="sr-warning">
                    <summary>Check acting tags ({accents.length})</summary>
                    {accents.map((issue, i) => <p key={i}>{issue}</p>)}
                  </details>
                )}
                <div className="sr-row">
                  <b />
                  {!d.track && (
                    <button onClick={() => go("Voices", true)}>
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
                {!uploads && (
                  <WorldLink d={d} open={() => go("World Library")} />
                )}
                <details>
                  <summary>Script tags &amp; scene tips</summary>
                  <p>
                    For a timed brief, write{" "}
                    <code>0–5s | Boy listening | Close-up</code>. Add a camera
                    or action note below, then{" "}
                    <code>Girl: “Where are you?”</code> using the exact script
                    words. Use [boy], [girl] and [narrator] for reliable
                    casting. The selected visual style controls the render.
                  </p>
                  <p>
                    Use tags like <b>[girl, soft, sarcastic]</b> or{" "}
                    <b>[boy, nervous]</b> for facial expressions and Turbo
                    delivery. Imported audio keeps its original performance. Use
                    the brief for the real location, genre, relationships and
                    emotions. For example, “Setting: Office. Lead: Girl. A tense
                    call. She says she is home. Show his reaction only after the
                    surprise.”
                  </p>
                  <p>
                    For extra control, add a brief line like{" "}
                    <code>@2: Girl | Office | Turn | Close</code>. Count spoken
                    lines only. Use “Reveal on line 5” to introduce a hidden
                    character. Keep the reveal inside the hook.
                  </p>
                  <p>
                    For precise staging, put [scene: Boy | Cafe | Call | Close]
                    before the dialogue. For hand direction, try [scene: Girl |
                    Talk | Gesture: Two | Acting: wink]. A held phone or drink
                    keeps its grip. The scene stays active for that speaker’s
                    lines until the next speaker, scene or [scene: Auto]. Use @2
                    in the brief to change just line 2. Time ranges follow
                    matching dialogue when the recording is shorter or longer
                    than planned. Directions stay silent.
                  </p>
                  <p>
                    In the brief, use an arrow to plan a route like Sunset Beach
                    → Beach Party → Nightclub. Let Auto choose sets, or try
                    [scene: Both | Beach Party | Couple dance | Wide | Party
                    crowd] and [scene: Girl | Nightclub | Selfie | Medium]. Use
                    “no crowd” for an empty set. Crowd and lighting stay on that
                    set until a new scene or [scene: Auto].
                  </p>
                  <p>
                    Car actions include Parked car, Idle car, Drive, Passenger
                    and Sit on hood. Try{" "}
                    <code>[scene: Girl | Parking | Sit on hood | Wide]</code>.
                  </p>
                  <p>
                    Use [boy], [girl] and [narrator] to switch voices. Try
                    [girl, suspicious] for expressions. For additional speakers,
                    use [boy: Max, calm], [boy: Sam] or [girl: Maya]. Assign
                    each below. For a shared wide shot, put <code>[group: Arlo | Nia | Kian]</code> before the speaker tag. Repeat on each shared line. For remote scenes use <code>[call: Arlo | Nia]</code> once, then <code>[mode: Audio]</code>, Video or Conference. Add <code>[location: Nia | Cafe | Day]</code> per caller. Close with <code>[/call]</code>. Add [short pause], [long pause], [laugh] or
                    [chuckle]. Put [outro] before your ending.
                  </p>
                  <p>
                    Optional scene controls include{" "}
                    <code>Gaze: Partner | Move: Arc left | Energy: Subtle</code>
                    . Set them per shot in Scenes or per range in Animation.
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
                {d.track && (
                  <div className="sr-recording">
                    <span className="truncate">Recording · {d.track.name}</span>
                    <button onClick={() => go("Settings")}>
                      Manage recording
                    </button>
                  </div>
                )}
                {!uploads && (
                  <div className="sr-fields">
                    {menu(
                      "Visual style",
                      d.look,
                      createLooks,
                      (look) => update({ look }),
                    )}
                    <label className="sr-check">
                      <input type="checkbox" checked={actingEnabled(d)}
                        onChange={(e) => update({ performanceLayer: e.target.checked })} />
                      Expressive acting
                    </label>
                    {actingEnabled(d) && (
                      <label className="sr-acting-strength">
                        <span>Acting strength <strong>{actingStrength(d)}</strong></span>
                        <input type="range" aria-label="Acting strength" min="0" max="200" step="1"
                          value={actingStrength(d)}
                          onChange={(e) => update({ actingStrength: Number(e.target.value) })} />
                        <small><span>0 Subtle</span><span>100 Balanced</span><span>200 Full</span></small>
                      </label>
                    )}
                    {(d.look === "Toon" || d.look === "M2D" || d.look === "Ink") && (
                      <label className="sr-check">
                        <input
                          type="checkbox"
                          aria-label="Comic reactions"
                          checked={d.marks}
                          onChange={(e) => update({ marks: e.target.checked })}
                        />
                        Comic reactions · ! / ?
                      </label>
                    )}
                    {(d.look === "Toon" || d.look === "M2D") && (
                      <label>
                        Lip lead · {d.lipLeadMs ?? 45} ms
                        <input type="range" aria-label="Lip lead" min="40" max="60" step="5"
                          value={d.lipLeadMs ?? 45}
                          onChange={(e) => update({ lipLeadMs: Number(e.target.value) })} />
                        <small>How early the mouth moves before speech.</small>
                      </label>
                    )}
                  </div>
                )}
                {castFields}
                {!!unknown.length && (
                  <div className="sr-undefined">
                    {menu(
                      "Undefined character",
                      candidate?.id || "none",
                      [
                        { id: "none", name: "Preview unassigned characters" },
                        ...unknown,
                      ],
                      (id) => {
                        const item = unknown.find((x) => x.id === id);
                        if (!item) {
                          auditionActor(null);
                          return;
                        }
                        run("Preparing preview", async (signal) => {
                          const actor = await acquire(
                            installed.find((x) => x.id === id),
                          );
                          signal.throwIfAborted();
                          editPrint(false);
                          setRole("Boy");
                          showCharacter(true);
                          auditionActor(actor);
                        });
                      },
                    )}
                    {candidate && (
                      <div className="sr-row">
                        {["Boy", "Girl"].map((r) => (
                          <button
                            key={r}
                            onClick={() => selectActor(r, candidate.id, true)}
                          >
                            Assign to {r}
                          </button>
                        ))}
                        <button onClick={() => auditionActor(null)}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {printing && tryingCast && (
                  <ShirtEditor
                    {...{ person, role, d, update }}
                    close={() => editPrint(false)}
                  />
                )}
                {groupIssue && <p role="alert">{groupIssue}</p>}
                <Speakers
                  {...{ d, lines, installed, run, update, favorites }}
                />
                {!uploads && (
                  <Wardrobe
                    {...wardrobeFields}
                    roles={["Boy", "Girl"]}
                    activeRole={role === "Girl" ? "Girl" : "Boy"}
                    update={update}
                    preview={(r) => {
                      setRole(r);
                      auditionActor(null);
                      showCharacter(true);
                    }}
                  />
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
                    (mode) => {
                      showCharacter(false);
                      update({ mode });
                    },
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
                <label className="sr-check">
                  <input
                    type="checkbox"
                    checked={!!d.maxThink}
                    onChange={(e) => update({ maxThink: e.target.checked })}
                  />
                  Max Think
                </label>
                {d.maxThink && (
                  <p>
                    Second story pass, up to three retries for unclear generated
                    lines and camera checks before a 1080p render. Allows
                    longer processing. Locked shots stay protected.
                  </p>
                )}
                {d.maxThink && d.maxReport && (
                  <small>Last run · {d.maxReport}</small>
                )}
                <div className="sr-row sr-actions">
                  <button
                    disabled={!ready || !lines.length || !!groupIssue}
                    onClick={() => previewScenes()}
                  >
                    Preview scenes
                  </button>
                  {generateButton}
                </div>
                <p>
                  Review the story first. Generating replaces the timeline and
                  Undo restores it.
                </p>
              </>
            )}
            {(tab === "Voices" || inspect) && (
              <RoleLibrary
                {...{ favorites, toggleStar }}
                installed={installed}
                refresh={refresh}
                selectActor={selectActor}
                d={d}
                update={update}
                role={role}
                changeRole={(r) => {
                  stop();
                  fail("");
                  setRole(r);
                }}
                voice={tab === "Voices"}
                adding={adding}
                toggle={(value) => {
                  fail("");
                  toggle(value);
                }}
                run={run}
                play={play}
                stop={stop}
                settings={() => go("Settings")}
              />
            )}
            {inspect && !adding && person && (
              <BodyEditor {...{ person, d, update }} />
            )}
            {inspect && !adding && person && (
              <CastBench
                d={d}
                person={person}
                role={role}
                update={update}
                trial={pose}
                setTrial={setPose}
              />
            )}
            {inspect && !adding && person && (
              <Wardrobe
                {...wardrobeFields}
                roles={[role]}
                update={update}
                expanded
              />
            )}
            {tab === "Scenes" && (
              <>
                <div className="sr-row">
                  <h2>Scene direction</h2>
                  <b />
                  {!uploads && d.shots.length > 0 && !changed && (
                    <button
                      onClick={() =>
                        download(
                          new Blob(
                            [
                              JSON.stringify(
                                shotManifest(d, cast, d.shots),
                                null,
                                2,
                              ),
                            ],
                            { type: "application/json" },
                          ),
                          "ReelForge-shots.json",
                        )
                      }
                    >
                      Export shot plan
                    </button>
                  )}
                </div>
                <p>
                  {uploads
                    ? "Your uploaded clip replaces the 3D opening."
                    : "Direct the opening here. The main editor handles captions and everything after the hook."}
                </p>
                {changed && (
                  <div className="sr-notice">
                    The script, brief or world changed. Update scenes to see the
                    new direction. Matching locked shots stay in place.
                  </div>
                )}
                {!recording && !!d.voiceChecks?.length && (
                  <p className="sr-warning">
                    Check the voice on{" "}
                    {d.voiceChecks.length === 1 ? "line " : "lines "}
                    {d.voiceChecks.join(", ")}. Build the preview to listen and
                    retry in Dialogue.
                  </p>
                )}
                {!uploads && plan && (
                  <div className="sr-plan">
                    <strong>
                      {[
                        plan.tone,
                        plan.route?.length
                          ? plan.route.join(" → ")
                          : plan.remote && plan.other
                            ? plan.lead +
                              " at " +
                              worldName(d, plan.location) +
                              " · " +
                              (plan.lead === "Boy" ? "Girl" : "Boy") +
                              " at " +
                              worldName(d, plan.other)
                            : worldName(d, plan.location),
                        plan.contact !== "Auto" && plan.contact,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </strong>
                    <span>
                      {d.analysis?.sections > 1
                        ? d.analysis.sections + " brief sections · "
                        : ""}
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
                    onClick={() => previewScenes()}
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
                    {!!shot.regions?.length && (
                      <div className="sr-notice">
                        {shot.regions.length} range edits override the base
                        shot.{" "}
                        {shot.locked ? (
                          "Unlock to undo."
                        ) : (
                          <button
                            onClick={() =>
                              changeShot({ regions: shot.regions.slice(0, -1) })
                            }
                          >
                            Undo last range
                          </button>
                        )}
                      </div>
                    )}
                    {reviewIndices.length > 0 && (
                      <div className="sr-row">
                        <small>
                          {reviewIndices.length}{" "}
                          {reviewIndices.length === 1 ? "shot" : "shots"} with
                          notes
                        </small>
                        <b />
                        <button
                          onClick={() => {
                            stop();
                            select(
                              reviewIndices.find((i) => i > index) ??
                                reviewIndices[0],
                            );
                          }}
                        >
                          Next shot with notes
                        </button>
                      </div>
                    )}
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
                            {shotIssues[i]?.length > 0 ? "Review · " : ""}
                            {s.locked ? "Locked · " : ""}
                            {s.start.toFixed(2)}s
                          </small>
                          {worldName(d, s.place)} ·{" "}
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
                        onClick={() =>
                          changeShot({
                            locked: !shot.locked,
                            lockedOutfits: shot.locked
                              ? undefined
                              : scene.costumes,
                          })
                        }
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
                      <span>{shot.speakerName || shot.who} voice</span>
                      {shot.discussion ? shot.discussion.map(m=>m.name).join(" · ") : shot.focus === "Performance"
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
                    {shotIssues[index]?.length > 0 && (
                      <div className="sr-notice">
                        {shotIssues[index].join(" · ")}
                      </div>
                    )}
                    {shot.metrics && (
                      <p>
                        {shot.metrics.frames} frames checked
                        {shot.metrics.external > 0
                          ? " · " + shot.metrics.external + " local clip frames"
                          : ""}
                        {shot.metrics.reframed ? " · Framing adjusted" : ""}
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
                        {Object.entries({
                          ...choices,
                          place: [...choices.place, ...d.environments],
                          weather: weatherModes,
                          crowd: crowdModes,
                        }).filter(([k])=>!shot.discussion || !["actor","focus","lens"].includes(k)).map(([k, list]) => (
                          <React.Fragment key={k}>
                            {menu(
                              {
                                actor: "Cast",
                                focus: "Cutaway",
                                lens: "Camera",
                                place: "Location",
                                weather: "Weather",
                                crowd: "Crowd",
                                sound: "Sound effect",
                                light: "Lighting",
                                mood: "Expression",
                              }[k] || "Action",
                              shot[k] ?? list[0],
                              list,
                              (value) =>
                                changeShot({
                                  [k]: value,
                                  ...(k === "mood"
                                    ? { expression: value }
                                    : {}),
                                  ...(k === "action" && inCar(value)
                                    ? {
                                        place: carSet(value, shot.place),
                                        family: false,
                                        lens: "Wide",
                                      }
                                    : {}),
                                  ...(k === "action" &&
                                  [
                                    "Hug",
                                    "Hold hands",
                                    "Couple dance",
                                  ].includes(value)
                                    ? { actor: "Both" }
                                    : {}),
                                  ...(k === "place" &&
                                  d.worldTime === "Auto" &&
                                  worldLight(value)
                                    ? { light: worldLight(value) }
                                    : {}),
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
                        {shot.discussion ? <small>{shot.call ? "Remote call. Edit the call tags" : "Wide group shot. Edit the group tag"} and Named speakers in Create, then regenerate.</small> : ["Boy", "Girl"]
                          .filter(
                            (r) =>
                              shot.actor === r ||
                              shot.actor === "Both" ||
                              shot.lens === "Reveal",
                          )
                          .map((r) => {
                            const actors = new Map(
                              [
                                ...castOptions(d, installed, r),
                                ...installed.filter((x) => !x.error && groupFor(d, x) === "Undefined"),
                              ].map((a) => [a.id, a]),
                            );
                            if (shot.roleCast?.[r])
                              actors.set(shot.roleCast[r].id, shot.roleCast[r]);
                            return (
                              <React.Fragment key={"cast-" + r}>
                                {menu(
                                  r + " in this scene",
                                  shot.roleCast?.[r]?.id || "inherit",
                                  [
                                    {
                                      id: "inherit",
                                      name: "Reel cast · " + cast[r].name,
                                    },
                                    ...starred(
                                      [...actors.values()],
                                      favorites,
                                      shot.roleCast?.[r]?.id,
                                    ),
                                  ],
                                  (id) =>
                                    localActor(r, id === "inherit" ? null : id),
                                )}
                              </React.Fragment>
                            );
                          })}
                        {!shot.discussion && !inCar(shot.action) && !shot.family && (
                          <>
                            {menu(
                              "Supporting character",
                              shot.extra?.person?.id || "none",
                              [
                                { id: "none", name: "None" },
                                ...starred(
                                  [
                                    ...new Map(
                                      [
                                        ...installed.filter((x) => !x.error),
                                        ...people,
                                        ...(shot.extra
                                          ? [shot.extra.person]
                                          : []),
                                      ].map((x) => [x.id, x]),
                                    ).values(),
                                  ],
                                  favorites,
                                  shot.extra?.person?.id,
                                ),
                              ],
                              supportingActor,
                            )}
                            {shot.extra && (
                              <>
                                {menu(
                                  "Supporting action",
                                  shot.extra.action,
                                  [
                                    "Stand",
                                    "Listen",
                                    "React",
                                    "Wave",
                                    "Point",
                                    "Cheer",
                                    "Dance",
                                    "Clap",
                                  ],
                                  (action) =>
                                    changeShot({
                                      extra: { ...shot.extra, action },
                                    }),
                                )}
                                {menu(
                                  "Supporting side",
                                  shot.extra.side,
                                  ["Left", "Right"],
                                  (side) =>
                                    changeShot({
                                      extra: { ...shot.extra, side },
                                    }),
                                )}
                                {menu(
                                  "Supporting mood",
                                  shot.extra.mood,
                                  choices.mood,
                                  (mood) =>
                                    changeShot({
                                      extra: { ...shot.extra, mood },
                                    }),
                                )}
                                <small>
                                  Silent role in this shot. Use Wide for the
                                  full group.
                                </small>
                              </>
                            )}
                          </>
                        )}
                        {menu(
                          "Fox animation",
                          shot.fox || "None",
                          ["None", "Survey", "Walk", "Run"],
                          (fox) =>
                            changeShot({
                              fox,
                              foxStart: shot.start,
                              foxEnd: shot.end,
                              ...(fox !== "None"
                                ? {
                                    lens: "Wide",
                                    focus: "Performance",
                                    cameraMove: "Steady",
                                  }
                                : {}),
                            }),
                        )}
                        {shot.fox && shot.fox !== "None" && (
                          <small>
                            Fox by PixelMannen, tomkranis, Asobo Studio and
                            scurest ·{" "}
                            <a
                              href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Credits
                            </a>{" "}
                            ·{" "}
                            <a
                              href="https://creativecommons.org/licenses/by/4.0/"
                              target="_blank"
                              rel="noreferrer"
                            >
                              CC BY 4.0
                            </a>
                          </small>
                        )}
                        {shot.sound && shot.sound !== "None" && (
                          <>
                            <label>
                              Effect volume ·{" "}
                              {Math.round((shot.soundLevel ?? 1) * 100)}%
                              <input
                                type="range"
                                min="0"
                                max="150"
                                value={Math.round((shot.soundLevel ?? 1) * 100)}
                                onChange={(e) =>
                                  changeShot({
                                    soundLevel: +e.target.value / 100,
                                  })
                                }
                              />
                            </label>
                            {![
                              "Applause",
                              "Splash",
                              "Surf",
                              "Laugh",
                              "Keys jingle",
                              "Car door",
                              "Crowd",
                              "Rise",
                              "Keys",
                              "Steps",
                              "Engine",
                              "Whoosh",
                            ].includes(shot.sound) && (
                              <label>
                                Effect start ·{" "}
                                {(
                                  (shot.soundAt ?? 0.24) *
                                  (shot.end - shot.start)
                                ).toFixed(2)}
                                s
                                <input
                                  type="range"
                                  min="0"
                                  max="98"
                                  value={Math.round(
                                    (shot.soundAt ?? 0.24) * 100,
                                  )}
                                  onChange={(e) =>
                                    changeShot({
                                      soundAt: +e.target.value / 100,
                                    })
                                  }
                                />
                              </label>
                            )}
                          </>
                        )}
                        {(!shot.focus || shot.focus === "Performance") && (
                          <>
                            <ActingMenu shot={shot} change={changeShot} />
                            <DirectionMenu shot={shot} change={changeShot} />
                          </>
                        )}
                        {(!shot.focus || shot.focus === "Performance") &&
                          ["Stand", "Talk", "Call", "React", "Listen"].includes(
                            shot.action,
                          ) &&
                          (!cast[shot.actor]?.model ||
                            cast[shot.actor]?.hasFingerRig) && (
                            <HandMenu shot={shot} change={changeShot} />
                          )}
                      </div>
                      {(!shot.focus || shot.focus === "Performance") && (
                        <Wardrobe
                          {...wardrobeFields}
                          cast={{ ...cast, ...shot.roleCast }}
                          roles={
                            shot.actor === "Both"
                              ? ["Boy", "Girl"]
                              : [shot.actor]
                          }
                          shot={shot}
                          update={changeShot}
                        />
                      )}
                      <MotionLibrary
                        key={"motion" + index}
                        shot={shot}
                        change={changeShot}
                        installed={installed}
                        run={run}
                        cast={cast}
                      />
                      <SetControls
                        key={index}
                        shot={shot}
                        change={changeShot}
                        run={run}
                        apply={(fields) =>
                          update({
                            shots: d.shots.map((item) =>
                              item.locked || item.place !== shot.place
                                ? item
                                : {
                                    ...item,
                                    ...fields,
                                    edited: true,
                                    metrics: undefined,
                                    checks: [],
                                  },
                            ),
                          })
                        }
                      />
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
                    <summary>
                      Dialogue · {lines.length} lines
                      {!!recording.speechReview?.length &&
                        " · " + recording.speechReview.length + " to check"}
                    </summary>
                    {!d.track && (
                      <p>
                        Lines that form one sentence share a voice take.
                        Recording it again updates those lines together.
                      </p>
                    )}
                    {!!recording.speechReview?.length && (
                      <p className="sr-warning">
                        Whisper heard some words differently. Listen to the
                        marked lines and regenerate them if needed. For names,
                        use Pronunciation rules in Settings.
                      </p>
                    )}
                    {lines.map((l, i) => (
                      <div key={i} className="sr-row sr-line">
                        <span>
                          {recording.speechReview?.includes(i + 1) && (
                            <strong>Check · </strong>
                          )}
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
                          onClick={() => previewScenes(i)}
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
                <h3>Narration</h3>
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
                <div className="sr-fields">
                  {[
                    ["Voice speed", "speed", 0.75, 1.25],
                    ["Take pause (seconds)", "gap", 0, 1],
                  ].map(([title, k, min, max]) => (
                    <label key={k}>
                      {title} · {d[k]}
                      {k === "speed" ? "×" : ""}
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
                {!d.track && (
                  <p>
                    For faster dialogue, try 1.08× and a 0.08 s pause. A line
                    break changes the caption. Use [pause] to add silence.
                  </p>
                )}
                <label>
                  Pronunciation rules
                  <textarea
                    rows={4}
                    value={d.dictionary}
                    placeholder={"TYP = T Y P\nOne spelling per line"}
                    onChange={(e) => update({ dictionary: e.target.value })}
                  />
                </label>
                <p>
                  Changes the narration only. Captions keep your original words.
                </p>
                {d.maxThink ? (
                  <p>
                    Max Think renders {d.look === "Toon" || d.look === "M2D" ? "2D" : "3D"} hooks at 1080p. Turn it off in Create
                    to use your usual resolution.
                  </p>
                ) : (
                  menu(
                    d.look === "Toon" || d.look === "M2D" ? "2D hook resolution" : "3D hook resolution",
                    d.quality,
                    [
                      { id: 1080, name: "1080p · Full" },
                      { id: 720, name: "720p · Balanced" },
                      { id: 540, name: "540p · Draft" },
                    ],
                    (v) => update({ quality: +v }),
                  )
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
                <PersonalSounds />
                <hr />
                <h3>Local storage</h3>
                <button
                  onClick={() =>
                    run("Clearing generated dialogue", async () => {
                      await store("turbo-cache", null);
                      update({ voiceChecks: undefined });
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
        {tab === "Voices" ? (
          <VoicePreview
            d={d}
            role={role}
            run={run}
            play={play}
            stop={stop}
            playback={playback}
            sample={sample}
            setSample={setSample}
            speech={status.speech}
            busy={!!busy || !draft}
            settings={studio.settings}
          />
        ) : (
          <div className="sr-preview">
            <div className="sr-row">
              <strong>
                {inspect
                  ? person.name
                  : audition
                    ? (d.world === "Auto" ? "Auto preview · " : "") +
                      worldName(d, chosen)
                    : tryingCast
                      ? role + " · " + person.name
                      : uploads
                        ? "Uploaded opening"
                        : shot
                          ? changed
                            ? "Previous direction"
                            : "Shot " +
                              (index + 1) +
                              " · " +
                              worldName(d, shot.place)
                          : "Cast preview"}
              </strong>
              <b />
              <span>{inspect ? (flatCast(d.look, person) ? "2D" : "360°") : d.ratio}</span>
            </div>
            <div className="sr-view">
              {!inspect && !browsing && !tryingCast && uploads ? (
                d.upload ? (
                  <Player file={d.upload} />
                ) : (
                  <p>Add a hook in Create.</p>
                )
              ) : (
                <View
                  shot={scene}
                  draft={!inspect && !audition && !tryingCast ? d : null}
                  rules={wardrobeRules}
                  cast={
                    candidate && tryingCast
                      ? { ...cast, [role]: candidate }
                      : cast
                  }
                  inspect={
                    inspect ||
                    (tryingCast &&
                      printing &&
                      !flatCast(d.look, person))
                  }
                  ratio={inspect ? "9:16" : d.ratio}
                  pcm={
                    shot && !inspect && !audition && !tryingCast
                      ? recording?.pcm
                      : null
                  }
                  playback={tab === "Scenes" ? playback : 0}
                  paused={!!busy}
                />
              )}
            </div>
            <div className="sr-row">
              {playback ? (
                <button onClick={stop}>Stop playback</button>
              ) : inspect ? (
                <>
                  {!flatCast(d.look, person) && <span>Drag to rotate</span>}
                  <b />
                  <button onClick={() => zoom(!detail)}>
                    {detail ? "Full body" : "Close-up"}
                  </button>
                </>
              ) : audition ? (
                <>
                  {browsing &&
                  d.sfx &&
                  d.ambience &&
                  (soundLayers(scene).length > 0 || scene.sound !== "None") ? (
                    <button onClick={() => play(new Int16Array(96000))}>
                      <Play size={14} />
                      Hear set
                    </button>
                  ) : (
                    <span>
                      {d.world === "Auto" ? "Sample set" : "Location preview"}
                    </span>
                  )}
                  <b />
                  {browsing && (
                    <button onClick={() => go("Create")}>
                      Use in Create <ArrowRight size={14} />
                    </button>
                  )}
                </>
              ) : tryingCast ? (
                <>
                  <span>
                    {candidate
                      ? "Preview only · " + candidate.name
                      : printing
                        ? "Clothing preview"
                        : "Character preview"}
                  </span>
                  <b />
                  {(uploads || shot) && (
                    <button
                      onClick={() => {
                        showCharacter(false);
                        auditionActor(null);
                      }}
                    >
                      {uploads ? "Back to hook" : "Back to shot"}
                    </button>
                  )}
                </>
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
        )}
      </div>
    </div>
  );
}
