import { portraitDesign } from "../portraitDesign.js";
const ink = "#181420",
  light = "#fff9e7";
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function cartoonBeat(s, t) {
  const at = (s.start || 0) + t;
  const word = s.words?.findLast((w) => w.at <= at + 0.12);
  const stress =
    s.directorBeat?.stress ??
    s.score?.stress ??
    (word ? word.at + 0.08 : (s.start || 0) + 0.28);
  const delta = at - stress;
  const energy = clamp(s.intensity ?? s.directorBeat?.energy ?? 0.85);
  const pulse = (d) =>
    smooth((d + 0.11) / 0.11) * (1 - smooth((d - 0.035) / 0.21));
  const pop = (d) =>
    smooth((d + 0.065) / 0.065) * (1 - smooth((d - 0.16) / 0.31));
  const motion = (d) =>
    pop(d) - 0.28 * pulse(d + 0.13) - 0.12 * pulse(d - 0.39);
  return {
    delta,
    energy,
    hand: energy * pulse(delta),
    eyes: energy * motion(delta + 0.032),
    head: energy * motion(delta),
    body: energy * motion(delta - 0.048),
    smear: Math.abs(delta + 0.032) < 1 / 30,
    build: smooth(t / 0.23),
  };
}

export function toonParts(c, ctx, oval, rect, line, stroke) {
  const p = portraitDesign[c.portrait];
  const hair = p?.hair || c.portrait || c.style,
    beard = p?.beard;
  const darkBeard = ["short", "dark", "full", "moustache"].includes(beard);
  const fur = darkBeard
    ? c.hair
    : beard === "salt"
      ? "#afa296"
      : beard === "grey"
        ? "#82736d"
        : "#ebe5da";
  function path(points, color, width = 0.018) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    stroke(color, width);
  }
  function face(sway) {
    // Reuse the chin-to-crown silhouette stations of the sculpt.
    const pts = [];
    for (const sign of [-1, 1]) {
      const stations = sign < 0 ? p.sections : p.sections.slice().reverse();
      for (const [y, w] of stations)
        pts.push(0.022 + sign * w * 1.23, -y + 0.015);
    }
    oval(0.442, 0.09, 0.081, 0.12, c.skin);
    path(pts, c.skin, 0.028);
    ctx.save();
    ctx.clip();
    oval(-0.472, 0.061, 0.193, 0.52, "#56243b35", 0);
    oval(0.255, -0.427, 0.28, 0.053, "#fff5d442", 0, 0.38);
    if (beard && !["none", "moustache", "grey"].includes(beard)) {
      path(
        [
          -0.48, 0.02, -0.24, 0.26, 0.06, 0.17, 0.29, 0.24, 0.48, 0.06, 0.41,
          0.59, -0.41, 0.6,
        ],
        beard === "stubble" ? "#50333250" : fur,
        0,
      );
    }
    ctx.restore();
    if (beard === "long") oval(0.026, 0.43, 0.3, 0.294, fur, 0.018);
    if (
      beard === "grey" ||
      beard === "moustache" ||
      darkBeard ||
      beard === "silver"
    )
      for (const q of [-1, 1])
        oval(0.084 + q * 0.084, 0.192, 0.097, 0.031, fur, 0, q * 0.18);
    if (hair === "turban") {
      for (let i = 0; i < 4; i++)
        oval(
          0,
          -0.39 - i * 0.046,
          0.51 - i * 0.022,
          0.098,
          "#262333",
          0.016,
          i % 2 ? 0.18 : -0.16,
        );
    } else if (hair === "ghutra") {
      for (const q of [-1, 1]) {
        rect(q * 0.453 - 0.09, -0.42, 0.18, 1.08, 0.071, "#fff2df");
        for (let i = 0; i < 9; i++)
          line(
            "#ba3346",
            0.038,
            q * 0.5,
            -0.35 + i * 0.11,
            q * 0.411,
            -0.27 + i * 0.11,
          );
      }
      oval(0, -0.466, 0.491, 0.134, "#df4f53");
      rect(-0.46, -0.531, 0.92, 0.075, 0.04, ink);
    } else if (["bald", "shaved"].includes(hair)) {
      if (hair === "shaved") line("#e57532", 0.029, 0.09, -0.34, 0.09, -0.26);
    } else if (["thin", "receding", "temples"].includes(hair)) {
      for (const q of [-1, 1])
        oval(q * 0.363, -0.216, 0.055, 0.194, c.hair, 0.01, -q * 0.44);
      oval(
        -0.01,
        -0.447,
        0.217,
        hair === "receding" ? 0.038 : 0.073,
        c.hair,
        0.012,
      );
    } else if (hair === "curl") {
      for (let i = -3; i <= 3; i++)
        oval(0.11 * i, -0.439 + 0.015 * i * i, 0.14, 0.112, c.hair, 0.009);
    } else {
      const height =
        {
          sweep: 0.181,
          high: 0.208,
          quiff: 0.16,
          crop: 0.086,
          part: 0.124,
          white: 0.118,
        }[hair] || 0.131;
      ctx.save();
      ctx.translate(0, -0.415);
      ctx.rotate(
        sway * 0.15 + (hair === "side" ? 0.14 : hair === "high" ? 0 : -0.1),
      );
      rect(
        -0.434,
        -height,
        0.887,
        height * 1.71,
        hair === "high" ? 0.068 : 0.158,
        c.hair,
      );
      if (hair !== "high")
        oval(
          hair === "part" ? 0.2 : -0.155,
          -0.024,
          0.335,
          height * 0.83,
          c.hair,
          0,
          -0.17,
        );
      for (let j = 0; j < 4; j++)
        line(
          "#ffffff45",
          0.012,
          -0.31 + j * 0.04,
          -0.02,
          -0.189 + j * 0.048,
          -height * 0.61,
          0.116 + j * 0.071,
          -height * 0.69,
        );
      ctx.restore();
    }
    if (c.cut === "cap") {
      rect(-0.45, -0.58, 0.86, 0.25, 0.08, c.trim);
      rect(-0.13, -0.38, 0.73, 0.067, 0.03, c.trim);
    }
  }
  function details() {
    if (!p) return;
    const n = p.noseWidth;
    path([0.08, 0.012, 0.085 + n, 0.118, 0.065, 0.141], "#bf694968", 0.013);
    if (p.frames === "stud") oval(-0.412, 0.206, 0.032, 0.031, "#ffc65a");
    if (p.frames && !["none", "stud"].includes(p.frames)) {
      const weight =
        p.frames === "rimless" ? 0.008 : p.frames === "wire" ? 0.012 : 0.023;
      for (const q of [-1, 1])
        rect(
          0.075 + q * 0.174 - 0.155,
          -0.142,
          0.31,
          0.239,
          p.frames === "square" ? 0.036 : 0.103,
          "#a4d9ff15",
          weight,
        );
      line(ink, weight, 0.054, -0.036, 0.099, -0.036);
    }
    for (const q of [-1, 1])
      line(
        "#61283966",
        0.012,
        0.085 + q * 0.254,
        0.108,
        0.085 + q * 0.169,
        0.129,
      );
  }
  function coat(body) {
    const kind = c.cut;
    const long = [
      "robe",
      "bisht",
      "thobe",
      "kurta",
      "shawl",
      "coat",
      "cloak",
    ].includes(kind);
    const w = p.body.width * 0.996;
    if (body) {
      // Shaped adult silhouette from the single body table: shoulder cap,
      // chest, waist (belly-aware), hip — clothing follows the person.
      const st = [
        [-0.743, body.shoulderHalf * 0.72],
        [body.shoulderY, body.shoulderHalf],
        [body.chestY, body.chestHalf],
        [body.waistY, body.waistHalf],
        [body.bellyY, body.bellyHalf],
        [body.hipY, body.hipHalf],
        [long ? 0.367 : 0.07, body.hipHalf * (long ? 1.04 : 0.94)],
      ];
      ctx.beginPath();
      ctx.moveTo(-st[0][1], st[0][0]);
      for (let i = 1; i < st.length; i++)
        ctx.quadraticCurveTo(-st[i - 1][1] - 0.01,
          (st[i - 1][0] + st[i][0]) / 2, -st[i][1], st[i][0]);
      ctx.lineTo(st.at(-1)[1], st.at(-1)[0]);
      for (let i = st.length - 2; i >= 0; i--)
        ctx.quadraticCurveTo(st[i + 1][1] + 0.01,
          (st[i + 1][0] + st[i][0]) / 2, st[i][1], st[i][0]);
      ctx.closePath(); stroke(c.jacket, 0.028);
    } else rect(-w, -0.743, 2 * w, long ? 1.11 : 0.813, 0.112, c.jacket, 0.028);
    if (["suit", "open", "coat", "cap"].includes(kind)) {
      path([-0.176, -0.693, 0.16, -0.693, 0, -0.143], c.shirt || light);

      for (const q of [-1, 1])
        path(
          [
            q * 0.163,
            -0.699,
            q * 0.25,
            -0.54,
            q * 0.186,
            -0.51,
            q * 0.22,
            -0.48,
            q * 0.025,
            -0.129,
          ],
          c.jacket,
          0.013,
        );
    } else if (["robe", "shawl", "bisht", "cloak", "thobe"].includes(kind)) {
      for (const q of [-1, 1])
        line(c.trim, 0.061, q * 0.154, -0.665, q * 0.178, 0.29);
    } else if (kind !== "crew") {
      line(c.trim, 0.018, 0, -0.657, 0, 0.02);
      if (kind !== "zip")
        for (let i = 0; i < 4; i++)
          oval(0.036, -0.514 + 0.155 * i, 0.018, 0.018, c.trim, 0.006);
      if (["field", "mao"].includes(kind))
        for (const q of [-1, 1])
          rect(q * 0.177 - 0.074, -0.435, 0.148, 0.134, 0.013, c.jacket, 0.012);
    }
    for (let j = 0; j < 3; j++)
      line(
        "#160d233f",
        0.009,
        w - 0.1,
        -0.156 + j * 0.035,
        w - 0.045,
        -0.19 + j * 0.035,
      );
    if (["suit", "coat", "cap"].includes(kind))
      path(
        [
          -0.041, -0.601, 0.041, -0.601, 0.021, -0.553, 0.054, -0.22, 0, -0.158,
          -0.054, -0.22, -0.021, -0.553,
        ],
        c.trim,
        0.01,
      );
    path(
      [-w, -0.56, -w + 0.066, -0.38, -w + 0.099, 0.01, -w, 0.008],
      "#180f243b",
      0,
    );
  }
  return { p, face, details, coat };
}

export function toonMouth(ctx, s, speech, smile, beat, oval, line) {
  const { shape, volume: v, round: r } = speech;
  const wide =
    s.mood === "Laughing" || s.mood === "Angry" || s.expression === "Shout";
  const grin =
    s.mood === "Happy" || s.mood === "Smirk" || s.mood === "Laughing";
  const w =
    (wide ? 0.265 : grin ? 0.211 : 0.167) *
      (1 - 0.53 * r) *
      (1 + beat.head * 0.12) +
    (wide ? 0.249 : 0.091) * v;
  const h = Math.min(0.225, 0.018 + v * (wide ? 0.246 : 0.143));
  const y = 0.287;
  if (v < 0.037 || shape === "A" || shape === "X") {
    if (s.mood === "Shocked" && shape !== "A")
      oval(0.076, y, 0.079, 0.096, ink, 0.023);
    else if (s.mood === "Nervous")
      line(
        ink,
        0.021,
        -0.08,
        y,
        -0.012,
        y - 0.021,
        0.05,
        y,
        0.113,
        y - 0.019,
        0.205,
        y,
      );
    else {
      ctx.beginPath();
      ctx.moveTo(0.076 - w, y - smile);
      ctx.quadraticCurveTo(
        0.076,
        y + smile,
        0.076 + w,
        y - smile - (s.mood === "Smirk" ? 0.061 : 0),
      );
      ctx.lineWidth = 0.025;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    return;
  }
  ctx.save();
  ctx.translate(0.072, y);
  ctx.rotate(s.mood === "Smirk" ? -0.145 : 0);
  ctx.beginPath();
  ctx.moveTo(-w, -smile);
  ctx.bezierCurveTo(-w, -h * 1.38, w, -h * 1.38, w, -smile);
  ctx.bezierCurveTo(w, h * 1.5, -w, h * 1.5, -w, -smile);
  ctx.closePath();
  ctx.fillStyle = "#481933";
  ctx.fill();
  ctx.lineWidth = 0.026;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.clip();
  oval(
    0.024,
    h * 1.11,
    w * 0.78,
    h * (shape === "H" ? 1.41 : 0.72),
    "#ff737a",
    0,
  );
  if (r < 0.7) {
    ctx.fillStyle = light;
    if (w > 0.145 && h > 0.063) {
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.roundRect(
          -0.88 * w + j * 0.44 * w,
          -1.6 * h,
          0.438 * w,
          1.27 * h,
          Math.min(0.048, w * 0.215),
        );
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 0.011;
        ctx.stroke();
      }
    } else
      ctx.fillRect(
        -w,
        -2 * h,
        w * 2,
        h * (shape === "B" ? 2.9 : shape === "G" ? 2.25 : 1.48),
      );
    if (shape === "B") line(ink, 0.009, -w, 0, w, 0);
  }
  ctx.restore();
}
