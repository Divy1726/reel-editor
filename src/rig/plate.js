import { brianMuzzle } from "./brianMuzzle.js";
import { rachelHair } from "./rachelHair.js";
import { portraitEyes, silence } from "./dialogueFace.js";
import { stageTwoPlates } from "../pure2d/stageTwoPlates.js";

// Plate coordinates use a 200 x 300 contain box, aligned at top center.
// Mouth center, half width, patch radius, skin, eye line and optional head cut.
// Polygon masks exclude accessories held beside the face.
export const landmarks = {
  "ai-chan": [
    85,
    101,
    8,
    3,
    "#fcd6ac",
    80,
    "M20 0H170L154 95L109 117L55 114Z",
    87,
    110,
  ],
  brian: [
    110,
    104,
    19,
    3,
    "#fefaef",
    46,
    "M24 0H143V59L156 63V88L138 91L123 103L112 104L112 121L52 123L26 133Z",
    82,
    102,
  ],
  dekisugi: [
    97,
    84,
    13,
    4,
    "#fdd39c",
    58,
    "M35 0H160V81L130 80Q111 104 84 101L42 82Z",
    99,
    108,
  ],
  joey: [
    95,
    73,
    16,
    4,
    "#d5a27a",
    49,
    "M60 0H131V61L120 68L110 81L104 87H85L76 78L71 68L60 63Z",
    95,
    63,
  ],
  "johnny-bravo": [
    92,
    123,
    16,
    6,
    "#f3b284",
    82,
    "M60 0H130V105L114 105L109 131H77L70 110L60 98Z",
    92,
    58,
  ],
  lois: [
    90,
    94,
    10,
    6,
    "#f7cfa8",
    63,
    "M28 0H129L131 81L145 102L111 107L64 106L29 101Z",
    90,
    70,
  ],
  "mean-man": [
    63,
    48,
    11,
    3,
    "#f3b484",
    28,
    "M26 0H108L98 51L83 73H32Z",
    69,
    72,
  ],
  monica: [
    79,
    72,
    9,
    5,
    "#daad8e",
    48,
    "M43 0H115V74L92 82L80 86L46 76Z",
    79,
    56,
  ],
  nene: [
    88,
    97,
    13,
    7,
    "#fcd3a7",
    70,
    "M0 0H200V91L136 76L116 80L109 104L98 111L51 110L0 85Z",
    93,
    106,
  ],
  nobita: [
    89,
    101,
    14,
    5,
    "#fdce8e",
    67,
    "M20 0H155V83L115 83Q99 120 60 110L34 93Z",
    90,
    116,
  ],
  olive: [81, 46, 6, 3, "#f6be88", 26, "M54 0H130V45L88 53H57Z", 83, 59],
  peter: [
    100,
    76,
    19,
    9,
    "#f5bf9f",
    44,
    "M54 0H146V94L126 118L97 122L66 112L54 98Z",
    100,
    84,
  ],
  popeye: [
    112,
    58,
    11,
    4,
    "#f6be8b",
    52,
    "M69 0H164V52L137 58L133 75L109 81L90 70L71 62Z",
    110,
    74,
  ],
  rachel: [
    90,
    74,
    8,
    4,
    "#dcb08d",
    52,
    "M51 0H130L128 81L94 88L68 86L52 80Z",
    90,
    57,
  ],
  shinchan: [
    75,
    105,
    28,
    10,
    "#fcc387",
    62,
    "M0 0H200V116L180 117L157 107Q94 136 39 120L0 100Z",
    100,
    178,
  ],
  shizuka: [
    80,
    80,
    9,
    3,
    "#fdd8a1",
    57,
    "M0 0H133L118 71Q110 92 84 97L59 93L0 102Z",
    75,
    100,
  ],
  mitzi: [
    101,
    48,
    5,
    3,
    "#e8781d",
    34,
    "M55 0H127L122 49L108 62L60 78Z",
    95,
    56,
  ],
};
// Eye windows are measured independently so a profile never gains a second eye.
const windows = {
  "ai-chan": [71, 102, 5, 9],
  brian: [72, 97, 6, 5],
  dekisugi: [82, 114, 5, 8],
  joey: [82, 108, 7, 3],
  lois: [80, 101, 6, 5],
  "mean-man": [56, 73, 4, 3],
  monica: [69, 89, 6, 3],
  nene: [74, 110, 6, 9],
  nobita: [64, 91, 8, 5],
  olive: [72, 83, 3, 5],
  peter: [86, 113, 6, 6],
  popeye: [109, 109, 5, 3],
  rachel: [81, 100, 5, 3],
  shinchan: [80, 113, 7, 8],
  shizuka: [63, 97, 7, 10],
  mitzi: [106, 106, 5, 3],
};
// Native-pixel rectangles above the lashes. Redistribute the existing
// forehead pixels above and below each brow instead of painting a second one.
const facialRegions = {
  joey: {
    brows: [
      [140, 111, 220, 161],
      [225, 111, 290, 161],
    ],
    mouth: [160, 246, 286, 284],
  },
  rachel: {
    brows: [
      [128, 121, 193, 165],
      [194, 118, 256, 162],
    ],
    mouth: [158, 254, 227, 292],
  },
  monica: {
    brows: [
      [157, 105, 223, 144],
      [223, 105, 289, 144],
    ],
    mouth: [186, 242, 260, 284],
  },
};
function cleanLipBed(id, img) {
  const box = facialRegions[id]?.mouth;
  if (!box) return;
  const [x, y, right, bottom] = box,
    w = right - x,
    h = bottom - y;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  const image = g.getImageData(0, 0, w, h),
    data = image.data;
  // Interpolate the actor's own cheek tones at each scanline. Preserve
  // the source perimeter, moustache texture and chin outline.
  // The tapered jaw intersects the lower corners on Joey's plate.
  // Borrow skin immediately above the smile instead of that dark contour.
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const l = j * w * 4,
        r = l + (w - 1) * 4,
        a = l + i * 4,
        t = i / (w - 1);
      const mix = Math.min(1, i / 3, (w - 1 - i) / 3, j / 3, (h - 1 - j) / 3);
      for (let c = 0; c < 3; c++)
        data[a + c] =
          data[a + c] * (1 - mix) +
          (id === "joey" || id==="rachel"
            ? data[4 * i + c]
            : data[l + c] * (1 - t) + data[r + c] * t) *
            mix;
    }
  g.putImageData(image, 0, 0);
  return cv;
}
function moveBrows(ctx, p, f) {
  const k = p.img.naturalHeight / p.h;
  for (const [side, [x, y, right, bottom]] of facialRegions[
    p.id
  ].brows.entries()) {
    const manual = f.acting?.brows?.[side] || f.intent?.brows[side] || 0;
    const automatic =
      {
        Happy: side ? .32 : .21, Laugh: .48,
        Angry: -0.37,
        Suspicious: side ? 0.36 : -0.36,
        Confused: side ? 0.8 : -0.22,
        Smirk: side ? 0.57 : 0,
        Shocked: 0.92,
        Sad: 0.25,
        Worried: 0.46,
      }[f.mood] || 0;
    const lift = Math.max(
      -0.38,
      Math.min(
        1,
        manual ||
          automatic * (f.expression?.gain ?? 1) + (f.acting?.brow || 0) * 1.5,
      ),
    );
    if (Math.abs(lift) < 0.015) continue;
    const w = right - x,
      h = bottom - y,
      delta = -lift * h * 0.21;
    for (const [a, b, dy, dest] of [
      [0, 0.35, 0, delta],
      [0.35, 0.85, delta, delta],
      [0.85, 1, delta, 0],
    ]) {
      ctx.drawImage(
        p.img,
        x,
        y + h * a,
        w,
        h * (b - a),
        100 - p.w / 2 + x / k,
        (y + h * a + dy) / k,
        w / k,
        (h * (b - a) + dest - dy + 0.32) / k,
      );
    }
  }
}
function eyes(ctx, p, f) {
  const box = windows[p.id];
  if (!box) return;
  const [left, right, rx, ry] = box;
  const joy = /Happy|Laugh/.test(f.mood) ? Math.min(1, f.expression?.gain ?? 1) : 0;
  const blink = Math.min(
    1,
    (f.blink || 0) + joy * .19 + Math.max(0, f.acting?.squint || 0),
  );
  const shift = Math.min(1, Math.max(-1, (f.gaze || 0) * 4)) * rx * 0.28;
  const strength = Math.min(1, Math.abs(f.expression?.gain ?? 1));
  if (facialRegions[p.id]) moveBrows(ctx, p, f);
  if (portraitEyes(ctx,p,f)) return;
  if (!facialRegions[p.id] && (
    f.acting?.brows?.some(Boolean) ||
    /Angry|Suspicious|Confused|Shocked|Sad|Worried|Smirk/.test(f.mood)
  )) {
    for (const x of new Set([left, right])) {
      const side = x === left ? -1 : 1;
      const raised = /Confused|Smirk/.test(f.mood) && side > 0;
      const slope = (/Angry|Suspicious/.test(f.mood) ? -0.38 : 0.24) * strength;
      ctx.save();
      ctx.translate(
        x,
        p.eye -
          ry *
            ((f.acting?.brows?.[side > 0 ? 1 : 0] || 0) * 0.85 +
              1.24 +
              (raised ? 0.8 : 0.2) * strength),
      );
      ctx.scale(side, 1);
      ctx.lineWidth = Math.max(1, rx * 0.27);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#36212a";
      ctx.beginPath();
      ctx.moveTo(-rx, -slope * rx);
      ctx.quadraticCurveTo(0, -ry * 0.31, rx, slope * rx);
      ctx.stroke();
      ctx.restore();
    }
  }
  const surprise = /Shocked|Scared/.test(f.mood) ? strength : 0;
  const widen = Math.max(0, Math.min(0.22, (f.acting?.eyeLift || 0) * 0.36 + surprise*.19));

  const k = p.img.naturalHeight / p.h;
  for (const x of new Set([left, right])) {
    ctx.save();
    const side = x === left ? 0 : 1;
    const close = Math.min(
      1,
      Math.max(
        blink,
        f.acting?.lids?.[side] || 0,
        side ? f.acting?.wink || 0 : 0,
      ),
    );
    const down = ((f.lookDown || 0)*.24 + (/Sad|Worried/.test(f.mood) ? .15*strength : 0))*ry*(1-close);
    if (close < 0.02 && Math.abs(shift) < 0.25 && !down && !widen) {
      ctx.restore();
      continue;
    }
    ctx.translate(x, p.eye);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, 2 * Math.PI);
    ctx.clip();
    ctx.fillStyle = p.color;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    if (close < 0.86) {
      // Occlude the eye behind the lids instead of crushing the iris.
      ctx.beginPath();
      ctx.ellipse(0, -joy*ry*.15, rx, ry * (1 - close), 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#fffaf2";
      ctx.fillRect(-rx, -ry, 2 * rx, 2 * ry);
      ctx.drawImage(
        p.img,
        (x - 100 + p.w / 2 - rx) * k,
        (p.eye - ry) * k,
        2 * rx * k,
        2 * ry * k,
        shift - rx*(1-.14*surprise),
        down - ry * (1 + widen),
        2 * rx*(1-.14*surprise),
        2 * ry * (1 + widen),
      );
    } else {
      ctx.fillStyle = "#281915";
      ctx.fillRect(-rx, -0.8, rx * 2, 1.6);
    }
    ctx.restore();
  }
}
const cache = new Map();
export function loadPlate(id) {
  const data = stageTwoPlates[id];
  if (!data || !landmarks[id]) return null;
  if (cache.has(id)) {
    const active = cache.get(id);
    cache.delete(id);
    cache.set(id, active);
    return active;
  }
  {
    const img = new Image();
    img.src = data.src;
    if (cache.size >= 6) cache.delete(cache.keys().next().value);
    const pending = img
      .decode()
      .then(() => {
        const w = Math.min(200, (300 * data.w) / data.h),
          h = (w * data.h) / data.w;
        const [x, y, r, ry, color, eye, mask, cx, width] = landmarks[id];
        return {
          id,
          img,
          lipBed: cleanLipBed(id, img),
          w,
          h,
          x,
          y,
          r,
          ry,
          color,
          eye,
          cut: mask && new Path2D(mask),
          cx,
          width,
        };
      })
      .catch(() => {
        if (cache.get(id) === pending) cache.delete(id);
        return null;
      });
    cache.set(id, pending);
  }
  return cache.get(id);
}

export function renderPlate(ctx, art, frame, paintMouth, headOnly = false) {
  const p = frame.plate;
  if (!p || frame.yaw > 0.55 || frame.sunglasses) return false;
  if (headOnly ? !p.cut : !frame.originalArt || frame.print?.text?.trim())
    return false;
  ctx.save();
  const rachel=headOnly&&p.id==="rachel"&&!frame.preview;
  const brian=headOnly&&p.id==="brian"&&!frame.preview;
  if (headOnly) {
    const scale = 0.92 / p.width;
    ctx.scale(scale, scale);
    // Pin the lower jaw to the animated neck even on broad or narrow faces.
    ctx.translate(-p.cx, plateOffset(p, art));
    // Complete the cheek hidden by the plush toy on the reference.
    if (p.id === "nene") {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(105, 87, 21, 20, -0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#231915";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if(rachel) rachelHair(ctx,frame,"rear");
    if(rachel||brian)ctx.save();
    if(rachel)ctx.clip(new Path2D("M70 18H110V67Q101 86 90 86Q78 84 70 69Z"));
    else if(brian)ctx.clip(new Path2D("M24 0H143V61H77L74 82L79 97L108 110V121L52 123L26 133Z"));
    else ctx.clip(p.cut);
  } else {
    const sheet = frame.performance?.sheet;
    const sy = Math.max(0.94, Math.min(1.06, sheet?.scaleY || 1));
    const k = (art.floor * art.scale) / p.h;
    ctx.rotate(
      Math.max(-0.055, Math.min(0.055, (sheet?.lean || 0) + frame.tilt * 0.24)),
    );
    ctx.scale(k / sy, k * sy);
    ctx.translate(-100, -p.h);
  }
  ctx.drawImage(p.img, 100 - p.w / 2, 0, p.w, p.h);
  if(rachel||brian)ctx.restore();
  if (headOnly && p.id === "nobita") {
    ctx.beginPath();
    ctx.moveTo(68, 109);
    ctx.quadraticCurveTo(99, 117, 114, 83);
    ctx.strokeStyle = "#281910";
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }
  if (!frame.preview) {
    eyes(ctx, p, frame);
    if(brian)brianMuzzle(ctx,frame);
    else if (
      frame.speaking || frame.intent ||
      /Happy|Laugh|Calm|Sad|Angry|Shocked|Confused|Nervous|Worried|Smirk|Deadpan|Suspicious|Embarrassed|Frustrated|Scared|Listen/.test(
        frame.mood,
      )
    ) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalCompositeOperation = "source-atop";
      ctx.beginPath();
      // The smile corners extend beyond the lip center on the source plates.
      const radius =
        p.r * (p.id === "shinchan" ? 1.24 : p.id === "rachel" ? 1.26 : 1.09);
      const height =
        (frame.intent && p.id==="peter" ? 11 : p.ry) + (p.id === "johnny-bravo" ? 0 : p.id === "lois" ? 2.15 : 1.2);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.id === "shinchan" ? -0.13 : 0);
      ctx.roundRect(
        -radius,
        -height,
        2 * radius,
        2 * height,
        Math.min(
          height * (["lois", "johnny-bravo"].includes(p.id) ? 1 : 0.6),
          radius,
        ),
      );
      if (p.lipBed) {
        const [x, y] = facialRegions[p.id].mouth;
        const k = p.img.naturalHeight / p.h;
        ctx.drawImage(
          p.lipBed,
          100 - p.w / 2 + x / k - p.x,
          y / k - p.y,
          p.lipBed.width / k,
          p.lipBed.height / k,
        );
      } else ctx.fill();
      ctx.restore();
      if (
        !frame.sunglasses &&
        !["brian", "popeye", "olive", "mean-man", "johnny-bravo"].includes(p.id)
      ) {
        const lift = Math.min(1, Math.max(0, frame.speech?.volume || 0));
        const smile = /Happy|Smirk|Laugh/.test(frame.mood)
          ? Math.min(1, frame.expression?.gain ?? 1)
          : 0;
        if (lift || smile) {
          ctx.save();
          ctx.globalCompositeOperation = "source-atop";
          ctx.fillStyle =
            "rgba(179,67,38," + (0.085 * smile + 0.055 * lift) + ")";
          for (const sign of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(
              p.x + sign * p.r * 1.12,
              p.y - p.ry * (0.74 + 0.45 * lift),
              p.r * 0.3,
              p.ry * 0.52,
              sign * 0.19,
              0,
              2 * Math.PI,
            );
            ctx.fill();
          }
          ctx.restore();
        }
      }
      if(!silence(ctx,p,frame)) paintMouth(
        ctx,
        art,
        frame,
        [p.x, p.y - (p.id === "nobita" ? 2 : 0), p.r],
        true,
      );
    }
    if(rachel)rachelHair(ctx,frame,"front");
    if (frame.overlay) {
      ctx.translate(p.cx || 100, p.eye);
      ctx.scale(p.h / 2.77, p.h / 2.77);
      frame.overlay();
    }
  }
  ctx.restore();
  return true;
}

export function chinHeight(p) {
  return {
    shinchan: 121,
    nene: 110,
    nobita: 110,
    shizuka: 95,
    brian: 121,
    popeye: 78,
    "mean-man": 71,
    joey: 87,
    monica: 84,
    rachel: 87,
    peter: 119,
    lois: 103,
    "johnny-bravo": 129,
    mitzi: 59,
    dekisugi: 99,
    olive: 51,
    "ai-chan": 113,
  }[p.id];
}
export function plateOffset(p, art) {
  const chin = chinHeight(p);
  const socket = ((art.neck - art.eye) * p.width) / art.width;
  return socket - chin + 2;
}
