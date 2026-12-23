import * as T from "three";
import { modelBank, skyDome, panel } from "./worldAssets.js";
import { water } from "./coast.js";

export async function district(k, scene, s, info) {
  const { box, drum, ball } = k,
    p = info.prop;
  skyDome(k, scene, s.light);
  const bridge = p === "bridge",
    balcony = p === "balcony",
    overlook = bridge || balcony;
  const alley = p === "lixeira",
    busy = info.crowd === "Busy";
  const road = bridge || (!overlook && !alley);
  const feature = {
    banco: "BANK",
    policia: "POLICE",
    hospital: "HOSPITAL",
    aeroporto: "DEPARTURES",
    shopping: "SHOPPING",
    universidade: "CAMPUS",
    escola: "SCHOOL",
    hotel: "HOTEL",
    bombeiros: "FIRE  STATION",
    ponto_onibus: "BUS   24",
    estadio: "STADIUM",
    quiosque: "BISTRO",
    posto_combustivel: "GAS",
    feira_livre: "MARKET",
    escritorio: "OFFICES",
    museu: "MUSEUM",
    loja_esquina: "WALK",
    porto: "PORT",
  }[p];
  const hero = overlook ? "predio_misto" : p;
  const car =
    {
      hospital: "ambulancia",
      bombeiros: "caminhao_bombeiros",
      aeroporto: "taxi",
      ponto_onibus: "onibus",
      porto: "caminhao",
      feira_livre: "bicicleta",
    }[p] || "carro";
  const neighbor =
    {
      escola: "bicicletario",
      loja_esquina: "hidrante",
      casa_sobrado: "casa_media",
      feira_livre: "mercado",
      escritorio: "poste_luz",
      universidade: "banco_praca",
      shopping: "carro",
      hotel: "taxi",
    }[p] || "loja_esquina";
  const model = await modelBank([
    hero,
    car,
    neighbor,
    "casa_media",
    "predio_misto",
  ]);
  box(
    scene,
    overlook ? "#553444" : alley ? "#423e4d" : "#908583",
    0,
    -0.057,
    0,
    48,
    0.123,
    40,
  );
  if (road && !bridge) {
    box(scene, "#323646", 0, 0.012, -2.64, 46, 0.03, 2.51);
    for (let j = -15; j <= 15; j++)
      box(scene, "#ffde81", j * 1.5, 0.03, -2.64, 0.772, 0.012, 0.06);
    if (p === "loja_esquina")
      for (let j = -4; j <= 4; j++)
        box(scene, "#fff8dd", 0, 0.034, -2.62 + 0.253 * j, 2.37, 0.014, 0.124);
  }
  const width = alley ? 4 : 6.35;
  // Recycle five contiguous lots around the travelling camera. Their layout
  // depends on the absolute lot index, so seeks match sequential playback.
  const lots = [];
  for (let i = -2; i <= 2; i++) {
    const lot = k.group(scene);
    const central = i === 0;
    model(
      lot,
      central ? hero : i % 2 ? "predio_misto" : "casa_media",
      0,
      0.022,
      overlook ? -9.4 : alley ? -3.97 : -6.93,
      width - 0.13,
      alley ? 0.4 : 0,
      overlook ? 6.7 : 5.72,
    );
    if (!overlook) {
      model(lot, neighbor, 2.22, 0.018, -4.025, 2.24, -0.13, 2.87);
      drum(lot, "#352836", -2.18, 1.64, -3.985, 0.046, 3.28);
      ball(lot, "!#ffdda1", -2.18, 3.31, -3.985, 0.163, 0.235, 0.163);
    }
    lots.push([lot, i]);
  }
  if (overlook) {
    for (let i = -12; i <= 12; i++)
      drum(
        scene,
        bridge ? "#ed542f" : "#383746",
        i * 0.8,
        0.59,
        -1.11,
        0.041,
        1.18,
      );
    for (const y of [0.42, 1.161])
      box(scene, bridge ? "#ad341d" : "#454261", 0, y, -1.11, 27, 0.068, 0.074);
    if (bridge)
      for (const sign of [-1, 1]) {
        box(scene, "#b34026", sign * 2.233, 2.19, -1.757, 0.27, 4.38, 0.224);
        k.curve(
          scene,
          "#952e32",
          0.034,
          [0, 1.5, -1.72],
          [sign * 1.2, 2.175, -1.72],
          [sign * 2.25, 4.37, -1.72],
        );
      }
  }

  if (feature) {
    const x = 1.43;
    drum(scene, "#202733", x, 1.26, -1.54, 0.04, 2.52);
    panel(
      k,
      scene,
      feature,
      x,
      2.53,
      -1.499,
      1.43,
      0.466,
      p === "hospital" ? "#b62b36" : "#103e4b",
      "#fff7c4",
    );
  }
  if (p === "ponto_onibus") model(scene, p, -1.61, 0, -1.32, 2.2, 0, 2.61);
  const vehicle = road
    ? model(
        scene,
        car,
        0,
        0.043,
        -2.71,
        car === "onibus" ? 3.66 : 2.35,
        Math.PI / 2,
        1.52,
      )
    : null;
  return (t, travel) => {
    const center = Math.round(travel / width);
    for (const [lot, i] of lots)
      lot.position.x = width * (i + 5 * Math.round((center - i) / 5));
    if (vehicle)
      vehicle.position.x = travel + ((t * (busy ? 2.05 : 1.61) + 6) % 19) - 9.5;
  };
}

export function cabin(k, scene, s, info) {
  const { box, drum } = k,
    p = info.prop,
    plane = p === "plane",
    car = p === "car",
    metro = p === "metro";
  const seat = metro
    ? "#30aeaa"
    : car
      ? "#492739"
      : plane
        ? "#31517c"
        : p === "bus"
          ? "#da6737"
          : "#327082";
  box(scene, "#3b3a46", 0, -0.06, 0, 24, 0.128, 16);
  box(scene, plane ? "#fff4e1" : "#707c90", 0, 2, -2.62, 25, 4, 0.13);
  const outside = k.group(scene);
  for (let i = -8; i <= 8; i++) {
    box(
      outside,
      plane ? "#ffffff" : "#204260",
      i * 1.47,
      1.21 + k.random() * 0.41,
      -2.35,
      1.4,
      1.43,
      0.09,
    );
    for (let j = 0; j < 4; j++)
      box(
        outside,
        plane ? "#dcefff" : "!#ffc865",
        i * 1.47 + j * 0.262 - 0.39,
        2.31 - 0.22 * j,
        -2.27,
        0.15,
        0.14,
        0.03,
      );
  }
  for (let j = -4; j <= 4; j++) {
    const x = j * 1.614;
    box(
      scene,
      plane ? "#f7ead8" : "#393e4b",
      x,
      1.92,
      -2.14,
      plane ? 0.837 : 0.198,
      3.8,
      0.18,
      0.083,
    );
    if (!car) {
      box(scene, seat, x, 0.614, -1.61, 1.61, 0.234, 0.68, 0.092);
      box(scene, seat, x, 1, -1.97, 1.61, 0.923, 0.199, 0.085);
    }
    if (metro || p === "bus")
      drum(scene, "#ffb037", x, 1.72, -1.66, 0.038, 3.45);
  }
  box(scene, plane ? "#ffe4ce" : "#1e213b", 0, 3.32, -2.14, 24, 0.68, 0.31);
  box(scene, "!#ffeed4", 0, 3.18, -1.92, 24, 0.062, 0.08);
  if (car) {
    for (const x of [-0.9, 0.9])
      box(scene, seat, x, 1.12, -1.12, 1.65, 1.96, 0.46, 0.18);
    box(scene, "#242237", 0, 0.468, 1.11, 4.32, 0.89, 0.423, 0.13);
    k.ring(scene, "#13141a", -0.35, 1.097, 0.76, 0.341, 0.055).rotation.x =
      -0.37;
  } else if (!plane)
    panel(
      k,
      scene,
      metro ? "M  •  CENTRAL" : p === "train" ? "EXPRESS" : "24   DOWNTOWN",
      0,
      2.782,
      -1.96,
      2.28,
      0.449,
    );
  return (t) => (outside.position.x = -((t * (plane ? 0.12 : 2.465)) % 1.47));
}
export async function wild(k, scene, s, info) {
  const { box, ball, drum } = k,
    p = info.prop;
  const snowy = p === "snow",
    dry = p === "desert",
    lake = ["lake", "river", "falls"].includes(p);
  skyDome(k, scene, s.light);
  const floor = dry
    ? "#d49a49"
    : snowy
      ? "#d4e3ee"
      : p === "court"
        ? "#974634"
        : "#638f4e";
  box(scene, floor, 0, -0.057, 0, 45, 0.126, 36);
  const prop = {
    farm: "casa_media",
    cabin: "casa_madeira_sul",
    camp: "camping",
    play: "parquinho",
    garden: s.place === "Backyard" ? "casa_alto_padrao" : "parque",
    lake: "canoa",
    falls: "pedras",
    river: "pedras",
    court: "banco_praca",
  }[p];
  const model = await modelBank([
    "araucaria",
    "ipe_amarelo",
    "arbustos",
    "pedras",
    prop,
  ]);
  for (let i = -6; i <= 6; i++) {
    const h = (p === "mountain" ? 6.2 : 2.35) + 2.26 * k.random(),
      x = i * 3.19;
    const peak = k.mesh(
      scene,
      new T.ConeGeometry(4.1, h, 8),
      dry ? "#c07141" : snowy ? "#809db4" : "#49776c",
      x,
      h / 2,
      -10 - k.random() * 3,
    );
    if (p === "mountain" || snowy)
      k.mesh(
        scene,
        new T.ConeGeometry(1.29, h * 0.32, 8),
        "#fff6ed",
        x,
        h * 0.85,
        peak.position.z,
      );
  }
  const trees = [];
  if (!dry)
    for (let i = -5; i <= 5; i++) {
      if (Math.abs(i) < 1 && p !== "forest") continue;
      const tree = [
        i * 1.82 - 0.7,
        0,
        -(lake ? 7 : 3.8) - 2 * k.random(),
        1.71,
        k.random() * 3,
        3.7 + k.random() * 0.94,
      ];
      trees.push(tree);
      if (p !== "garden")
        for (let n = 0; n < 3; n++)
          k.mesh(
            scene,
            new T.ConeGeometry(0.923 - n * 0.13, 1.69, 9),
            snowy ? "#dceafa" : ["#164239", "#236453", "#3c885a"][n],
            tree[0],
            1.648 + 0.586 * n,
            tree[2],
          );

      if (snowy)
        k.mesh(
          scene,
          new T.ConeGeometry(0.673, 1.532, 7),
          "#f8ffff",
          i * 1.82 - 0.7,
          2.1,
          -4.52,
        );
    }
  if (trees.length)
    model.batch(scene, p === "garden" ? "ipe_amarelo" : "araucaria", trees);
  const waves = lake
    ? water(k, scene, s.light, {
        edge: s.action === "Swim" ? 4.25 : -1.64,
        depth: s.action === "Swim" ? 11.65 : 5.76,
        width: 24,
      })
    : null;
  if (prop)
    model(
      scene,
      prop,
      1.33,
      lake ? 0.062 : 0.01,
      p === "lake" ? -3.15 : lake ? -4.62 : -3.24,
      p === "lake" ? 2.13 : p === "court" ? 1.47 : 4.68,
      0.08,
      3.9,
    );
  for (const side of [-1, 1]) {
    if (!lake)
      model(
        scene,
        dry || snowy || p === "mountain" ? "pedras" : "arbustos",
        side * 1.57,
        0,
        -1.52,
        1.02,
        side * 0.12,
        0.64,
      );
    if (dry) {
      drum(scene, "#228364", side * 1.45, 0.91, -1.623, 0.125, 1.82);
      for (const sign of [-1, 1]) {
        drum(
          scene,
          "#327a47",
          side * 1.45 + sign * 0.234,
          1.1 + sign * 0.15,
          -1.625,
          0.088,
          0.64,
        );
        box(
          scene,
          "#327a47",
          side * 1.45 + sign * 0.12,
          0.806 + sign * 0.15,
          -1.625,
          0.3,
          0.13,
          0.17,
        );
      }
    }
    if (p === "garden" || s.place === "Backyard")
      for (let j = 0; j < 16; j++) {
        const x = side * (0.83 + k.random() * 2.048),
          z = -0.48 - k.random(),
          h = 0.37 + k.random() * 0.53;
        drum(scene, "#196946", x, h * 0.5, z, 0.014, h);
        ball(scene, j % 2 ? "#f74d85" : "#ffe485", x, h, z, 0.084);
      }
    if (p === "court") {
      const x = side * 1.511;
      drum(scene, "#2f3141", x, 1.643, -2.36, 0.065, 3.286);
      box(scene, "#f1ddc9", x, 2.84, -2.17, 1.22, 0.839, 0.11);
      k.ring(scene, "#e35d31", x, 2.577, -1.89, 0.269, 0.031).rotation.x =
        1.571;
      ball(scene, "#da662a", x, 0.192, -0.87, 0.192);
    }
  }
  const mist = [];
  if (p === "falls") {
    box(scene, "#3f6554", 0, 1.875, -5.9, 12, 3.752, 1.48);
    for (let i = 0; i < 15; i++) {
      const x = i * 0.157 - 1.04;
      box(
        scene,
        i % 2 ? "#8adeff" : "#c2efff",
        x,
        1.94,
        -4.92,
        0.165,
        3.878,
        0.21,
      );
      mist.push(ball(scene, "#fcffff", x, 0.3, -4.73, 0.054, 0.24, 0.094));
    }
  }
  const fire = [];
  if (p === "camp" || p === "cabin") {
    for (let j = 0; j < 7; j++)
      fire.push(
        ball(
          scene,
          j % 2 ? "!#ffaa23" : "!#ff6239",
          -1.23 + 0.162 * Math.cos(j),
          0.138,
          -0.92 + 0.16 * Math.sin(j),
          0.129,
          0.314,
          0.111,
        ),
      );
    k.add(scene, new T.PointLight("#ff6023", 2.61, 3), -1.23, 0.327, -0.92);
  }
  return (t) => {
    waves?.(t);
    fire.forEach((o, i) => (o.scale.y = 0.27 + 0.088 * Math.cos(i + t * 9)));
    mist.forEach(
      (o, i) => (o.position.y = 3.84 - ((t * 3.88 + i * 1.66) % 3.67)),
    );
  };
}
