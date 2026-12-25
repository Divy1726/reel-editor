const cast = new Map(
  Object.entries({
    joey: "Sandwich",
    rachel: "Handbag",
    monica: "Spatula",
    peter: "Remote",
    lois: "Hip",
    brian: "Martini",
  }),
);
export const isSitcomActor = (actor) => !!actor?.stageTwo && cast.has(actor.id);
export function roomTheme(id, place) {
  if (!cast.has(id) || !["Home", "Cafe"].includes(place)) return null;
  return ["joey", "rachel", "monica"].includes(id) ? "loft" : "suburban";
}
const ease = (t) => {
  const v = Math.max(0, Math.min(1, t));
  return v * v * (3 - 2 * v);
};
export function signaturePlan(id, s, notes) {
  if (
    !cast.has(id) ||
    ![
      "Stand",
      "Talk",
      "Listen",
      "React",
      "Sit",
      "Walk",
      "Point",
      "Wave",
    ].includes(s.action) ||
    s.drink ||
    s.hidden ||
    s.signatureProp === false
  )
    return null;
  const off = /\bsignature prop:\s*(off|none)\b/i.test(notes);
  const hair =
    id === "rachel" &&
    !/\bhair set:\s*off\b/i.test(notes) &&
    ["Stand", "Talk", "Listen", "React", "Sit"].includes(s.action) &&
    !s.holdReaction &&
    !s.gestureCue &&
    !s.passive &&
    (!s.gesture || s.gesture === "Auto") &&
    !/\b(gesture|fingers):\s*(?!auto\b)\w/i.test(notes);
  return {
    id,
    item: off ? null : cast.get(id),
    hair,
    first: /\bhair set:\s*on\b/i.test(notes),
  };
}
// Absolute timing avoids restarting the same flourish at every camera cut.
export function hairTuck(plan, s, t) {
  if (!plan?.hair) return 0;
  const time = (t + (plan.first ? 0 : s.start || 0)) % 18;
  const cue = time >= 12.8 ? 12.8 : time >= 5.65 ? 5.65 : 0.15;
  const d = time - cue;
  return ease(d / 0.46) * (1 - ease((d - 0.83) / 0.49));
}
export function carryPose(plan, sx, sy, beat, accent, walk) {
  const drift = Math.sin(beat * 2.4),
    step = walk ? Math.sin(beat * 7) * 0.045 : 0;
  const lift = 0.018 * drift + 0.049 * accent;
  switch (plan.item) {
    case "Handbag":
      return [
        sx - 0.105 + step,
        sy + 0.54 - lift * 0.38,
        0.08 * drift + step * 3,
      ];
    case "Sandwich":
      return [
        sx - 0.11 + 0.09 * accent,
        sy + 0.16 - lift,
        -0.09 + 0.09 * drift,
      ];
    case "Spatula":
      return [
        sx - 0.185,
        sy + 0.21 - lift,
        -0.32 + 0.12 * drift - 0.21 * accent,
      ];
    case "Hip":
      return [sx + 0.066, sy + 0.41 + 0.008 * drift, -0.18];
    case "Remote":
      return [sx + 0.032, sy + 0.205 - lift, -0.38 + 0.19 * accent];
    case "Martini":
      return [sx - 0.139, sy + 0.18 - lift, -0.04 + 0.052 * drift];
  }
}
export function accessory(ctx, item, x, y, angle, skin, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(0.01, 0.01);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ink = "#281b22",
    cream = "#fff4d8";
  function paint(fill, l = 1.4, stroke = ink) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (l) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = l;
      ctx.stroke();
    }
  }
  const box = (x, y, w, h, r, c, l) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    paint(c, l);
  };
  const dot = (x, y, w, h, c, l) => {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    paint(c, l);
  };
  const path = (d, c, l = 1.4, col = ink) => {
    const p = new Path2D(d);
    if (c) {
      ctx.fillStyle = c;
      ctx.fill(p);
    }
    if (l) {
      ctx.lineWidth = l;
      ctx.strokeStyle = col;
      ctx.stroke(p);
    }
  };
  if (item === "Tuck") {
    ctx.scale(0.8, 0.85);
    path(
      "M-5 3 Q-9 -4 -7 -11 L-9 -17 Q-8 -21 -5 -18 L-2 -11 L-3 -19 Q-2 -22 0 -19 L3 -10 Q9 -6 5 3 Z",
      skin,
    );
    path("M-6 -6 Q-12 -11 -11 -6 L-6 1", skin);
    path("M2 -9 L4 -4 M-1 -8 L0 -5", null, 0.75, "#915444");
  } else {
    dot(0, 0, 8, 7, skin);
    if (item === "Sandwich") {
      box(-23, -10, 46, 9, 5, "#c97534");
      path(
        "M-23 -10L-25 -14L-19 -13L-16 -17L-10 -14L0 -18L9 -13L20 -17L25 -12L19 -8Z",
        "#76ad42",
      );
      for (const u of [-14, -5, 6, 15]) dot(u, -15, 5.4, 3.3, "#c74628", 1);
      path("M-20 -18L-7 -11L-2 -18L10 -12L18 -18Z", "#ffdb5c", 1);
      box(-23, -24, 46, 10, 5, "#f3ab49");
      path(
        "M-18 -20Q-13 -24 -4 -22M0 -21L5 -21M11 -21L16 -21",
        null,
        1.6,
        cream,
      );
    } else if (item === "Handbag") {
      path("M-11 18Q-10 -9 1 -4Q11 -4 12 18", null, 4);
      path("M-11 18Q-10 -9 1 -4Q11 -4 12 18", null, 1.6, "#ce8051");
      path("M-16 13L17 13L22 35Q22 38 17 38L-18 38Q-22 38 -21 34Z", "#813825");
      path("M-16 14L17 14L15 25L-14 25Z", "#bf6541");
      path("M-16 29L-17 34L15 34", null, 0.85, "#f6b470");
      box(-4, 21, 8, 8, 1.5, "#efb745");
      dot(0, 25, 1, 1, ink, 0);
    } else if (item === "Spatula") {
      box(-2, -31, 4, 34, 2, "#b6c1cc");
      box(-3, -9, 6, 18, 2, "#922c27");
      path("M-8 -43L8 -43L7 -30L3 -26L-3 -26L-7 -30Z", "#e5edf2");
      for (const u of [-4, 0, 4]) box(u - 1, -40, 2, 9, 1, "#536271", 0);
    } else if (item === "Remote") {
      box(-7, -25, 14, 33, 3, "#242133");
      box(-6, -24, 11, 29, 2, "#504d63", 0);
      dot(-3, -21, 1.8, 1.8, "#ff6247", 0.6);
      dot(0, -14, 4, 4, "#c0c8cb", 1);
      dot(0, -14, 2, 2, ink, 0);
      for (let i = 0; i < 6; i++)
        dot((i % 3) * 3 - 3, -7 + Math.floor(i / 3) * 3, 1, 1, cream, 0);
    } else if (item === "Martini") {
      dot(0, 9, 8, 1.7, "#d8edf4");
      box(-1.3, -14, 2.6, 23, 1, "#e2f3fa", 1);
      path("M-15 -29L15 -29L0 -12Z", "#ddfaffae");
      path("M-10 -25L10 -25L0 -14Z", "#fbebad", 0);
      path("M-12 -34L5 -19", null, 1.3);
      dot(-2, -25, 4, 3, "#829534", 1);
      dot(-3, -25, 1.4, 1.4, "#c73924", 0);
    }
    for (let i = 0; i < 3; i++)
      box(-6 + i * 1.2, -5 + i * 3.5, 10 - i, 4, 2, skin, 1);
    dot(5, item === "Remote" ? -6 - accent * 3 : -3, 3.3, 5, skin, 1.1);
  }
  ctx.restore();
}

export function rearDetails(ctx, id, h, beat, tuck, walk, mood) {
  if (id === "brian") {
    ctx.save();
    ctx.translate(-0.23, -0.18);
    ctx.rotate(
      0.16 + Math.sin(beat * (walk ? 9 : 5)) * (mood === "Happy" ? 0.33 : 0.13),
    );
    ctx.lineWidth = 0.018;
    ctx.strokeStyle = "#261d23";
    ctx.fillStyle = "#fffdf4";
    const tail = new Path2D(
      "M.04 .06 Q-.22 .13 -.34 -.09 Q-.36 -.17 -.29 -.14 Q-.16 -.02 .02 -.055Z",
    );
    ctx.fill(tail);
    ctx.stroke(tail);
    ctx.restore();
  }
  if (id !== "rachel" && id !== "monica") return;
  const light = id === "rachel";
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(h.rotation * 0.6);
  ctx.scale(h.scale.x, h.scale.y);
  for (const q of [-1, 1]) {
    ctx.save();
    ctx.scale(q, 1);
    ctx.rotate(0.023 * Math.sin(beat * 3 + q) - (q > 0 ? 0.17 * tuck : 0));
    const lock = new Path2D(
      light
        ? "M.14 -.2 Q.46 -.41 .49 .03 Q.5 .56 .64 .87 Q.38 .88 .18 .76 L.06 .25 Z"
        : "M.15 -.2 Q.5 -.31 .5 .09 L.57 1.01 Q.3 1.07 .12 .94 L.05 .31Z",
    );
    ctx.lineWidth = 0.023;
    ctx.fillStyle = light ? "#ba844d" : "#331b19";
    ctx.strokeStyle = "#26181d";
    ctx.fill(lock);
    ctx.stroke(lock);
    ctx.lineWidth = 0.032;
    ctx.strokeStyle = light ? "#ebbf80" : "#592c24";
    ctx.stroke(new Path2D("M.39 .08 Q.37 .56 .48 .78 M.34 .41 L.36 .68"));
    ctx.restore();
  }
  ctx.restore();
}
