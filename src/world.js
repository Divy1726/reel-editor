import * as T from "three";

// Reusable dressed sets, in world space so tracking shots have real parallax.
export function dressWorld(k, scene, place, light) {
  const { box, drum, ball, curve, ring } = k;
  const dark = "#242139",
    steel = "#48627a",
    gold = "#ffb24b",
    blue = "#153052",
    pink = "!#fb3465",
    lamps = "!#ffe093";
  if (place === "Town") paintedTown(k, scene, light === "Day");
  if (place === "Rooftop") {
    scene.background = new T.Color(light === "Day" ? "#79cded" : "#593864");
    box(scene, dark, 0, 0.138, -2.12, 24, 0.276, 0.36);
    for (let i = -13; i <= 13; i++) {
      const x = i * 0.76;
      drum(scene, steel, x, 0.633, -2.12, 0.026, 1.12);
      if (i % 4 === 0) {
        drum(scene, dark, x, 1.906, -2.39, 0.047, 3.84);
        curve(
          scene,
          dark,
          0.014,
          [x, 3.715, -2.4],
          [x + 1.52, 3.218, -2.4],
          [x + 3.04, 3.715, -2.4],
        );
      }
      for (let j = 0; j < 2; j++)
        ball(
          scene,
          lamps,
          x + j * 0.38,
          3.404 + 0.254 * Math.cos((Math.PI * (i + j * 0.5)) / 2),
          -2.41,
          0.064,
          0.095,
          0.064,
        );
    }
    box(scene, steel, 0, 1.177, -2.12, 24, 0.074, 0.081, 0.03);
    ball(scene, lamps, 1.72, 3.69, -10, 0.48);
    for (const q of [-1, 1]) {
      const x = q * 1.332;
      box(scene, "#a34e37", x, 0.293, -1.364, 0.702, 0.576, 0.552, 0.06);
      for (let j = 0; j < 11; j++)
        ball(
          scene,
          j % 2 ? "#195552" : "#419577",
          x + 0.212 * Math.sin(j),
          0.881 + 0.136 * Math.cos(j),
          -1.364 + 0.14 * Math.cos(3 * j),
          0.116,
          0.416,
          0.097,
        ).rotation.z = Math.sin(j * 1.21) * 0.68;
    }
  }
  if (place === "Arcade") {
    box(scene, blue, 0, 2.63, -2.45, 20, 5.26, 0.19);
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.349,
        c = i % 2 ? pink : "!#49e9ea";
      box(scene, dark, x, 1.314, -1.84, 1.255, 2.628, 0.835, 0.085);
      box(scene, c, x, 2.382, -1.383, 1.073, 0.189, 0.082, 0.041);
      box(scene, "#111023", x, 1.709, -1.415, 0.97, 0.867, 0.211, 0.054);
      box(scene, steel, x, 1.127, -1.191, 1.198, 0.171, 0.702, 0.038);
      for (const q of [-1, 1])
        box(scene, c, x + q * 0.544, 0.574, -1.374, 0.035, 1.087, 0.075);
      for (let j = 0; j < 12; j++)
        box(
          scene,
          j % 2 ? gold : c,
          x + ((j % 4) - 1.5) * 0.193,
          1.934 - Math.floor(j / 4) * 0.121,
          -1.301,
          0.127,
          0.08,
          0.032,
        );
      drum(scene, gold, x - 0.322, 1.251, -1.066, 0.026, 0.251);
      ball(scene, c, x - 0.322, 1.392, -1.066, 0.068);
      for (let j = 0; j < 3; j++)
        drum(scene, c, x + j * 0.15, 1.241, -1.055, 0.053, 0.032);
    }
    k.add(scene, new T.PointLight("#4de2ef", 2.2, 4), 1.64, 2.15, 1.013);
    box(scene, pink, 0, 3.165, -2.11, 20, 0.091, 0.076);
  }
  if (place === "Studio") {
    box(scene, "#433946", 0, 2, -2.45, 12, 4, 0.22);
    for (let i = -3; i <= 3; i++) {
      const x = 0.681 * i;
      for (let j = 0; j < 6; j++)
        box(
          scene,
          i % 2 ? dark : "#343140",
          x + j * 0.101,
          1.936,
          -2.218,
          0.082,
          2.56,
          0.19,
          0.02,
        );
    }
    for (const q of [-1, 1]) {
      box(scene, steel, q * 1.241, 1.705, -1.477, 0.831, 1.333, 0.54, 0.043);
      for (let j = 0; j < 2; j++) {
        ball(
          scene,
          dark,
          q * 1.241,
          1.439 + j * 0.596,
          -1.198,
          0.292,
          0.292,
          0.037,
        );
        ring(scene, gold, q * 1.241, 1.439 + j * 0.596, -1.163, 0.211, 0.022);
      }
    }
    box(scene, pink, 0, 2.96, -2.095, 1.2, 0.13, 0.063, 0.037);
    drum(scene, dark, 0.541, 0.732, 0.422, 0.027, 1.459);
    ball(scene, steel, 0.541, 1.568, 0.422, 0.138, 0.233, 0.126);
    for (let i = 0; i < 7; i++)
      ring(
        scene,
        dark,
        0.541,
        1.479 + i * 0.032,
        0.422,
        0.121,
        0.008,
      ).rotation.x = 1.57;
  }
}

// Painted layers sit at different depths. As the camera follows a walk,
// shop fronts cross faster than the distant skyline.
function paintedTown(k, scene, day) {
  const ink = "#252235",
    windows = day ? "#416686" : "#ffcb65";
  function layer(depth, draw) {
    const cv = document.createElement("canvas");
    cv.width = 3072;
    cv.height = 768;
    const ctx = cv.getContext("2d");
    ctx.lineJoin = "round";
    const box = (x, y, w, h, color, r = 0, line = 0) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = color;
      ctx.fill();
      if (line) {
        ctx.lineWidth = line;
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    };
    draw(ctx, box);
    const map = new T.CanvasTexture(cv);
    map.colorSpace = T.SRGBColorSpace;
    k.mesh(
      scene,
      new T.PlaneGeometry(24, 6),
      new T.MeshBasicMaterial({ map, alphaTest: 0.38, toneMapped: false }),
      0,
      2.975,
      depth,
    );
  }
  layer(-6.1, (ctx, box) => {
    for (let x = 0; x < 3072; x += 165) {
      const y = 191 + k.random() * 209;
      box(x, y, 170, 630, day ? "#78abc3" : "#292952", 7);
      for (let j = 0; j < 24; j++)
        box(
          x + 17 + (j % 4) * 36,
          y + 27 + Math.floor(j / 4) * 48,
          22,
          27,
          k.random() > 0.68 ? "#fff0b7" : day ? "#99cbcc" : "#3e4475",
        );
      if (day) box(x, 115 + k.random() * 123, 106, 32, "#f6eccf", 16);
    }
  });
  layer(-2.71, (ctx, box) => {
    const colors = day
      ? ["#eb9974", "#72b59d", "#f7c762", "#ed8087"]
      : ["#673c69", "#304c6c", "#715371", "#744263"];
    for (let i = 0; i < 9; i++) {
      const x = 384 * i - 138,
        y = 311 - k.random() * 124,
        trim = i % 2 ? "#dc5155" : "#157583";
      box(x, y, 383, 590, colors[i % 4], 6, 5);
      box(x - 6, y - 13, 396, 26, "#ffda96", 5, 4);
      for (let j = 0; j < 3; j++) {
        box(x + 39 + j * 111, y + 51, 83, 129, ink, 22, 3);
        box(x + 47 + j * 111, y + 61, 67, 108, windows, 17);
        box(x + 76 + j * 111, y + 58, 7, 114, "#fce1b3");
        box(x + 30 + j * 111, y + 172, 101, 15, "#ffe5ae", 4, 3);
      }
      box(x + 12, 527, 358, 228, ink, 9, 4);
      box(x + 29, 556, 193, 168, windows, 4);
      box(x + 240, 547, 112, 208, trim, 3);
      box(x + 254, 567, 82, 105, windows, 3);
      box(x + 256, 694, 14, 13, "#ffffb1", 6);
      for (let j = 0; j < 11; j++)
        box(x + j * 35, 484, 35, 68, j % 2 ? trim : "#ffebbf", 12, 3);
      box(x - 2, 473, 387, 18, ink, 5);
    }
  });
  layer(-1.18, (_, box) => {
    for (let i = 0; i < 9; i++) {
      const x = i * 377 + 152;
      box(x, 648, 134, 133, "#b15e4a", 16, 5);
      for (let j = 0; j < 4; j++)
        box(
          x - 6 + j * 39,
          617 - k.random() * 55,
          56,
          107,
          day ? "#398575" : "#156366",
          26,
          4,
        );
    }
  });
}
