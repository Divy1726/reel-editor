// Color helpers shared by adapters/demo.
export function hexToNumber(hex) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  return parseInt(full, 16);
}
export function hexToRgb(hex) {
  const n = hexToNumber(hex);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function shade(hex, amount) { // amount -1..1 (darken..lighten)
  const { r, g, b } = hexToRgb(hex);
  const f = (v) => Math.round(Math.min(255, Math.max(0, amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)));
  return `#${[f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
