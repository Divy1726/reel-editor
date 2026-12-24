import * as T from "three";
const dark = "#211726",
  brass = "#cf8542",
  bone = "#ffe6be",
  red = "#c63228",
  green = "#117165";
function surface(k, o, w, h, x, y, z, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = Math.round((768 * h) / w);
  const ctx = canvas.getContext("2d");
  ctx.scale(1.5, 1.5);
  paint(ctx);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const plane = k.mesh(
    o,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
    x,
    y,
    z,
  );
  return plane;
}
function print(ctx, text, x, y, size, color, font = "Arial", weight = "bold") {
  ctx.font = weight + " " + size + "px " + font;
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, 464);
}
export function library(k, scene) {
  for (let row = 0; row < 5; row++) {
    k.box(scene, "#783927", 0, 0.49 + row * 0.584, -2.61, 8, 0.057, 0.37);
    for (let i = -23; i <= 23; i++) {
      const h = 0.32 + k.random() * 0.171;
      k.box(
        scene,
        [green, red, brass, bone, "#315477", "#693549"][
          Math.floor(k.random() * 6)
        ],
        i * 0.16,
        0.521 + row * 0.584 + h / 2,
        -2.624,
        0.146,
        h,
        0.29,
      );
    }
  }
}
export function setDetails(k, scene, p) {
  const { box, ball, drum, ring, random } = k;
  if (p === "Library") library(k, scene);
  if (p === "Home" || p === "Bedroom") {
    box(scene, "#345881", 0, 2, -3.021, 16, 5, 0.14);
    for (const x of [-1.17, 0.182, 1.531]) {
      box(scene, "#ae6a3a", x, 2.329, -2.841, 1.02, 1.24, 0.058);
      box(scene, "#fff1d1", x, 2.329, -2.79, 0.931, 1.14, 0.06);
      ball(
        scene,
        x < 0 ? "#d86943" : "#e4a343",
        x,
        2.472,
        -2.741,
        0.292,
        0.292,
        0.023,
      );
      box(scene, green, x, 2.136, -2.726, 0.739, 0.334, 0.03);
    }
    drum(scene, brass, 1.134, 1.176, -1.23, 0.021, 2.352);
    k.mesh(
      scene,
      new T.CylinderGeometry(0.217, 0.365, 0.41, 24),
      "!#ffd691",
      1.134,
      2.35,
      -1.23,
    );
  } else if (["Cafe", "Restaurant"].includes(p)) {
    box(scene, "#4c231b", -0.818, 0.59, -2.244, 6.31, 1.14, 0.6);
    box(scene, "#df9a4f", -0.818, 1.18, -2.244, 6.39, 0.081, 0.661);
    for (let j = -12; j <= 12; j++) {
      const x = j * 0.206;
      box(scene, "#99462b", x, 0.65, -1.937, 0.151, 0.962, 0.04);
      const h = 0.148 + 0.197 * random();
      drum(scene, j % 2 ? bone : "#9b512b", x, 1.215 + h / 2, -2.236, 0.081, h);
      drum(scene, dark, x, 1.224 + h, -2.236, 0.086, 0.026);
    }
    const sign = k.group(scene, -0.82, 2.22, -2.754);
    box(sign, "#143933", 0, 0, 0, 1.71, 0.78, 0.06);
    surface(k, sign, 1.667, 0.734, 0, 0, 0.035, (ctx) => {
      print(ctx, "C O F F E E", 256, 104, 56, "#fff0cc", "Georgia");
      print(ctx, "•    E S P R E S S O    B A R    •", 256, 166, 19, "#ebad66");
    });
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.13;
      drum(scene, "#67331f", x, 0.429, -1.276, 0.046, 0.849);
      drum(scene, "#87441f", x, 0.87, -1.276, 0.499, 0.087);
      k.cup(scene, x + 0.16, 1.003, -1.35);
    }
    for (let j = 0; j < 12; j++)
      ball(
        scene,
        "!#ffdb94",
        -2.6 + 0.441 * j,
        2.861 + 0.074 * Math.cos(j),
        -2.178,
        0.048,
      );
  }
}
export function insert(k, scene, s, photo) {
  const { group, box, ball, ring, drum, curve, mesh } = k;
  const o = group(scene, 0, 1.602, 0.44);
  const { focus } = s;
  if (focus === "Espresso") {
    box(scene, "#965432", 0, 0.952, 0.49, 6, 0.152, 2.02, 0.042);
    box(scene, "#52392a", 0, 0.447, 0.14, 5, 0.9, 1.52, 0.041);
    box(o, red, 0, 0, 0, 0.969, 1.151, 0.53, 0.084);
    box(o, dark, 0, -0.144, 0.278, 0.814, 0.741, 0.033, 0.015);
    box(o, "#bfaba2", 0, 0.328, 0.288, 0.97, 0.299, 0.387, 0.054);
    box(o, dark, 0, -0.469, 0.409, 0.838, 0.066, 0.32, 0.024);
    for (let i = -4; i <= 4; i++)
      box(o, brass, 0.079 * i, -0.43, 0.413, 0.025, 0.009, 0.26);
    for (const q of [-1, 1]) {
      ball(o, green, q * 0.356, 0.321, 0.501, 0.048, 0.048, 0.032);
      ring(o, brass, q * 0.356, 0.321, 0.517, 0.05, 0.008);
    }
    ring(o, dark, 0, 0.328, 0.481, 0.113, 0.017);
    ball(o, bone, 0, 0.328, 0.482, 0.109, 0.109, 0.016);
    const pointer = box(o, red, 0, 0.328, 0.506, 0.012, 0.154, 0.01);
    drum(o, dark, 0, 0.138, 0.389, 0.145, 0.082);
    drum(o, brass, 0, 0.079, 0.389, 0.046, 0.05);
    box(o, dark, 0.24, 0.114, 0.421, 0.429, 0.064, 0.081, 0.029).rotation.z =
      0.129;
    const stream = drum(o, "#914316", 0, -0.119, 0.389, 0.012, 0.363);
    const mug = k.cup(o, 0, -0.301, 0.39);
    mug.scale.setScalar(1.44);
    const steam = Array.from({ length: 9 }, (_, i) =>
      ball(
        o,
        new T.MeshBasicMaterial({
          color: "#ffebca",
          transparent: true,
          opacity: 0.23,
          depthWrite: false,
        }),
        0,
        0,
        0.464,
        0.015,
      ),
    );
    return (t, u) => {
      o.rotation.y = -0.31 + 0.22 * u;
      pointer.rotation.z = 0.89 - 0.16 * Math.sin(t * 16);
      stream.scale.x = 0.012 + 0.003 * Math.cos(t * 25);
      steam.forEach((v, i) => {
        const f = (i / 9 + t * 0.74) % 1;
        v.position.x = 0.081 + 0.05 * Math.cos(4 * f + t * 8);
        v.position.y = -0.184 + 0.289 * f;
        v.material.opacity = 0.28 * (1 - f);
        v.scale.setScalar(0.026 + f * 0.03);
      });
    };
  }
  if (focus === "Guitar") {
    o.rotation.z = -0.878;
    const p = group(o, 0, -0.16, 0);
    for (const [y, r] of [
      [-0.19, 0.417],
      [0.252, 0.322],
    ]) {
      ball(p, "#813d13", 0, y, 0, r, r * 0.94, 0.151);
      ball(p, "#eea042", 0, y, 0.054, r * 0.979, r * 0.938, 0.129);
    }
    box(p, "#b96129", 0, 0.888, 0, 0.173, 1.04, 0.147, 0.024);
    box(p, dark, 0, 0.867, 0.094, 0.157, 1.155, 0.044);
    for (let i = 0; i < 14; i++)
      box(p, brass, 0, 0.413 + 0.069 * i, 0.122, 0.166, 0.01, 0.008);
    ball(p, dark, 0, 0.092, 0.163, 0.137, 0.137, 0.021);
    ring(p, bone, 0, 0.092, 0.18, 0.153, 0.012);
    box(p, dark, 0, -0.283, 0.199, 0.314, 0.056, 0.031, 0.014);
    for (let i = -2; i <= 2; i++)
      box(p, bone, i * 0.026, 0.546, 0.218, 0.004, 1.65, 0.004);
    const hand = group(p, -0.191, 0.095, 0.252);
    ball(hand, "#c37849", 0, 0, 0, 0.113, 0.137, 0.088);
    for (let i = 0; i < 4; i++)
      ball(
        hand,
        "#da8a50",
        0.079,
        0.067 - i * 0.049,
        0.006,
        0.079,
        0.029,
        0.045,
      );
    ball(hand, red, -0.902, -0.55, 0, 1.053, 0.166, 0.149).rotation.z = 0.551;
    ball(p, "#28384b", -0.423, 0.14, -0.456, 1.75, 2.75, 0.318);
    return (t) => {
      hand.position.x = -0.17 + 0.164 * Math.sin(t * 14);
      hand.rotation.z = 0.42 * Math.sin(t * 14);
      o.rotation.y = 0.151 + 0.08 * Math.sin(t * 4);
    };
  }
  if (focus === "Book") {
    box(o, green, 0, 0, 0, 1.34, 0.913, 0.139, 0.047);
    for (const q of [-1, 1]) {
      ball(o, "#c37849", q * 0.679, -0.332, -0.029, 0.108, 0.213, 0.109);
      ball(
        o,
        "#de8750",
        q * 0.59,
        -0.318,
        0.161,
        0.059,
        0.131,
        0.071,
      ).rotation.z = -q * 0.72;
      ball(
        o,
        "#9c2823",
        q * 0.771,
        -1.226,
        -0.094,
        0.168,
        0.891,
        0.176,
      ).rotation.z = q * 0.14;
      const page = group(o, q * 0.318, 0.008, 0.087);
      page.rotation.y = -q * 0.196;
      box(page, bone, 0, 0, 0, 0.629, 0.859, 0.089, 0.031);
      for (let i = 0; i < 11; i++)
        box(page, "#96613e", 0, 0.316 - i * 0.06, 0.051, 0.494, 0.007, 0.007);
    }
    return (t, u) => {
      o.rotation.x = 0.361;
      o.rotation.z = 0.131 - 0.169 * u;
    };
  }
  const screen = group(o, 0, 0.066, 0);
  box(screen, dark, 0, 0, 0, 0.742, 1.383, 0.081, 0.04);
  box(screen, "#493e4b", 0, 0, 0, 0.752, 1.391, 0.055, 0.024);
  surface(k, screen, 0.697, 1.309, 0, 0, 0.044, (ctx) => {
    const grad = ctx.createLinearGradient(0, 0, 410, 960);
    grad.addColorStop(0, "#1e1528");
    grad.addColorStop(1, "#612125");
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 960, 36);
    ctx.clip();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 960);
    ctx.fillStyle = "#07070a";
    ctx.beginPath();
    ctx.roundRect(182, 13, 148, 36, 22);
    ctx.fill();
    print(ctx, "•••••", 64, 43, 22, "white");
    print(ctx, "91%", 447, 43, 21, "white");
    if(focus==="Message"){
      print(ctx,"Messages",256,150,38,"#ffe5eb");
      let rows, size=62;
      do {
        ctx.font="bold "+size+"px Arial";
        rows=[""];
        for(const token of (s.score.message||"").split(/\s+/)){
          const current=rows.at(-1), next=current?current+" "+token:token;
          if(current && ctx.measureText(next).width>370) rows.push(token);
          else rows[rows.length-1]=next;
        }
        if(rows.length*size*1.22<=550 || size<=16) break;
        size-=2;
      }while(true);
      const step=Math.min(size*1.22,550/rows.length),height=step*rows.length;
      ctx.fillStyle="#fff"; ctx.beginPath();ctx.roundRect(36,470-height/2,440,height+66,40);ctx.fill();
      ctx.fillStyle="#201726";
      rows.forEach((line,i)=>ctx.fillText(line,256,503-height/2+(i+.78)*step,384));
      return;
    }
    if (focus === "Story") {
      ctx.fillStyle = "#ff4557";
      ctx.beginPath();
      ctx.arc(64, 118, 28, 0, 7);
      ctx.fill();
      print(ctx, "Tagged you", 246, 133, 41, "white");
      if (photo) ctx.drawImage(photo, 0, 186, 512, 522);
      print(ctx, s.context?.base || s.place, 256, 781, 59, "white", "Georgia");
      if(/right now/i.test(s.text)) print(ctx, "RIGHT NOW", 256, 862, 42, "#ffcfae");
    } else if (focus === "Map") {
      ctx.fillStyle = "#e2d4b4";
      ctx.fillRect(0, 120, 512, 637);
      ctx.fillStyle = "#91b19f";
      for (let i = 0; i < 10; i++)
        ctx.fillRect((i % 3) * 178, 128 + Math.floor(i / 3) * 161, 146, 129);
      ctx.fillStyle = "#fb3131";
      ctx.beginPath();
      ctx.arc(256, 418, 56, 0, 7);
      ctx.fill();
      print(ctx, s.place, 256, 859, 47, "white");
    } else {
      print(
        ctx,
        s.context?.day?.toUpperCase() || "LOCAL TIME",
        256,
        184,
        39,
        "#ffbb90",
      );
      print(ctx, s.context?.time || "– – : – –", 256, 368, 163, "white");
      if (focus === "Silent") {
        ctx.fillStyle = "#fbece0";
        ctx.beginPath();
        ctx.roundRect(41, 496, 430, 129, 38);
        ctx.fill();
        print(ctx, "Silent mode", 256, 579, 48, "#6e101a");
      } else
        print(
          ctx,
          s.context?.period || s.light.toUpperCase(),
          256,
          482,
          32,
          "#fdbb8e",
        );
    }
    ctx.fillStyle = "white";
    ctx.fillRect(156, 917, 200, 8);
  });
  // Timed status changes keep the insert connected to the narration.
  const reveal =
    focus === "Story"
      ? /\b(?:posting|photo|tagged|uploads?)\b/i
      : focus === "Silent"
        ? /\b(?:silent|muted)\b/i
        : /\d+:\d+/;
  const cue =
    (s.words?.find((w) => reveal.test(w.word))?.at ?? s.start) - s.start;
  const curtain =
    focus === "Map" || focus === "Message"
      ? null
      : surface(k, screen, 0.697, 1.16, 0, -0.049, 0.051, (ctx) => {
          ctx.fillStyle = "#291623";
          ctx.fillRect(0, 0, 512, 851);
          if (focus === "Story") {
            ctx.beginPath();
            ctx.fillStyle = "#cc3847";
            ctx.arc(256, 336, 82, 0, 7);
            ctx.fill();
            print(ctx, "@", 256, 366, 98, "#fff");
            print(ctx, "New story", 256, 507, 55, "#ffede0");
          } else {
            print(
              ctx,
              s.context?.day?.toUpperCase() || "LOCAL TIME",
              256,
              321,
              66,
              "#ffcea0",
            );
            if (focus === "Silent")
              print(
                ctx,
                s.context?.time || "Sound on",
                256,
                472,
                101,
                "#fff2cf",
              );
          }
        });
  const x = s.actor === "Girl" ? 1 : -1;
  ball(
    o,
    "#bc7241",
    0.534 * x,
    -1.052,
    -0.071,
    0.194,
    0.512,
    0.117,
  ).rotation.z = 0.271 * x;
  ball(o, "#bc7241", 0.371 * x, -0.461, -0.056, 0.192, 0.365, 0.102);
  for (let i = 0; i < 3; i++)
    ball(
      o,
      "#d28653",
      x * 0.367,
      -0.222 - 0.121 * i,
      0.041,
      0.084,
      0.066,
      0.058,
    );
  return (t, u) => {
    const v = Math.min(1, Math.max(0, (t - cue + 0.09) / 0.22));
    if (curtain) {
      curtain.material.opacity = 1 - v;
      curtain.visible = v < 1;
    }
    o.rotation.set(
      0.053 * cosine(t),
      -0.116 + 0.126 * u,
      0.083 * x - 0.055 * u,
    );
    o.position.y =
      1.649 + 0.02 * Math.sin(t * 3) + 0.025 * Math.sin(v * Math.PI);
  };
}
const cosine = Math.cos;
