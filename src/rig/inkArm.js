import { limbSkin, fillStrip } from "./m2d/limbSkin.js";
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
  const bare = short || tank;
  const base = bare ? skin : sleeve;
  const wrist = adult ? 0.051 : 0.059;
  // Both depth passes share the same posed vertices and IK anchors.
  const round = r * (1 + Math.min(0.1, Math.max(-0.06, depth * 0.45)));
  const samples = limbSkin(sx,sy,ex,ey,x,y,round,wrist,forearmBulge);
  samples[0][2]=r*1.06;
  const ribbon = (color,pad,offset)=>fillStrip(ctx,samples,color,pad,offset);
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
