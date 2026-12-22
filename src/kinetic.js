import {
  rateLock,
  quizStart,
  beats,
  unit,
  percent,
  sceneType,
  previousLines,
} from "./motion.js";

const ease = (x) => 1 - (1 - unit(x)) ** 3;
const font = (size, kind) =>
  kind === "mono"
    ? "bold " + size + "px monospace"
    : kind === "serif"
      ? "italic bold " + size + "px Georgia"
      : size + 'px "Anton", sans-serif';

// Fit the complete copy before revealing it. Each text block has its own
// bounds, independent of the render resolution and canvas aspect ratio.
export function kinetic(
  ctx,
  p,
  c,
  w,
  h,
  time,
  editing = false,
  measure = false,
) {
  const mode = sceneType(c);
  if (!mode) return false;
  ctx.save();
  const span = c.end - c.start,
    f = editing ? 1 : unit((time - c.start) / span),
    t = f * span;
  const pop = ease((t * (c.speed || 1)) / 0.21),
    red = p.brandColor || "#ed161f",
    green = "#39cb79",
    ink = "#09080a",
    white = "#faf8f6";
  const reverse = mode === "red" || mode === "paper";
  const fg = reverse ? ink : white,
    bg = mode === "red" ? red : mode === "paper" ? white : ink;
  const text = c.text.toUpperCase(),
    wordsCount = text.trim().split(/\s+/).length;
  const variant = c.framing ?? 0;
  const intensity = [1, 0.94, 1.09, 1.02, 0.88][variant] ?? 1;
  const scale =
    (c.motionScale || 1) *
    Math.max(0.84, Math.min(1.16, (c.size || 110) / 110));
  const history = previousLines(p, c, 4),
    last = history.at(-1);
  let smallest = Infinity;
  const px = Math.min(w, h * 1.35);
  function rect(x, y, l, d, color, stroke = 0) {
    ctx[stroke ? "strokeStyle" : "fillStyle"] = color;
    if (stroke) ctx.lineWidth = stroke;
    ctx[stroke ? "strokeRect" : "fillRect"](x * w, y * h, l * w, d * h);
  }
  function circle(x, y, r, color, part = 1, stroke = 0.002) {
    ctx.beginPath();
    ctx.arc(
      x * w,
      y * h,
      r * Math.min(w, h),
      -Math.PI / 2,
      (2 * part - 0.5) * Math.PI,
    );
    ctx.lineWidth = stroke * px;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function block(copy, y, area, max, color = fg, o = {}) {
    if (!copy) return;
    const width = (o.width || 0.86) * w;
    const parts = copy.trim().split(/\s+/);
    const rows = [];
    let size = max * px * (o.decor ? 1 : intensity * scale),
      lo = 0,
      hi = size;
    function wrap(s) {
      ctx.font = font(s, o.kind);
      rows.length = 0;
      let line = "";
      for (const word of parts) {
        if (ctx.measureText(word).width > width) return false;
        const v = line ? line + " " + word : word;
        if (line && ctx.measureText(v).width > width) {
          rows.push(line);
          line = word;
        } else line = v;
      }
      rows.push(line);
      return rows.length * s * 1.26 <= area * h;
    }
    if (!wrap(size)) {
      for (let k = 0; k < 11; k++) {
        const m = (lo + hi) / 2;
        if (wrap(m)) lo = m;
        else hi = m;
      }
      size = lo;
      wrap(size);
    }
    if (!o.decor) smallest = Math.min(smallest, size);
    if (measure) return;
    ctx.save();
    ctx.translate((o.x ?? 0.5) * w, y * h);
    if (o.angle) ctx.rotate(o.angle);
    const zoom = o.zoom ?? 1;
    ctx.scale(zoom, zoom);
    const step = size * 1.26;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    let index = 0;
    const metrics = ctx.measureText("TY");
    for (const [i, row] of rows.entries()) {
      const rw = ctx.measureText(row).width,
        x = o.left ? -width / 2 : -rw / 2;
      const mid = (i - (rows.length - 1) / 2) * step;
      const base =
        mid +
        (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) /
          2;
      ctx.fillStyle = color;
      if (o.build) {
        let prefix = "";
        for (const word of row.split(" ")) {
          const onset = c.wordStarts?.[index] ?? (index / parts.length) * 0.78;
          const pos = x + ctx.measureText(prefix).width;
          const u = ease((t - onset * span) / Math.min(0.13, span * 0.12));
          if (f >= onset) {
            ctx.fillStyle = c.redWords?.includes(index)
              ? o.accent || red
              : color;
            ctx.fillText(word, pos, base + (1 - u) * size * 0.24);
          }
          prefix += word + " ";
          index++;
        }
      } else if (o.typed) {
        const rowText = row
          .split(" ")
          .map((word) => {
            const j = index++,
              start = c.wordStarts?.[j] ?? (j / parts.length) * 0.78;
            const end = c.wordStarts?.[j + 1] ?? 0.92;
            return word.slice(
              0,
              Math.ceil(
                word.length * unit((f - start) / Math.max(0.001, end - start)),
              ),
            );
          })
          .join(" ")
          .trimEnd();
        ctx.fillText(rowText, x, base);
        if (rowText && rowText.length < row.length) {
          ctx.fillStyle = red;
          ctx.fillRect(
            x + ctx.measureText(rowText).width,
            base - 0.76 * size,
            size * 0.1,
            size * 0.8,
          );
        }
      } else ctx.fillText(row, x, base);
      if (o.strike) {
        ctx.fillStyle = red;
        ctx.fillRect(
          x - size * 0.025,
          mid - size * 0.04,
          (rw + 0.05 * size) * ease((f - i * 0.025) / beats.reply),
          size * 0.081,
        );
      }
    }
    ctx.restore();
  }
  function tag(s, y, color = "#aaa") {
    block(s, y, 0.044, 0.029, color, { kind: "mono", decor: true });
  }
  function badge(copy, y, angle) {
    if (f < beats.stamp) return;
    const z = ease((f - beats.stamp) / 0.09);
    ctx.save();
    ctx.translate(w / 2, h * y);
    ctx.rotate(angle);
    ctx.scale(1.08 - 0.08 * z, 1.08 - 0.08 * z);
    ctx.translate(-w / 2, -h * y);
    rect(0.09, y - 0.071, 0.82, 0.142, "#12000150");
    rect(0.09, y - 0.071, 0.82, 0.142, red, 0.008 * px);
    block(copy, y, 0.12, 0.21, red, { width: 0.78 });
    ctx.restore();
  }
  rect(0, 0, 1, 1, bg);
  if (!measure && !reverse) {
    const glow = ctx.createRadialGradient(
      w * 0.55,
      h * 0.4,
      0,
      w * 0.55,
      h * 0.4,
      w * 0.78,
    );
    glow.addColorStop(
      0,
      mode === "verdict" && /^green/i.test(text) ? "#12683845" : "#76112025",
    );
    glow.addColorStop(1, "#00000000");
    rect(0, 0, 1, 1, glow);
  }
  const prev = last?.text.toUpperCase();
  // Small camera moves stay inside the 7% horizontal safety margin.
  if (variant !== 0) {
    const z =
      [
        1,
        1 + 0.025 * f,
        1 + 0.035 * (1 - pop),
        1 + 0.045 * (1 - f),
        0.96 + 0.04 * f,
      ][variant] || 1;
    ctx.translate(w / 2, h / 2);
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);
  }
  if (["file", "translate", "glitch", "scan", "type"].includes(mode)) {
    const n = String((c.scriptIndex ?? 0) + 1).padStart(2, "0");
    rect(0.065, 0.092, 0.87, 0.001, "#ffffff32");
    rect(0.065, 0.092, 0.87 * f, 0.0016, red);
    block("•   " + n, 0.07, 0.03, 0.026, red, {
      left: true,
      kind: "mono",
      decor: true,
    });
    if (mode !== "scan")
      block(n, 0.49, 0.62, 0.78, "#ffffff0b", { decor: true });
  }
  switch (mode) {
    case "location": {
      if (!measure) {
        const diameter = Math.min(w * 0.84, h * 0.405);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.32);
        ctx.scale(diameter, diameter);
        ctx.beginPath();
        ctx.roundRect(-0.5, -0.445, 1, 0.89, 0.07);
        ctx.clip();
        ctx.fillStyle = "#14131a";
        ctx.fillRect(-0.5, -0.445, 1, 0.89);
        ctx.save();
        ctx.rotate(-0.35);
        ctx.translate(0.05 * (1 - pop), f * 0.058);
        for (let j = -7; j <= 7; j++) {
          ctx.fillStyle = j % 3 === 0 ? "#36333e" : "#26232c";
          ctx.fillRect(j * 0.138, -1, 0.014, 2);
          ctx.fillRect(-1, j * 0.177, 2, 0.014);
        }
        ctx.restore();
        ctx.lineCap = "round";
        ctx.lineWidth = 0.012;
        ctx.strokeStyle = red;
        ctx.beginPath();
        ctx.moveTo(-0.275, 0.164);
        ctx.lineTo(-0.115, 0.107);
        ctx.lineTo(-0.173, -0.038);
        ctx.lineTo(0.204, -0.177);
        ctx.setLineDash([0.88, 0.88]);
        ctx.lineDashOffset = 0.88 * (1 - ease((f - 0.14) / 0.38));
        ctx.stroke();
        ctx.setLineDash([]);
        for (const [x, y, color, delay] of [
          [-0.275, 0.164, white, 0.14],
          [0.204, -0.177, red, 0.52],
        ]) {
          if (f < delay) continue;
          const intro = ease((f - delay) / 0.11);
          ctx.save();
          ctx.translate(x, y);
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.21 * (1 - (f - delay));
          ctx.beginPath();
          ctx.arc(0, 0, 0.044 + (f - delay) * 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.translate(0, -0.083 * (1 - intro));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-0.168, -0.208, 0.168, -0.208, 0, 0);
          ctx.fill();
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(0, -0.098, 0.026, 0, Math.PI * 2);
          ctx.fill();
          const label = p.pinLabels?.[x < 0 ? 0 : 1];
          if (label) {
            ctx.fillStyle = "#0a0a0dec";
            ctx.beginPath();
            ctx.roundRect(-0.191, 0.022, 0.382, 0.095, 0.02);
            ctx.fill();
            ctx.font = "bold 0.056px Arial";
            ctx.fillStyle = white;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label.toUpperCase(), 0, 0.072, 0.352);
          }
          ctx.restore();
        }
        ctx.restore();
      }
      block(text, 0.696, 0.276, 0.127, white, { build: true, accent: red });
      break;
    }
    case "confidence":
    case "stamp": {
      const answer = history.findLastIndex((x) =>
        /^(?:yes|no|true|false)[. !]*$/i.test(x.text),
      );
      const question = history
        .slice(0, answer < 0 ? -1 : answer)
        .findLast((x) => x.text.includes("?"));
      if (question) block(question.text.toUpperCase(), 0.29, 0.24, 0.112);
      const y = question ? 0.58 : 0.46;
      if (last)
        block(
          answer >= 0 ? history[answer].text.toUpperCase() : prev,
          y,
          0.18,
          0.18,
          mode === "confidence" ? white : "#999",
        );
      if (answer >= 0 && answer < history.length - 1)
        block(prev, y + 0.17, 0.075, 0.062, white);
      if (mode === "confidence")
        block(text, y + 0.17, 0.075, 0.062, red, { kind: "mono" });
      else badge(text, y + 0.023, -0.148);
      break;
    }
    case "strike":
    case "translate": {
      if (last)
        block(prev, 0.316, 0.282, 0.162, mode === "strike" ? "#888" : white, {
          strike: mode === "strike",
        });
      if (mode === "translate" && !/^TRANSLATION/.test(text))
        tag("T R A N S L A T I O N", 0.505, red);
      if (f >= beats.reply || !last)
        block(text, last ? 0.665 : 0.48, 0.248, 0.15, red, {
          zoom: 0.94 + 0.06 * ease((f - beats.reply) * 10),
        });
      break;
    }
    case "quiz": {
      block(text, 0.31, 0.31, 0.135, f < quizStart(c) ? white : "#a4a1a3", {
        zoom: 0.96 + 0.04 * pop,
      });
      if (f >= quizStart(c)) {
        const q = unit((f - quizStart(c)) / (1 - quizStart(c)));
        circle(0.5, 0.685, 0.186, "#ffffff36", 1, 0.006);
        circle(0.5, 0.685, 0.186, red, 1 - q, 0.009);
        block(String(Math.max(1, 3 - Math.floor(q * 3))), 0.685, 0.19, 0.18);
      }
      break;
    }
    case "rate": {
      const m = percent(text),
        v = parseFloat(m[0]),
        u = ease(f / rateLock(c));
      const label =
        text.replace(m[0], "").trim() ||
        (/^MATCH RATE[.: ]*$/i.test(prev) ? prev : "");
      if (label) block(label, 0.251, 0.15, 0.065, white, { kind: "mono" });
      const digits =
        f >= rateLock(c) ? m[0] : Math.round(v + (100 - v) * (1 - u)) + "%";
      block(digits, 0.48, 0.31, 0.38, f >= rateLock(c) ? red : white);
      rect(0.11, 0.7, 0.78, 0.003, "#ffffff24");
      rect(
        0.11,
        0.7,
        0.78 * unit(parseFloat(digits) / 100),
        0.003,
        f >= rateLock(c) ? red : white,
      );
      break;
    }
    case "verdict":
      block(text, 0.46, 0.52, 0.43, /^green/i.test(text) ? green : red, {
        zoom: 0.75 + 0.25 * pop,
      });
      break;
    case "split":
      rect(0, 0, 0.5, 1, "#3a0808");
      rect(0.5, 0, 0.5, 1, "#062916");
      tag("RED                 GREEN", 0.305);
      block(text, 0.465, 0.26, 0.32, white, { zoom: 0.85 + 0.15 * pop });
      break;
    case "choice": {
      if (last) block(prev, 0.31, 0.27, 0.12);
      const pair = text.split(/\s*(?:\bOR\b|\/|\|)\s*/);
      if (pair.length !== 2) {
        block(text, 0.6, 0.23, 0.11);
        break;
      }
      tag(text.match(/\bOR\b|\/|\|/)?.[0] || "", 0.585, white);
      for (const [i, x] of pair.entries()) {
        const color = f >= beats.choice ? red : i ? "#777" : white;
        rect(0.08 + i * 0.44, 0.54, 0.4, 0.093, color, 0.004 * px);
        block(x, 0.586, 0.06, 0.065, color, {
          x: 0.28 + i * 0.44,
          width: 0.36,
        });
      }
      break;
    }
    case "scan": {
      const q = ease(f / beats.scan),
        r = 0.45 - 0.14 * q;
      for (const d of [r, r * 0.84, r * 0.45])
        circle(0.5, 0.46, d, "#e322335c", 1, 0.002);
      rect(0, 0.46, 1, 0.001, "#e3223377");
      rect(0.5, 0, 0.001, 1, "#e3223377");
      rect(0.15, 0.28 + 0.36 * unit(f / beats.scan), 0.7, 0.0015, red);
      tag(Math.floor(q * 100) + "%", 0.805);
      block(text, 0.46, 0.25, 0.21, f >= beats.scan ? red : white, {
        width: 0.72,
      });
      break;
    }
    case "score": {
      const rows = [...history, c];
      while (rows.length > 1 && rows[0].scene !== "score") rows.shift();
      rows.forEach((row, i) => {
        const y = 0.48 + (i - (rows.length - 1) / 2) * 0.14;
        block(
          row.text.toUpperCase(),
          y,
          0.108,
          0.093,
          row === c ? white : "#aca8aa",
          { left: true },
        );
        rect(
          0.07,
          y + 0.065,
          row === c ? 0.86 * pop : 0.86,
          0.002,
          row === c ? red : "#ffffff26",
        );
      });
      break;
    }
    case "glitch": {
      const jitter = f < 0.24 ? Math.sin(t * 153) * (1 - f / 0.24) * 0.026 : 0;
      if (jitter)
        for (const [sign, color] of [
          [1, "#00cccc"],
          [-1, red],
        ])
          block(text, 0.47, 0.5, 0.21, color, { x: 0.5 + jitter * sign });
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, (h * i) / 6, w, h / 6 + 1);
        ctx.clip();
        block(text, 0.47, 0.5, 0.21, white, {
          x: 0.5 + jitter * Math.sin(i * 2),
          build: !p.textOnly && wordsCount > 3,
        });
        ctx.restore();
      }
      break;
    }
    case "type":
      block(text, 0.47, 0.54, 0.098, white, { kind: "mono", typed: true });
      break;
    case "editorial":
      block(text, 0.475, 0.52, 0.134, white, { kind: "serif", build: true });
      break;
    case "file":
    case "build":
      block(text, 0.46, 0.56, mode === "file" ? 0.19 : 0.208, white, {
        build: true,
        left: mode === "file" || c.align !== "center",
      });
      break;
    case "paper":
    case "red":
    case "wipe":
      block(text, 0.47, 0.58, 0.24, fg, {
        build: true,
        accent: mode === "red" ? white : red,
      });
      if (f < 0.24)
        rect(
          -0.28 + 1.3 * ease(f / 0.24),
          0,
          0.25,
          1,
          mode === "red" ? ink : red,
        );
      break;
    default: {
      const question = /^(yes|no)[. !]*$/i.test(text) && prev?.includes("?");
      if (question) block(prev, 0.285, 0.23, 0.11);
      block(
        text,
        question ? 0.575 : 0.465,
        0.34,
        0.34,
        c.redWords?.length && (p.textOnly || wordsCount <= 3) ? red : white,
        { zoom: 0.8 + 0.2 * pop, build: !p.textOnly && wordsCount > 3 },
      );
    }
  }
  ctx.restore();
  return { fit: smallest / (c.size || 100) };
}
