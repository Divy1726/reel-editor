// Universal hard QA gates — same bar for every style and character.
// A candidate violating a hard gate is rejected even if other scores rise
// (Director Engine rule). Pure functions over sampled frames/cues.
export const QA_GATES = Object.freeze({
  mouthCoverage: 1,        // mouth moves on 100% of speaking lines
  maxFrozenSeconds: 3,     // no frozen pose over 3s
  apexWindowMs: 80,        // gesture apex within 80ms of stressed word
  reactionWindowMs: 260,   // listener reaction starts within 260ms
  adultExtremeCap: 0.35,   // political extremes never exceed this
  handActingCoverage: 0.6, // hands act on >=60% of gesture lines
  propUseCoverage: 0.8,    // named props get used, not just held
});
export function universalQA({
  frames = [], speakingLines = [], gestureApexes = [], stressedWords = [],
  reactions = [], extremes = [], handLines = [], propLines = [],
} = {}) {
  const issues = [];
  const mouthMoved = speakingLines.filter((l) => l.mouthMoved).length;
  if (speakingLines.length && mouthMoved / speakingLines.length < QA_GATES.mouthCoverage)
    issues.push({ gate: "mouthCoverage", detail: `${mouthMoved}/${speakingLines.length} lines moved` });
  let frozen = 0, worst = 0;
  for (let i = 1; i < frames.length; i++) {
    frozen = frames[i].signature === frames[i - 1].signature
      ? frozen + (frames[i].at - frames[i - 1].at) : 0;
    worst = Math.max(worst, frozen);
  }
  if (worst > QA_GATES.maxFrozenSeconds)
    issues.push({ gate: "maxFrozenSeconds", detail: `${worst.toFixed(2)}s frozen` });
  gestureApexes.forEach((apex, i) => {
    const stress = stressedWords[i];
    if (stress != null && Math.abs(apex - stress) * 1000 > QA_GATES.apexWindowMs)
      issues.push({ gate: "apexWindowMs", detail: `apex ${Math.round(Math.abs(apex - stress) * 1000)}ms off` });
  });
  reactions.forEach((r) => {
    if (r.delayMs > QA_GATES.reactionWindowMs)
      issues.push({ gate: "reactionWindowMs", detail: `${r.delayMs}ms late` });
  });
  extremes.forEach((e) => {
    if (e.family === "adult" && e.amount > QA_GATES.adultExtremeCap)
      issues.push({ gate: "adultExtremeCap", detail: `${e.channel} ${e.amount.toFixed(2)}` });
  });
  if (handLines.length) {
    const acted = handLines.filter((l) => l.acted).length;
    if (acted / handLines.length < QA_GATES.handActingCoverage)
      issues.push({ gate: "handActingCoverage", detail: `${acted}/${handLines.length}` });
  }
  if (propLines.length) {
    const used = propLines.filter((l) => l.used).length;
    if (used / propLines.length < QA_GATES.propUseCoverage)
      issues.push({ gate: "propUseCoverage", detail: `${used}/${propLines.length}` });
  }
  return { pass: issues.length === 0, issues, gates: QA_GATES };
}
