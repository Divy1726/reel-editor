// Eye centers, aperture, iris color and brow baseline in the approved
// contain-box space. Preserve the original frame, hair and nose contours.
const eyes = {
  joey: [82.5, 107.6, 49.5, 8.7, 3.7, "#613617", 39],
  monica: [68, 90, 48.3, 7.3, 3.55, "#376290", 36],
  rachel: [79, 101, 53, 6.6, 3.6, "#51713d", 42],
  peter: [86.7, 113.3, 42, 10.1, 10, "#251e1d", 26],
  lois: [80, 102, 62.5, 8.6, 8.45, "#241c19", 51],
  brian: [66.8, 93.1, 44.6, 11.2, 11.5, "#191717", 31],
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function portraitEyes(ctx, p, f) {
  const spec = eyes[p.id],
    a = f.intent;
  if (!spec || !a) return false;
  const [l, r, y, w, h, color, brow] = spec;
  const round = ["peter", "lois", "brian"].includes(p.id);
  const k = p.img.naturalHeight / p.h;
  const scale = p.id === "brian" ? 0.75 : 1;
  for (const i of [0, 1]) {
    const q = i ? 1 : -1,
      x = i ? r : l;
    const close = clamp(
      Math.max(
        a.lids + (i && a.mood === "Suspicious" ? 0.18 : 0),
        f.blink || 0,
        f.acting?.squint || 0,
        f.acting?.lids?.[i] || 0,
      ),
      0,
      1,
    );
    const wide = clamp(a.wide + (f.acting?.eyeLift || 0) * 0.27, 0, 0.53);
    const gaze = clamp((f.gaze || 0) * 3.6 + a.gaze, -0.96, 0.96);
    const up = clamp(a.down + (f.lookDown || 0) * 0.44, -1, 1);
    ctx.save();
    ctx.translate(x, y);
    const oval = (u, v, rx, ry, c) => {
      ctx.beginPath();
      ctx.ellipse(u, v, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    };
    const ink = "#281917";
    if (round) oval(0, 0, w, h, p.color);
    else oval(0, 0, w * 1.07, h * 1.19, p.color);
    const lift = (f.acting?.brows?.[i] || a.brows[i]) * scale;
    // The round designs retain lenses and original lashes. Shape the lid
    // inside that rim. The smaller portrait designs use an almond aperture.
    const top = -h * (1 - close * 1.39) * (1 + wide);
    const low = h * (1 - 0.68 * close);
    const tilt = a.slope * h * q;
    ctx.save();
    if (round) {
      ctx.beginPath();
      ctx.ellipse(0, 0, w, h, 0, 0, 2 * Math.PI);
      ctx.clip();
    }
    ctx.beginPath();
    if (round) {
      ctx.moveTo(-w, top - tilt);
      ctx.quadraticCurveTo(0, top + h * 0.13, w, top + tilt);
      ctx.lineTo(w, low);
      ctx.quadraticCurveTo(0, low + h * 0.17, -w, low);
      ctx.closePath();
    } else {
      ctx.moveTo(-w, -tilt);
      ctx.quadraticCurveTo(0, top * 2, w, tilt);
      ctx.quadraticCurveTo(0, low * 1.79, -w, -tilt);
    }
    ctx.lineWidth = round ? 0.86 : 0.92;
    ctx.strokeStyle = ink;
    if (close < 0.88) {
      ctx.fillStyle = "#fffdf4";
      ctx.fill();
      ctx.stroke();
      ctx.clip();
      const iris = round ? h * (p.id === "brian" ? 0.24 : 0.21) : h * 0.96;
      const px = gaze * (w - iris * 0.9),
        py = up * h * 0.67;
      oval(px, py, iris, iris, color);
      if (!round) {
        oval(px, py, iris * 0.58, iris * 0.74, "#171313");
        oval(
          px - iris * 0.24,
          py - iris * 0.44,
          iris * 0.2,
          iris * 0.2,
          "#fff",
        );
      }
    } else {
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-w * 0.93, 0);
      ctx.quadraticCurveTo(0, (a.arc > 0 ? -1 : 1) * h * 0.93, w * 0.93, 0);
      ctx.stroke();
    }
    ctx.restore();
    if (round && p.id !== "peter") {
      ctx.lineWidth = p.id === "lois" ? 1.65 : 1.27;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-w * 0.94, -h * 0.62 - tilt);
      ctx.quadraticCurveTo(
        0,
        -h * (0.93 + 0.37 * lift),
        w * 0.94,
        -h * 0.62 + tilt,
      );
      ctx.stroke();
    }
    if (p.id === "peter") {
      // Warp existing brow pixels, leaving the rim undisturbed.
      const dy = -lift * 3.4;
      ctx.save();
      ctx.translate(0, brow - y);
      ctx.fillStyle = p.color;
      ctx.fillRect(-10, -3, 20, 6);
      ctx.translate(0, dy);
      ctx.rotate(a.slope * q);
      ctx.drawImage(
        p.img,
        (x - 10 - 100 + p.w / 2) * k,
        (brow - 3) * k,
        20 * k,
        6 * k,
        -10,
        -3,
        20,
        6,
      );
      ctx.restore();
    }
    if (a.mood === "Cry" || (a.mood === "Sad" && a.face > 0.65)) {
      const fall = a.mood === "Cry" ? h * (1.5 + Math.sin(f.t * 4 + i)) : 0;
      oval(
        q * w * 0.44,
        h * 0.9 + fall,
        w * 0.18,
        Math.max(1.2, h * 0.23 + fall * 0.13),
        "#8fd9edce",
      );
    }
    ctx.restore();
  }
  return true;
}
export function silence(ctx, p, f) {
  const a = f.intent;
  if (!a || f.speaking || !eyes[p.id]) return false;
  ctx.save();
  const size = p.id === "brian" ? 1.33 : p.id === "peter" ? 0.88 : 1;
  ctx.translate(p.x, p.y + (p.id === "brian" ? 2 : 0));
  ctx.scale(p.r * size, p.r * size);
  ctx.strokeStyle = "#371921";
  ctx.fillStyle = "#6c2031";
  ctx.lineWidth = 0.11;
  ctx.lineCap = "round";
  const smirk = /Smirk|Sarcastic|Disgust/.test(a.mood);
  const grin = /Happy|Laugh|Furious|Nervous|Awkward/.test(a.mood);
  const o = /Shocked|Scared|Disbelief/.test(a.mood);
  const depth = clamp(a.face, 0, 1);
  const arc = a.arc * (p.id === "joey" ? 0.63 : 0.82);
  const half = o ? 0.34 : grin ? 0.91 : 0.76;
  const gap = (o ? 0.38 : a.mood === "Laugh" ? 0.5 : grin ? 0.23 : 0) * depth;
  const y = smirk ? -0.29 * depth : 0;
  ctx.beginPath();
  if (o) ctx.ellipse(0, 0, half, gap + 0.02, 0, 0, 2 * Math.PI);
  else {
    ctx.moveTo(-half, 0);
    ctx.quadraticCurveTo(0, arc - gap, half, y);
    if (gap) ctx.quadraticCurveTo(0.09, arc + gap, -half, 0);
  }
  if (gap) {
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    if (grin) {
      ctx.fillStyle = "#fffaf0";
      ctx.fillRect(
        -1,
        -1,
        2,
        1 + arc * 0.5 + (a.mood === "Laugh" ? -0.11 : 0.12),
      );
    }
    if (o || a.mood === "Laugh") {
      ctx.fillStyle = "#ee807e";
      ctx.beginPath();
      ctx.ellipse(0, arc * 0.5 + gap * 0.81, 0.4, 0.14, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
  } else ctx.stroke();
  ctx.restore();
  return true;
}
