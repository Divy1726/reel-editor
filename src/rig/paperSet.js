import { roomTheme } from "./sitcom.js";
import { sitcomRoom } from "./sitcomRoom.js";
import * as T from "three";
const places =
  /^(Cafe|Home|Beach|Sunset Beach|Beach Party|Nightclub|Club|Library|Office|Meeting Room)$/;
export function paperSet(s) {
  return (
    ((s.look === "Toon" && places.test(s.place)) ||
      (s.look === "M2D" &&
        (!!s.drawnSet || places.test(s.place) || ["Street", "Bedroom"].includes(s.place)))) &&
    !s.insert &&
    (!s.focus || s.focus === "Performance") &&
    !s.customWorld &&
    !s.family &&
    !s.sofa &&
    !s.decor?.length &&
    !/door|Ride|car|Drive|Passenger|hood/.test(s.action)
  );
}
// Draw at shot load, including the paper fibre. Camera moves never trigger
// noise resampling. A small overscan allows counter-motion during pans.
export async function drawSet(scene, s, w, h, actorId) {
  const theme = roomTheme(actorId,s.place);
  if(s.look==="M2D" && s.drawnSet){
    const {worldPlate}=await import("../pure2d/worldPlate.js");
    const layer=worldPlate(s,w,h);
    const texture=attach(scene,layer.canvas);
    scene.userData.animatePlate=t=>{if(layer.draw(t))texture.needsUpdate=true;};
    return texture;
  }
  if (!theme && s.look === "M2D" && s.place !== "Beach Party") {
    const { loadPlate } = await import("./m2d/plates.js");
    const plate = await loadPlate(s, w, h);
    if (plate) return attach(scene, plate);
  }
  const canvas = document.createElement("canvas");
  const width = (canvas.width = Math.min(
    2160,
    Math.max(720, Math.round((1350 * w) / h)),
  ));
  canvas.height = 1350;
  const ctx = canvas.getContext("2d"),
    W = width / 1.5;
  ctx.scale(1.5, 1.5);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = "#2a1b24";
  const place = s.place,
    beach = place.includes("Beach"),
    club = /club|Party/i.test(place),
    night = club || s.light === "Night",
    office = /Office|Meeting/.test(place),
    home = place === "Home",
    library = place === "Library";
  let seed = 3841;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ink = "#2a1b24",
    wood = "#b8683d",
    honey = "#f3ad45",
    mint = "#488375",
    cream = "#fff1cb",
    red = "#b44130";
  function fill(c, l = 2) {
    if (c) {
      ctx.fillStyle = c;
      ctx.fill();
    }
    if (l) {
      ctx.lineWidth = l;
      ctx.stroke();
    }
  }
  function rect(x, y, w, h, c, r = 0, l = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    fill(c, l);
  }
  function oval(x, y, w, h, c, l = 2, rot = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rot, 0, Math.PI * 2);
    fill(c, l);
  }
  function line(c, l, ...pts) {
    ctx.save();
    ctx.strokeStyle = c;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    fill(null, l);
    ctx.restore();
  }
  function plant(x, y) {
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.43;
      oval(
        x + Math.sin(a) * 27,
        y - Math.cos(a) * 37 - 18,
        9,
        26,
        i % 2 ? "#588447" : "#9daf4a",
        1.7,
        a,
      );
    }
    rect(x - 21, y - 28, 42, 28, red, 6);
    rect(x - 25, y - 32, 50, 9, wood, 2);
  }
  const bg = beach
    ? night
      ? "#373562"
      : "#83cfce"
    : club
      ? "#362242"
      : office
        ? "#93beba"
        : library
          ? "#ca824a"
          : home
            ? "#efa568"
            : "#f6c55c";
  rect(-5, -5, W + 10, 920, bg, 0, 0);
  const ground = beach ? "#ffce82" : club ? "#693658" : wood;
  rect(-3, 675, W + 6, 230, ground);
  for (let i = 0; i < 60; i++)
    line("#36153130", 1, rnd() * W, 675 + rnd() * 225, W / 2, 655);
  if (beach) {
    oval(W * 0.69, 152, 62, 62, cream, 0);
    rect(-2, 387, W + 5, 289, night ? "#285477" : "#409eaa");
    for (let i = 0; i < 80; i++) {
      let x = rnd() * W,
        y = 400 + rnd() * 264;
      line("#fff4cc77", 2, x, y, x + 20 * rnd(), y - 1);
    }
    for (const q of [-1, 1]) {
      let x = W * (q < 0 ? 0.14 : 0.88);
      line(ink, 26, x - q * 60, 667, x, 372, x - q * 40, 214);
      line("#905036", 21, x - q * 60, 667, x, 372, x - q * 40, 214);
      for (let i = -3; i <= 3; i++)
        oval(
          x - q * 40 + Math.sin(i * 0.73) * 68,
          212 - Math.cos(i * 0.73) * 62,
          22,
          88,
          "#195746",
          2,
          i * 0.73,
        );
    }
  } else {
    for (let x = 0; x < W; x += 99) {
      rect(x, 699, 101, 212, club ? "#8b4876" : "#c77b44", 0, 1);
      for (let j = 0; j < 6; j++) {
        const y = 712 + rnd() * 190;
        line("#4b261d77", 1, x + 9, y, x + 67, y - 1);
      }
    }
    rect(-3, 654, W + 5, 38, club ? "#863d76" : "#99502d");
    if(theme) sitcomRoom({theme,ctx,W,rect,oval,line,night,home,plant});
    else if (library) {
      for (let x = 5; x < W; x += 155) {
        rect(x, 80, 149, 531, "#784331");
        for (let y = 176; y < 600; y += 87) {
          for (let j = 0; j < 9; j++) {
            const l = 40 + rnd() * 37;
            rect(
              x + 8 + 15 * j,
              y - l,
              15,
              l,
              [mint, red, cream, honey][Math.floor(rnd() * 4)],
              2,
            );
            rect(x + 11 + 15 * j, y - 20, 9, 3, wood, 0, 0);
          }
          rect(x, y, 149, 11, wood);
        }
      }
    } else if (!club) {
      for (let x = 40; x < W - 70; x += 168) {
        ctx.save();
        ctx.translate(x, 126 + rnd() * 44);
        ctx.rotate((rnd() - 0.5) * 0.13);
        rect(6, 8, 118, 133, "#74362767", 3, 0);
        rect(0, 0, 118, 133, wood, 3, 4);
        rect(8, 8, 102, 117, cream);
        if (office) {
          rect(13, 12, 91, 109, "#6294a7");
          for (let j = 0; j < 4; j++) {
            let y = 28 + rnd() * 64;
            rect(14 + j * 22, y, 21, 119 - y, "#424666");
          }
        } else {
          oval(74, 47, 17, 17, honey);
          line(mint, 18, 21, 95, 49, 66, 74, 89, 91, 68);
          line(ink, 2, 22, 103, 94, 103);
        }
        ctx.restore();
      }
      if (home) {
        rect(17, 478, W - 34, 181, "#347b72", 36, 4);
        rect(38, 542, W - 76, 99, "#73a386", 25);
        for (const x of [27, W - 86]) rect(x, 513, 59, 137, red, 17);
      } else {
        rect(-3, 461, W + 6, 196, office ? "#615459" : "#d88343");
        rect(-4, 446, W + 8, 24, wood);
        for (let x = 10; x < W; x += 41)
          line("#71312288", 2, x, 487, x + 3, 651);
        if (!office) {
          rect(W - 116, 305, 99, 138, "#355350", 3, 5);
          for (let j = 0; j < 7; j++)
            line(
              cream,
              2,
              W - 99,
              328 + j * 14,
              W - 62 + rnd() * 29,
              325 + j * 14,
            );
        }
      }
      plant(56, home ? 672 : 445);
      plant(W - 47, home ? 703 : 155);
      rect(W - 96, 155, 101, 12, wood);
      line(ink, 5, 86, 0, 86, 86);
      oval(86, 130, 21, 24, cream);
      oval(86, 105, 47, 28, ink);
      oval(86, 127, 48, 9, honey);
    }
  }
  if (club) {
    for (let j = 0; j < 10; j++)
      line(j % 2 ? "#ff769833" : "#24ffe333", 33, rnd() * W, 0, rnd() * W, 632);
    rect(W * 0.13, 429, W * 0.74, 189, "#392443", 8);
    for (let j = 0; j < 22; j++) {
      let a = rnd() * 95;
      rect(
        W * 0.164 + j * W * 0.031,
        563 - a,
        W * 0.022,
        a,
        j % 2 ? "#f46ea8" : "#57bfb8",
        3,
        0,
      );
    }
    for (let i = 0; i <= 20; i++) {
      const x = (i * W) / 20,
        y = 74 + 71 * Math.sin(i * 0.312);
      line(ink, 3, x, y, x + W / 20, 74 + 71 * Math.sin((i + 1) * 0.312));
      oval(x, y + 9, 6, 8, i % 2 ? honey : cream);
    }
  }
  if (club && !["Off", "None", "No crowd"].includes(s.crowd)) {
    for (let i = 0; i < 11; i++) {
      const x = (W * (i + 0.5)) / 11,
        y = 542 + rnd() * 36;
      const col = ["#462749", "#5f3260", "#3f284b"][i % 3];
      for (const q of [-1, 1])
        line(
          col,
          11,
          x,
          y + 37,
          x + q * 26,
          y + rnd() * 30,
          x + q * 41,
          y - 39 + rnd() * 71,
        );
      rect(x - 22, y + 18, 44, 88, 19, col);
      oval(x, y, 21, 25, col);
    }
  }
  if (night) rect(-2, -2, W + 4, 910, club ? "#2b123433" : "#26153570", 0, 0);
  for (let j = 0; j < 70; j++) {
    let x = rnd() * W,
      y = rnd() * 900;
    for (let k = 0; k < 3; k++)
      line("#3c211d46", 0.85, x + k * 4, y, x + 8 + k * 4, y - rnd() * 16);
  }
  const frame = ctx.getImageData(0, 0, width, 1350);
  for (let i = 0; i < frame.data.length; i += 4) {
    const n = (rnd() - 0.5) * 26;
    for (let j = 0; j < 3; j++) frame.data[i + j] += n;
  }
  ctx.putImageData(frame, 0, 0);
  return attach(scene, canvas);
}

function attach(scene, canvas) {
  const plate = new T.CanvasTexture(canvas);
  plate.colorSpace = T.SRGBColorSpace;
  scene.background = plate;
  scene.userData.live = true;
  scene.userData.dressing = [];
  scene.fog = null;
  return plate;
}
