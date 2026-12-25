// Rounded elbow, tapered forearm and a shadow that stays underneath
// as the sleeve rotates. Each ribbon is filled once, without joint seams.
export function paintArm(
  ctx,
  {
    sx,
    sy,
    ex,
    ey,
    x,
    y,
    depth,
    width,
    forearmBulge = 0,
    skin,
    sleeve,
    dark,
    short,
    tank,
    dress,
    adult,
  },
  front = false,
) {
  const r = width * 0.5,
    upper = Math.hypot(ex - sx, ey - sy);
  const bend = Math.min(0.12, upper * 0.39, Math.hypot(x - ex, y - ey) * 0.39);
  const a = bend / (upper || 1),
    b = bend / (Math.hypot(x - ex, y - ey) || 1);
  const start = [ex + (sx - ex) * a, ey + (sy - ey) * a];
  const finish = [ex + (x - ex) * b, ey + (y - ey) * b];
  const bare = short || tank;
  const base = bare ? skin : sleeve;
  const wrist = adult ? 0.051 : 0.059;
  const samples = [];
  const round = r * (1 + Math.min(0.1, Math.max(-0.06, depth * 0.45)));
  if (!front) samples.push([sx, sy, r * 1.06]);
  for (let i = 0; i <= 7; i++) {
    const t = i / 7,
      u = 1 - t;
    samples.push([
      start[0] * u * u + 2 * ex * u * t + finish[0] * t * t,
      start[1] * u * u + 2 * ey * u * t + finish[1] * t * t,
      round,
    ]);
  }
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    samples.push([
      finish[0] + (x - finish[0]) * t,
      finish[1] + (y - finish[1]) * t,
      round + (wrist - round) * t * t + forearmBulge * Math.sin(Math.PI * t),
    ]);
  }
  function ribbon(color, pad, offset) {
    ctx.beginPath();
    let prev;
    for (const [px, py, size] of samples) {
      const rr = size + pad,
        cy = py + offset;
      if (prev) {
        const [lx, ly, lr] = prev;
        const angle = Math.atan2(cy - ly, px - lx);
        const nx = -Math.sin(angle),
          ny = Math.cos(angle);
        ctx.moveTo(lx - nx * lr, ly - ny * lr);
        ctx.lineTo(px - nx * rr, cy - ny * rr);
        ctx.lineTo(px + nx * rr, cy + ny * rr);
        ctx.lineTo(lx + nx * lr, ly + ny * lr);
        ctx.closePath();
      }
      ctx.moveTo(px + rr, cy);
      ctx.arc(px, cy, rr, 0, Math.PI * 2);
      prev = [px, cy, rr];
    }
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (!front) {
    ribbon("#29102d30", 0.016, 0.031);
    ribbon(dark, 0.013, 0);
  } else {
    samples.splice(0, 7);
    ribbon(dark, 0.013, 0);
    samples.unshift([ex, ey, round]);
  }
  ribbon(base, 0, 0);
  ribbon("#37112344", 0, 0);
  ribbon(base, -0.014, -0.014);
  if (front || tank) return;
  // Broad shoulder, a curved sleeve opening, and a narrow armpit fold.
  const cap = r * 1.18,
    end = upper * (short ? (dress ? 0.39 : 0.62) : 0.56),
    hem = r * (short ? 1.17 : 1.03);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.atan2(ey - sy, ex - sx));
  ctx.beginPath();
  ctx.moveTo(end, -hem);
  ctx.quadraticCurveTo(end * 0.42, -cap * 1.08, 0, -cap);
  ctx.bezierCurveTo(-cap * 1.31, -cap, -cap * 1.31, cap, 0, cap);
  ctx.quadraticCurveTo(end * 0.42, cap * 1.08, end, hem);
  if (short) ctx.quadraticCurveTo(end - 0.042, 0, end, -hem);
  ctx.fillStyle = sleeve;
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 0.021;
  ctx.stroke();
  ctx.clip();
  if (short) {
    ctx.beginPath();
    ctx.moveTo(end - 0.028, -hem);
    ctx.quadraticCurveTo(end - 0.069, 0, end - 0.028, hem);
    ctx.lineWidth = 0.012;
    ctx.strokeStyle = "#230e2038";
    ctx.stroke();
  }
  ctx.restore();
}
