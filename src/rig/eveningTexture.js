import * as T from "three";
// Replace the raised zipper and jacket panels with a continuous fitted surface.
// Smoothly blend into the original armholes and ribcage, preserving skin weights.
export function fittedDepth(x, y, z, chest) {
  const a = Math.abs(x),
    smooth = T.MathUtils.smoothstep;
  const weight =
    smooth(z, 0.057, 0.105) *
    (1 - smooth(a, 0.112, 0.164)) *
    smooth(y, 1.057, 1.127) *
    (1 - smooth(y, 1.451, 1.512));
  if (!weight) return z;
  const scale = Math.max(-1, Math.min(1, chest / 100));
  const bell = (t) => Math.exp(-t * t);
  const rib =
    0.13 -
    0.009 * bell((y - 1.19) / 0.058) -
    0.019 * (a / 0.138) ** 2 +
    0.011 * bell((y - 1.368) / 0.09) -
    0.026 * smooth(y, 1.433, 1.51);
  const high = Math.max(0, (scale - 0.56) / 0.44);
  const lift = bell((y - 1.368) / (0.083 + 0.009 * high));
  const curve = bell((a - 0.068) / (0.063 + 0.006 * high));
  const dome = Math.max(
    0,
    1 - ((a - 0.068) / 0.104) ** 2 - ((y - 1.363) / 0.131) ** 2,
  );
  const depth =
    high * 0.085 * dome ** 1.18 +
    (1 - 0.87 * high) *
      lift *
      ((0.049 + 0.032 * scale) * curve -
        0.017 * bell(a / 0.024) +
        0.014 * scale);
  return z + weight * (rib + depth + 0.004 * (z - 0.15) - z);
}
// Front panel UV spans 0.48 m across the centre. Y follows the rig's rest pose.
// Keep sleeves and the back outside the front panel.
export function eveningUV(x, y, z) {
  if (Math.abs(x) > 0.257 && y > 1.05) return [0.96, 0.94];
  const a = Math.abs(x),
    f = T.MathUtils.smoothstep(z, -0.055, 0.02);
  const u = Math.sign(x || 1) * ((1 - f) * 220 + f * Math.min(184, a * 860));
  return [0.5 + u / 512, 1 - (1.62 - y) * 0.625];
}
export function eveningTexture(c) {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 2048;
  const g = cv.getContext("2d");
  g.scale(2, 2);
  g.translate(256, 0);
  const ink = c.shirtTint,
    gold = c.trim,
    style = c.pattern.slice(6);
  const stroke = (line, col, w) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke(new Path2D(line));
  };
  const fill = (line, col) => {
    g.fillStyle = col;
    g.fill(new Path2D(line));
  };
  const jewel = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const brunette = /^Brunette( T)?$/.test(c.name);
  const skin = g.createLinearGradient(0, 0, 0, 320);
  skin.addColorStop(0, "#c27a56");
  skin.addColorStop(0.32, brunette ? "#eca978" : "#f5be95");
  skin.addColorStop(0.58, brunette ? "#e6a073" : "#edaf87");
  skin.addColorStop(0.74, "#c98a67");
  skin.addColorStop(1, brunette ? "#e7a575" : "#ebb18a");
  g.fillStyle = skin;
  g.fillRect(-256, 0, 512, 1024);
  const satin = g.createLinearGradient(-170, 0, 170, 0);
  const tint = new T.Color(ink);
  for (const [at, b] of [
    [0, 0.49],
    [0.25, 1.18],
    [0.41, 0.86],
    [0.53, 0.62],
    [0.76, 1.32],
    [1, 0.49],
  ])
    satin.addColorStop(at, "#" + tint.clone().multiplyScalar(b).getHexString());
  // Build an occlusion pass in the same rest-space coordinates as the fabric.
  const relief = document.createElement("canvas");
  relief.width = 512;
  relief.height = 1024;
  const h = relief.getContext("2d");
  h.fillStyle = "#808080";
  h.fillRect(0, 0, 512, 1024);
  h.translate(256, 0);
  const glow = (x, y, w, r, color) => {
    g.save();
    g.translate(x, y);
    g.scale(w, r);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    g.fillStyle = gradient;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  const seam = (line, width) => {
    const path = new Path2D(line);
    h.lineWidth = width + 3;
    h.strokeStyle = "#aaa";
    h.stroke(path);
    h.lineWidth = width;
    h.strokeStyle = "#ddd";
    h.stroke(path);
    g.save();
    g.shadowBlur = 11;
    g.shadowColor = "#481708ac";
    g.shadowOffsetY = -3;
    stroke(line, gold, width);
    g.restore();
  };
  const edge = c.swim
    ? "M 0 191 Q 19 156 53 134 Q 91 118 133 181 L 183 191"
    : style === "scarlet"
      ? "M 0 201 Q 67 152 116 116 L 190 55"
      : style === "pearl"
        ? "M 0 204 Q 66 146 31 45 L 59 40 Q 72 135 180 189"
        : style === "orchid"
          ? "M 0 190 Q 66 164 132 142 L 186 139"
          : "M 0 191 C 28 139 83 140 134 157 L 190 161";
  const hem = c.swim ? 207 : 233;
  glow(0, 164, 43, 65, "#8c352680");
  glow(0, 163, 14, 50, "#58201699");
  glow(0, hem, 165, 27, "#83351c9c");
  for (const side of [-1, 1]) {
    g.save();
    h.save();
    g.scale(side, 1);
    h.scale(side, 1);
    glow(52, 130, 52, 34, "#fff1da60");
    glow(120, 161, 22, 60, "#86352041");
    stroke("M 8 84 Q 37 72 83 82", "#99573b55", 2);
    const panel = new Path2D(edge + " L 212 " + hem + " L 0 " + hem + " Z");
    g.save();
    g.clip(panel);
    g.fillStyle = satin;
    g.fillRect(0, 0, 222, hem);
    glow(61, 155, 65, 52, "#fff7e337");
    glow(63, hem - 3, 92, 28, "#160310aa");
    glow(0, 188, 26, 43, "#11091483");
    // A small rounded pressure point in the opaque fabric. Clip the relief and
    // highlights to the pattern so they cannot extend above the neckline.
    h.save();
    h.clip(panel);
    const px = brunette ? 60 : 64,
      py = c.swim ? 168 : 175;
    const bump = h.createRadialGradient(px, py, 0, px, py, 10);
    bump.addColorStop(0, "#f2f2f2");
    bump.addColorStop(0.42, "#b6b6b6");
    bump.addColorStop(1, "#808080");
    h.fillStyle = bump;
    h.fillRect(px - 10, py - 10, 20, 20);
    h.restore();
    glow(px, py + 3, 11, 6, "#1c0a1244");
    glow(px - 1, py - 2, 7, 5, "#fff7ea36");
    if (!c.swim) {
      for (let j = 0; j < 3; j++) {
        const y = 201 + 11 * j;
        const fold = "M 0 " + y + " Q 50 " + (y + 8) + " 141 " + (y - 24);
        stroke(fold, "#18081733", 4);
        g.save();
        g.translate(0, -3);
        stroke(fold, "#ffffff26", 2);
        g.restore();
      }
    }
    g.restore();
    if (c.swim) stroke("M 53 137 L 103 24", ink, 10);
    if (style === "emerald") stroke("M 99 155 L 116 18", ink, 17);
    seam(edge, 2.6);
    if (style === "noir")
      for (let j = 0; j < 12; j++)
        jewel(j * 10, 150 + 41 * (1 - j / 6.7) ** 2, 4, ink);
    g.restore();
    h.restore();
  }
  const rect = (x, y, w, l, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, l);
  };
  const back = c.swim ? 187 : 161;
  for (const x of [-256, 176]) rect(x, back, 80, hem - back, satin);
  rect(-256, hem - 12, 512, 12, satin);
  seam("M -256 " + (hem - 2) + " H 256", 2.5);
  if (c.swim) jewel(0, 191, 8, gold);
  else {
    if (style === "scarlet" || style === "orchid")
      seam("M -128 157 Q -31 216 88 230", 2);
    rect(-256, 286, 512, 44, satin);
    rect(-256, 289, 512, 4, gold);
  }
  if (style !== "pearl") {
    stroke("M -74 42 Q 0 176 74 42", gold, 3);
    jewel(0, 111, 9, gold);
    jewel(0, 111, 6, ink);
    jewel(-2, 109, 2, "white");
  }
  if (c.bottom === "Swim briefs") {
    fill(
      "M -256 331 L -144 331 Q 0 364 144 331 L 256 331 L 256 374 L 147 374 Q 45 393 28 452 L -28 452 Q -45 393 -147 374 L -256 374 Z",
      satin,
    );
    stroke("M -153 331 Q 0 364 153 331", gold, 4);
    // Cover the back panel and blend into the sides.
    for (const x of [-256, 166]) rect(x, 347, 90, 91, satin);
  } else {
    const hem = c.bottom === "¾ leggings" ? 828 : 508;
    rect(-256, 325, 512, hem - 325, satin);
    rect(-256, hem - 5, 512, 5, gold);
    if (c.swim) rect(-256, 325, 512, 5, gold);
  }
  // Keep the back UV seam local where faces cross x=0.
  const map = new T.CanvasTexture(cv);
  map.colorSpace = T.SRGBColorSpace;
  const bumpMap = new T.CanvasTexture(relief);
  return { map, bumpMap };
}
