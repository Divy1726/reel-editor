// One observer per actor. Sample only forward frame sequences so scrubbing
// backwards or jumping between review times can't register a freeze.
export function trackDrawing(report, s) {
  let last,
    since,
    peak = 0,
    nearest = Infinity;
  report.drawn = true;
  const issues = (report.drawingIssues ??= []);
  const flag = (label) => {
    if (!issues.includes(label)) issues.push(label);
  };
  return (sample) => {
    const { t, angle, gaze, mood, delta, hand, mouth } = sample;
    const invalid = ![t, angle, gaze, mouth].every(Number.isFinite);
    if (invalid) flag("Check invalid cartoon pose");
    if (
      !last ||
      t <= last.t ||
      t - last.t > 0.2 ||
      Math.abs(last.angle - angle) > 0.00001 ||
      last.gaze !== gaze ||
      last.mouth !== mouth ||
      last.hand !== hand
    )
      since = t;
    if (t - since > 3) flag("Check held cartoon pose");
    if (mood !== s.mood) flag("Check expression against direction");
    if (
      s.gazeTarget === "Partner" &&
      gaze < 0 &&
      !/phone|Call|Type|Read/.test(s.action)
    )
      flag("Check partner eyeline");
    if ((s.directorBeat || s.score) && hand !== undefined) {
      if (hand > peak) {
        peak = hand;
        nearest = Math.abs(delta);
      }
      if (delta > 0.24 && peak > 0) {
        report.gestureErrorMs = Math.max(
          report.gestureErrorMs || 0,
          Math.round(nearest * 1000),
        );
        if (nearest > 0.08) flag("Check gesture against word stress");
      }
    }
    last = sample;
  };
}
