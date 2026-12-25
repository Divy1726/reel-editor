// Single body table for every 2D character (Toon / M2D / Ink, core six,
// political 17 adult, imported/new auto-wired). This replaces the three
// disagreeing anchor sources (inkActor fixed point, cutout.json joints,
// M2D JSON pivots nobody read) with ONE derived table consumed by the
// canvas renderer. Coordinates: hip origin, y negative upward, same space
// inkActor draws in (torso top ~ -0.735 core / -0.743 adult coat).
//
// Reference construction (cafe clip + sheet + split clip): shoulder is a
// rounded CAP at neck height on the torso edge, sleeve is part of the
// torso silhouette, arm exits UNDER the cap, socket never visible, cap
// follows chest per pose. Adult/political: same construction, real-person
// proportions, damped rubber — never childish.

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));


// Per-character build from M2D character JSON (shoulder_half_width px on a
// 600 canvas, belly 0..1) — now actually consumed. Core differentiated by
// silhouette role; political keep their real relative builds (Kim widest,
// Macron/Putin slim) instead of one identical socket for everyone.
export const BUILDS = Object.freeze({
  joey: { px: 112, belly: 0.25 }, rachel: { px: 100, belly: 0.1, waist: 0.8, hip: 1.02 },
  monica: { px: 102, belly: 0.12, waist: 0.82, hip: 1.0 }, dekisugi: { px: 96, belly: 0.08 },
  shizuka: { px: 92, belly: 0.06 }, nobita: { px: 94, belly: 0.12 },
  shinchan: { px: 98, belly: 0.18 }, nene: { px: 92, belly: 0.1 }, "ai-chan": { px: 94, belly: 0.06 },
  peter: { px: 138, belly: 0.8, waist: 1.09, hip: 1.03, taper: 1.19 }, lois: { px: 100, belly: 0.15, waist: 0.82, hip: 1.02 },
  brian: { px: 90, belly: 0.2 }, "johnny-bravo": { px: 128, belly: 0.1, waist: .62, hip: .56, taper: .64, arm: .201 },
  mitzi: { px: 100, belly: 0.1 }, popeye: { px: 118, belly: 0.2, waist: .78, hip: .77 },
  olive: { px: 86, belly: 0.02, waist: 0.72, hip: 0.86, arm: .115 }, "mean-man": { px: 140, belly: 0.45 },
  boy: { px: 104, belly: 0.2, waist: 0.94, hip: 0.92 },
  girl: { px: 100, belly: 0.12, waist: 0.82, hip: 1.02 },
  arlo: { px: 106, belly: 0.22, waist: 0.95, hip: 0.92 },
  nia: { px: 98, belly: 0.1, waist: 0.8, hip: 1.04 },
  kian: { px: 108, belly: 0.16, waist: 0.92, hip: 0.9 },
  mira: { px: 100, belly: 0.12, waist: 0.83, hip: 1.0 },
  "amit-shah": { px: 128, belly: 0.6 }, erdogan: { px: 118, belly: 0.3 },
  khamenei: { px: 112, belly: 0.15 }, "kim-jong-un": { px: 140, belly: 0.85 },
  macron: { px: 106, belly: 0 }, modi: { px: 114, belly: 0.15 },
  "mohammed-bin-salman": { px: 118, belly: 0.25 },
  netanyahu: { px: 124, belly: 0.4 }, pezeshkian: { px: 112, belly: 0.2 },
  putin: { px: 112, belly: 0 }, "rahul-gandhi": { px: 112, belly: 0.05 },
  "shehbaz-sharif": { px: 114, belly: 0.3 }, starmer: { px: 112, belly: 0.15 },
  trump: { px: 132, belly: 0.55 }, "xi-jinping": { px: 126, belly: 0.45 },
  "yogi-adityanath": { px: 110, belly: 0.1 }, zelenskyy: { px: 114, belly: 0.1 },
});
// The renderer stores portrait keys, while the design library uses full slugs.
const portraitBuild = new Map(Object.entries({
  receding: "putin", sweep: "trump", shah: "amit-shah", yogi: "yogi-adityanath",
  rahul: "rahul-gandhi", xi: "xi-jinping", kim: "kim-jong-un",
  mbs: "mohammed-bin-salman", sharif: "shehbaz-sharif",
}));
function slugOf(c) {
  const key = String((typeof c.portrait === "string" && c.portrait) || c.id || c.slug || c.name || "")
    .toLowerCase().replace(/^(clay[ -]|rf-)/, "").replace(/[\s_]+/g, "-");
  return portraitBuild.get(key) || key;
}

/**
 * Derive the full body table for any character params.
 * opts: { adult, shape } shape = bodyShape sliders (-100..100) if present.
 */
export function bodyFor(c = {}, opts = {}) {
  const adult = !!opts.adult || !!c.portrait;
  const slug = slugOf(c);
  const b = BUILDS[slug] || BUILDS[c.id] || null;
  const shape = opts.shape || {};
  const sShoulder = clamp((shape.shoulders || 0) / 100, -1, 1);
  const sChest = clamp((shape.chest || 0) / 100, -1, 1);
  const sWaist = clamp((shape.waist || 0) / 100, -1, 1);
  const sHip = clamp((shape.hips || 0) / 100, -1, 1);
  // Imported/new: build 0..1 or portrait body.width drive the same table.
  const build01 = clamp(c.build ?? c.body?.width ?? 0.5);
  const px = b?.px ?? (adult ? 106 + build01 * 30 : 96 + build01 * 14);
  const belly = clamp(b?.belly ?? c.belly ?? (adult ? 0.2 : 0.15));
  const torsoTop = adult ? -0.743 : -0.735;
  const shoulderHalf =
    (adult ? 0.295 + (px - 106) * 0.0026 : 0.275 + (px - 98) * 0.0035) *
    (1 + 0.1 * sShoulder);
  const capR = adult ? 0.105 : 0.115; // shoulder cap radius (the shape)
  const chestHalf = shoulderHalf * (0.96 + 0.1 * sChest);
  const waistHalf =
    shoulderHalf * (b?.waist ?? (adult ? 0.88 + belly * 0.22 : 0.9)) *
    (1 + 0.16 * sWaist);
  const bellyHalf = Math.max(waistHalf, shoulderHalf * (b?.taper ?? (0.82 + belly * 0.3)));
  const hipHalf =
    shoulderHalf * (b?.hip ?? (adult ? 0.86 + belly * 0.1 : 0.94)) *
    (1 + 0.14 * sHip);
  const neckHalf = adult ? 0.085 + belly * 0.02 : 0.105;
  const body = {
    slug, adult, belly, px,
    // Proportions (hip-origin units)
    torsoTop, torsoBottom: adult ? 0.07 : 0.027,
    neckY: torsoTop + 0.01, neckHalf,
    shoulderY: torsoTop + capR * 1.14, // cap centre just below chin line
    shoulderHalf, capR,
    chestY: torsoTop + 0.24, chestHalf,
    waistY: -0.3, waistHalf,
    bellyY: -0.16, bellyHalf,
    hipY: 0.0, hipHalf,
    // Limb segment lengths — fixed per character, IK solves from socket.
    upperArm: adult ? 0.37 : 0.34,
    forearm: adult ? 0.34 : 0.32,
    thigh: adult ? 0.46 : 0.4,
    shin: adult ? 0.44 : 0.38,
    armWidth: b?.arm ?? (adult ? 0.15 : 0.164),
    wristWidth: adult ? 0.085 : 0.095, // wrist narrowing before hand
    handScale: adult ? 0.8 : 1,
    elastic: adult ? 0.035 : 0.119,
    postureDamp: adult ? 0.55 : 1,
  };
  body.reach = body.upperArm + body.forearm;
  return body;
}

/** Torso silhouette stations [y, halfWidth] top→bottom, curved not rect. */
export function torsoStations(body, view = "front", long = false) {
  const w = { front: 1, threeQuarter: 0.84, side: 0.5, back: 0.97 }[view] ?? 1;
  return [
    [body.torsoTop, body.shoulderHalf * 0.72 * w], // neck slope into cap
    [body.shoulderY, body.shoulderHalf * w],        // cap widest
    [body.chestY, body.chestHalf * w],
    [body.waistY, body.waistHalf * w],
    [body.bellyY, body.bellyHalf * w],
    [body.hipY, body.hipHalf * w],
    [long ? 0.367 : body.torsoBottom, body.hipHalf * (long ? 1.04 : 0.94) * w],
  ];
}

/** Posture amounts from shot mood/action/gesture text. Pure, deterministic. */
export function postureFor(s = {}, ctx = {}) {
  const text = [s.gesture, s.direction, s.note, s.action, s.mood]
    .filter(Boolean).join(" ").toLowerCase();
  const has = (re) => (re.test(text) ? 1 : 0);
  const mood = s.mood || "";
  let slump = has(/slump|defeat|tired|give up/) ||
    (["Sad", "Embarrassed", "Nervous"].includes(mood) ? 0.7 : 0);
  let puff = has(/puff|proud|perfect|boast|chest/) ||
    (["Smirk", "Confident"].includes(mood) ? 0.7 : 0);
  let shrug = has(/shrug|whatever|idk|don't know/);
  let lean = has(/lean in|whisper|secret/) ? 0.8
    : has(/recoil|lean back|away/) ? -0.8 : 0;
  let twist = has(/turn|look back|over (his|her) shoulder/) ? 0.7 : 0;
  const seat = clamp(ctx.seat ?? 0);
  const crouch = has(/crouch|squat|duck|hide/);
  // Idle contrapposto: weight on one hip, opposite shoulder drops.
  const weight = ctx.weight ?? (ctx.walk ? 0 : 0.35);
  return { slump, puff, shrug, lean, twist, seat, crouch, weight,
    weightSide: ctx.weightSide ?? 1 };
}

/**
 * Apply posture → concrete anchors. Shoulder socket + cap + seam move
 * TOGETHER (the reference behaviour); contrapposto tilts hip/shoulder
 * lines opposite; slump rounds shoulders forward/down, puff rolls back/up.
 */
export function applyPosture(body, posture = {}, beat = {}) {
  const d = body.postureDamp;
  const { slump = 0, puff = 0, shrug = 0, lean = 0, twist = 0,
    seat = 0, crouch = 0, weight = 0, weightSide = 1 } = posture;
  const breathe = 0.006 * Math.sin((beat.t ?? 0) * 2.6);
  const shoulderLift = (-0.055 * shrug - 0.03 * puff + 0.075 * slump) * d;
  const hipShift = weight * weightSide * 0.045 * d;
  const shoulderTilt = -weight * weightSide * 0.035 * d; // opposite hip
  const torsoLean = (lean * 0.09 + slump * 0.07 - puff * 0.035) * d;
  const squashY = 1 - (slump * 0.05 + crouch * 0.16 + seat * 0.04) * d;
  const chestOut = puff * 0.035 * d - slump * 0.02 * d;
  const anchor = (q) => ({
    // Socket: inside the cap, at torso edge — arm exits under cap.
    socket: [
      q * (body.shoulderHalf - body.capR * 0.08) + hipShift * 0.4,
      body.shoulderY + shoulderLift + breathe + q * shoulderTilt,
    ],
    cap: [
      q * (body.shoulderHalf - body.capR * 0.08) + hipShift * 0.4,
      body.shoulderY - body.capR * 0.18 + shoulderLift + breathe +
        q * shoulderTilt,
    ],
    hip: [q * body.hipHalf * 0.62 + hipShift, body.hipY - q * weight * weightSide * 0.02 * d],
  });
  return {
    left: anchor(-1), right: anchor(1),
    neck: [hipShift * 0.4, body.neckY + shoulderLift * 0.6 + breathe],
    hipShift, shoulderTilt, torsoLean, squashY, chestOut,
    shoulderLift, breathe,
  };
}

/**
 * Two-bone IK from the REAL socket, fixed segment lengths per character.
 * Cartoon stretch capped (noodle) with segment ratio preserved; elbow
 * bends outward/down by default, hint overrides. Returns elbow + wrist
 * (narrowing point inset from hand target along forearm).
 */
export function solveArm(body, socket, target, hint = null) {
  const [sx, sy] = socket;
  let [tx, ty] = target;
  let dx = tx - sx, dy = ty - sy;
  let dist = Math.hypot(dx, dy);
  // Project targets inside the elbow's minimum reach onto the inner circle.
  const minReach = Math.abs(body.upperArm - body.forearm);
  if (dist < minReach) {
    dx = dist ? dx * minReach / dist : (Math.sign(sx) || 1) * minReach;
    dy = dist ? dy * minReach / dist : 0;
    tx = sx + dx; ty = sy + dy; dist = minReach;
  }
  const maxReach = body.reach * 1.28; // noodle stretch cap
  const stretch = clamp(dist / body.reach, 1, 1.28);
  if (dist > maxReach) {
    tx = sx + (dx / dist) * maxReach;
    ty = sy + (dy / dist) * maxReach;
    dx = tx - sx; dy = ty - sy; dist = maxReach;
  }
  const upper = body.upperArm * stretch;
  const fore = body.forearm * stretch;
  const a = clamp((dist * dist + upper ** 2 - fore ** 2) / (2 * dist),
    -upper, upper);
  const h = Math.sqrt(Math.max(0, upper ** 2 - a ** 2));
  const ux = dx / dist, uy = dy / dist;
  // Bend side: hint point decides; default elbow out+down from socket side.
  let side = Math.sign(sx) || 1;
  if (hint) {
    const cross = dx * (hint[1] - sy) - dy * (hint[0] - sx);
    if (cross !== 0) side = cross > 0 ? 1 : -1;
  } else if (ty < sy - 0.25) side = -side; // raised arm: elbow flares out
  const elbow = [sx + ux * a - uy * h * side, sy + uy * a + ux * h * side];
  const wristInset = 0.09;
  const wrist = [
    tx - (tx - elbow[0]) / (Math.hypot(tx - elbow[0], ty - elbow[1]) || 1) * wristInset,
    ty - (ty - elbow[1]) / (Math.hypot(tx - elbow[0], ty - elbow[1]) || 1) * wristInset,
  ];
  return { elbow, wrist, hand: [tx, ty], stretch,
    upperLen: Math.hypot(elbow[0] - sx, elbow[1] - sy),
    foreLen: Math.hypot(tx - elbow[0], ty - elbow[1]) };
}

/** Turnaround anchor table: front / threeQuarter / side / back. */
export function turnaroundAnchors(body, view = "front", posture = {}) {
  const p = applyPosture(body, posture);
  const w = { front: 1, threeQuarter: 0.84, side: 0.5, back: 0.97 }[view] ?? 1;
  const near = view === "side" ? 1 : 1, far = view === "side" ? 0.25 : 1;
  const scaleX = ([x, y], f) => [x * w * f, y];
  return {
    view, stations: torsoStations(body, view),
    neck: scaleX(p.neck, 1),
    shoulderNear: scaleX(p.right.socket, near),
    shoulderFar: scaleX(p.left.socket, far),
    capNear: scaleX(p.right.cap, near), capFar: scaleX(p.left.cap, far),
    hipNear: scaleX(p.right.hip, near), hipFar: scaleX(p.left.hip, far),
    faceVisible: view !== "back", profile: view === "side",
  };
}

/** QA gates: socket inside cap, proportions sane, limb lengths fixed. */
export function qaBody(body, poses = []) {
  const issues = [];
  const p = applyPosture(body, {});
  for (const q of [-1, 1]) {
    const a = q < 0 ? p.left : p.right;
    const gap = Math.hypot(a.socket[0] - a.cap[0], a.socket[1] - a.cap[1]);
    if (gap > body.capR) issues.push(`socket outside cap q=${q} gap=${gap.toFixed(3)}`);
    if (a.socket[1] > body.chestY) issues.push(`socket below chest q=${q}`);
    if (Math.abs(a.socket[0]) < body.shoulderHalf * 0.55)
      issues.push(`socket inside torso q=${q}`);
  }
  if (body.adult && body.shoulderHalf > 0.46) issues.push("adult shoulder too wide");
  if (!body.adult && body.shoulderHalf > 0.38) issues.push("core shoulder too wide");
  for (const target of poses) {
    const r = solveArm(body, p.right.socket, target);
    const ratio = r.upperLen / Math.max(0.001, r.foreLen);
    const want = body.upperArm / body.forearm;
    if (Math.abs(ratio - want) > 0.02)
      issues.push(`limb ratio drift ${ratio.toFixed(3)} vs ${want.toFixed(3)}`);
    if (r.stretch > 1.28) issues.push("stretch over cap");
  }
  return { ok: issues.length === 0, issues };
}

/** Contact-sheet spec for Divy PC verification: 23 chars × key poses. */
export const BODY_CONTACT_SHEET = Object.freeze({
  characters: Object.freeze(Object.keys(BUILDS)),
  poses: Object.freeze(["stand", "point", "arms-crossed", "arms-up",
    "shrug", "slump", "puff-thumbs-self", "walk", "sit", "crouch"]),
  views: Object.freeze(["front", "threeQuarter", "side", "back"]),
  checks: Object.freeze(["socket-gap-0", "cap-follows-pose",
    "limb-length-fixed", "adult-never-childish", "feet-planted"]),
});

export function traceTorso(ctx, body, long = false) {
  const st = torsoStations(body, "front", long);
  ctx.beginPath();
  ctx.moveTo(-st[0][1], st[0][0]);
  for (let i = 1; i < st.length; i++)
    ctx.quadraticCurveTo(-st[i-1][1] - 0.01, (st[i-1][0] + st[i][0])/2, -st[i][1], st[i][0]);
  ctx.lineTo(st.at(-1)[1], st.at(-1)[0]);
  for (let i = st.length - 2; i >= 0; i--)
    ctx.quadraticCurveTo(st[i+1][1] + 0.01, (st[i+1][0] + st[i][0])/2, st[i][1], st[i][0]);
  ctx.closePath();
}

// Solve in 3D, then project once. The wrist and elbow pole stay in front
// of the torso, including when the hand crosses the shoulder in screen space.
// This avoids switching between mirror solutions at a zero 2D cross product.
export function projectedArm(body, [sx,sy], [tx,ty], [hx,hy]) {
  const dx=tx-sx,dy=ty-sy;
  const distance=Math.hypot(dx,dy);
  const reach=body.reach;
  const dz=.22/(1+(distance/reach)**4);
  const d=Math.hypot(distance,dz);
  const capped=Math.min(d,reach*1.28);
  const ux=dx/d,uy=dy/d,uz=dz/d;
  // Smoothly engage extension before the arm locks straight.
  const extra=capped-reach;
  const stretch=1+(extra+Math.hypot(extra,.055))/(2*reach);
  const upper=body.upperArm*stretch,fore=body.forearm*stretch;
  const along=(capped*capped+upper*upper-fore*fore)/(2*capped);
  const radius=Math.sqrt(Math.max(0,upper*upper-along*along));
  // Pole behind the wrist plane keeps the elbow below a raised palm.
  const px=hx-sx,py=hy-sy,pz=-.15;
  const dot=px*ux+py*uy+pz*uz;
  const ax=px-dot*ux,ay=py-dot*uy,az=pz-dot*uz;
  const gain=radius/Math.hypot(ax,ay,az,.074);
  const elbow=[sx+along*ux+ax*gain,sy+along*uy+ay*gain];
  const hand=[sx+capped*ux,sy+capped*uy];
  return {elbow,hand,depth:along*uz+az*gain};
}
