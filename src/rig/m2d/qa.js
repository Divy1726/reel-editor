// QA gates (acceptance tests from the 2D plan):
//  1. Mouth moves on 100% of speaking lines.
//  2. No frozen pose > 3s (alive-motion must always be running).
//  3. Gesture apex within 80ms of the stressed word.
//  4. Eyeline: gaze matches the beat target.  5. Expression matches mood tag.

/** Numeric signature of a frame for frozen-pose detection. */
export function frameSignature(frame) {
  const parts = [];
  const walk = (v, prefix) => {
    if (typeof v === 'number') parts.push([prefix, v]);
    else if (v && typeof v === 'object') for (const [k, val] of Object.entries(v)) walk(val, `${prefix}.${k}`);
  };
  walk(frame.pose ?? frame.parts ?? frame, 'f');
  if (frame.mouth) walk(frame.mouth, 'mouth');
  if (frame.alive) walk(frame.alive, 'alive');
  return parts;
}
function signatureDistance(a, b) {
  const mapB = new Map(b);
  let sum = 0;
  for (const [k, v] of a) if (mapB.has(k)) sum += Math.abs(v - mapB.get(k));
  return sum;
}

/**
 * @param {object} input
 * @param {Array} input.frames sampled frames [{t, mouth:{jaw,...}, pose|parts, alive, gaze, mood}]
 * @param {Array} input.speakingIntervals [{start,end}] lines this character speaks
 * @param {number[]} input.gestureApexes apex times (s)
 * @param {number[]} input.stressedWords stressed-word onsets (s)
 * @param {Array} input.beats [{start,end,mood,gaze}] for eyeline/expression checks
 */
export function evaluateQA({ frames = [], speakingIntervals = [], gestureApexes = [], stressedWords = [], beats = [] } = {}) {
  const timeOf = (f) => f.t ?? f.time ?? 0; // engine frames carry `time`
  const sorted = [...frames].sort((a, b) => timeOf(a) - timeOf(b));
  const gates = {};

  // 1. Mouth moves on every speaking line: jaw range + visible change count.
  const lineResults = speakingIntervals.map((line) => {
    const inLine = sorted.filter((f) => timeOf(f) >= line.start && timeOf(f) <= line.end && f.mouth);
    const jaws = inLine.map((f) => f.mouth.jaw ?? 0);
    const range = jaws.length ? Math.max(...jaws) - Math.min(...jaws) : 0;
    let changes = 0;
    for (let i = 1; i < jaws.length; i++) if (Math.abs(jaws[i] - jaws[i - 1]) > 0.03) changes++;
    return { ...line, jawRange: range, changes, pass: range > 0.12 && changes >= 2 };
  });
  gates.mouthMoves = {
    pass: lineResults.every((l) => l.pass),
    lines: lineResults,
    detail: `${lineResults.filter((l) => l.pass).length}/${lineResults.length} speaking lines have moving mouths`,
  };

  // 2. Frozen pose: longest span where cumulative motion stays ~zero.
  let frozenStart = null, maxFrozen = 0, worst = null;
  const sigs = sorted.map(frameSignature);
  for (let i = 1; i < sorted.length; i++) {
    const moved = signatureDistance(sigs[i - 1], sigs[i]) > 1e-4;
    if (!moved) {
      frozenStart ??= timeOf(sorted[i - 1]);
      const span = timeOf(sorted[i]) - frozenStart;
      if (span > maxFrozen) { maxFrozen = span; worst = { start: frozenStart, end: timeOf(sorted[i]) }; }
    } else frozenStart = null;
  }
  gates.noFrozenPose = { pass: maxFrozen <= 3, maxFrozenSeconds: maxFrozen, worst, detail: `longest frozen span ${maxFrozen.toFixed(2)}s (limit 3s)` };

  // 3. Gesture apex within 80ms of a stressed word.
  const apexResults = gestureApexes.map((apex) => {
    const nearest = stressedWords.length
      ? Math.min(...stressedWords.map((w) => Math.abs(w - apex))) : Infinity;
    return { apex, offsetMs: nearest * 1000, pass: nearest <= 0.08 };
  });
  gates.gestureApex = {
    pass: apexResults.every((a) => a.pass), apexes: apexResults,
    detail: apexResults.length ? `worst apex offset ${Math.max(...apexResults.map((a) => a.offsetMs)).toFixed(0)}ms (limit 80ms)` : 'no gestures to check',
  };

  // 4/5. Eyeline + expression vs beat tags (checked mid-beat, after build-in).
  const beatResults = beats.map((beat) => {
    const mid = sorted.filter((f) => timeOf(f) >= beat.start + (beat.end - beat.start) * 0.55 && timeOf(f) <= beat.end);
    const gazeOk = !beat.gaze || mid.some((f) => f.gaze === beat.gaze || f.gazeTarget === beat.gaze);
    const moodOk = !beat.mood || mid.some((f) => (f.mood ?? f.moodState?.mood) === beat.mood);
    return { ...beat, gazeOk, moodOk, pass: gazeOk && moodOk };
  });
  gates.eyelineAndExpression = {
    pass: beatResults.every((b) => b.pass), beats: beatResults,
    detail: `${beatResults.filter((b) => b.pass).length}/${beatResults.length} beats match gaze+mood tags`,
  };

  return { pass: Object.values(gates).every((g) => g.pass), gates };
}
