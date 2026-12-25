import { chinHeight } from "./plate.js";
import { drawTailoring } from "./stageSvg.js";

// Measurements on the same 200x300 contain box used for face landmarks.
// hip, shoulder half-span, shoulder height, arm diameter, leg diameter,
// ankle half-stance, optional sleeve, trouser and shoe inks.
const sizes = {
  "ai-chan": [176, 30, 127, 14, 19, 17, "#f69f9e"],
  brian: [231, 34, 152, 12, 20, 18, "#fffdf5", "#fffdf5"],
  dekisugi: [192, 37, 121, 19, 23, 23, "#89cee3"],
  joey: [189, 36, 111, 19, 24, 19, "#3e2d27", "#304b70"],
  "johnny-bravo": [201, 59, 127, 26, 12, 11, "#23232d", "#286fc3", "#25212a"],
  lois: [193, 26, 129, 16, 19, 20, "#168878", "#ccb181"],
  "mean-man": [174, 57, 86, 37, 38, 36, "#181719", "#ebb235", "#874418"],
  monica: [181, 33, 112, 13, 18, 18, "#931926", "#273857"],
  nene: [169, 33, 127, 17, 21, 21, "#ffadb3"],
  nobita: [182, 32, 123, 18, 22, 21, "#ffca21", "#fdce8e", "#2378b6"],
  olive: [119, 15, 66, 9, 10, 10, "#cb2325", "#f6be88", "#1c191b"],
  peter: [236, 61, 143, 18, 13, 18, "#fffdf6", "#616a35"],
  popeye: [194, 40, 106, 28, 37, 26, "#0f202b", "#103651"],
  rachel: [167, 33, 110, 13, 15, 15, "#eae1d5"],
  shinchan: [203, 57, 136, 22, 24, 44, "#ec2022", "#fcc387", "#e7341d"],
  shizuka: [151, 32, 109, 17, 21, 21, "#ffd879"],
  mitzi: [128, 25, 78, 10, 16, 16, "#511072", "#df7524"],
};
// Earpiece contact points in head space. The width of the hairstyle is
// not a reliable guide to ear position (side profiles, bows, tall hair).
const ears = {
  "ai-chan": [58, 87],
  brian: [44, 60],
  dekisugi: [64, 65],
  joey: [68, 54],
  "johnny-bravo": [64, 88],
  lois: [64, 74],
  "mean-man": [40, 36],
  monica: [57, 57],
  nene: [49, 78],
  nobita: [40, 74],
  olive: [64, 34],
  peter: [62, 48],
  popeye: [86, 58],
  rachel: [68, 59],
  shinchan: [49, 73],
  shizuka: [40, 60],
  mitzi: [83, 44],
};
export function fitCard(sheet, p, signature) {
  const data = sizes[sheet.id];
  if (!data) return sheet;
  const [hip, shoulder, shoulderY, arm, leg, stance, sleeve, pants, shoe] =
    data;
  const unit = sheet.floor / p.h;
  return {
    ...sheet,
    sheet,
    complexion: p.color,
    ear: ears[p.id],
    unit,
    stance: stance * unit,
    shoulder: shoulder * unit,
    shoulderY: shoulderY * unit,
    hip: hip * unit,
    neck: chinHeight(p) * unit,
    eye: p.eye * unit,
    width: p.width * unit,
    legWidth: leg * unit,
    armWidth: arm * unit,
    sleeve: signature && sleeve,
    trouser: (signature && pants) || sheet.trouser,
    boot: signature && shoe,
  };
}

export function fittedTorso(ctx, a, yaw, jacket, height) {
  const b = a.sheet;
  if (!b) return drawTailoring(ctx, a, false, yaw, jacket, height);
  ctx.save();
  // Bridge the animated jaw and collar even at the extremes of a nod.
  const neck = (a.neck - a.hip) * a.scale;
  const half = Math.min(0.119, a.width * a.scale * 0.154);
  ctx.fillStyle = a.complexion;
  ctx.beginPath();
  ctx.roundRect(
    -half,
    neck - 0.095,
    2 * half,
    Math.max(0.19, (a.shoulderY - a.neck) * a.scale + 0.12),
    0.04,
  );
  ctx.fill();
  if (
    a.sleeve &&
    (a.boot || ["olive", "mitzi", "dekisugi", "peter"].includes(a.id)) &&
    yaw <= 0.55
  ) {
    const k = a.scale * a.unit;
    ctx.scale(k, k);
    ctx.translate(0, -a.hip / a.unit);
    ctx.lineJoin = "round";
    function shape(fill, d, w = 1.7) {
      const path = new Path2D(d);
      ctx.fillStyle = fill;
      ctx.fill(path);
      if (w) {
        ctx.strokeStyle = "#201819";
        ctx.lineWidth = w;
        ctx.stroke(path);
      }
    }
    if (a.id === "olive") {
      shape("#18161a", "M-15 108Q-26 119 -19 151L-21 179Q0 184 21 179L16 112Z");
      shape(
        a.sleeve,
        "M-12 56Q-8 74 8 56L17 57L16 111Q13 115 6 111Q-2 115 -8 112L-19 114Q-20 109 -16 107L-12 88Q-23 86 -12 56Z",
      );
    } else if (a.id === "mitzi") {
      const length = Math.max(40, Math.min(146, height / k - 21));
      ctx.save();
      ctx.translate(0, 128);
      ctx.scale(1, length / 146);
      shape("#190e49", "M-27 0L18 0L-1 56L13 134L-21 146Z");
      shape("#581379", "M-26 -7Q-33 5 -25 46L-21 146Q-13 50 24 10L17 -10Z");
      shape("#380f68", "M-21 68Q-22 44 -9 20L20 0Q-13 46 -21 117Z", 0);
      ctx.restore();
      shape(
        "#571080",
        "M-24 75Q-14 70 0 83Q13 68 23 75L9 107L25 128L-5 150L-27 128L-9 107Z",
      );
      shape("#2c0b51", "M-20 86Q-12 91 0 86Q14 92 19 83L8 104L-8 103Z", 0);
    } else if (a.id === "dekisugi") {
      shape("#113954", "M-36 175H35L38 230Q22 236 4 233L0 214L-3 234L-38 230Z");
      shape(a.sleeve, "M-36 109L-17 98H17L36 107L34 182Q0 188 -37 181Z");
      shape(
        "#a1daec",
        "M-18 94L0 109L-15 118L-22 101ZM15 94L0 109L15 119L23 102Z",
      );
      shape("#fff", "M-2 121a2 2 0 1 0 4 0a2 2 0 1 0 -4 0", 1);
    } else if (a.id === "peter") {
      shape("#191919", "M-40 220H40L37 248Q0 263 -37 248Z");
      shape("#ffcd25", "M-11 238H11V254H-11Z");
      shape("#211c18", "M-8 242H8V251H-8Z", 0);
      shape(
        "#fffef9",
        "M-22 106Q-69 125 -62 189Q-57 242 0 245Q61 242 62 185Q66 123 23 106Z",
      );
      shape(
        "#bed1db",
        "M0 114Q9 166 0 245M-50 167Q-19 188 49 164Q-9 190 -50 167M-36 215Q0 232 36 214Q8 235 -36 215",
        0,
      );
      shape("#f8fbff","M-24 108L0 125L-19 139L-34 119ZM24 108L0 125L19 139L34 119Z",1.4);
      shape("#c9dbe1","M19 151L45 148L43 170L34 174L21 171Z",0);
      shape("#fffefa","M20 152L44 149L42 168L34 172L22 169Z",0);
      for (let i = 126; i < 240; i += 26)
        shape("#364752", "M0 " + i + "a2 2 0 1 0 4 0a2 2 0 1 0 -4 0", 0);
    } else if (a.id === "nobita") {
      shape(
        "#094d86",
        "M-32 163L32 163L35 207Q20 212 1 208L-3 195L-4 208Q-22 209 -36 204Z",
      );
      shape(
        a.sleeve,
        "M-14 96Q-36 100 -37 122L-30 149Q-38 172 -27 173Q0 181 32 172L30 146L38 117Q35 99 12 96Z",
      );
      shape("#ffeccc", "M-16 98L16 98L0 116Z");
      shape(
        "#fffef1",
        "M-18 95L0 115L-17 124L-24 104ZM18 95L0 115L19 123L25 102Z",
      );
      shape("#fff", "M-2 129a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0", 1);
      shape("#dd910d", "M-30 161Q-12 167 9 160L-16 166Z", 0);
    } else if (a.id === "shinchan") {
      shape(
        "#ffeb47",
        "M-55 186H55L61 233Q29 237 4 234L-3 222L-2 234Q-27 236 -61 231Z",
      );
      shape(
        a.sleeve,
        "M-57 124Q-37 103 36 109L59 127L54 163L59 195Q39 191 5 195Q-27 192 -59 194L-53 157Z",
      );
    } else if (a.id === "johnny-bravo") {
      shape(a.sleeve, "M-68 116Q0 92 68 116Q70 130 58 149L21 197H-21L-65 135Z");
      shape(
        "#444454",
        "M-45 138Q-18 146 0 138Q20 145 46 137Q24 148 0 141Q-25 149 -45 138M-20 173Q0 178 20 173Q0 182 -20 173",
        0,
      );
      shape(
        "#12131a",
        "M-32 159Q-10 164 0 161Q17 164 34 159Q16 167 0 163Q-15 167 -32 159",
        0,
      );
      shape("#191412", "M-21 195H21V207H-21Z");
      shape("#ffc52d", "M-9 195H9V207H-9Z");
      shape("#211b18", "M-5 198H5V204H-5Z", 0);
    } else {
      shape(a.trouser, "M-44 151H44L44 179L5 198L-44 180Z");
      shape(
        a.sleeve,
        "M-61 68Q-40 50 32 55Q71 54 68 93L48 123Q44 154 46 156Q17 170 -44 159L-53 116Z",
      );
      shape("#f3b484", "M-40 59Q-36 97 39 63L21 48L-21 45Z");
      shape("#201817", "M-43 159Q0 166 44 157V163Q0 173 -43 165Z", 0);
      shape(
        "#88511a",
        "M-9 168Q-8 187 4 195L-5 167M-33 167Q-31 175 -20 174Q-28 173 -30 167M28 165Q27 173 17 176Q30 175 31 164",
        0,
      );
      shape("#ab9066", "M-10 161H8V169H-10Z");
    }
  } else {
    const sy = (a.hip - a.shoulderY) / (b.hip - b.shoulderY);
    if (a.id === "ai-chan") {
      const unit = a.unit * a.scale;
      ctx.save();
      ctx.scale(unit, unit);
      ctx.fillStyle = "#432417";
      ctx.strokeStyle = "#21141a";
      ctx.lineWidth = 2;
      const hair = new Path2D(
        "M-32 -114Q-48 -77 -59 -40Q-66 -19 -44 -2L-48 -22Q-46 -6 -27 -3L40 -4Q71 21 67 -27L73 -17Q72 -50 50 -109Z",
      );
      ctx.fill(hair);
      ctx.stroke(hair);
      ctx.restore();
    }
    ctx.scale(a.shoulder / b.shoulder, sy);
    drawTailoring(
      ctx,
      ["nene", "ai-chan", "rachel", "monica"].includes(b.id) ? { ...b, rear: null } : b,
      false,
      yaw,
      jacket,
      height / sy,
    );
  }
  ctx.restore();
}

export function boot(ctx, a, q, angle) {
  const k = a.unit * a.scale;
  ctx.rotate(angle);
  ctx.scale(k * q, k);
  if (a.id === "olive") {
    ctx.fillStyle = "#1c191b";
    ctx.fill(
      new Path2D("M-5 -39H6L8 -23Q13 -12 32 -8Q40 -1 32 0H13L-1 -10V0H-6Z"),
    );
    return;
  }
  const big = a.id === "mean-man",
    slim = a.id === "johnny-bravo";
  ctx.scale(big ? 1.14 : slim ? 0.53 : 1, slim ? 0.6 : 1);
  ctx.strokeStyle = "#211922";
  ctx.lineWidth = slim ? 2.6 : 1.65;
  ctx.fillStyle = a.boot;
  const path = new Path2D(
    "M-14 -6Q-15 -20 -9 -22L9 -21L15 -16Q39 -16 37 -5Q31 2 -10 -1Z",
  );
  ctx.fill(path);
  ctx.stroke(path);
  ctx.fillStyle = big ? "#522e19" : slim ? "#131117" : "#fff2cd";
  ctx.beginPath();
  ctx.roundRect(-14, -6, 51, 5, 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = big
    ? "#a76124"
    : slim
      ? "#636277"
      : a.id === "shinchan"
        ? "#e93220"
        : "#aad5e2";
  ctx.beginPath();
  ctx.ellipse(8, -18, 9, 5, 0.23, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = "round";
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = big
    ? "#402619"
    : slim
      ? "#828294"
      : a.id === "shinchan"
        ? "#771513"
        : "#ceeaf5";
  ctx.stroke(new Path2D("M14 -16L18 -12M20 -15L24 -12"));
}

// Draw in handset coordinates so the fingers stay wrapped around the rail
// as the head tilts. The wrist target from the IK solver is (.01,.07).
export function phoneFingers(ctx, prop, skin) {
  ctx.save();
  ctx.translate(...prop.center);
  ctx.rotate(prop.rotation);
  ctx.scale(prop.propScale, prop.propScale);
  const palm = new Path2D(
    "M-.108 .01Q-.143 .025 -.135 .114Q-.1 .189 -.024 .167L.053 .132L.05 .01Z",
  );
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.018;
  ctx.strokeStyle = "#28191b";
  ctx.fillStyle = skin;
  ctx.stroke(palm);
  ctx.fill(palm);
  for (let i = 3; i >= 0; i--) {
    const y = i * 0.042;
    ctx.beginPath();
    ctx.roundRect(
      -0.063,
      y - 0.019,
      0.168 - [0.01, 0, 0.012, 0.039][i],
      0.048,
      0.023,
    );
    ctx.stroke();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-0.062, 0.078, 0.047, 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
