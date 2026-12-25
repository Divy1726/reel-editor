import { stageHair } from "./stageArt.js";
const ink = "#19121a",
  ivory = "#fff9e6";
export function drawToonFace({
  ctx,
  c,
  s,
  oval,
  line,
  rect,
  stroke,
  beat,
  blink,
  gaze,
  sway,
  acting,
  face,
  t,
  girl,
  parts,
  rig,
}) {
  const adult = !!parts.p,
    mood = s.mood,
    power = beat.build * beat.energy;
  const { skin, hair, style } = c;
  const long = ["bob", "braid", "bun", "ponytail"].includes(style);
  function path(str, fill, width = 0.019) {
    const p = new Path2D(str);
    ctx.fillStyle = fill;
    ctx.fill(p);
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = ink;
      ctx.stroke(p);
    }
  }
  if (adult) parts.face(sway);
  else {
    if (long) {
      oval(-0.036, -0.022, 0.554, 0.535, hair, 0.025);
      if (style === "bun")
        oval(-0.23 + sway * 0.32, -0.486, 0.199, 0.165, hair, 0.025);
      if (style === "braid" || style === "ponytail")
        for (let i = 0; i < 7; i++)
          oval(
            -0.441 + i * sway * 0.11 + 0.035 * Math.sin(i * 3),
            0.1 + i * 0.1,
            0.125 - 0.007 * i,
            0.115,
            hair,
            0.016,
          );
    }
    if (c.stageTwo && ["joey", "johnny-bravo", "mean-man", "monica"].includes(c.id))
      rect(-.443, -.438, .93, .945, c.id === "monica" ? .338 : .267, skin, .023);
    else if (c.stageTwo && c.id === "shinchan")
      path("M-.42 .04 Q-.48 -.48 .02 -.44 Q.46 -.45 .49 -.03 Q.69 .04 .48 .31 Q.23 .57 -.19 .45 Q-.47 .31 -.42 .04Z",skin,.023);
    else oval(0.022, 0.032, 0.479, 0.476, skin, 0.023);
    ctx.save();
    ctx.clip();
    path("M-.5 -.45 Q-.4 .56 .44 .356 L.34 .59 L-.52 .58Z", "#7320174a", 0);
    path(
      "M-.45 -.09 Q-.04 -.112 .49 -.33 L.34 -.59 L-.51 -.53Z",
      "#7b2c1835",
      0,
    );
    ctx.restore();
    oval(-0.424, 0.104, 0.109, 0.107, skin, 0.018);
    line("#753d2d", 0.013, -0.471, 0.108, -0.448, 0.075, -0.408, 0.104);
    ctx.save();
    ctx.rotate(sway * 0.24);
    if (c.stageTwo) stageHair(c, path, oval, rect, line);
    else if (style === "cap") {
      rect(-0.468, -0.55, 0.91, 0.245, 0.095, c.jacket);
      rect(-0.175, -0.349, 0.827, 0.082, 0.039, "#ffc038");
      oval(0.076, -0.451, 0.067, 0.065, ivory);
    } else if (style === "fade") {
      for (let i = -4; i < 5; i++)
        oval(i * 0.101, -0.445 + 0.009 * i * i, 0.103, 0.125, hair, 0.009);
    } else {
      path(
        long
          ? "M-.45 .032 Q-.616 -.428 -.164 -.5 Q.39 -.64 .49 -.182 Q.37 -.307 .318 -.227 Q.25 -.137 .182 -.207 L.125 -.279 Q-.188 -.101 -.307 -.221 L-.33 .041Z"
          : "M-.452 .044 Q-.64 -.35 -.294 -.407 Q-.113 -.596 .143 -.55 L.048 -.502 Q.39 -.578 .526 -.342 L.387 -.375 Q.541 -.292 .417 -.255 L.322 -.291 Q.058 -.124 .12 -.27 Q-.068 -.114 .009 -.26 Q-.241 -.132 -.298 -.199 L-.337 .041Z",
        hair,
      );
      path(
        "M-.383 -.274 Q-.176 -.501 .16 -.462 Q-.129 -.427 -.383 -.274Z",
        "#ffffff22",
        0,
      );
      for (let i = 0; i < 3; i++)
        line(
          ink,
          0.009,
          -0.31 + i * 0.055,
          -0.4,
          -0.343 + i * 0.043,
          -0.472,
          -0.39 + i * 0.05,
          -0.488,
        );
    }
    ctx.restore();
  }
  const skeptical =
    ["Smirk", "Deadpan", "Suspicious", "Angry", "Sarcastic"].includes(mood) ||
    s.expression === "Sarcastic";
  const glasses = c.stageTwo && ["nobita","peter"].includes(c.id);
  const eyeRadius = rig.family.eye * (!c.stageTwo ? 1 : glasses ? .79 : c.id === "shinchan" ? .6 : c.adult ? .84 : 1);
  const spacing = c.stageTwo ? c.deepDetail.face.eye_spacing * .43 : .179;
  for (const q of [-1, 1]) {
    const x = 0.071 + q * (adult ? parts.p.spacing * 1.23 : spacing),
      y = adult ? -0.037 : -0.066;
    const blinkScale = Math.max(0.024, 1 - blink - (q > 0 ? acting.wink : 0));
    const r =
      eyeRadius *
      (1 +
        Math.max(-0.06, Math.min(0.12, face.wide * 0.23)) +
        beat.eyes * (adult ? 0.043 : 0.115));
    const h = r * blinkScale * (adult ? parts.p.aperture : c.stageTwo && c.id === "popeye" && q < 0 ? .15 : 1.0) * (beat.m2d?.open ?? 1);
    const tilt =
      (mood === "Angry"
        ? -0.071
        : mood === "Sad" || mood === "Nervous"
          ? 0.049
          : mood === "Confused" && q > 0
            ? 0.051
            : skeptical
              ? -0.038
              : 0) * power;
    const by =
      y -
      r * (adult ? 0.97 : 1.14) -
      0.034 -
      acting.brow * 0.45 -
      beat.eyes * 0.032 -
      (q > 0 ? acting.oneBrow * 0.64 : 0);
    if (blinkScale < 0.13) line(ink, 0.015, x - r, y, x, y + 0.015, x + r, y);
    else {
      oval(x, y, r, h, ivory, adult ? 0.013 : 0.016);
      ctx.save();
      ctx.clip();
      const px =
        x +
        Math.min(
          r * 0.56,
          Math.max(-r * 0.56, gaze + (s.gazeTarget === "Camera" ? -gaze : 0)),
        );
      const py =
        y +
        h *
          (/phone|type|read/i.test(s.action)
            ? 0.42
            : 0.076 + acting.lower * 0.35);
      if (!adult && s.marks && s.expression === "Love") {
        ctx.save();
        ctx.translate(x, y);
        path(
          "M0 .09 C-.22 -.058 -.056 -.139 0 -.057 C.054 -.14 .21 -.062 0 .09Z",
          "#d92e48",
          0.009,
        );
        ctx.restore();
      } else if (!adult && s.marks && s.expression === "Dizzy") {
        ctx.beginPath();
        for (let i = 0; i < 92; i++)
          ctx.lineTo(
            x + 0.0012 * i * Math.cos(i * 0.21),
            y + 0.0012 * i * Math.sin(i * 0.21),
          );
        ctx.strokeStyle = ink;
        ctx.lineWidth = 0.012;
        ctx.stroke();
      } else {
        oval(
          px,
          py,
          rig.family.pupil * (beat.m2d?.pupil ?? 1),
          Math.min(h * 0.88, rig.family.pupil * 1.32 * (beat.m2d?.pupil ?? 1)),
          ink,
          0,
        );
        oval(px + 0.009, py - 0.013, 0.007, 0.007, "#fff8dd", 0);
      }
      if (skeptical || acting.squint > 0.25) {
        const lid = y - h + h * (0.8 * power + acting.squint * 0.32);
        ctx.beginPath();
        ctx.moveTo(x - r - 0.02, lid + q * tilt);
        ctx.lineTo(x + r + 0.02, lid - q * tilt);
        ctx.lineTo(x + r + 0.02, y - h - 0.03);
        ctx.lineTo(x - r - 0.02, y - h - 0.03);
        ctx.closePath();
        stroke(skin, 0.014);
      }
      ctx.restore();
      if (girl && !adult)
        for (let j = 0; j < 3; j++)
          line(
            ink,
            0.01,
            x + q * (0.078 + j * 0.034),
            y - h * 0.7 + j * 0.022,
            x + q * (0.106 + j * 0.045),
            y - h * 0.7 - 0.039 + j * 0.018,
          );
    }
    line(
      adult ? parts.p.brow : ink,
      adult ? 0.026 : c.stageTwo && c.id === "shinchan" ? .055 : 0.017,
      x - q * r * 0.73,
      by - tilt,
      x,
      by - 0.015,
      x + q * r * 0.68,
      by + tilt,
    );
    if (c.stageTwo && c.id === "johnny-bravo")
      oval(x, y, .18, .135, ink, .014, q * -.16);
    if (glasses) {
      oval(x, y, .177, .179, null, .027);
      line(ink, .021, x + q*.17, y, x + q*.26, y-.044);
    } else if (!c.stageTwo && style === "cap" && !adult) oval(x, y, 0.178, 0.18, null, 0.018);
    if (mood === "Embarrassed" || (mood === "Happy" && !adult))
      oval(x + q * 0.038, 0.147, 0.065, 0.023, "#dc42294f", 0);
    if (s.marks && mood === "Sad")
      oval(x, 0.123 + 0.04 * Math.sin(t * 4), 0.018, 0.047, "#72dbf8", 0.008);
  }
  if (adult) {
    parts.details();
    if ((c.design?.age || 0) > 55) {
      for (const q of [-1, 1]) {
        line(
          "#7d37297a",
          0.012,
          0.072 + q * 0.118,
          0.158,
          0.078 + q * 0.211,
          0.26,
          0.076 + q * 0.22,
          0.315,
        );
        line(
          "#7d372957",
          0.011,
          0.076 + q * 0.12,
          0.06,
          0.076 + q * 0.205,
          0.083,
          0.076 + q * 0.24,
          0.062,
        );
      }
      line("#7d37294d", 0.011, -0.104, -0.237, 0.014, -0.242, 0.206, -0.233);
    }
  } else if (c.stageTwo && c.id === "brian") {
    oval(.23, .077, .21, .094, skin, .014);
    oval(.404, .038, .109, .084, ink, .01);
  } else path("M.078 .108 C.166 .011 .238 .124 .137 .147", skin, 0.015);
  if (glasses || (c.stageTwo && c.id === "johnny-bravo"))
    line(ink,.024,.032,-.082,.108,-.082);
  if (c.stageTwo && ["peter","popeye"].includes(c.id))
    path("M-.15 .44 Q-.07 .586 .04 .493 Q.18 .585 .27 .434",skin,.017);
  if (s.sunglasses) {
    rect(-0.322, -0.392, 0.765, 0.052, 0.019, ink);
    for (const q of [-1, 1])
      oval(0.075 + q * 0.176, -0.347, 0.154, 0.091, "#173344");
  }
  if (s.marks && mood === "Nervous")
    oval(
      -0.345,
      -0.109 + 0.05 * Math.sin(t * 4),
      0.029,
      0.072,
      "#95def5",
      0.008,
    );
  if (s.marks && mood === "Angry")
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(-0.315, -0.215);
      ctx.rotate((i * Math.PI) / 2);
      line("#e92e23", 0.018, 0.016, 0.066, 0.022, 0.025, 0.061, 0.016);
      ctx.restore();
    }
}
