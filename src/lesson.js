// Explicit lines in the silent brief control the display. Ordinary dialogue
// mentioning a wave, a map or a swing must not trigger a lesson.
export function lessonFor(brief, index) {
  const pattern =
    /^\s*Diagram(?:\s+(\d+))?\s*:\s*(pendulum|wave|map)\s*(?:\|\s*(.+))?$/gim;
  let fallback;
  for (const [, line, type, topics] of (brief || "").matchAll(pattern)) {
    const kind = type.toLowerCase(),
      labels = (topics || "")
        .split(/\s*->\s*/)
        .filter(Boolean)
        .slice(0, 5)
        .map((x) => x.trim().slice(0, 32));
    if (kind === "map" && labels.length < 2) continue;
    if (line && +line === index + 1) return { kind, labels };
    if (!line) fallback = { kind, labels };
  }
  return fallback;
}
export function drawLesson(c, lesson, t, u) {
  const { kind, labels } = lesson;
  c.fillStyle = "#071b2b";
  c.fillRect(0, 0, 640, 440);
  c.fillStyle = "#49f6ed";
  c.font = "bold 38px Arial";
  c.fillText(
    kind === "map"
      ? "CONCEPT MAP"
      : kind === "wave"
        ? "TRAVELLING WAVE"
        : "PENDULUM",
    32,
    58,
  );
  c.save();
  c.translate(320, 242);
  c.lineWidth = 4;
  const line = (x, y, a, b, color) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.strokeStyle = color;
    c.stroke();
  };
  const dot = (x, y, r, color) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const mint = "#49f6ed",
    amber = "#ff9148",
    dim = "#294b65";
  if (kind === "map") {
    const step = 292 / (labels.length - 1);
    const active = Math.min(labels.length - 1, Math.floor(u * labels.length));
    c.font = "bold 30px Arial";
    c.textBaseline = "middle";
    labels.forEach((label, i) => {
      const y = i * step - 133;
      if (i) line(-247, y - step, -247, y, i <= active ? mint : dim);
      dot(-247, y, 13, i === active ? amber : i < active ? mint : dim);
      c.fillStyle = i === active ? "white" : i < active ? mint : "#8cabc0";
      c.fillText(label, -205, y, 463);
    });
  } else if (kind === "wave") {
    for (let x = -260; x <= 260; x += 52) line(x, -128, x, 128, dim);
    line(-280, 0, 280, 0, dim);
    const at = (x) => -99 * Math.sin((x * Math.PI) / 142 - t * 3.1);
    for (let x = -280; x < 280; x += 4) line(x, at(x), x + 4, at(x + 4), mint);
    dot(0, at(0), 13, amber);
  } else {
    const a = 0.55 * Math.cos(Math.sqrt(9.81 / 1.5) * t),
      x = 255 * Math.sin(a),
      y = 255 * Math.cos(a) - 133;
    line(0, -133, 0, 122, dim);
    line(-120, -133, 120, -133, dim);
    line(0, -133, x, y, mint);
    dot(0, -133, 9, "white");
    dot(x, y, 25, amber);
  }
  c.restore();
}
