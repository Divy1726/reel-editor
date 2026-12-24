// Canvas draw-spec generator for the open-world 2D places library.
//
// Pure and deterministic: placeDrawSpec(place, t, options) turns the layered
// frame from places.js#placeFrame into a flat list of canvas ops
// (rect / roundRect / circle / ellipse / line / path / text) in the M2D
// look — thick ink outlines, flat colour, offset cel shadow, paper grain.
// drawPlace(ctx, …) executes those ops on any Canvas2D-like context.
// No DOM is touched at import time; the spec alone is enough for tests,
// thumbnails, or a Pixi/Remotion adapter to replay.

import { placeFrame, getPlace, STAGE } from './places.js';

export { placeFrame, getPlace };

const hash01 = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
};

/**
 * Build the draw spec for one frame.
 *   placeDrawSpec('night-bazaar', 2.0, { timeOfDay:'night', weather:'clear',
 *                                        scrollX:400, width:1080, height:1920 })
 * Stage coordinates (1000x1000) are scaled to width/height; the stage is
 * centred vertically when height > width (vertical reel canvas).
 * Returns { placeId, t, timeOfDay, weather, width, height, scale, frame, ops }.
 */
export function placeDrawSpec(placeOrId, t = 0, options = {}) {
  const width = options.width ?? 1080;
  const height = options.height ?? 1920;
  const frame = placeFrame(placeOrId, t, options);
  const scale = Math.min(width, height) / STAGE.width;
  const ox = (width - STAGE.width * scale) / 2;
  const oy = (height - STAGE.height * scale) / 2;
  const X = (v) => Math.round((ox + v * scale) * 100) / 100;
  const Y = (v) => Math.round((oy + v * scale) * 100) / 100;
  const S = (v) => Math.round(v * scale * 100) / 100;
  const ink = frame.palette.ink;
  const lineWidth = Math.max(2, S(options.outline ?? 7));
  const ops = [];
  const push = (op) => ops.push(op);

  // Full-bleed backdrop first so letterbox areas are never plain.
  push({ op: 'rect', x: 0, y: 0, w: width, h: height, fill: frame.palette.sky, kind: 'canvas-backdrop' });

  for (const el of frame.drawList) {
    const x = X(el.x), y = Y(el.y), w = S(el.w), h = S(el.h);
    const base = { kind: el.kind, layer: el.layer, elementId: el.id };
    // Cel shadow: offset dark copy under mid/foreground shapes.
    if ((el.layer === 'mg' || el.layer === 'fg') && el.shape !== 'band' && el.shape !== 'streak') {
      push({ ...base, op: 'ellipse', x: x + w / 2, y: y + h - S(6), rx: w * 0.42, ry: Math.max(3, S(14)),
             fill: frame.palette.shadow, kind: `${el.kind}-cel-shadow` });
    }
    switch (el.shape) {
      case 'band':
        push({ ...base, op: 'rect', x, y, w, h, fill: el.fill, alpha: el.alpha });
        break;
      case 'ellipse':
        push({ ...base, op: 'ellipse', x: x + w / 2, y: y + h / 2, rx: w / 2, ry: h / 2, fill: el.fill, alpha: el.alpha });
        break;
      case 'circle':
        push({ ...base, op: 'circle', x: x + w / 2, y: y + h / 2, r: Math.min(w, h) / 2,
               fill: el.fill, stroke: ink, lineWidth });
        break;
      case 'cloud': // overlapping puffs
        for (let i = 0; i < 4; i++) {
          push({ ...base, op: 'circle', x: x + w * (0.2 + i * 0.2), y: y + h * (0.55 - (i % 2) * 0.18),
                 r: Math.min(w, h) * (0.24 + hash01(`${el.id}:${i}`) * 0.1),
                 fill: el.fill, alpha: el.alpha ?? 0.85 });
        }
        break;
      case 'plant': { // stem + leaf blobs + a few flower dots
        push({ ...base, op: 'line', x1: x + w / 2, y1: y + h, x2: x + w / 2, y2: y + h * 0.35,
               stroke: ink, lineWidth });
        for (let i = 0; i < 5; i++) {
          push({ ...base, op: 'circle',
                 x: x + w * (0.22 + hash01(`${el.id}:lx${i}`) * 0.56),
                 y: y + h * (0.12 + hash01(`${el.id}:ly${i}`) * 0.4),
                 r: Math.min(w, h) * (0.16 + hash01(`${el.id}:lr${i}`) * 0.12),
                 fill: el.fill, stroke: ink, lineWidth: lineWidth * 0.7 });
        }
        break;
      }
      case 'lamp': // post + glowing head
        push({ ...base, op: 'line', x1: x + w / 2, y1: y + h, x2: x + w / 2, y2: y + h * 0.25,
               stroke: ink, lineWidth });
        push({ ...base, op: 'circle', x: x + w / 2, y: y + h * 0.18, r: Math.max(6, w * 0.32),
               fill: frame.palette.glow, stroke: ink, lineWidth: lineWidth * 0.7 });
        if (frame.timeOfDay !== 'day') {
          push({ ...base, op: 'circle', x: x + w / 2, y: y + h * 0.18, r: Math.max(14, w * 0.85),
                 fill: 'rgba(255,217,138,0.25)', kind: `${el.kind}-halo` });
        }
        break;
      case 'dome': // arched top on a block (shikhara / dome / minaret / turret)
        push({ ...base, op: 'path', fill: el.fill, stroke: ink, lineWidth,
               points: [[x, y + h], [x, y + h * 0.45],
                        [x + w * 0.5, y], [x + w, y + h * 0.45], [x + w, y + h]] });
        push({ ...base, op: 'line', x1: x + w / 2, y1: y, x2: x + w / 2, y2: y - S(26),
               stroke: ink, lineWidth: lineWidth * 0.7 });
        break;
      case 'arch':
        push({ ...base, op: 'path', fill: el.fill, stroke: ink, lineWidth,
               points: [[x, y + h], [x, y + h * 0.3], [x + w * 0.5, y],
                        [x + w, y + h * 0.3], [x + w, y + h]] });
        push({ ...base, op: 'path', fill: frame.palette.shadow, stroke: ink, lineWidth: lineWidth * 0.6,
               points: [[x + w * 0.28, y + h], [x + w * 0.28, y + h * 0.42],
                        [x + w * 0.5, y + h * 0.22], [x + w * 0.72, y + h * 0.42], [x + w * 0.72, y + h]] });
        break;
      case 'triangle': // roof / hill / dune / awning
        push({ ...base, op: 'path', fill: el.fill, stroke: ink, lineWidth,
               points: [[x, y + h], [x + w * 0.5, y], [x + w, y + h]] });
        break;
      case 'wave': // water / pool / river band with scalloped top edge
        push({ ...base, op: 'rect', x, y: y + h * 0.25, w, h: h * 0.75, fill: el.fill, alpha: el.alpha });
        for (let i = 0; i < Math.max(2, Math.floor(w / S(90))); i++) {
          push({ ...base, op: 'ellipse', x: x + S(45) + i * S(90), y: y + h * 0.28,
                 rx: S(45), ry: Math.max(3, h * 0.14), fill: el.fill, alpha: el.alpha });
        }
        break;
      case 'line': // railing / wire / pillar / queue rope
        push({ ...base, op: 'line', x1: x, y1: y + h * 0.3, x2: x + w, y2: y + h * 0.3,
               stroke: ink, lineWidth });
        for (let i = 0; i <= 4; i++) {
          push({ ...base, op: 'line', x1: x + (w / 4) * i, y1: y + h * 0.3,
                 x2: x + (w / 4) * i, y2: y + h, stroke: ink, lineWidth: lineWidth * 0.6 });
        }
        break;
      case 'streak': // rain / speed line
        push({ ...base, op: 'line', x1: x, y1: y, x2: x - S(8), y2: y + h,
               stroke: el.fill, lineWidth: Math.max(1.5, S(3)), alpha: el.alpha });
        break;
      case 'leaf':
        push({ ...base, op: 'ellipse', x, y, rx: Math.max(3, S(9)), ry: Math.max(2, S(5)),
               fill: frame.palette.foliage, alpha: el.alpha ?? 0.8, rotate: hash01(el.id) * Math.PI });
        break;
      case 'furniture': // body + legs / seat split
        push({ ...base, op: 'roundRect', x, y, w, h: h * 0.72, r: S(14),
               fill: el.fill, stroke: ink, lineWidth });
        push({ ...base, op: 'line', x1: x + w * 0.12, y1: y + h * 0.72, x2: x + w * 0.12, y2: y + h,
               stroke: ink, lineWidth: lineWidth * 0.8 });
        push({ ...base, op: 'line', x1: x + w * 0.88, y1: y + h * 0.72, x2: x + w * 0.88, y2: y + h,
               stroke: ink, lineWidth: lineWidth * 0.8 });
        break;
      default: { // block / rect: building, window, sign, board, poster…
        push({ ...base, op: 'roundRect', x, y, w, h, r: S(10), fill: el.fill, stroke: ink, lineWidth });
        if (/window|glass|facade|shopfront|building|skyline|house|block|tower/.test(el.kind)) {
          const cols = Math.max(1, Math.floor(w / S(86)));
          const rows = Math.max(1, Math.floor(h / S(96)));
          for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
            const lit = hash01(`${el.id}:win${cx}:${cy}`) > (frame.timeOfDay === 'day' ? 0.75 : 0.35);
            push({ ...base, op: 'rect', kind: `${el.kind}-window-pane`,
                   x: x + S(16) + cx * S(86), y: y + S(18) + cy * S(96), w: S(52), h: S(62),
                   fill: lit ? frame.palette.glow : frame.palette.paper, stroke: ink,
                   lineWidth: lineWidth * 0.45 });
          }
        }
        if (el.label) {
          push({ ...base, op: 'text', text: el.label, x: x + w / 2, y: y + h / 2,
                 font: `700 ${Math.max(13, Math.min(S(44), w / Math.max(4, el.label.length * 0.62)))}px sans-serif`,
                 fill: frame.palette.paper, stroke: ink, align: 'center', baseline: 'middle' });
        }
      }
    }
  }

  // Paper grain: deterministic speckle over the whole canvas (M2D texture).
  const grain = options.grain ?? 260;
  for (let i = 0; i < grain; i++) {
    push({ op: 'circle', kind: 'paper-grain',
           x: hash01(`${frame.placeId}:grain:${i}:x`) * width,
           y: hash01(`${frame.placeId}:grain:${i}:y`) * height,
           r: 0.8 + hash01(`${frame.placeId}:grain:${i}:r`) * 1.6,
           fill: frame.palette.ink, alpha: 0.05 });
  }

  return { placeId: frame.placeId, t, timeOfDay: frame.timeOfDay, weather: frame.weather,
           width, height, scale, frame, ops };
}

/** Replay a draw spec (or build one) onto a Canvas2D-like context. */
export function drawPlace(ctx, placeOrId, t = 0, options = {}) {
  const spec = placeOrId && Array.isArray(placeOrId.ops)
    ? placeOrId : placeDrawSpec(placeOrId, t, options);
  for (const op of spec.ops) {
    ctx.save();
    if (op.alpha != null) ctx.globalAlpha = op.alpha;
    if (op.fill) ctx.fillStyle = op.fill;
    if (op.stroke) ctx.strokeStyle = op.stroke;
    if (op.lineWidth) ctx.lineWidth = op.lineWidth;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (op.op) {
      case 'rect':
        if (op.fill) ctx.fillRect(op.x, op.y, op.w, op.h);
        if (op.stroke) ctx.strokeRect(op.x, op.y, op.w, op.h);
        break;
      case 'roundRect':
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(op.x, op.y, op.w, op.h, op.r ?? 8);
        else ctx.rect(op.x, op.y, op.w, op.h);
        if (op.fill) ctx.fill();
        if (op.stroke) ctx.stroke();
        break;
      case 'circle':
        ctx.beginPath(); ctx.arc(op.x, op.y, op.r, 0, Math.PI * 2);
        if (op.fill) ctx.fill();
        if (op.stroke) ctx.stroke();
        break;
      case 'ellipse':
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(op.x, op.y, op.rx, op.ry, op.rotate ?? 0, 0, Math.PI * 2);
        else ctx.arc(op.x, op.y, Math.max(op.rx, op.ry), 0, Math.PI * 2);
        if (op.fill) ctx.fill();
        if (op.stroke) ctx.stroke();
        break;
      case 'line':
        ctx.beginPath(); ctx.moveTo(op.x1, op.y1); ctx.lineTo(op.x2, op.y2); ctx.stroke();
        break;
      case 'path':
        ctx.beginPath();
        op.points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
        if (op.fill) ctx.fill();
        if (op.stroke) ctx.stroke();
        break;
      case 'text':
        ctx.font = op.font; ctx.textAlign = op.align ?? 'center';
        ctx.textBaseline = op.baseline ?? 'middle';
        if (op.stroke) { ctx.lineWidth = 3; ctx.strokeText(op.text, op.x, op.y); }
        if (op.fill) ctx.fillText(op.text, op.x, op.y);
        break;
      default: break;
    }
    ctx.restore();
  }
  return spec;
}

export const renderPlace = drawPlace;
export default placeDrawSpec;
