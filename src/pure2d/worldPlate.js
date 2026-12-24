import { getPlace, placeFrame } from "./places.js";
import { crowd } from "./crowd.js";

// Draw the set once. Only composite the moving foreground on animation ticks.
export function worldPlate(s, w, h) {
  const id = s.drawnSet,
    p = getPlace(id),
    is = (r) => r.test(id);
  const timeOfDay = /night|dramatic/i.test(s.light)
    ? "night"
    : /sunset|evening|warm/i.test(s.light)
      ? "evening"
      : "day";
  const weather = (s.weather || "").toLowerCase();
  const { palette: q } = placeFrame(id, 0, { timeOfDay, weather });
  const { wall, floor, ink, accent, glow, paper, shadow, foliage, water, sky } =
    q;
  const canvas = document.createElement("canvas"),
    back = document.createElement("canvas");
  const H = 960,
    W = (H * w) / h,
    M = W / 2,
    scale = Math.min(1.5, Math.max(0.5, h / H), 2160 / W);
  back.width = canvas.width = Math.round(W * scale);
  back.height = canvas.height = Math.round(H * scale);
  let c = back.getContext("2d");
  c.scale(scale, scale);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = ink;
  let seed = [...id].reduce((v, a) => v * 31 + a.charCodeAt(0), 1) >>> 0;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function fill(col, k) {
    c.fillStyle = col;
    c.fill();
    if (k) {
      c.lineWidth = k;
      c.stroke();
    }
  }
  function box(x, y, a, b, col, k = 3, r = 0) {
    c.beginPath();
    c.roundRect(x, y, a, b, r);
    fill(col, k);
  }
  function oval(x, y, a, b, col, k = 3) {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 7);
    fill(col, k);
  }
  function poly(col, ...v) {
    c.beginPath();
    for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
    c.closePath();
    fill(col, 3);
  }
  function line(x, y, a, b, col = ink, k = 3) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.lineWidth = k;
    c.strokeStyle = col;
    c.stroke();
    c.strokeStyle = ink;
  }
  function tree(x, y) {
    box(x - 8, y - 142, 16, 142, "#965233");
    for (const [a, b] of [
      [-35, -130],
      [29, -144],
      [0, -185],
    ]) {
      oval(x + a, y + b, 42, 57, foliage);
      oval(x + a - 12, y + b - 14, 20, 28, "#ffffff26", 0);
    }
  }
  function screen(x, y, a, b) {
    box(x, y, a, b, ink, 3, 9);
    box(x + 6, y + 6, a - 12, b - 12, "#36525a", 0, 6);
    for (let i = 0; i < 4; i++)
      line(
        x + 18,
        y + 18 + i * 13,
        x + 24 + rand() * (a - 50),
        y + 18 + i * 13,
        i % 2 ? glow : paper,
        3,
      );
  }
  const nature =
      p.category === "nature" || is(/yacht|poolside|cricket|stadium/),
    aquatic = is(/river|waterfall|beach|yacht|pool/);
  box(-2, -2, W + 4, H + 4, sky, 0);
  oval(W * 0.76, 172, 63, 63, glow);
  for (let i = 0; i < W / 90; i++) {
    const x = rand() * W,
      y = 220 * rand() + 82;
    oval(x, y, 65, 12, paper, 0);
    oval(x - 12, y - 10, 32, 16, paper, 0);
  }
  if (nature) {
    for (let x = -100; x < W + 200; x += 157) {
      const y = 240 + rand() * 165;
      poly(is(/desert/) ? wall : foliage, x - 250, 600, x, y, x + 210, 600);
      poly(
        is(/snow|mountain/) ? paper : shadow,
        x - 50,
        y + 72,
        x,
        y,
        x + 65,
        y + 110,
        x + 8,
        y + 56,
      );
    }
    if (aquatic) box(-2, 483, W + 4, 198, water);
    if (is(/waterfall/)) {
      box(M - 85, 328, 137, 208, water);
      for (let i = 0; i < 9; i++)
        line(M - 80 + i * 15, 340, M - 80 + i * 15, 530, glow, 2);
    }
    if (!is(/desert|yacht|pool/)) {
      tree(22, 615);
      tree(W - 18, 598);
    }
    if (is(/village|farm|shack/)) {
      box(2, 391, 191, 210, wall);
      poly(accent, -12, 392, 98, 295, 212, 392);
      box(84, 460, 65, 140, ink);
    }
  } else {
    for (let x = -30; x < W; x += 93) {
      let y = 210 + rand() * 185;
      box(x, y, 94, 630 - y, rand() > 0.5 ? wall : floor);
      for (let j = y + 15; j < 560; j += 48)
        for (let i = 0; i < 3; i++)
          box(x + 9 + 28 * i, j, 16, 28, rand() > 0.55 ? glow : shadow, 1);
    }
  }
  if (p.indoor) {
    c.save();
    c.beginPath();
    c.rect(-2, -2, W + 4, 680);
    c.roundRect(38, 190, W - 76, 284, 24);
    c.clip("evenodd");
    box(0, 0, W, 680, wall, 0);
    for (let x = 0; x < W; x += 21) line(x, 0, x, 660, shadow, 1);
    c.restore();
    box(38, 190, W - 76, 284, "#fffffb22", 7, 24);
    for (let x = 97; x < W - 45; x += 120) line(x, 191, x, 473, ink, 5);
    box(0, 621, W, 48, accent);
    box(0, 0, W, 46, shadow);
  }
  if (is(/palace|mandir|mosque|fort|haveli|church|parliament|police/)) {
    for (let i = -1; i <= 1; i++) {
      let x = M + i * 171,
        y = i ? 335 : 280;
      if (is(/mosque|palace|haveli/)) oval(x, y, 83, 98, accent);
      else poly(accent, x - 99, y, x, y - 105, x + 99, y);
      box(x - 85, y, 170, 340, wall);
      box(x - 47, y + 78, 94, 244, ink, 3, [47, 47, 0, 0]);
      for (let j of [-1, 1]) box(x + j * 66 - 8, y + 30, 16, 286, paper);
    }
  }
  box(-3, 649, W + 6, 314, floor);
  for (let x = -W * 2; x < W * 3; x += 165)
    line(M + (x - M) * 0.22, 650, x, 960, shadow, 2);
  for (let y of [667, 697, 750, 831, 942]) line(0, y, W, y, shadow, 2);
  if (
    is(
      /stall|market|dhaba|bazaar|restaurant|counter|kitchen|barber|mall|mela|shack/,
    )
  ) {
    for (let x = -6; x < W; x += 49)
      box(
        x,
        110,
        49,
        130 + (x % 2) * 6,
        x % 2 ? paper : accent,
        3,
        [0, 0, 23, 23],
      );
    for (let x of [12, W - 24]) box(x, 238, 12, 416, "#b67541");
    box(-4, 519, W + 8, 123, wall);
    box(-4, 530, W + 8, 17, shadow, 0);
    for (let x = 0; x < W; x += 40) line(x, 544, x, 641, shadow, 2);
    box(-3, 503, W + 6, 25, accent);
    for (let x of [40, W - 104]) {
      box(x, 424, 61, 77, paper, 4, 12);
      box(x + 9, 413, 44, 12, ink);
      box(x + 6, 450, 49, 38, accent, 0, 4);
      oval(x + 31, 469, 10, 13, glow, 1);
    }
  } else if (
    is(
      /library|classroom|college|office|living-room|bedroom|studio|cabin|salon|hospital|meeting|gaming|press|courtroom|cinema/,
    )
  ) {
    for (let x of [-8, W - 125]) {
      box(x, 256, 134, 379, "#aa6848");
      for (let y = 270; y < 590; y += 82) {
        box(x + 9, y, 116, 73, shadow);
        for (let j = 0; j < 7; j++) {
          let h = 30 + rand() * 40;
          box(
            x + 11 + j * 16,
            y + 71 - h,
            14,
            h,
            [accent, wall, glow, foliage][Math.floor(rand() * 4)],
            2,
          );
          line(x + 14 + j * 16, y + 60, x + 20 + j * 16, y + 60, paper, 2);
        }
      }
    }
    if (!is(/library|living-room|bedroom/)) screen(M - 139, 256, 278, 159);
    if (is(/hospital/)) {
      box(28, 295, 56, 65, paper);
      box(48, 305, 15, 45, accent, 0);
      box(35, 320, 41, 15, accent, 0);
    }
    if (is(/bedroom|living-room/)) {
      box(4, 481, 265, 145, accent, 4, 27);
      box(22, 468, 97, 68, paper, 4, 14);
      box(0, 541, 285, 61, glow, 4, 16);
    }
  } else if (
    is(
      /airport|metro|railway|flight|lift|corridor|train|car-|rickshaw|bike|bus-stop/,
    )
  ) {
    for (let x of [12, W - 136]) {
      box(x, 378, 124, 215, accent, 4, 26);
      box(x + 19, 370, 86, 58, paper, 3, 16);
      box(x - 6, 547, 136, 56, wall, 4, 13);
      box(x + 32, 604, 60, 42, ink);
    }
  } else if (is(/club|concert|party|wedding|stadium/)) {
    for (let x of [8, W - 121]) {
      box(x, 376, 113, 270, ink, 4, 12);
      for (let y of [439, 567]) {
        oval(x + 56, y, 50, 50, floor);
        oval(x + 56, y, 22, 22, accent);
      }
    }
  } else if (is(/street|balcony|rooftop|garden|park/)) {
    tree(26, 637);
    tree(W - 23, 627);
  }
  if (p.indoor || is(/market|party|concert|bazaar|mela|stall/)) {
    for (let x = 9; x < W; x += 34) {
      const y = (a) => 52 + 65 * Math.sin((Math.PI * a) / W);
      line(x - 34, y(x - 34), x, y(x));
      oval(x, y(x) + 9, 7, 10, x % 3 ? glow : accent, 2);
    }
  }
  if (p.signText) {
    const a = Math.min(W - 40, Math.max(164, p.signText.length * 17 + 46));
    box(M - a / 2 + 5, 138, a, 57, ink, 3, 11);
    box(M - a / 2, 132, a, 57, accent, 4, 11);
    c.font = "900 24px Arial";
    c.textAlign = "center";
    c.fillStyle = paper;
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeText(p.signText, M, 168, a - 17);
    c.fillText(p.signText, M, 168, a - 17);
  }
  for (let i = 0; i < W * 50; i++)
    box(
      rand() * W,
      rand() * H,
      rand() * 3 + 1,
      1,
      i % 2 ? "#fff5da30" : "#29132a18",
      0,
    );
  const rain = is(/rain-street/) || weather === "rain",
    snow = is(/^snow$/) || weather === "snow";
  const count = { Busy: 10, Light: 4, Party: 9 }[s.crowd] || 0;
  c = canvas.getContext("2d");
  let last = -1;
  function draw(t) {
    const tick = Math.floor(t * 12);
    if (last === tick || (last !== -1 && !(rain || snow || aquatic || count)))
      return false;
    last = tick;
    c.drawImage(back, 0, 0);
    c.save();
    c.scale(scale, scale);
    if (aquatic)
      for (let i = 0; i < 28; i++) {
        const x = ((i * 97 + tick * 1.4) % (W + 52)) - 52;
        line(x, 531 + (i % 7) * 14, x + 33, 531 + (i % 7) * 14, paper, 2);
      }
    if (count)
      crowd(s, tick / 12, { count }).members.forEach((m, i) => {
        const x = ((i + 0.5) * W) / count,
          y = 512 + 18 * (i % 3) + m.bounce * 28 + Math.sin(tick / 5 + i) * 2;
        box(x - 19, y + 24, 38, 80, i % 2 ? accent : wall, 3, 14);
        oval(x, y, 21, 25, i % 3 ? wall : floor);
        oval(x, y - 14, 22, 14, ink);
        oval(x + 8, y + 4, 3, 4, ink, 0);
      });
    if (rain || snow)
      for (let i = 0; i < 99; i++) {
        const x = (i * 913 + tick * 2) % W,
          y = (i * 347 + tick * (snow ? 3 : 19)) % H;
        line(
          x,
          y,
          x + (snow ? 0 : 5),
          y + (snow ? 1 : 20),
          paper,
          snow ? 4 : 1,
        );
      }
    c.restore();
    return true;
  }
  draw(0);
  return { canvas, draw };
}
