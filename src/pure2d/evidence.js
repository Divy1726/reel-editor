// Pure-2D evidence inserts — phone text thread / map / photo draw-specs
// for the canvas renderer. The spec is renderer-agnostic primitives in
// normalised 0..1 frame coordinates with EXACT text (verbatim, wrapped
// only, never truncated or paraphrased) and layout, so what the script
// says the screenshot shows is what the audience reads. Reveal timing is
// deterministic in t: typing dots, message stagger, annotation draw-on.
//
// ctx / shot.evidence: { kind: "phoneText"|"map"|"photo", title,
//   messages: [{from: "me"|"them", text, time, ticks}], highlight,
//   pins: [{x,y,label}], route: [{x,y}], distance, caption, stamp,
//   image: {src, w, h}, zoom: {x,y,scale} }
import { clamp, smooth } from "./locomotion.js";

export const EVIDENCE_KINDS = Object.freeze(["phoneText", "map", "photo"]);
export function evidenceKind(s, ctx = {}) {
  const kind = ctx.kind || s.evidence?.kind || s.insert;
  if (EVIDENCE_KINDS.includes(kind)) return kind;
  const text = [s.gesture, s.note, s.action].filter(Boolean).join(" ");
  if (/map|location|pin/i.test(text)) return "map";
  if (/photo|picture|screenshot of (?:her|him|them)/i.test(text)) return "photo";
  return "phoneText";
}

/** Word-wrap exact text to a character budget per line (no truncation). */
export function wrapText(text, maxChars) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    if (line && (line + " " + w).length > maxChars) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
    while (line.length > maxChars) { lines.push(line.slice(0, maxChars)); line = line.slice(maxChars); }
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}

const prim = (type, props) => ({ type, ...props });

function phoneTextSpec(ev, t, dur) {
  const messages = ev.messages?.length ? ev.messages
    : [{ from: "them", text: ev.text || "", time: ev.time || "" }];
  const prims = [
    prim("roundRect", { x: 0.08, y: 0.04, w: 0.84, h: 0.92, r: 0.06, fill: "#101216", stroke: "#2c2f36" }),
    prim("roundRect", { x: 0.11, y: 0.07, w: 0.78, h: 0.86, r: 0.04, fill: "#0b141a" }),
    prim("text", { x: 0.5, y: 0.125, text: ev.title || "Chat", size: 0.032, align: "center", fill: "#e9edef", weight: 600 }),
    prim("line", { x1: 0.11, y1: 0.155, x2: 0.89, y2: 0.155, stroke: "#1f2c34" }),
  ];
  // Reveal: each message lands staggered; incoming ones get typing dots.
  const step = Math.min(0.55, (dur * 0.7) / Math.max(1, messages.length));
  let y = 0.185;
  const laid = [];
  messages.forEach((m, i) => {
    const appearAt = 0.25 + i * step;
    const lines = wrapText(m.text, 26);
    const bw = clamp(0.18 + Math.max(...lines.map((l) => l.length)) * 0.016, 0.2, 0.62);
    const bh = 0.035 + lines.length * 0.034 + (m.time ? 0.026 : 0);
    const mine = m.from === "me";
    const bx = mine ? 0.86 - bw : 0.14;
    const shown = t >= appearAt;
    const pop = smooth((t - appearAt) / 0.16);
    if (!mine && t >= appearAt - 0.45 && t < appearAt) {
      prims.push(prim("typing", { x: 0.17, y: y + 0.02, dots: 3,
        phase: (t * 2.4) % 1, fill: "#8696a0" }));
    }
    if (shown) {
      prims.push(prim("roundRect", { x: bx, y, w: bw, h: bh, r: 0.025,
        fill: mine ? "#005c4b" : "#1f2c34", scale: 0.85 + 0.15 * pop, alpha: pop }));
      lines.forEach((ln, li) => prims.push(prim("text", {
        x: bx + 0.025, y: y + 0.042 + li * 0.034, text: ln, size: 0.03,
        align: "left", fill: "#e9edef", alpha: pop,
        highlight: ev.highlight && ln.includes(ev.highlight) ? ev.highlight : null,
      })));
      if (m.time) prims.push(prim("text", {
        x: bx + bw - 0.02, y: y + bh - 0.012, text: m.time, size: 0.02,
        align: "right", fill: "#8696a0", alpha: pop,
        ticks: mine ? (m.ticks ?? "read") : null,
      }));
    }
    laid.push({ from: m.from, text: m.text, lines, x: bx, y, w: bw, h: bh, appearAt, shown });
    y += bh + 0.022;
  });
  // Scroll so the newest shown message stays in frame.
  const overflow = Math.max(0, y - 0.9);
  const scrollY = overflow * smooth((t - 0.25) / Math.max(0.3, dur - 0.5));
  return { prims, messages: laid, scrollY };
}

function mapSpec(ev, t, dur) {
  const pins = ev.pins?.length ? ev.pins : [{ x: 0.35, y: 0.6, label: "Home" },
    { x: 0.68, y: 0.34, label: ev.title || "There" }];
  const route = ev.route?.length ? ev.route
    : [{ x: pins[0].x, y: pins[0].y }, { x: 0.5, y: 0.52 }, { x: pins[1].x, y: pins[1].y }];
  const draw = smooth((t - 0.3) / Math.max(0.4, dur * 0.55)); // route draws on
  const prims = [
    prim("roundRect", { x: 0.06, y: 0.06, w: 0.88, h: 0.88, r: 0.05, fill: "#e8e3d5", stroke: "#c9c2ae" }),
    // Street grid (deterministic decorative blocks).
    ...[0.22, 0.42, 0.62, 0.8].map((gx) =>
      prim("line", { x1: gx, y1: 0.06, x2: gx - 0.05, y2: 0.94, stroke: "#ffffff", width: 0.018 })),
    ...[0.28, 0.5, 0.72].map((gy) =>
      prim("line", { x1: 0.06, y1: gy, x2: 0.94, y2: gy - 0.04, stroke: "#ffffff", width: 0.018 })),
    prim("polyline", { points: route, stroke: "#1a73e8", width: 0.012, drawProgress: draw }),
  ];
  pins.forEach((p, i) => {
    const drop = smooth((t - 0.2 - i * 0.35) / 0.3);
    prims.push(prim("pin", { x: p.x, y: p.y - (1 - drop) * 0.12, label: p.label || "",
      fill: i === pins.length - 1 ? "#d93025" : "#5f6368", alpha: drop, bounce: Math.sin(drop * Math.PI) * 0.02 }));
    if (p.label) prims.push(prim("text", { x: p.x, y: p.y + 0.055, text: p.label,
      size: 0.028, align: "center", fill: "#202124", weight: 600, alpha: drop }));
  });
  if (ev.distance) prims.push(prim("chip", { x: 0.5, y: 0.885, text: ev.distance,
    fill: "#202124", textFill: "#ffffff", size: 0.03, alpha: smooth((t - dur * 0.6) / 0.3) }));
  return { prims, pins, route, drawProgress: draw };
}

function photoSpec(ev, t, dur) {
  const u = clamp(t / dur);
  const zoom = ev.zoom || { x: 0.5, y: 0.45, scale: 1.6 };
  // Ken Burns: slow push toward the evidence region.
  const scale = 1 + (zoom.scale - 1) * smooth(u);
  const cx = 0.5 + (zoom.x - 0.5) * smooth(u), cy = 0.47 + (zoom.y - 0.47) * smooth(u);
  const circle = smooth((t - dur * 0.45) / 0.5); // red marker draws on
  const prims = [
    prim("roundRect", { x: 0.07, y: 0.05, w: 0.86, h: 0.9, r: 0.03, fill: "#ffffff", stroke: "#d8d8d8" }),
    prim("image", { x: 0.1, y: 0.08, w: 0.8, h: 0.72, src: ev.image?.src || null,
      crop: { cx, cy, scale }, placeholder: ev.image?.src ? null : (ev.caption || "photo") }),
  ];
  if (circle > 0) prims.push(prim("ellipse", {
    x: 0.1 + zoom.x * 0.8, y: 0.08 + zoom.y * 0.72, rx: 0.14, ry: 0.11,
    stroke: "#e02424", width: 0.008, drawProgress: circle, rot: -0.12 }));
  if (ev.stamp) prims.push(prim("text", { x: 0.87, y: 0.765, text: ev.stamp,
    size: 0.026, align: "right", fill: "#f5c542", font: "monospace" }));
  if (ev.caption) prims.push(prim("text", { x: 0.5, y: 0.885, text: ev.caption,
    size: 0.032, align: "center", fill: "#202124", weight: 600 }));
  return { prims, crop: { cx, cy, scale }, circleProgress: circle };
}

/**
 * Build the insert spec at shot time t. Returns {kind, prims, ...layout}
 * where prims are draw primitives in order (painter's algorithm).
 */
export function evidenceInsert(s, t, ctx = {}) {
  const ev = { ...(s.evidence || {}), ...ctx };
  const kind = evidenceKind(s, ctx);
  const dur = Math.max(0.4, (s.end - s.start) || 2);
  const body = kind === "map" ? mapSpec(ev, t, dur)
    : kind === "photo" ? photoSpec(ev, t, dur) : phoneTextSpec(ev, t, dur);
  return {
    kind, ...body,
    // Insert entrance: scale/rotate settle, same for every kind.
    entrance: { scale: 0.92 + 0.08 * smooth(t / 0.28),
                rot: (1 - smooth(t / 0.28)) * -0.03, alpha: smooth(t / 0.18) },
  };
}
