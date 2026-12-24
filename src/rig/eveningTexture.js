import * as T from "three";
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
  const skin = g.createLinearGradient(0, 0, 0, 320);
  skin.addColorStop(0, "#c27a56");
  skin.addColorStop(0.32, "#f5be95");
  skin.addColorStop(0.58, "#edaf87");
  skin.addColorStop(0.74, "#c98a67");
  skin.addColorStop(1, "#ebb18a");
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
    [1, 0.52],
  ])
    satin.addColorStop(at, "#" + tint.clone().multiplyScalar(b).getHexString());
  const shade = g.createRadialGradient(0, 157, 1, 0, 151, 57);
  shade.addColorStop(0, "#6f25188a");
  shade.addColorStop(1, "#89342900");
  g.save();
  g.scale(0.43, 1);
  g.fillStyle = shade;
  g.fillRect(-65, 90, 130, 130);
  g.restore();
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    stroke("M 8 84 Q 37 72 83 82", "#99573b55", 2);
    if (c.swim) {
      stroke("M 24 143 L 103 20", ink, 9);
      fill(
        "M 0 188 Q 13 153 42 116 Q 77 104 118 164 L 173 191 L 172 210 L 0 207 Z",
        satin,
      );
      stroke("M 0 188 Q 13 153 42 116 Q 77 104 118 164", gold, 2);
    } else {
      const edge =
        style === "scarlet"
          ? "M 0 195 Q 51 151 117 99 L 190 45"
          : style === "pearl"
            ? "M 0 202 Q 58 149 29 45 L 62 40 Q 77 129 169 180"
            : style === "orchid"
              ? "M 0 182 Q 70 177 126 120 L 185 115"
              : "M 0 176 C 31 127 82 132 131 150 L 191 160";
      fill(edge + " L 192 370 L 0 370 Z", satin);
      stroke(edge, gold, 2.4);
      if (style === "emerald") stroke("M 99 146 L 116 18", ink, 17);
      if (style === "noir")
        for (let j = 0; j < 12; j++)
          jewel(j * 10, 143 + 33 * (1 - j / 7) ** 2, 5, ink);
      for (let j = 0; j < 5; j++) {
        const y = 206 + 16 * j;
        stroke(
          "M 0 " + y + " Q 78 " + (y - 13) + " 140 " + (y - 31),
          "#ffffff27",
          2.5,
        );
      }
    }
    g.restore();
  }
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  if (c.swim) {
    rect(-256, 190, 512, 19, satin);
    rect(-256, 204, 512, 3, gold);
    jewel(0, 188, 8, gold);
  } else {
    rect(-256, 158, 80, 205, satin);
    rect(176, 158, 80, 205, satin);
    rect(-256, 239, 512, 123, satin);
    if (style === "scarlet" || style === "orchid") {
      stroke("M -129 153 Q -18 222 138 258", "#0003", 12);
      stroke("M -129 150 Q -18 219 138 255", gold, 2);
    }
    rect(-256, 302, 512, 6, gold);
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
  return map;
}
