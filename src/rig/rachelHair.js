// Head-local coordinates. Locks are tapered cubic ribbons with fixed scalp
// handles. The near lock can be replayed in front of the brushing fingers.
const ink = "#301c12";
function brush(ctx) {
  return (d, fill, line = ink, w = 1.65) => {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (line) {
      ctx.lineWidth = w;
      ctx.strokeStyle = line;
      ctx.stroke(path);
    }
  };
}
export function rachelHair(ctx, f, layer) {
  const draw = brush(ctx),
    { middle = 0, tip = 0 } = f.hairLag || {};
  const contact = f.hairContact;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  if (layer === "rear") {
    draw(
      `M57 52 Q56 1 89 1 Q124 -1 123 53 Q121 76 ${128 + tip} 93 Q105 103 91 86 Q72 101 ${52 + tip} 95 Q57 85 57 52Z`,
      "#754421",
    );
  }
  for (const q of [-1, 1]) {
    ctx.save();
    ctx.translate(90, 0);
    ctx.scale(q, 1);
    const push = q > 0 ? contact?.push || 0 : 0;
    const mid = q * middle + push * 0.72,
      end = q * tip + push;
    if (layer === "rear") {
      draw(
        `M16 12 C44 25 ${25 + mid} 67 ${43 + end} 101 Q${29 + end} 98 ${26 + mid} 88 Q${27 + end} 99 ${33 + end} 104 C${11 + end} 97 9 54 16 12Z`,
        "#a8753e",
      );
      draw(
        `M24 28 C34 48 ${23 + mid} 74 ${38 + end} 96 Q${28 + end} 82 24 28`,
        "#ce9a55",
        null,
      );
      draw(
        `M14 45 Q${19 + mid} 83 ${12 + end} 95 Q${24 + end} 92 ${24 + mid} 69Z`,
        "#89572c",
      );
    }
    if (layer === "front") {
      const x = 22 + mid,
        z = 20 + end;
      draw(
        `M16 15 C36 22 ${x + 5} 57 ${x + 7} 70 Q${z + 10} 85 ${z + 17} 89 Q${z + 9} 90 ${z + 4} 84 Q${z + 5} 91 ${z + 10} 96 Q${z - 4} 90 ${x - 3} 59 C${x - 2} 42 21 28 16 15Z`,
        "#bf8a49",
      );
      draw(
        `M24 32 C${x + 7} 46 ${x + 2} 74 ${z + 10} 84 Q${z + 2} 78 24 32`,
        "#f5cf83",
        null,
      );
      draw(`M22 31 C${x + 1} 55 ${x - 3} 73 ${z + 4} 88`, null, "#87572d", 0.9);
    }
    if (layer === "front" || (layer === "strand" && q > 0)) {
      const x = 18 + mid,
        z = 16 + end;
      draw(
        `M17 24 C${x + 8} 45 ${x - 3} 71 ${z + 7} 98 Q${z - 2} 92 ${x - 1} 68 C${x} 52 19 33 17 24Z`,
        "#dca960",
        "#613818",
        1.05,
      );
      draw(
        `M19 34 Q${x + 4} 58 ${z + 3} 88 Q${x + 3} 75 19 34`,
        "#ffdb91",
        null,
      );
    }
    ctx.restore();
  }
  if (layer === "front") {
    draw(
      "M62 39 C59 13 73 0 90 1 C111 1 120 18 118 39 Q114 31 109 38 Q111 23 98 19 Q92 25 84 26 Q89 23 90 22 Q70 19 72 40Z",
      "#af7a40",
    );
    draw(
      "M65 31 C68 6 86 1 98 5 Q77 6 65 31 M72 24 Q88 9 104 17 Q84 14 72 24",
      "#e0a75f",
      null,
    );
    draw(
      "M68 24 Q80 6 102 14 Q87 10 68 24 M102 9 Q112 16 114 26 Q108 15 102 9",
      "#ffda8e",
      null,
    );
    draw(
      "M100 7 Q100 16 89 21 M71 27 Q78 19 86 19 M105 15 Q111 20 112 27",
      null,
      "#794522",
      1,
    );
  }
  ctx.restore();
}
export function hairSocket(h, p, offset, yaw) {
  const profile = Math.sin(Math.PI * yaw);
  return new DOMMatrix()
    .translate(h.x, h.y)
    .rotate((h.rotation * 180) / Math.PI)
    .scale(h.scale.x, h.scale.y)
    .translate(0.085 * profile, 0)
    .scale(1 - 0.13 * profile, 1)
    .scale(0.92 / p.width)
    .translate(-p.cx, offset);
}
