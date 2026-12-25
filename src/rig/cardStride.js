// Project the shared gait into the slightly turned frontal card drawing.
// One ground plane for both soles. Keep a separate lane for each hip,
// and use foreshortening instead of crossing legs to show forward travel.
export function cardStep(art, q, leg, hip) {
  const { ankle, knee, angle } = leg;
  const width = art.legWidth * art.scale;
  const spread = art.stance * art.scale;
  const lane = Math.max(width * 0.55, spread * 0.84, 0.106);
  const lift = Math.max(0, ankle.y - 0.093);
  const stride = Math.min(1, -hip / 0.87);
  const z = ankle.z * stride;
  const depth = 0.108 * Math.max(0, 0.34 - z);
  const bend = Math.max(0, knee.z - ankle.z * 0.5) * stride;
  const sx = q * Math.min(lane, art.shoulder * art.scale * 0.61);
  const room = Math.max(0, lane - width * 0.45);
  const x = q * lane + Math.min(0.25, lane * 0.68, room / 0.52) * z;
  const kx = (sx + x) * 0.5 + q * 0.015 + bend * 0.43;
  const roll = angle * 0.66;
  const sole = -depth - lift * stride;
  // The lower leg and the shoe rotate around the same ankle.
  const ankleHeight = art.boot
    ? art.unit * art.scale * (art.id === "johnny-bravo" ? 9 : 17)
    : 0.078;
  const ky = hip * 0.52 + (sole - ankleHeight) * 0.48 - 0.16 * bend;
  return {
    sx,
    x,
    kx,
    ky,
    sole,
    angle: roll,
    y: sole - ankleHeight,
    depth,
    lift,
  };
}

export function cardSwing(g, q, length, span) {
  const cycle = (g.phase + (q > 0 ? 0.5 : 0)) * Math.PI * 2;
  const shoulder = -Math.cos(cycle + 0.028);
  // Elbow leads the wrist. Use the same phase when seeking backwards.
  const hand = -Math.cos(cycle - 0.19);
  const run = g.run;
  const reach = Math.min(length * (run ? 0.39 : 0.19), span * 0.65);
  // Forward hand comes up toward the chest. Rear elbow travels back
  // without forcing the wrist through the far side of the body.
  const pump = run ? 0.5 + 0.5 * hand : 0;
  return {
    rise: 0.018 * shoulder,
    ex: q * (run ? 0.105 : 0.064) + reach * 0.42 * shoulder,
    ey: length * (run ? 0.37 : 0.48),
    x: q * 0.047 + reach * hand,
    y:
      length *
      (run ? 0.69 - 0.4 * pump : 0.953 - 0.073 * hand * hand - 0.029 * hand),
  };
}
