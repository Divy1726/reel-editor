import { learnShot } from "./visualGuide.js";
import { conflictStart } from "./hookScore.js";
import { DirectionReport } from "./DirectorControls.jsx";
import { callTitle } from "./calls.js";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clapperboard,
  Copy,
  Mic,
  X,
  Film,
  ScanText,
  RefreshCw,
  LoaderCircle,
  ArrowRight,
  Layers3,
} from "lucide-react";
import {
  narration,
  understand,
  storyboard,
  timeStory,
  direct,
  outlineFor,
} from "./narration.js";
import { planFields, planKey } from "./scenePlan.js";
import {
  readScript,
  describePlan,
  reviewNotes,
  addRange,
} from "./productionPlan.js";
import { timingWarning } from "./shotSchedule.js";
import { compileReel } from "./compileReel.js";
import { VoiceReview, MotionReview } from "./ProductionReview.jsx";
import "./production.css";

const steps = [
  ["Story", ScanText],
  ["Voice", Mic],
  ["Animation", Film],
  ["Timeline", Layers3],
];
function CopyReview({ getText, disabled }) {
  const [feedback, setFeedback] = useState("");
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const label = feedback || "Copy story review";
  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setFeedback("Copied");
    } catch {
      setFeedback("Copy failed. Allow clipboard access and try again.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(""), 2000);
  }
  const Icon = feedback === "Copied" ? Check : feedback ? X : Copy;
  return (
    <button
      type="button"
      className="pr-copy"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={copy}
    >
      <Icon size={15} aria-hidden="true" />
    </button>
  );
}

function StoryCheck({
  draft,
  analysis,
  change,
  read,
  approve,
  reading,
  message,
  error,
}) {
  const [correct, setCorrect] = useState("");
  const [editing, setEditing] = useState(!analysis && !reading);
  const briefInput = useRef(null);
  const current = analysis?.key === planKey(draft);
  const opening = current && !reading && !draft.track && !draft.shots.some(s=>s.locked) && !draft.brief?.match(/@\d+:/) && analysis.ir?.beats?.[0]?.calendar && conflictStart(draft.script);
  const story = analysis?.story;
  const plan = analysis?.plan;
  const summary = plan && describePlan(draft, story, plan);
  const review = reviewNotes(draft, plan);
  const warning = [timingWarning(draft.brief), review.warning]
    .filter(Boolean)
    .join(" ");
  const dirty = !current || !!correct.trim();
  const conflict =
    current &&
    draft.mode !== "Upload" &&
    analysis?.ir?.warnings?.some((w) => w.startsWith("Conflicting "));
  const facts = summary && [
    ["Tone", plan.tone],
    ["Pace", plan.pace],
    ["Opening", summary.boundary],
    [
      "Format",
      draft.ratio + " · " + (draft.mode === "Upload" ? "Video" : draft.look),
    ],
  ];
  const direction =
    summary &&
    [
      summary.intro,
      summary.contact,
      plan.other &&
        draft.mode !== "Upload" &&
        plan.remote &&
        !(plan.contact === "Hidden" && plan.reveal < 0) &&
        summary.other + " is at " + plan.other + ".",
      summary.arc && "Emotion changes from " + summary.arc + ".",
      review.coverage,
    ]
      .filter(Boolean)
      .join(" ");
  const lineInfo = (l) =>
    [
      l.emotion,
      l.hook
        ? "Opening"
        : l.outro
          ? "Outro"
          : story.marked
            ? "Kinetic type"
            : "",
    ]
      .filter(Boolean)
      .join(" · ");
  function reviewText() {
    return [
      "Director’s summary",
      analysis.synopsis,
      direction,
      ...facts.map(([name, value]) => name + " · " + value),
      plan.route?.join(" → "),
      ...(analysis.ir
        ? [
            analysis.ir.vibe,
            ...analysis.ir.warnings,
            ...analysis.ir.notes.map((n) => n.status + " · " + n.text),
          ]
        : []),
      summary.ending && "Closing line · “" + summary.ending + "”",
      warning,
      draft.shots.some((s) => s.locked) &&
        "Matching locked shots keep their existing direction.",
      "\nScript breakdown · " + story.lines.length + " lines",
      Object.entries(summary.turns)
        .map(([role, n]) => role + " · " + n)
        .join("   "),
      ...story.lines.map((l, i) =>
        [
          String(i + 1).padStart(2, "0"),
          l.speakerName || l.who,
          l.call
            ? callTitle(l.call)
            : l.groupNames?.length
              ? "Group · " + l.groupNames.join(" / ")
              : "",
          lineInfo(l),
          l.hook &&
            analysis.ir?.turns[i] &&
            [
              analysis.ir.turns[i].visible,
              analysis.ir.turns[i].place,
              analysis.ir.turns[i].intent,
            ]
              .filter(Boolean)
              .join(" · "),
          l.text,
          l.sceneStart ? l.direction : review.cues?.get(i),
        ]
          .filter(Boolean)
          .join(" · "),
      ),
    ]
      .filter(Boolean)
      .join("\n");
  }
  return (
    <div className="pr-story">
      <article>
        <div className="pr-eyebrow">
          <ScanText size={15} /> STORY REVIEW
          <CopyReview
            key={analysis?.key}
            disabled={reading || !summary}
            getText={reviewText}
          />
        </div>
        <h2>Is this your story?</h2>
        <p>
          Check the direction before generation. Voice and animation start only
          after approval.
        </p>
        {error && <div role="alert">{error}</div>}
        {reading ? (
          <div className="pr-box pr-center">
            <LoaderCircle className="rs-spin" size={24} />
            {message}…
          </div>
        ) : (
          summary && (
            <>
              <section className="pr-box pr-summary">
                <div className="sr-row">
                  <strong>Director’s summary</strong>
                  {draft.maxThink && (
                    <small>
                      Max Think ·{" "}
                      {draft.mode === "Upload"
                        ? "Original footage"
                        : "1080p hook"}
                    </small>
                  )}
                  <b />
                  <small>
                    {current && !dirty
                      ? analysis.model
                        ? "Qwen + story rules"
                        : "Story rules"
                      : "Previous read"}
                  </small>
                </div>
                <p>
                  {analysis.synopsis && (
                    <span className="pr-synopsis">{analysis.synopsis}</span>
                  )}
                  {direction}
                </p>
                <div className="pr-facts">
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <small>{k}</small>
                      <strong>{v}</strong>
                    </div>
                  ))}
                </div>
                <DirectionReport
                  ir={analysis.ir}
                  locate={
                    current && !reading
                      ? (n) => {
                          setEditing(true);
                          requestAnimationFrame(() => {
                            const input = briefInput.current;
                            if (!input) return;
                            input.focus();
                            input.setSelectionRange(n.from, n.to);
                            input.scrollIntoView({ block: "center" });
                          });
                        }
                      : null
                  }
                />
                {opening && <button type="button" onClick={()=>{
                  change({script:opening.script});
                  setEditing(true);
                }}>Skip date and time · Start with “{opening.line}”</button>}
                {conflict && (
                  <p className="sr-warning">
                    Resolve conflicting rules in Fine-tune the plan or edit the
                    brief, then update the summary.
                  </p>
                )}
                {plan.route?.length > 0 && <p>{plan.route.join(" → ")}</p>}
                {summary.ending && (
                  <p className="pr-punch">
                    <small>Closing line</small>“{summary.ending}”
                  </p>
                )}
                <details>
                  <summary>Fine-tune the plan</summary>
                  <div className="pr-controls">
                    {Object.entries({
                      tone: "Tone",
                      pace: "Pace",
                      ...(draft.mode !== "Upload" && {
                        location: "Main location",
                        light: "Lighting",
                        reveal: "First reveal",
                      }),
                    }).map(([field, title]) => (
                      <label key={field}>
                        {title}
                        <select
                          aria-label={title}
                          value={draft.planEdits?.[field] || ""}
                          onChange={(e) => {
                            const planEdits = {
                              ...draft.planEdits,
                              [field]: e.target.value,
                            };
                            if (!e.target.value) delete planEdits[field];
                            change({
                              planEdits: Object.keys(planEdits).length
                                ? planEdits
                                : undefined,
                            });
                          }}
                        >
                          <option value="">Follow brief</option>
                          {field === "reveal" ? (
                            <>
                              <option value="0">Stay hidden</option>
                              {story.lines
                                .filter(
                                  (l) => !l.outro && (!story.marked || l.hook),
                                )
                                .map((l, i) => (
                                  <option key={i} value={i + 1}>
                                    {i + 1} · {l.text.slice(0, 36)}
                                  </option>
                                ))}
                            </>
                          ) : (
                            planFields[field]
                              .filter((x) => x !== "Auto")
                              .map((x) => <option key={x}>{x}</option>)
                          )}
                        </select>
                      </label>
                    ))}
                  </div>
                  <small>
                    Update the summary to use these choices. Explicit scene tags
                    and locked shots still take priority.
                  </small>
                </details>
                {warning && <p className="sr-warning">{warning}</p>}
                {review.mismatch && (
                  <button
                    type="button"
                    onClick={() => change({ look: review.mismatch })}
                  >
                    Use{" "}
                    {review.mismatch === "Facet" ? "low poly" : review.mismatch}{" "}
                    for this reel
                  </button>
                )}
                {draft.shots.some((s) => s.locked) && (
                  <small>
                    Matching locked shots keep their existing direction.
                  </small>
                )}
              </section>
            </>
          )
        )}
        <label>
          Correct the direction
          <textarea
            aria-label="Direction correction"
            placeholder="E.g. Keep her off screen until line 12. Show him at the beach, even when he says he’s home."
            value={correct}
            disabled={reading}
            onChange={(e) => setCorrect(e.target.value)}
          />
        </label>
        <small>
          Corrections are added to the silent brief. Edit the original below to
          replace conflicting details.
        </small>
        <details
          open={editing}
          onToggle={(e) => setEditing(e.currentTarget.open)}
        >
          <summary>Edit brief and script</summary>
          <label>
            Creative brief
            <textarea
              ref={briefInput}
              rows={6}
              disabled={reading}
              value={draft.brief}
              onChange={(e) => change({ brief: e.target.value })}
            />
          </label>
          <label>
            Voiceover script
            <textarea
              rows={10}
              disabled={reading}
              value={draft.script}
              onChange={(e) => change({ script: e.target.value })}
            />
          </label>
        </details>
        <div className="pr-actions">
          <button
            disabled={reading}
            onClick={() => {
              read(correct);
              setCorrect("");
            }}
          >
            <RefreshCw size={14} />
            Update summary
          </button>
          <button
            className="sr-primary"
            disabled={reading || dirty || !!error || conflict}
            onClick={approve}
          >
            Approve & generate <ArrowRight size={16} />
          </button>
        </div>
      </article>
      <aside>
        <div className="sr-row">
          <strong>Script breakdown</strong>
          <b />
          <small>{story?.lines.length || 0} lines</small>
        </div>
        {summary && (
          <div className="pr-chips">
            {Object.entries(summary.turns).map(([k, n]) => (
              <span key={k}>
                {k} · {n}
              </span>
            ))}
          </div>
        )}
        {story?.lines.map((l, i) => (
          <div className="pr-line" key={i}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            <div>
              <strong>{l.speakerName || l.who}</strong>{" "}
              <small>{lineInfo(l)}</small>
              {l.groupNames?.length > 0 && (
                <div>
                  {l.call
                    ? callTitle(l.call)
                    : "Group · " + l.groupNames.join(" / ")}
                </div>
              )}
              <p>{l.text}</p>
              {analysis?.ir?.turns[i] && l.hook && !l.groupNames?.length && (
                <small>
                  Proposed · {analysis.ir.turns[i].visible} ·{" "}
                  {analysis.ir.turns[i].place} ·{" "}
                  {analysis.ir.turns[i].listener
                    ? "Listen"
                    : analysis.ir.turns[i].intent}
                </small>
              )}
              {!!analysis?.ir?.turns[i]?.claimed?.length && l.hook && (
                <small>
                  {" "}
                  Dialogue mentions {analysis.ir.turns[i].claimed.join(", ")}.
                  This alone does not move the camera.
                </small>
              )}
              {l.sceneStart ? (
                <small>{l.direction}</small>
              ) : (
                review.cues?.has(i) && <small>{review.cues.get(i)}</small>
              )}
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}

export default function Production({
  initial,
  studio,
  cast,
  status,
  View,
  Player,
  save,
  persist,
  back,
  build,
}) {
  const [draft, setDraft] = useState(initial),
    [readout, setReadout] = useState(null),
    [phase, setPhase] = useState(0),
    [tab, setTab] = useState(0);
  const [message, say] = useState("Reading the brief"),
    [error, fail] = useState(""),
    [running, setRunning] = useState(true);
  const [record, setRecord] = useState(null),
    [partial, setPartial] = useState(null),
    [shots, setShots] = useState([]),
    [total, setTotal] = useState(0),
    [pct, progress] = useState(0),
    [marks, mark] = useState({});
  const [takeFlags, flagTake] = useState({}),
    [shotFlags, flagShot] = useState({});
  const task = useRef(),
    result = useRef(),
    pendingAnimation = useRef(),
    project = useRef(),
    encoded = useRef(new Map()),
    inspect = useRef(false),
    nextEdits = useRef(new Map());
  const [attempt, reset] = useState(0);
  const settings = draft.maxThink
    ? { ...studio.settings, beam: Math.max(5, studio.settings.beam || 4) }
    : studio.settings;
  function discard() {
    const pending = project.current;
    project.current = null;
    if (pending) void pending.discard();
  }
  function cancel() {
    task.current?.abort();
    task.current = null;
  }
  function leave() {
    cancel();
    discard();
    back();
  }
  function visit(id) {
    inspect.current = true;
    setTab(id);
  }
  function finish() {
    const pending = project.current;
    if (!pending) return;
    project.current = null;
    pending.publish();
  }
  async function run(work) {
    cancel();
    discard();
    fail("");
    setRunning(true);
    const job = new AbortController();
    task.current = job;
    const { signal } = job;
    const stage = (msg) => {
      if (!signal.aborted) {
        say(msg);
        const m = msg.match(/(\d+)%/);
        if (m) progress(+m[1]);
      }
    };
    try {
      await work(signal, stage);
    } catch (e) {
      if (!signal.aborted) {
        fail(e.message || "Generation failed.");
        say("Generation stopped");
        job.abort();
      }
    } finally {
      if (task.current === job) {
        task.current = null;
        setRunning(false);
      }
    }
  }
  function read(note = "", fresh = true) {
    const d = {
      ...draft,
      brief: note.trim()
        ? [draft.brief.trim(), note.trim()].filter(Boolean).join("\n")
        : draft.brief,
    };
    if (d.script !== initial.script) delete d.readings;
    setDraft(d);
    save(d);
    setReadout(null);
    say("Reading your brief and script");
    run(async (signal, stage) => {
      const story = readScript(d);
      const analysis = await understand(
        fresh ? { ...d, analysis: null } : d,
        story,
        settings,
        signal,
        stage,
      );
      signal.throwIfAborted();
      setReadout({ ...analysis, story });
      say("Waiting for your approval");
    });
  }
  useEffect(() => {
    read("", false);
    return () => {
      cancel();
      discard();
      encoded.current.clear();
    };
  }, []);
  function checkpoint(d, r) {
    setDraft(d);
    save(d, r);
  }
  async function compose(d, res, signal, stage) {
    setPhase(3);
    progress(0);
    stage("Preparing the opening");
    const built = await compileReel({
      background: localStorage.getItem("foregroundHook") !== "yes",
      draft: d.maxThink && d.mode !== "Upload" ? { ...d, quality: 1080 } : d,
      result: res,
      cast,
      studio,
      signal,
      progress: stage,
      build,
      encoded: encoded.current,
    });
    if (signal.aborted) {
      await built.discard();
      return;
    }
    const checked = built.reports
      ? {
          ...d,
          shots: d.shots.map((s, i) => ({ ...s, metrics: built.reports[i] })),
        }
      : d;
    try {
      await persist(checked);
      signal.throwIfAborted();
    } catch (e) {
      await built.discard();
      throw e;
    }
    if (built.reports) setShots(checked.shots);
    checkpoint(checked, res.recording);
    project.current = built;
    progress(100);
    setPhase(4);
    say("Timeline ready");
    if (!inspect.current) finish();
  }
  function generate(d, redo) {
    if (!readout || planKey(d) !== readout.key) return;
    const { story, ...analysis } = readout;
    const approved = {
      ...d,
      analysis,
      shots:
        d.analysis?.key === analysis.key
          ? d.shots
          : d.shots.filter((s) => s.locked),
    };
    setTab(1);
    setPhase(1);
    setRecord(null);
    setPartial(null);
    setShots([]);
    setTotal(0);
    progress(0);
    reset((x) => x + 1);
    result.current = null;
    pendingAnimation.current = null;
    nextEdits.current.clear();
    mark((m) => ({ ...m, Voice: false, Animation: false }));
    checkpoint(approved);
    run(async (signal, stage) => {
      stage("Preparing voices");
      const res = await narration(
        approved,
        settings,
        signal,
        stage,
        redo,
        (r, count, total) => {
          if (!signal.aborted) setPartial({ r, count, total });
        },
      );
      const r = res.recording;
      if (!r.transcript) await timeStory(story, r, settings, signal, stage);
      signal.throwIfAborted();
      setRecord(r);
      setPartial(null);
      setPhase(2);
      const project = { ...approved, voiceChecks: r.speechReview };
      checkpoint(project, r);
      pendingAnimation.current = { project, res, redo };
      await animate(pendingAnimation.current, signal, stage);
    });
  }
  async function animate({ project, res, redo }, signal, stage) {
    const r = res.recording;
    progress(0);
    stage("Preparing opening shots");
    if (!inspect.current) setTab(2);
    const { duration, shots: base } = await storyboard(
      { ...project, mouthReady: status.mouth },
      res,
      settings,
      signal,
      stage,
      (ready, count) => {
        if (signal.aborted) return;
        setShots(
          ready.map((s, i) => ({
            ...s,
            regions: nextEdits.current.get(i) || s.regions,
          })),
        );
        setTotal(count);
      },
    );
    signal.throwIfAborted();
    let shots = base.map((s, i) => ({
      ...s,
      regions: nextEdits.current.get(i) || s.regions,
    }));
    let maxReport = project.maxReport;
    if (project.maxThink && redo == null) {
      const { cameraReview, maxSummary } = await import("./maxThink.js");
      const review = shots.length
        ? await cameraReview(
            { ...project, shots, reviewPCM: r.pcm },
            cast,
            signal,
            stage,
          )
        : null;
      signal.throwIfAborted();
      if (review)
        shots = review.shots.map((s, i) =>
          nextEdits.current.has(i)
            ? { ...base[i], regions: nextEdits.current.get(i) }
            : s,
        );
      maxReport = maxSummary(r.takeAudit, review?.stats);
    }
    pendingAnimation.current = null;
    result.current = { ...res, duration };
    setShots(shots);
    setTotal(shots.length);
    const ready = {
      ...project,
      maxReport,
      shots: project.mode === "Upload" ? project.shots : shots,
    };
    checkpoint(ready, r);
    await compose(ready, result.current, signal, stage);
  }
  function retry() {
    if (result.current)
      return run((signal, stage) => compose(draft, result.current, signal, stage));
    const pending = pendingAnimation.current;
    if (pending) return run((signal, stage) => animate(pending, signal, stage));
    generate(draft);
  }
  function retake(first, reading) {
    inspect.current = true;
    const readings = reading
      ? { ...draft.readings, [first]: reading }
      : draft.readings;
    // Keep any edits already made while later shots were still queued.
    const reusable =
      shots.length && !result.current
        ? [...shots, ...draft.shots.slice(shots.length)]
        : draft.shots;
    generate({ ...draft, readings, shots: reusable }, first);
  }
  function editShot(index, from, to, fields) {
    inspect.current = true;
    const s = fields
      ? addRange(shots[index], from, to, fields)
      : {
          ...shots[index],
          metrics: undefined,
          regions: shots[index].regions.slice(0, -1),
        };
    if (fields && !draft.classicDirection) learnShot(draft.profile, fields);
    const changed = shots.map((shot, i) => (index === i ? s : shot));
    setShots(changed);
    mark((m) => ({ ...m, Animation: false }));
    nextEdits.current.set(index, s.regions);
    if (!result.current) {
      checkpoint(
        { ...draft, shots: [...changed, ...draft.shots.slice(changed.length)] },
        record,
      );
      return;
    }
    const updated = { ...draft, shots: changed };
    checkpoint(updated, record);
    run((signal, stage) => compose(updated, result.current, signal, stage));
  }
  async function redirect(index, note, signal) {
    const [shot] = await direct(
      [{ ...shots[index], note }],
      shots[index - 1],
      signal,
      settings,
      outlineFor(readout.story),
      draft.brief,
      readout.plan,
    );
    return Object.fromEntries(
      [
        "actor",
        "action",
        "mood",
        "lens",
        "place",
        "light",
        "sound",
        "focus",
        "expression",
        "weather",
        "crowd",
      ]
        .filter((k) => shot[k] != null)
        .map((k) => [k, shot[k]]),
    );
  }
  const key = steps[tab][0],
    ready = phase === 4 && !running;
  const approved = phase > 0;
  const counts = [
    "Approved",
    record
      ? "Ready"
      : partial
        ? partial.count + " / " + partial.total + " takes"
        : "",
    draft.mode === "Upload"
      ? "Uploaded"
      : total
        ? shots.length + " / " + total + " shots"
        : "",
    ready ? "Ready" : pct ? pct + "%" : "",
  ];
  const available = [false, approved, !!record, phase >= 3];
  const review =
    tab === 1
      ? record
      : tab === 2
        ? result.current && draft.mode !== "Upload"
        : false;
  return (
    <div
      className="sr-shell pr-shell"
      role="dialog"
      aria-modal="true"
      aria-label="Reel production"
    >
      <header className="sr-top">
        <button onClick={leave}>
          <ArrowLeft size={15} />
          {running && approved ? "Cancel & return" : "Back"}
        </button>
        <Clapperboard size={20} />
        <strong>Script to Reel</strong>
        <ChevronRight size={15} />
        <span>Production</span>
        <b />
        {ready ? (
          <button className="sr-primary" onClick={finish}>
            Open timeline <ArrowRight size={16} />
          </button>
        ) : approved && running ? (
          <button
            onClick={() => {
              cancel();
              setRunning(false);
              say("Stopped");
              fail("Generation stopped. Your editor timeline is unchanged.");
            }}
          >
            Stop generation
          </button>
        ) : (
          <span>Local workspace</span>
        )}
      </header>
      <div className="pr-body">
        <div className="pr-steps">
          {steps.map(([name, Icon], i) => (
            <button
              key={name}
              aria-current={tab === i}
              disabled={!available[i]}
              className={phase > i ? "pr-done" : ""}
              onClick={() => visit(i)}
            >
              <span>
                {phase > i ? <Check size={16} /> : <Icon size={16} />}
              </span>
              <div>
                {name}
                <small>
                  {phase < i
                    ? "Queued"
                    : i === 0 && !approved
                      ? running
                        ? "Reading"
                        : "Review"
                      : counts[i] || "Working"}
                </small>
              </div>
            </button>
          ))}
        </div>
        {!approved ? (
          <StoryCheck
            draft={draft}
            analysis={readout}
            message={message}
            reading={running}
            error={error}
            change={(patch) =>
              setDraft({
                ...draft,
                ...patch,
                ...(patch.script != null && {
                  readings: undefined,
                  planEdits: undefined,
                }),
              })
            }
            read={read}
            approve={() => generate(draft)}
          />
        ) : (
          <div className="pr-work">
            <div className="pr-state">
              <div className="sr-row" aria-live="polite">
                {running ? (
                  <LoaderCircle size={16} className="rs-spin" />
                ) : ready ? (
                  <Check size={16} />
                ) : null}
                <strong>{message}</strong>
                <b />
                {review && (
                  <button
                    className={marks[key] ? "pr-accepted" : ""}
                    onClick={() => {
                      inspect.current = true;
                      mark({ ...marks, [key]: !marks[key] });
                    }}
                  >
                    <Check size={14} />
                    {marks[key] ? "Approved" : "Approve " + key.toLowerCase()}
                  </button>
                )}
              </div>
              <small>
                {ready
                  ? "Your cut is complete. Open the timeline or refine a take or shot."
                  : "Review is optional. Generation continues while you listen or edit."}
              </small>
              {error && (
                <div role="alert">
                  {error}{" "}
                  <button onClick={retry}>Retry</button>
                </div>
              )}
            </div>
            <div
              className="pr-content"
              onPointerDownCapture={() => (inspect.current = true)}
              onKeyDownCapture={() => (inspect.current = true)}
            >
              {tab === 1 && (
                <VoiceReview
                  key={attempt}
                  draft={draft}
                  story={readout.story}
                  record={record}
                  partial={partial}
                  flags={takeFlags}
                  toggle={flagTake}
                  retake={retake}
                />
              )}
              {tab === 2 && (
                <MotionReview
                  key={attempt}
                  draft={draft}
                  cast={cast}
                  shots={shots}
                  record={record}
                  Player={Player}
                  View={View}
                  flags={shotFlags}
                  toggle={flagShot}
                  edit={editShot}
                  redirect={redirect}
                />
              )}
              {tab === 3 && (
                <div className="pr-center pr-box">
                  <Layers3 size={28} />
                  <h2>
                    {ready ? "Your reel is ready" : "Building the timeline"}
                  </h2>
                  <p>{message}</p>
                  {draft.maxThink && draft.maxReport && (
                    <p>{draft.maxReport}</p>
                  )}
                  <progress value={pct} max={100} />
                  <small>
                    {draft.ratio} · {record?.duration.toFixed(2)}s voice ·{" "}
                    {readout.story.lines.length} captions
                  </small>
                  {ready && (
                    <button className="sr-primary" onClick={finish}>
                      View in editor
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
