import { applyPrint, printText } from "./shirtPrint.js";
import * as T from "three";

// The same original textile is wrapped around the clay torso and drawn on the
// moving ink rig. Paint once per cast member and shot, never once per frame.
const ink = "#231d31",
  ivory = "#fff4db",
  gold = "#fcca64";
export function fabric(c) {
  const cv = document.createElement("canvas");
  cv.width = c.print ? 1024 : 768;
  cv.height = 600;
  const g = cv.getContext("2d");
  g.scale(2, 2);
  g.translate(128, 0);
  g.lineJoin = g.lineCap = "round";
  const { jacket: main, shirt: inner, trim, cut, pattern: p } = c;
  const fill = (color) => {
    g.fillStyle = color;
    g.fill();
  };
  function panel(color, ...xy) {
    g.beginPath();
    for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
    g.closePath();
    fill(color);
  }
  function seam(color, w, ...xy) {
    g.beginPath();
    for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
    g.strokeStyle = color;
    g.lineWidth = w;
    g.stroke();
  }
  function dot(color, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    fill(color);
  }
  function button(x, y, color = trim) {
    dot("#210f2655", x + 1, y + 2, 6);
    dot(color, x, y, 5);
    dot("#ffffffbb", x - 1, y - 2, 1.8);
  }
  function band(color, y, h) {
    g.fillStyle = color;
    g.fillRect(-128, y, 256, h);
  }
  function both(fn) {
    for (const side of [1, -1]) {
      g.save();
      g.scale(side, 1);
      fn();
      g.restore();
    }
  }
  // Last third of the texture is plain fabric for the back panel.
  g.fillStyle = main;
  g.fillRect(-128, 0, 384, 300);
  g.beginPath();
  g.save();
  g.rect(-128, 0, 256, 300);
  g.clip();
  if (p === "check") {
    for (let i = -2; i <= 5; i++) {
      const z = i * 64;
      seam(trim + "ac", 21, z, 0, z, 300);
      band(trim + "88", z, 21);
      seam(ivory + "cc", 3, z + 20, 0, z + 20, 300);
      band(ivory + "cc", z + 32, 3);
    }
  }
  if (p === "stripes") for (let i = 0; i < 5; i++) band(inner, 61 + 50 * i, 24);
  if (p === "knit") {
    for (let i = -2; i <= 2; i++)
      for (let j = 1; j < 7; j++) {
        const x = i * 49,
          y = j * 36;
        seam(trim + "66", 8, x - 12, y, x, y + 14, x + 12, y);
      }
    band(inner, 70, 32);
    band(trim, 110, 8);
  }
  if (p === "palm") {
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++) {
        g.save();
        g.translate(side * (79 + 6 * (j % 2)), 96 + j * 73);
        g.rotate(side * 0.48 + j * 0.66);
        seam("#fdffdf", 2.6, 0, 22, 0, -23);
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.ellipse(-9, 10 - i * 12, 5, 12, -0.97, 0, Math.PI * 2);
          fill(trim);
          g.beginPath();
          g.ellipse(8, 8 - i * 12, 4, 10, 0.84, 0, Math.PI * 2);
          fill(i === 1 ? inner : gold);
        }
        g.restore();
      }
  }
  if (cut === "open" || cut === "suit") {
    const suit = cut === "suit";
    panel(
      inner,
      -54,
      0,
      54,
      0,
      suit ? 0 : 47,
      suit ? 208 : 300,
      suit ? 0 : -47,
      suit ? 208 : 300,
    );
    if (suit) {
      if (p === "tie") {
        panel(trim, -16, 54, 16, 54, 9, 77, 18, 156, 0, 174, -18, 156, -9, 77);
        seam(ink + "65", 3, -9, 77, 9, 77);
      } else if (p === "bow") {
        both(() => panel(trim, 0, 71, 41, 48, 41, 96, 0, 78));
        dot("#25142b88", 0, 77, 15);
        dot(trim, 0, 75, 12);
      } else if (p === "badge") {
        panel(trim, 31, 120, 87, 120, 87, 176, 31, 176);
        dot(ivory, 59, 137, 10);
        seam(ivory, 5, 43, 160, 74, 160);
      } else seam(trim, 9, 49, 130, 82, 120);
      both(() => {
        panel("#060e2260", 54, 9, 100, 60, 71, 76, 88, 98, 0, 216);
        seam("#ffffff80", 2.8, 88, 98, 0, 216);
      });
      button(0, 231);
      button(0, 266);
    } else {
      both(() => {
        seam(
          p === "neon" ? trim : ink + "75",
          p === "neon" ? 11 : 4,
          53,
          55,
          47,
          298,
        );
        panel(
          p === "palm" ? inner : "#1208244a",
          47,
          20,
          85,
          65,
          44,
          99,
          42,
          38,
        );
      });
      if (p === "denim") {
        both(() => {
          seam(trim, 4, 56, 112, 127, 106);
          panel("#09264370", 62, 119, 113, 118, 111, 181, 87, 196, 60, 181);
          seam(trim, 3, 65, 142, 86, 154, 112, 141);
          button(86, 141, ivory);
        });
      } else if (p === "varsity") {
        seam(ivory, 11, 66, 114, 82, 162, 101, 114);
        band(trim, 272, 9);
        band(inner, 286, 10);
      } else if (p === "zip") {
        panel(main, -88, 84, 72, 237, 94, 300, -95, 300);
        seam(trim, 7, -95, 74, 73, 240, 91, 300);
        seam(ivory, 5, 45, 125, 94, 102);
      } else if (p === "neon") {
        band(trim, 264, 7);
        seam(ink, 11, -23, 114, 17, 114, -16, 167, 19, 167);
        both(() => seam(trim, 6, 127, 110, 78, 151));
      } else if (p === "hearts") {
        for (const x of [-83, 84]) {
          dot(trim, x - 9, 129, 12);
          dot(trim, x + 9, 129, 12);
          panel(trim, x - 21, 130, x + 21, 130, x, 155);
        }
        both(() => seam(ivory, 6, 67, 198, 104, 195));
      }
    }
  } else if (cut === "dress") {
    panel(inner, -58, 0, 58, 0, 43, 53, 0, 95, -43, 53);
    band(trim, 222, 18);
    dot(ivory, 0, 230, 15);
    for (const [x, y] of [
      [58, 93],
      [-22, 164],
      [71, 176],
      [-61, 111],
      [13, 127],
      [-70, 190],
    ]) {
      panel(
        trim,
        x - 13,
        y,
        x - 4,
        y - 4,
        x,
        y - 19,
        x + 4,
        y - 4,
        x + 13,
        y,
        x + 4,
        y + 4,
        x,
        y + 19,
        x - 4,
        y + 4,
      );
    }
  } else if (cut === "long") {
    panel("#00000029", -28, 20, 28, 20, 28, 288, -28, 288);
    both(() => {
      seam(trim, 5, 27, 41, 27, 279);
      seam(trim, 5, 101, 48, 101, 268);
    });
    for (let i = 0; i < 5; i++) button(0, 82 + i * 42);
    band(trim, 268, 8);
    band(inner, 283, 5);
    seam(inner, 6, 54, 116, 84, 110);
  } else if (cut === "polo") {
    both(() =>
      panel(p === "moon" ? inner : trim + "88", 0, 50, 52, 17, 88, 61, 40, 104),
    );
    seam(p === "moon" ? trim : ink + "44", 4, 0, 71, 0, 300);
    for (let i = 0; i < 4; i++) button(0, 110 + i * 49);
    if (p === "moon") {
      for (const x of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const y = 129 + j * 59;
          dot(trim, x * 65, y, 14);
          dot(main, x * 65 + 6, y - 5, 13);
        }
      band(trim, 276, 6);
    } else seam(trim, 5, 42, 126, 88, 126, 84, 156, 67, 168, 44, 158, 42, 126);
  } else if (cut === "coat") {
    if (p === "quilt") {
      for (let j = 0; j < 4; j++) {
        band("#0c0a2440", 104 + j * 51, 7);
        band("#fff9cf48", 113 + j * 51, 5);
      }
      band(trim, 41, 38);
      panel(trim, -33, 55, 5, 61, -19, 180, -62, 165);
    } else {
      if (p === "rain") {
        band(trim, 126, 17);
        band(inner, 146, 9);
      }
      both(() => {
        panel("#09061d40", 40, 179, 106, 177, 105, 251, 39, 253);
        seam(trim, 5, 39, 187, 77, 205, 106, 186);
        button(74, 207, trim);
      });
    }
    seam(inner, 15, 0, 73, 0, 300);
    seam(trim, 4, 0, 81, 0, 294);
  } else if (cut === "hood") {
    both(() => {
      seam(inner, 6, 64, 48, 44, 109, 43, 158);
      dot(trim, 43, 160, 7);
    });
    panel("#09061d42", -49, 179, 49, 179, 89, 235, 87, 262, -87, 262, -89, 235);
    both(() => seam(trim, 5, 50, 182, 89, 235));
    band("#18092b38", 275, 25);
  } else {
    seam(trim, 12, -70, 31, -28, 74, 26, 74, 70, 31);
    if (p === "sport") {
      panel(inner, -128, 91, 0, 144, 128, 91, 128, 123, 0, 176, -128, 123);
      seam(trim, 8, -126, 139, 0, 192, 126, 139);
      band(trim, 271, 14);
      if (cut === "tank") both(() => seam(trim, 16, 90, 0, 118, 140));
    } else if (p === "apron") {
      both(() => seam(inner, 21, 56, 0, 73, 124));
      band(inner, 100, 200);
      seam(trim, 7, -79, 169, -79, 236, 0, 255, 79, 236, 79, 169, -79, 169);
      seam(ivory, 6, -35, 133, 32, 133);
    } else if (p === "pocket") {
      panel("#11082136", 20, 116, 98, 116, 98, 169, 61, 188, 20, 169);
      seam(trim, 6, 22, 115, 95, 115);
    } else if (!p) seam(trim, 9, 37, 103, 79, 103);
  }
  if (cut !== "long" && cut !== "suit") band("#11102222", 290, 10);
  const shade = g.createLinearGradient(-128, 0, 128, 0);
  shade.addColorStop(0, "#11092352");
  shade.addColorStop(0.43, "#ffddd00b");
  shade.addColorStop(0.74, "#ffffe105");
  shade.addColorStop(1, "#11092347");
  band(shade, 0, 300);
  g.restore();
  if (c.print) {
    g.fillStyle = main;
    g.fillRect(128, 0, 256, 300);
    if (c.inkFront && c.print.area !== "Lower")
      printText(g, c.print, 0, 138, 144);
  }
  return cv;
}
export function drawInkTop(ctx, tex, c, seat) {
  const gown = c.cut === "dress";
  const long = gown || c.cut === "long" || c.cut === "coat";
  if (long) {
    const hem = (gown ? 0.304 : 0.142) * (1 - 0.62 * seat);
    const width = gown ? 0.424 : 0.345;
    ctx.beginPath();
    ctx.moveTo(-0.297, -0.27);
    ctx.lineTo(-width, hem);
    ctx.quadraticCurveTo(0, hem + 0.055, width, hem);
    ctx.lineTo(0.297, -0.27);
    ctx.closePath();
    ctx.fillStyle = c.jacket;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.02;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-width + 0.014, hem - 0.037);
    ctx.quadraticCurveTo(0, hem + 0.016, width - 0.014, hem - 0.037);
    ctx.strokeStyle = c.trim;
    ctx.lineWidth = 0.022;
    ctx.stroke();
  }
  const hood = ["hood", "coat"].includes(c.cut);
  const w = hood ? 0.72 : 0.642;
  const h = long ? 0.715 : 0.75;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -0.735, w, h, [
    0.179,
    0.179,
    long ? 0.042 : 0.092,
    long ? 0.042 : 0.092,
  ]);
  ctx.save();
  ctx.clip();
  ctx.drawImage(tex, 0, 0, 512, 600, -w / 2, -0.735, w, h);
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.022;
  ctx.stroke();
}

export function clayTop(k, body, c, facet) {
  const tex = new T.CanvasTexture(fabric(c));
  tex.colorSpace = T.SRGBColorSpace;
  const coat = c.cut === "coat",
    gown = c.cut === "dress",
    long = c.cut === "long";
  const radius = coat ? 0.391 : 0.359;
  // Two half shells meet at the side seams. Front UVs follow the projected
  // chest width, so buttons and lapels stay legible in a portrait close-up.
  const rings = [
    ...(gown
      ? [
          [0.583, 0.421, 0.263],
          [0.615, 0.43, 0.274],
          [0.814, 0.354, 0.245],
        ]
      : coat || long
        ? [
            [0.72, 0.36, 0.253],
            [0.748, 0.37, 0.253],
          ]
        : []),
    [0.834, radius - 0.029, 0.205],
    [0.892, radius, 0.246],
    [1.214, radius, 0.257],
    [1.394, radius, 0.249],
    [1.524, radius - 0.029, 0.225],
    [1.578, 0.228, 0.178],
    [1.597, 0.146, 0.149],
  ];
  const position = [],
    uv = [],
    index = [];
  const steps = facet ? 8 : 18;
  for (const side of [1, -1]) {
    for (const [i, [y, rx, rz]] of rings.entries()) {
      for (let j = 0; j <= steps; j++) {
        const angle = (j / steps - 0.5) * Math.PI;
        const x = Math.sin(angle);
        const v = Math.min(1, Math.max(0, (y - 0.834) / 0.76));
        const at = position.length / 3;
        position.push(rx * x, y, side * rz * Math.cos(angle));
        uv.push(
          c.print
            ? side === 1
              ? (1 + x) * 0.25
              : 0.75 - x * 0.25
            : side === 1
              ? (1 + x) * 0.332
              : 0.83,
          v,
        );
        if (i && j) {
          const a = at - steps - 2,
            b = a + 1,
            d = at - 1;
          if (side === 1) index.push(a, b, at, at, d, a);
          else index.push(at, b, a, a, d, at);
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    map: tex,
    roughness: 0.8,
    flatShading: facet,
    side: T.DoubleSide,
  });
  const shirt = k.mesh(body, geo, mat);
  if (c.print?.area === "Lower") {
    if (gown || long || coat)
      applyPrint(
        shirt,
        shirt.material,
        body,
        c.print,
        gown ? 0.747 : 0.815,
        0.34,
      );
  } else if (c.print)
    applyPrint(shirt, shirt.material, body, c.print, 1.268, 0.45);
  if (gown || long || coat)
    k.ball(body, c.jacket, 0, rings[0][0], 0, rings[0][1], 0.046, rings[0][2]);
  if (coat || c.cut === "hood") {
    k.ball(body, c.jacket, 0, 1.412, -0.169, 0.394, 0.218, 0.174);
    k.ring(body, c.trim, 0, 1.48, 0, 0.226, 0.048).rotation.x = 1.58;
  }
  if (c.cut === "suit" || c.cut === "long")
    for (const y of [1.008, 0.931])
      k.ball(body, c.trim, 0, y, 0.253, 0.016, 0.016, 0.012);
}
