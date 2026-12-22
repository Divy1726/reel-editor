import * as T from "three";
import { panel } from "./worldAssets.js";

const walnut = "#754335",
  ivory = "#fce6ba",
  mint = "#399e97",
  chrome = "#647993",
  steel = "#25243b",
  red = "#ba3544",
  amber = "!#ffce78";
const rooms = {
  bath: ["#9adcd3", "#5b8087", ""],
  garage: ["#434357", "#483b3c", "SERVICE"],
  hall: ["#332936", "#211f2e", ""],
  lift: ["#465571", "#44354f", "↑ 12"],
  reception: ["#402e42", "#9a6154", "GRAND  HOTEL"],
  suite: ["#174253", "#845134", ""],
  date: ["#411934", "#622433", ""],
  food: ["#1b4764", "#9e7154", "EATERY"],
  bakery: ["#8e4236", "#dd9267", "BAKERY"],
  ice: ["#6ed3c4", "#d9999e", "GELATO"],
  dorm: ["#23636d", "#916647", ""],
  canteen: ["#cd8844", "#7c755b", "LUNCH"],
  meeting: ["#304262", "#675a62", ""],
  desk: ["#af6951", "#94594a", ""],
  front: ["#12424e", "#886454", "WELCOME"],
  lab: ["#426785", "#8097a4", "LAB  07"],
  theatre: ["#181729", "#290f2a", ""],
  gym: ["#2e3543", "#323442", "GYM"],
  grocer: ["#407a52", "#8f806d", "FRESH"],
  salon: ["#cc8870", "#704935", "SALON"],
  clinic: ["#b3e4dd", "#88969f", "MEDICAL  +"],
  shop: ["#8a345c", "#ae6a71", "BOUTIQUE"],
  bowl: ["#201532", "#ad7045", "STRIKE"],
  gaming: ["#192344", "#271b43", "PLAYER  01"],
  books: ["#674135", "#9d654b", "BOOKS"],
};
export async function interior(k, scene, s, info) {
  const { box, ball, drum, ring } = k,
    p = info.prop;
  const [wall, floor, title] = rooms[p];
  box(scene, wall, 0, 2.38, -3.49, 35, 4.8, 0.21);
  box(scene, floor, 0, -0.047, 0, 42, 0.1, 37);
  const sign = (text, x, y, z, w, h, back = steel, color = "#ffdc94") =>
    panel(k, scene, text, x, y, z, w, h, back, color);
  const lamp = (x, y, z, color = amber) => {
    drum(scene, steel, x, y + 0.86, z, 0.015, 1.65);
    ball(scene, color, x, y, z, 0.122, 0.18, 0.122);
  };
  const table = (x, z, w = 1.3, c = walnut) => {
    box(scene, c, x, 0.92, z, w, 0.109, 0.774, 0.046);
    for (const q of [-1, 1])
      box(scene, steel, x + q * w * 0.42, 0.44, z, 0.074, 0.88, 0.61);
  };
  const seat = (x, z, color = red) => {
    box(scene, color, x, 0.49, z, 0.78, 0.62, 0.81, 0.11);
    box(scene, color, x, 0.94, z - 0.31, 0.781, 1.21, 0.23, 0.11);
  };
  const screen = (x, y, z, w, col = "#4ee5f2") => {
    box(scene, steel, x, y, z, w, 0.612 * w, 0.14, 0.044);
    box(scene, "!" + col, x, y, z + 0.08, w * 0.94, w * 0.538, 0.019);
    for (let j = 0; j < 6; j++)
      box(
        scene,
        "!#f3effb",
        x - w * 0.365 + j * w * 0.139,
        y - w * 0.116,
        z + 0.095,
        w * 0.088,
        w * (0.058 + 0.31 * k.random()),
        0.014,
      );
  };
  const plant = (x, z) => {
    drum(scene, ivory, x, 0.248, z, 0.294, 0.49);
    for (let i = 0; i < 6; i++)
      ball(
        scene,
        i % 2 ? mint : "#207652",
        x + Math.cos(i) * 0.165,
        0.76 + Math.sin(i * 2) * 0.16,
        z + Math.sin(i) * 0.17,
        0.13,
        0.56,
        0.128,
      ).rotation.z = 0.78 * Math.cos(i);
  };
  const mirror = (x, z) => {
    box(scene, ivory, x, 1.94, z, 1.32, 2, 0.12, 0.053);
    box(scene, "#a2c7d4", x, 1.94, z + 0.083, 1.17, 1.85, 0.051);
    for (const q of [-1, 1])
      box(
        scene,
        "#e4f5fa",
        x + q * 0.21,
        2,
        z + 0.12,
        0.064,
        1.43,
        0.021,
      ).rotation.z = -0.31;
  };
  const bottles = (x, z, n, style) => {
    box(scene, walnut, x, 1.38, z, 2.63, 2.76, 0.426);
    for (let j = 0; j < n; j++) {
      const y = 0.42 + j * 0.677;
      box(scene, ivory, x, y, z + 0.21, 2.62, 0.076, 0.23);
      for (let i = 0; i < 10; i++) {
        const cx = x - 1.08 + i * 0.24,
          h = 0.26 + 0.245 * k.random(),
          color = [red, ivory, mint, "#faac35", "#45234d", "#c97154"][
            (j * 7 + i) % 6
          ];
        if (style === "books")
          box(scene, color, cx, y + h * 0.5 + 0.04, z + 0.28, 0.193, h, 0.205);
        else if (style === "bakery")
          ball(
            scene,
            i % 2 ? "#eb9a33" : "#ffcf73",
            cx,
            y + 0.15,
            z + 0.27,
            0.121,
            0.111,
            0.16,
          );
        else {
          drum(scene, color, cx, y + 0.06 + h * 0.5, z + 0.26, 0.084, h);
          drum(scene, ivory, cx, y + h + 0.087, z + 0.26, 0.044, 0.085);
        }
      }
    }
  };
  if (title)
    sign(
      title,
      0,
      3.29,
      -3.24,
      3.41,
      0.63,
      p === "ice" ? "#893066" : steel,
      p === "clinic" ? "#85ffde" : "#ffe7ac",
    );
  for (const side of [-1, 1]) {
    const x = side * 1.66;
    box(scene, "#25182b", side * 3.81, 2.3, -3.2, 0.11, 4.6, 0.17);
    if (!["bowl", "theatre", "hall", "lift"].includes(p)) lamp(x, 3.12, -1.92);
  }
  if (
    ["grocer", "books", "bakery", "lab", "ice", "food", "canteen"].includes(p)
  ) {
    for (const side of [-1, 1])
      bottles(side * 1.42, -2.94, p === "food" || p === "canteen" ? 2 : 4, p);
    if (p === "food" || p === "canteen")
      for (let i = -1; i <= 1; i++)
        sign(
          ["PIZZA", "TODAY", "JUICE"][i + 1],
          i * 1.79,
          2.32,
          -2.54,
          1.71,
          0.88,
          p === "food" ? red : mint,
        );
    if (p !== "books") {
      box(
        scene,
        p === "ice" ? "#ff8193" : p === "lab" ? "#d5f4ff" : walnut,
        0,
        0.519,
        -1.76,
        5,
        1.04,
        0.68,
      );
      box(scene, ivory, 0, 1.04, -1.76, 5.2, 0.083, 0.71);
      for (let j = -5; j <= 5; j++) {
        const x = j * 0.42;
        if (p === "lab") {
          drum(scene, chrome, x, 1.25, -1.62, 0.048, 0.375);
          ball(scene, j % 2 ? "#cdfd79" : "#6adecb", x, 1.16, -1.62, 0.136);
        } else if (p === "ice") {
          k.mesh(
            scene,
            new T.ConeGeometry(0.111, 0.26, 12),
            "#bc6e2e",
            x,
            1.233,
            -1.6,
          ).rotation.x = Math.PI;
          ball(
            scene,
            [ivory, "#ff668c", mint][(j + 5) % 3],
            x,
            1.393,
            -1.6,
            0.13,
          );
        } else if (p === "bakery")
          ball(scene, "#f6ad61", x, 1.23, -1.59, 0.189, 0.14, 0.147);
        else k.cup(scene, x, 1.16, -1.66);
      }
    }
  } else if (p === "hall") {
    // A continuous runner, brass trim and pool lights give the actor a
    // readable silhouette without repeating room labels across the frame.
    const gold = "#bc884f";
    box(scene, "#671a31", 0, 0.005, 0, 1.94, 0.014, 12);
    for (const q of [-1, 1]) {
      box(scene, gold, q * 0.89, 0.015, 0, 0.018, 0.01, 12);
      box(scene, "#191a28", q * 2.48, 2.25, -0.91, 0.18, 4.5, 5.1);
      for (const y of [0.14, 1.06, 3.38])
        box(scene, gold, q * 2.369, y, -0.92, 0.04, 0.045, 5.03);
      for (const z of [-2.7, -1.23, 0.24, 1.71]) {
        box(scene, walnut, q * 2.353, 1.55, z, 0.075, 3.1, 1.19);
        box(scene, gold, q * 2.306, 1.27, z - 0.43, 0.045, 0.21, 0.07);
        box(scene, "!#ffca78", q * 2.26, 2.47, z + 0.67, 0.113, 0.56, 0.079);
      }
      box(scene, "#151926", q * 0.515, 1.56, -3.18, 1.02, 3.12, 0.14);
      box(scene, "#514254", q * 0.5, 1.55, -3.076, 0.976, 3.06, 0.04);
      box(scene, gold, q * 1.04, 1.58, -3.06, 0.052, 3.16, 0.056);
      box(scene, gold, q * 1.437, 2.09, -3.14, 0.25, 0.82, 0.092, 0.035);
      box(scene, "!#ffd38a", q * 1.437, 2.09, -3.047, 0.146, 0.61, 0.121, 0.04);
      for (let n = 0; n < 8; n++)
        box(
          scene,
          "#594051",
          q * (1.69 + n * 0.09),
          1.8,
          -3.24,
          0.046,
          3.6,
          0.09,
        );
    }
    box(scene, gold, 0, 3.17, -3.066, 2.13, 0.06, 0.08);
    box(scene, "!#ffcb7e", 0, 3.35, -3.09, 0.35, 0.045, 0.06);
    for (let j = 0; j < 4; j++)
      box(scene, "!#f6ba78", 0, 3.83, -2.8 + j * 1.5, 3.94, 0.042, 0.066);
  } else if (p === "lift") {
    for (let j = -2; j <= 2; j++) {
      const x = j * 2.34;
      box(scene, steel, x, 1.49, -3.18, 2.22, 2.99, 0.17);
      for (const sign of [-1, 1])
        box(scene, chrome, x + sign * 0.496, 1.457, -3, 0.966, 2.867, 0.16);
      box(scene, amber, x, 2.81, -2.91, 1.631, 0.05, 0.052);
    }
    for (let i = 0; i < 6; i++)
      ball(
        scene,
        i === 3 ? amber : ivory,
        1.31,
        1.367 + i * 0.125,
        -2.837,
        0.05,
      );
  } else if (p === "theatre") {
    screen(0, 2.32, -3.21, 4.1, "#705dba");
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++)
        drum(scene, red, side * (2.2 + i * 0.192), 2.05, -3, 0.175, 4.1);
    for (let i = -3; i <= 3; i++) seat(i * 0.873, -1.6);
  } else if (p === "bowl") {
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.34;
      box(scene, "#d89947", x, 0, -1.715, 1.24, 0.025, 3.1);
      box(scene, "!#37fffa", x + 0.648, 0, -1.715, 0.049, 0.074, 3.1);
      for (let i = -1; i <= 1; i++) {
        ball(scene, ivory, x + i * 0.28, 0.201, -2.11, 0.107, 0.21, 0.105);
        drum(scene, red, x + i * 0.28, 0.376, -2.11, 0.047, 0.114);
        ball(scene, ivory, x + i * 0.28, 0.467, -2.11, 0.07);
      }
      ball(scene, j % 2 ? "#ee479e" : "#4f49ae", x, 0.224, -1.26, 0.22);
      sign(String(6 + j), x, 1.91, -3.24, 0.91, 0.69, red);
    }
  } else if (p === "date") {
    table(0, -1.81, 3.46, red);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.47;
      lamp(x, 2.96 + 0.42 * Math.cos(i * 2), -2.81);
      drum(scene, ivory, x, 1.19, -1.87, 0.06, 0.41);
      ball(scene, amber, x, 1.46, -1.87, 0.045, 0.083, 0.045);
    }
    for (const x of [-1.51, 1.51]) seat(x, -1.29, "#912955");
    k.add(scene, new T.PointLight("#ff7241", 3.44, 4), 0, 1.48, -1.22);
  } else if (["reception", "front", "suite", "dorm", "clinic"].includes(p)) {
    if (["reception", "front"].includes(p)) {
      box(
        scene,
        p === "front" ? mint : walnut,
        0,
        0.61,
        -1.99,
        4.01,
        1.22,
        0.8,
        0.091,
      );
      box(scene, amber, 0, 0.98, -1.552, 4, 0.06, 0.05);
      screen(1, 1.56, -2, 0.91);
      plant(-1.84, -1.32);
    } else {
      for (let j = 0; j < (p === "dorm" ? 2 : 1); j++) {
        const z = -2.08,
          y = j * 1.455;
        box(scene, walnut, 0, y + 0.286, z, 3.74, 0.166, 1.244);
        box(
          scene,
          p === "suite" ? "#a43a4b" : ivory,
          0,
          y + 0.536,
          z,
          3.6,
          0.37,
          1.24,
          0.13,
        );
        box(
          scene,
          p === "clinic" ? mint : "#fff8cd",
          -1.26,
          y + 0.77,
          z,
          0.77,
          0.18,
          1.03,
          0.09,
        );
      }
      if (p === "dorm")
        for (const x of [-1.86, 1.86])
          drum(scene, steel, x, 1.31, -1.52, 0.06, 2.62);
      if (p === "clinic") screen(1.34, 1.97, -2.66, 1.11, "#1b6858");
      if (p === "suite") {
        mirror(1.52, -3.19);
        plant(-1.95, -1.49);
      }
    }
  } else if (["meeting", "desk", "gaming"].includes(p)) {
    table(0, -1.79, 4.5);
    if (p === "meeting") {
      screen(0, 2.36, -3.2, 2.94, "#337baf");
      for (const x of [-1.36, 0, 1.36]) seat(x, -2.42, steel);
    } else
      for (const side of [-1, 1]) {
        screen(
          side * 1.16,
          1.54,
          -1.93,
          1.41,
          p === "gaming" ? (side < 0 ? "#d32898" : "#3857db") : "#227586",
        );
        box(scene, steel, side * 1.16, 1, -1.53, 0.62, 0.06, 0.21);
        if (p === "gaming")
          for (let j = 0; j < 3; j++)
            ring(
              scene,
              j % 2 ? "!#27e3ff" : "!#ff129c",
              side * 2.08,
              1.2 + 0.32 * j,
              -1.96,
              0.121,
              0.021,
            );
        else plant(side * 2.21, -2.12);
      }
  } else if (p === "garage" || p === "gym") {
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.88;
      if (p === "garage") {
        ring(scene, steel, x, 0.47, -2.18, 0.338, 0.125);
        for (let i = 0; i < 7; i++)
          box(scene, chrome, x, 1.02 + i * 0.262, -2.95, 0.87, 0.232, 0.07);
      } else {
        box(scene, steel, x, 1.23, -2.22, 0.061, 2.46, 0.061);
        for (let n = 0; n < 4; n++) {
          const y = 0.51 + n * 0.505;
          box(scene, chrome, x, y, -2.03, 0.81, 0.044, 0.047);
          for (const sign of [-1, 1])
            drum(
              scene,
              n % 2 ? red : steel,
              x + 0.27 * sign,
              y,
              -2.03,
              0.17,
              0.143,
            ).rotation.z = 1.57;
        }
      }
    }
  } else if (p === "shop") {
    box(scene, chrome, 0, 2.52, -2.17, 6, 0.064, 0.054);
    for (let j = -4; j <= 4; j++) {
      const x = 0.655 * j,
        col = [ivory, mint, red, chrome][(j + 4) % 4];
      drum(scene, chrome, x, 2.39, -2.17, 0.022, 0.265);
      box(scene, col, x, 1.87, -2.17, 0.455, 0.86, 0.225, 0.082);
      for (const side of [-1, 1])
        box(
          scene,
          col,
          x + 0.236 * side,
          2.051,
          -2.153,
          0.22,
          0.37,
          0.186,
          0.041,
        ).rotation.z = side * 0.48;
    }
  } else {
    for (const q of [-1, 1]) {
      mirror(q * 1.21, -3.2);
      if (p === "bath") {
        table(q * 1.21, -2.63, 1.81, ivory);
        ball(scene, "#edfaff", q * 1.21, 0.97, -2.58, 0.465, 0.208, 0.35);
        ring(scene, chrome, q * 1.21, 1.23, -2.78, 0.152, 0.034);
      } else {
        seat(q * 1.26, -1.66, steel);
        lamp(q * 1.85, 2.44, -2.41);
      }
    }
  }
}
