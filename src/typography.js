import { pageBreaks } from "./phraseTiming.js";
import { clamp } from "./model";
import { cache } from "./media";

const unit = (v) => clamp(v, 0, 1);
export const face = (c) =>
  (c.font === "Inter Variable"
    ? 800
    : c.font === "Oswald"
      ? 600
      : c.font === "Arial"
        ? 700
        : 400) +
  " " +
  c.size +
  'px "' +
  c.font +
  '",sans-serif';
const wordsOf = (c) => c.text.trim().split(/\s+/);
function onset(c, i, n) {
  return (
    c.start +
    (c.end - c.start) *
      Math.min(
        0.97,
        (c.wordStarts?.length === n ? c.wordStarts[i] : i / n) /
          Math.max(1, c.speed),
      )
  );
}
function rowsFor(ctx, c, w, t) {
  const words = wordsOf(c);
  let lo = c.bodyIndex || 0,
    hi = words.length;
  if (c.paced && ["Phrases", "Voice build"].includes(c.anim)) {
    const starts = [...words.map((_, i) => onset(c, i, words.length)), c.end];
    for (const end of pageBreaks(
      words,
      starts,
      c.anim === "Phrases" ? c.phraseWords || 6 : 8,
      lo,
    )) {
      if (end === words.length || t < starts[end]) {
        hi = end;
        break;
      }
      lo = end;
    }
  } else if (c.anim === "Phrases") {
    const maxWords = c.phraseWords || 5;
    for (let i = 0; i < words.length; i++) {
      if (i - lo + 1 >= maxWords || (/[.!?,]$/.test(words[i]) && i - lo >= 2)) {
        if (i + 1 < words.length && onset(c, i + 1, words.length) <= t + 0.01)
          lo = i + 1;
        else {
          hi = i + 1;
          break;
        }
      }
    }
  }
  const rows = [];
  ctx.font = face(c);
  const max = w * (1 - c.x / 100 - 0.065);
  let cursor = 0;
  for (const line of c.text.split("\n")) {
    let row;
    for (let word of line.trim().split(/\s+/).filter(Boolean)) {
      const index = cursor++;
      if (c.logoReveal && index === 0 && /^typ$/i.test(word) && c.hasBrand)
        continue;
      if (index < lo || index >= hi) continue;
      const raw = word;
      if (c.upper) word = word.toUpperCase();
      const boosted = c.focusBoost > 1 && c.redWords?.includes(index);
      const size = boosted ? c.size * c.focusBoost : c.size;
      const renderClip = boosted ? { ...c, size } : c;
      ctx.font = face(renderClip);
      if (
        !row ||
        row.clip.size !== size ||
        ctx.measureText(row.text + " " + word).width > max
      ) {
        row = {
          text: "",
          words: [],
          clip: renderClip,
          at: onset(c, index, words.length),
        };
        rows.push(row);
      }
      const prefix = row.text ? row.text + " " : "";
      const x = ctx.measureText(prefix).width;
      row.text = prefix + word;
      row.width = ctx.measureText(row.text).width;
      row.words.push({
        index,
        raw,
        word,
        x,
        right: row.width,
        at: onset(c, index, words.length),
      });
    }
  }
  const caps = words.some(
    (word) => /\p{Lu}{2}/u.test(word) && word === word.toUpperCase(),
  );
  for (const row of rows) {
    ctx.font = face(row.clip);
    row.cap = ctx.measureText("H").actualBoundingBoxAscent || c.size * 0.75;
    row.step =
      row.clip.size * c.spacing * (c.font === "Bebas Neue" ? 0.86 : 1.12);
    const last = row === rows.at(-1);
    for (const token of row.words) {
      token.accent =
        c.redWords != null
          ? c.redWords.includes(token.index)
          : c.punch
            ? caps
              ? /\p{Lu}{2}/u.test(token.raw) &&
                token.raw === token.raw.toUpperCase()
              : last
            : c.highlight && last;
      token.line =
        c.underline &&
        (c.lineWords != null
          ? c.lineWords.includes(token.index)
          : c.underlineAll || token.accent);
    }
  }
  return rows;
}
export function layout(ctx, p, c, w, h, t) {
  const group =
    c.group == null
      ? [c]
      : p.clips
          .filter((x) => x.track === "text" && x.group === c.group)
          .sort((a, b) => a.start - b.start);
  const first = group[0];
  const rows = group.flatMap((x) =>
    rowsFor(ctx, p.logo && x.logoReveal ? { ...x, hasBrand: true } : x, w, t),
  );
  if (!rows.length) return null;
  const logo = p.logo && (first.logoReveal || first.soloLogo);
  const brand = logo && cache.get(p.logo)?.el;
  const logoH = brand
    ? Math.min(h * 0.25, (w * 0.5 * brand.height) / brand.width)
    : 0;
  const header =
    (first.stamp ? Math.min(w, h) * 0.067 : 0) + (logoH ? logoH + 25 : 0);
  let height = header;
  for (const row of rows) {
    row.y = height + row.cap;
    height += Math.max(
      row.step,
      row.cap + row.clip.size * 0.19 + (row.clip.underline ? 24 : 0),
    );
  }
  const banded = first.band && first.band !== "None" && !header;
  if (banded) {
    // Center the visible phrase, including descenders and stroke. Keep the
    // baseline spacing between rows, but discard the title layout's tail pad.
    let top = Infinity,
      bottom = -Infinity;
    for (const row of rows) {
      ctx.font = face(row.clip);
      const metrics = ctx.measureText(row.text);
      const stroke = (row.clip.outline || 0) / 2;
      row.ascent = metrics.actualBoundingBoxAscent + stroke;
      row.descent = metrics.actualBoundingBoxDescent + stroke;
      if (row.words.some((word) => word.line))
        row.descent = Math.max(
          row.descent,
          28,
          metrics.actualBoundingBoxDescent + 11,
        );
      top = Math.min(top, row.y - row.ascent);
      bottom = Math.max(bottom, row.y + row.descent);
    }
    for (const row of rows) row.y -= top;
    height = Math.max(1, bottom - top);
  } else {
    height = Math.max(
      height,
      rows.at(-1).y + rows.at(-1).clip.size * 0.23 + 30,
    );
  }
  const width = Math.max(
    ...rows.map((row) => row.width),
    first.stamp ? w * 0.28 : 0,
    brand ? w * 0.5 : 0,
  );
  const fit = Math.min(1, (w * 0.94) / width, (h * 0.88) / height);
  const bw = width * fit,
    bh = height * fit;
  let left =
    first.align === "center"
      ? (w - bw) / 2
      : first.align === "right"
        ? w * (1 - first.x / 100) - bw
        : (w * first.x) / 100;
  let top = (h * first.y) / 100 - (first.topAnchor ? 0 : bh / 2);
  left = clamp(left, 0, w - bw);
  top = clamp(top, 0, h - bh);
  const x = clamp(left + ((first.dx || 0) * w) / 100, 0, w - bw);
  // Move the text with the band when it reaches a canvas edge.
  const bandH =
    first.band && first.band !== "None"
      ? Math.min(
          h,
          Math.max((h * (first.bandHeight ?? 9)) / 100, bh + w * 0.035 * 0.55),
        )
      : bh;
  const inset = (bandH - bh) / 2;
  const y = clamp(top + ((first.dy || 0) * h) / 100, inset, h - bh - inset);
  for (const row of rows)
    row.x =
      first.align === "center"
        ? (width - row.width) / 2
        : first.align === "right"
          ? width - row.width
          : 0;
  const boxes = new Map();
  for (const line of group) {
    const matching = rows.filter((row) => row.clip.id === line.id);
    if (!matching.length) continue;
    const x0 = Math.min(...matching.map((row) => row.x)),
      y0 = matching[0].y - (matching[0].ascent ?? matching[0].cap);
    const lineWidth =
      fit * (Math.max(...matching.map((row) => row.x + row.width)) - x0);
    const tail = matching.at(-1);
    const lineHeight =
      fit *
      (tail.y -
        y0 +
        (tail.descent ??
          Math.max(tail.clip.size * 0.23, tail.clip.underline ? 30 : 0)));
    const originX = x + x0 * fit,
      originY = y + y0 * fit;
    const finalX = clamp(
      originX + ((line.lineX || 0) * w) / 100,
      0,
      w - lineWidth,
    );
    const finalY = clamp(
      originY + ((line.lineY || 0) * h) / 100,
      0,
      h - lineHeight,
    );
    boxes.set(line.id, {
      left: originX,
      top: originY,
      x: finalX,
      y: finalY,
      bw: lineWidth,
      bh: lineHeight,
    });
    for (const row of matching) {
      row.x += (finalX - originX) / fit;
      row.y += (finalY - originY) / fit;
    }
  }
  return {
    x,
    y,
    bw,
    bh,
    bandH,
    left,
    top,
    fit,
    width,
    rows,
    first,
    logoH,
    header,
    boxes,
  };
}
let scratch;
function band(ctx, c, w, h, b) {
  const mode = c.band;
  if (!mode || mode === "None") return;
  const full = c.bandFull !== false,
    pad = w * 0.035;
  const bandH = b.bandH;
  const top = clamp(b.y + (b.bh - bandH) / 2, 0, h - bandH);
  const x = full ? 0 : Math.max(0, b.x - pad),
    width = full ? w : Math.min(w - x, b.bw + 2 * pad);
  const opacity = (c.bandOpacity ?? 75) / 100;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, top, width, bandH, full ? 0 : bandH * 0.2);
  ctx.clip();
  if (mode === "Frosted") {
    scratch ??= document.createElement("canvas");
    const s = 0.35,
      blur = (c.blur ?? 24) * s,
      p = Math.ceil(blur * 2);
    scratch.width = Math.ceil(width * s) + 2 * p;
    scratch.height = Math.ceil(bandH * s) + 2 * p;
    const f = scratch.getContext("2d");
    f.filter = "blur(" + blur + "px) brightness(" + (1 - opacity * 0.5) + ")";
    f.drawImage(ctx.canvas, p - x * s, p - top * s, w * s, h * s);
    f.filter = "none";
    const mask = f.createLinearGradient(0, p, 0, p + bandH * s);
    const feather = Math.min(0.4, 40 / bandH);
    mask.addColorStop(0, "transparent");
    mask.addColorStop(feather, "black");
    mask.addColorStop(1 - feather, "black");
    mask.addColorStop(1, "transparent");
    f.globalCompositeOperation = "destination-in";
    f.fillStyle = mask;
    f.fillRect(0, 0, scratch.width, scratch.height);
    ctx.drawImage(scratch, p, p, width * s, bandH * s, x, top, width, bandH);
  } else {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = c.bandColor || "#000000";
    if (mode === "Gradient") {
      const g = ctx.createLinearGradient(0, top, 0, top + bandH);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.5, c.bandColor || "#000000");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
    }
    ctx.fillRect(x, top, width, bandH);
    if (mode === "Accent") {
      ctx.fillStyle = c.accent;
      ctx.fillRect(x, top + bandH - 6, width, 6);
    }
  }
  ctx.restore();
}
const logos = new WeakMap();
function imageFor(p) {
  const source = cache.get(p.logo)?.el;
  if (!source || !p.removeBlack) return source;
  if (logos.has(source)) return logos.get(source);
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const g = canvas.getContext("2d");
  g.drawImage(source, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height),
    a = data.data;
  for (let i = 0; i < a.length; i += 4) {
    const max = Math.max(a[i], a[i + 1], a[i + 2]);
    a[i + 3] = (a[i + 3] * max) / 255;
    if (max) for (let j = 0; j < 3; j++) a[i + j] = (255 * a[i + j]) / max;
  }
  g.putImageData(data, 0, 0);
  logos.set(source, canvas);
  return canvas;
}
function logo(ctx, p, x, y, width, height, u, center = false) {
  const im = imageFor(p);
  if (!im) return;
  // The supplied square icon includes a black margin. Fit the visible logotype.
  const [sx, sy, sw, sh] =
    p.logo === "typ-brand" ? [0.17, 0.207, 0.655, 0.57] : [0, 0, 1, 1];
  const iw = im.width * sw,
    ih = im.height * sh;
  const s = Math.min(width / iw, height / ih) * (0.91 + 0.09 * u);
  ctx.save();
  ctx.globalAlpha = u;
  ctx.drawImage(
    im,
    im.width * sx,
    im.height * sy,
    iw,
    ih,
    x - (center ? (iw * s) / 2 : 0),
    y - (center ? (ih * s) / 2 : 0),
    iw * s,
    ih * s,
  );
  ctx.restore();
}
// All coordinates share the preview/export design grid, including drag handles.
const parts = {
  heading: [86, 165, 606, 50],
  ios: [86, 250, 455, 176],
  android: [86, 451, 910, 212],
  stores: [86, 708, 635, 96],
  logo: [86, 1120, 300, 342],
};
const centeredParts = {
  logo: [325, 210, 430, 390],
  heading: [90, 710, 900, 60],
  ios: [90, 830, 900, 156],
  android: [90, 1014, 900, 172],
  stores: [223, 1300, 634, 96],
};
export function partBox(c, w, h, key = c.part || "android") {
  const s = Math.min(w / 1080, h / 1560);
  if (c.centerBrand) {
    if (c.soloLogo) key = "logo";
    const [x, y, width, height] = centeredParts[key] || centeredParts.logo;
    const left = w / 2 + (x - 540) * s,
      top = h / 2 + (y - 780) * s;
    const pos = c.positions?.[key];
    const bw = width * s,
      bh = height * s;
    return {
      x: clamp(left + ((pos?.dx || 0) * w) / 100, 0, w - bw),
      y: clamp(top + ((pos?.dy || 0) * h) / 100, 0, h - bh),
      bw,
      bh,
      left,
      top,
      s,
    };
  }
  const [x, y, width, height] = parts[key];
  const pos = c.positions?.[key];
  const bw = c.soloLogo ? w * 0.5 : width * s,
    bh = c.soloLogo ? Math.min(h * 0.48, w * 0.5) : height * s;
  const left = c.soloLogo ? (w - bw) / 2 : (w - 1080 * s) / 2 + x * s;
  const top = c.soloLogo ? (h - bh) / 2 : (h - 1560 * s) / 2 + y * s;
  return {
    x: clamp(left + ((pos?.dx || 0) * w) / 100, 0, w - bw),
    y: clamp(top + ((pos?.dy || 0) * h) / 100, 0, h - bh),
    bw,
    bh,
    left,
    top,
    s,
  };
}
function centeredLogo(ctx, p, c, w, h, t) {
  const b = partBox(c, w, h, "logo");
  const scale = c.logoScale || 1;
  logo(
    ctx,
    p,
    b.x + b.bw / 2,
    b.y + b.bh / 2,
    b.bw * scale,
    b.bh * scale,
    unit((t - (c.brandAt ?? c.start)) / 0.22),
    true,
  );
}
function slate(ctx, p, c, w, h, t) {
  if (c.centerBrand) centeredLogo(ctx, p, c, w, h, t);
  const text = wordsOf(c);
  const available = text.findIndex((w) => /^available$/i.test(w));
  const branded =
    p.sceneAsset &&
    available > 0 &&
    /^t\.?\s*y\.?\s*p\.?\s+discover what you miss[.!]?$/i.test(
      text.slice(0, available).join(" "),
    );
  const intro = branded
    ? Math.min(0.72, c.wordStarts?.[available] ?? available / text.length)
    : 0;
  const from = c.start + (c.end - c.start) * intro;
  // A single spoken [outro] may contain the logo, tagline and CTA. Keep
  // the tagline visible while it is spoken, just as with separate cues.
  if (c.centerBrand && t < from) {
    const b = partBox(c, w, h, "heading");
    const first = text.findIndex((w) => /^discover$/i.test(w));
    ctx.save();
    ctx.translate(b.x + b.bw / 2, b.y);
    ctx.scale(b.s, b.s);
    ctx.textAlign = "center";
    ctx.font = '400 122px "Anton"';
    for (const [i, label] of ["DISCOVER", "WHAT YOU", "MISS."].entries()) {
      const j = first + [0, 1, 3][i];
      const age =
        t -
        c.start -
        (c.wordStarts?.[j] ?? j / text.length) * (c.end - c.start);
      ctx.globalAlpha = unit(age * 9);
      ctx.fillStyle = i === 2 ? p.brandColor || "#e00000" : "#fff";
      ctx.fillText(label, 0, 125 + i * 150, 890);
    }
    ctx.restore();
    return;
  }
  if (t < from) {
    const b = partBox(c, w, h, "heading");
    ctx.save();
    ctx.translate(b.left, b.top);
    ctx.scale(b.s, b.s);
    logo(ctx, p, 0, 102, 426, 440, unit((t - c.start) * 4));
    const first = text.findIndex((w) => /^discover$/i.test(w));
    ctx.font = '400 133px "Anton"';
    for (const [i, phrase] of ["DISCOVER", "WHAT YOU", "MISS."].entries()) {
      const j = first + [0, 1, 3][i];
      const u = unit(
        (t -
          c.start -
          (c.wordStarts?.[j] ?? j / text.length) * (c.end - c.start)) *
          7,
      );
      ctx.globalAlpha = u;
      ctx.fillStyle = i === 2 ? p.brandColor || "#e00000" : "#fff";
      ctx.fillText(phrase, 0, 754 + i * 156 + 22 * (1 - u), 880);
    }
    ctx.restore();
    return;
  }
  const u = (t - from) / Math.min(c.end - from, 3.4);
  const cue = (i, def) =>
    c.storeAt?.[i] != null
      ? Math.max(
          0,
          Math.min(
            intro ? 0.55 : 0.78,
            ((c.storeAt[i] - intro) / (1 - intro)) *
              Math.max(1, (c.end - from) / 3.4),
          ),
        )
      : def;
  const ios = cue(0, 0.11),
    android = cue(1, 0.24);
  const red = c.slateColor || p.brandColor || "#e00000";
  function piece(key, at, draw) {
    const b = partBox(c, w, h, key);
    ctx.save();
    const opacity = unit((u - at) * 16);
    ctx.translate(b.x, b.y + (1 - opacity) * 12 * b.s);
    const zoom = key === "logo" ? c.logoScale || 1 : 1;
    ctx.translate((b.bw * (1 - zoom)) / 2, (b.bh * (1 - zoom)) / 2);
    ctx.scale(b.s * zoom, b.s * zoom);
    ctx.globalAlpha = opacity;
    draw(opacity);
    ctx.restore();
  }
  function label(key, text, size, y, color, at) {
    piece(key, at, () => {
      ctx.fillStyle = color;
      ctx.font = "400 " + size + 'px "' + (c.slateFont || "Anton") + '"';
      const width = (c.centerBrand ? centeredParts : parts)[key][2];
      const content = c.labels?.[key] ?? text;
      if (c.centerBrand) {
        ctx.textAlign = "center";
        ctx.fillText(content, width / 2, y, width);
        if (key === "android" && c.underline !== false) {
          const extent = Math.min(width, ctx.measureText(content).width);
          ctx.fillRect(
            (width - extent) / 2,
            y + 22,
            extent * unit((u - android - 0.04) * 10),
            6,
          );
        }
        return;
      }
      ctx.fillText(content, 0, y, width);
      if (key === "android" && c.underline !== false) {
        ctx.fillRect(
          0,
          y + 22,
          Math.min(width, ctx.measureText(c.labels?.[key] ?? text).width) *
            unit((u - android - 0.04) * 10),
          7,
        );
      }
    });
  }
  label("heading", "N O W   A V A I L A B L E   O N", 37, 40, red, 0);
  label("ios", "IOS +", 182, 162, "white", ios);
  label("android", "ANDROID.", 191, 169, red, android);
  piece("stores", Math.max(0.39, android + 0.05), () => {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.fillStyle = "white";
    ctx.font = '400 38px "Anton"';
    for (const [i, name] of ["APP STORE", "GOOGLE PLAY"].entries()) {
      const x = i * 331;
      ctx.strokeRect(x, 0, 302, 96);
      ctx.fillText(name, x + (302 - ctx.measureText(name).width) / 2, 64);
    }
  });
  if (!c.centerBrand)
    piece("logo", Math.max(0.48, android + 0.1), (opacity) =>
      logo(ctx, p, 0, 0, 300, 342, opacity),
    );
}
function paintRow(ctx, row, t, editing) {
  if (editing) t = row.clip.end + 1;
  const c = row.clip,
    anim = c.anim;
  const age = t - (anim === "Phrases" ? c.start : row.at);
  if (age < 0 && anim !== "None" && anim !== "Phrases") return;
  const u = unit(
    (age + 0.025) /
      Math.max(0.02, Math.min(0.29 / c.speed, (c.end - row.at) * 0.55)),
  );
  const k = 1 - (1 - u) ** 3;
  ctx.save();
  ctx.font = face(c);
  ctx.translate(row.x, row.y);
  if (c.shadow) {
    ctx.shadowColor = "#000b";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
  }
  if (anim === "Slide up" || anim === "Phrase") {
    ctx.translate(0, (1 - k) * row.step * (anim === "Phrase" ? 0.12 : 1));
    ctx.globalAlpha = k;
  }
  if (anim === "Fade") ctx.globalAlpha = u;
  if (anim === "Blur" && u < 1) {
    ctx.filter = "blur(" + (1 - u) * 15 + "px)";
    ctx.globalAlpha = k;
  }
  if (anim === "Bounce" || anim === "Impact") {
    const s =
      anim === "Bounce" ? k + Math.sin(u * Math.PI) * 0.23 : 1 + (1 - k) * 0.65;
    ctx.translate(row.width / 2, -row.cap / 2);
    ctx.scale(s, s);
    ctx.translate(-row.width / 2, row.cap / 2);
    ctx.globalAlpha = k;
  }
  if (anim === "Typewriter" || anim === "Wipe") {
    ctx.beginPath();
    ctx.rect(-30, -c.size * 1.3, row.width * k + 30, c.size * 1.8 + 30);
    ctx.clip();
    if (anim === "Typewriter" && u < 1) {
      ctx.fillStyle = c.accent;
      ctx.fillRect(row.width * k - 7, -row.cap, 7, row.cap);
    }
  }
  if (anim === "Glitch" && u < 1) {
    ctx.fillStyle = c.accent;
    ctx.fillText(row.text, Math.sin(age * 170) * 28 * (1 - u), 4);
    ctx.translate(Math.cos(age * 120) * 20 * (1 - u), 0);
  }
  if (c.stampBox) {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 7;
    ctx.strokeRect(-17, -row.cap - 17, row.width + 34, row.cap + 38);
  }
  let start = null;
  for (const [i, q] of row.words.entries()) {
    ctx.save();
    const build = anim === "Voice build";
    // Phrase groups never reveal an emphasized word ahead of its voice cue.
    const trigger =
      build && c.reveal === "phrases" && !q.accent
        ? row.words[Math.floor(i / 3) * 3].at
        : q.at;
    const pop = build
      ? unit((t - trigger + 0.018) / Math.min(0.115, (c.end - trigger) * 0.65))
      : anim === "Word pop"
        ? unit((t - q.at + 0.012) / Math.min(0.105, (c.end - c.start) * 0.055))
        : 1;
    ctx.globalAlpha *= pop;
    if (build && q.accent && pop < 1) {
      const cx = (q.x + q.right) / 2;
      ctx.translate(cx, -row.cap * 0.5);
      ctx.scale(1 + (1 - pop) * 0.12, 1 + (1 - pop) * 0.12);
      ctx.translate(-cx, row.cap * 0.5);
    }
    ctx.fillStyle = (
      anim === "Karaoke"
        ? t >= q.at && t < (row.words[i + 1]?.at ?? c.end)
        : q.accent
    )
      ? c.accent
      : c.color;
    const y = 0.16 * c.size * (1 - pop);
    if (c.outline) {
      ctx.strokeStyle = "black";
      ctx.lineWidth = c.outline;
      ctx.lineJoin = "round";
      ctx.strokeText(q.word, q.x, y);
    }
    ctx.fillText(q.word, q.x, y);
    ctx.restore();
    if (q.line) {
      start ??= q;
      if (!row.words[i + 1]?.line) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = c.accent;
        ctx.fillRect(
          start.x,
          Math.max(22, ctx.measureText(row.text).actualBoundingBoxDescent + 5),
          (q.right - start.x) *
            unit(
              (t -
                (["Word pop", "Voice build"].includes(anim) ? q.at : row.at)) /
                0.25,
            ),
          6,
        );
        ctx.restore();
        start = null;
      }
    }
  }
  ctx.restore();
}
export function title(ctx, p, c, w, h, t, editing) {
  if (c.beforeCut && t < c.cutAt) {
    if (p.hookCaptions === false) return;
    c = {
      ...c.beforeCut,
      text: c.text,
      wordStarts: c.wordStarts,
      start: c.start,
      end: c.end,
    };
  }
  if (c.slate && !c.soloLogo) return slate(ctx, p, c, w, h, t);
  if (c.centerBrand && p.logo) {
    centeredLogo(ctx, p, c, w, h, t);
    if (c.soloLogo) return;
  }
  if (c.soloLogo && p.logo) {
    const b = partBox(c, w, h);
    return logo(
      ctx,
      p,
      b.x + b.bw / 2,
      b.y + b.bh / 2,
      b.bw * (c.logoScale || 1),
      b.bh * (c.logoScale || 1),
      unit((t - c.start) / 0.22),
      true,
    );
  }
  const b = layout(ctx, p, c, w, h, t);
  if (!b) return;
  band(ctx, b.first, w, h, b);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(b.fit, b.fit);
  if (b.first.stamp) {
    ctx.fillStyle = "white";
    ctx.font = "600 " + Math.min(w, h) * 0.043 + 'px "Oswald"';
    ctx.fillText(b.first.stamp, 0, Math.min(w, h) * 0.045);
  }
  if (b.logoH)
    logo(
      ctx,
      p,
      0,
      0,
      w * 0.5 * (c.logoScale || 1),
      b.logoH * (c.logoScale || 1),
      unit((t - b.first.start) / 0.19),
    );
  for (const row of b.rows)
    if (row.clip.start <= t) paintRow(ctx, row, t, editing);
  ctx.restore();
}
