// Wrist targets relative to shoulder. Independent thumb and four finger curls.
// The shoulder socket and bone lengths come from the actual costume.
const shapes = {
  offer: [0.34, 0.03, -0.42, 0.2, 0.05, 0.09, 0.16, 0.31],
  question: [0.29, -0.12, -0.94, 0.14, 0, 0.08, 0.17, 0.23],
  present: [0.36, 0.11, -0.14, 0.38, 0.01, 0.03, 0.09, 0.1],
  guard: [0.07, -0.14, -1.39, 0.14, 0.08, 0.06, 0.11, 0.19],
  stop: [0.27, -0.11, -1.48, 0.18, 0, 0, 0.02, 0.06],
  celebrate: [0.23, -0.31, -1.17, 0.06, 0.02, 0.06, 0.08, 0.16],
  point: [0.42, 0.07, -0.19, 0.52, 0, 0.99, 1, 1],
  count: [0.24, -0.14, -1.24, 0.78, 0.02, 0.02, 1, 1],
  chop: [0.31, 0.075, 0.26, 0.67, 0, 0.02, 0.02, 0.03],
  fist: [0.18, -0.05, -1.17, 0.95, 1, 1, 1, 1],
  hip: [0.025, 0.44, 1.8, 0.59, 0.53, 0.51, 0.62, 0.71],
  rest: [0.065, 0.62, 1.48, 0.32, 0.38, 0.43, 0.53, 0.61],
  heart: [-0.22, 0.17, -2.74, 0.31, 0.16, 0.11, 0.18, 0.2],
  fidget: [-0.19, 0.35, 2.79, 0.56, 0.58, 0.55, 0.64, 0.79],
  scratch: [0.08, -0.32, -1.98, 0.71, 0.46, 0.49, 0.78, 0.87],
  facepalm: [-0.22, -0.26, -1.79, 0.21, 0.09, 0.08, 0.09, 0.17],
  think: [-0.17, -0.06, -2.23, 0.45, 0.06, 0.9, 0.94, 0.96],
  shrug: [0.29, 0.01, -0.38, 0.26, 0.18, 0.23, 0.28, 0.29],
  clap: [-0.24, 0.045, -1.55, 0.49, 0.08, 0.04, 0.07, 0.1],
  wave: [0.28, -0.29, -1.2, 0.11, 0.06, 0.12, 0.15, 0.19],
};
const clamp = (x) => Math.max(0, Math.min(1, x));
export const handNames = Object.keys(shapes).flatMap((name) =>
  name === "count" ? [1, 2, 3, 4, 5].map((n) => "count " + n) : [name],
);
export function gestureTarget(state, q, sx, sy, reach, head) {
  if (!state?.arms) return;
  const [name, n] = state.gesture.split(" ");
  if (!Object.hasOwn(shapes, name)) return;
  const both = /^(shrug|question|guard|celebrate|clap|fidget|hip)$/.test(name);
  const left = q < 0,
    secondary = left && !both;
  const shape = shapes[secondary ? "rest" : name];
  const swing = left ? state.secondary : state.hand;
  const k = Math.min(
    1.12,
    Math.max(-0.16, swing * (left && both && name !== "clap" ? 0.85 : 1)),
  );
  const phase = clamp(k);
  const stretch = Math.min(1.15, reach / 0.66);
  let dx = shape[0] * stretch,
    dy = shape[1] * stretch;
  if (secondary) {
    dx += 0.058 * k;
    dy -= 0.09 * k;
  }
  if (!secondary && head && ["facepalm", "think", "scratch"].includes(name)) {
    const scale = head.scale.x;
    dx =
      (head.x - sx) * q +
      scale * { facepalm: 0.06, think: 0.09, scratch: 0.49 }[name];
    dy =
      head.y -
      sy +
      scale * { facepalm: 0.1, think: 0.39, scratch: -0.13 }[name];
  }
  if (name === "clap")
    dx = -Math.abs(sx) + 0.048 + 0.1 * (1 - Math.cos(state.d * 26));
  if (name === "heart" || name === "fidget")
    dx = secondary ? dx : -Math.abs(sx) + 0.079;
  const restY = Math.min(0.64, reach * 0.91);
  const x =
    sx + q * (0.074 + (dx - 0.074) * k + 0.05 * Math.sin(phase * Math.PI));
  const y = sy + restY + (dy - restY) * k;
  const angle =
    shape[2] + (name === "wave" ? 0.37 * Math.sin(state.d * 23) : 0);
  const delta = Math.atan2(Math.sin(angle - 1.43), Math.cos(angle - 1.43));
  const curls = shape.slice(4).map((v, i) => {
    const end =
      name === "count" && !secondary ? (i < Number(n) ? 0.01 : 0.98) : v;
    const f = clamp((phase - i * 0.034) * 1.17);
    return 0.42 + 0.045 * i + (end - 0.42 - 0.045 * i) * f;
  });
  return {
    x,
    y,
    ex: sx + q * (0.13 + 0.15 * phase),
    ey: sy + reach * (0.49 - 0.22 * k),
    angle:
      1.43 + delta * phase + 0.12 * (state.wr - 1) * Math.sin(phase * Math.PI),
    thumb:
      name === "count" && !secondary ? (n === "5" ? 0.04 : 0.93) : shape[3],
    curls,
    phase,
  };
}
export function drawGesture(ctx, pose, q, x, y, skin, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(q, 1);
  ctx.rotate(pose.angle);
  const k = pose.phase;
  ctx.scale(1 + 0.06 * k, 1 - 0.035 * k);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const path = (i) => {
    const curl = pose.curls[i],
      base = (i - 1.5) * 0.044;
    const reach = [0.149, 0.164, 0.143, 0.111][i];
    const a = base * (1.3 - 0.51 * curl);
    const tip = 0.043 + reach * (1 - 0.78 * curl);
    ctx.moveTo(0.022, base);
    ctx.quadraticCurveTo(
      0.081 + reach * 0.26,
      base + a * 0.33 - 0.02 * curl,
      tip,
      a + 0.028 * curl,
    );
  };
  for (const border of [true, false]) {
    ctx.strokeStyle = ctx.fillStyle = border ? dark : skin;
    ctx.lineWidth = border ? 0.063 : 0.044;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) path(i);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      0.006,
      0,
      border ? 0.097 : 0.086,
      border ? 0.1 : 0.089,
      0,
      0,
      2 * Math.PI,
    );
    ctx.fill();
    ctx.lineWidth = border ? 0.081 : 0.059;
    ctx.beginPath();
    ctx.moveTo(-0.038, -0.045);
    ctx.quadraticCurveTo(
      -0.018,
      -0.112,
      0.025 + 0.054 * pose.thumb,
      -0.146 + 0.084 * pose.thumb,
    );
    ctx.stroke();
  }
  ctx.strokeStyle = "#411e1e61";
  ctx.lineWidth = 0.008;
  ctx.beginPath();
  ctx.moveTo(-0.052, -0.046);
  ctx.quadraticCurveTo(0.009, -0.032, 0.01, 0.01);
  for (let i = 0; i < 3; i++) {
    const b = (i - 1) * 0.043;
    ctx.moveTo(0.059, b);
    ctx.lineTo(0.098 - 0.024 * pose.curls[i], b * 1.18);
  }
  ctx.stroke();
  ctx.restore();
}
