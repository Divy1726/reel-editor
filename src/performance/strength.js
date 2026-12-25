export const actingEnabled = s => s.performanceLayer ?? (s.look === "M2D");

export function actingStrength(s) {
  const value = s.actingStrength;
  return Number.isFinite(value) ? Math.max(0, Math.min(200, value)) : 100;
}

// Preserve the original base animation with the layer off. At zero the
// layer stays alive. At 200 the old full-strength performance is unchanged.
export function actingGain(s) {
  if (!actingEnabled(s)) return 1;
  const value = actingStrength(s);
  return value === 200 ? 1 : 0.1 + 0.9 * (value / 200);
}
