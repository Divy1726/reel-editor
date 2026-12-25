// Only fabric swatches from the authored card. Never recolor the entire SVG:
// the props, skin and even eyes may share colors with the garments.
const swatches = {
  joey: ["3b2e29 4a3a32", "261c18 33261f", "31517d 3a5c8a", "223a5c 2c4a72"],
  rachel: ["faf6ec fffdf6", "efe7d6 e6dcc6", "26355c", "1a2745 1c2947"],
  monica: ["c1272d", "8f1d22", "2c3e63 3a5280", "223354 31476e"],
  dekisugi: ["b9ecd9", "7fd3b4", "1f6f78", "17545c"],
  shizuka: ["ff8fb2 ffa9c2", "ef6f97"],
  nobita: ["ffd21f", "f0b90b", "274b9f", "1d3a7d"],
  shinchan: ["ed1c24", "b80f18 c8101a", "ffe135", "e8b90e"],
  nene: ["ff8fb2 ffd93b ffe45c", "e8a90e", "ff6fa5", "d94f83"],
  "ai-chan": ["ff9ec7 ff7eb6", "e56aa0"],
  peter: ["fdfdf8 f2f5f5", "dfe8ec", "66713c", "5d6836"],
  brian: [],
  lois: ["1f8a80", "14665e", "d3b98c", "b39a68"],
  "johnny-bravo": ["191920 23232c", "33333f 2c2c38", "url(#jeans)", "174a86"],
  mitzi: ["url(#dress)", "3d0a5c 48106e"],
  popeye: ["15181d", "232830", "1673c8", "0f5da6"],
  olive: ["e01e2b", "a8121f 6e0812", "17181c", "23252b 2c2e35"],
  "mean-man": ["14161a", "1e2127", "1d6fbc 175a9e", "0f4a86"],
};
const tint = (color, factor) =>
  "#" +
  color
    .slice(1)
    .match(/../g)
    .map((x) =>
      Math.round(parseInt(x, 16) * factor)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
export function fabricKey(c) {
  if (!c.outfit || (c.outfit === "original" && !c.fabricOverride)) return c.id;
  return [c.id, c.outfit, c.jacket, c.shirt, c.trim, c.pants].join(":");
}

export function fitCardOutfit(root, layers, c, neck, hip, shoulder) {
  if (fabricKey(c) === c.id) return;
  const color = (v, d) => (/^#[a-f0-9]{6}$/i.test(v) ? v : d);
  const main = color(c.jacket, "#355476"),
    inner = color(c.shirt, "#fff6ed"),
    accent = color(c.trim, "#f6cb66"),
    bottom = color(c.pants, "#28374a");
  const style = c.outfit;
  const doc = root.ownerDocument;
  function add(parent, tag, attrs) {
    const el = doc.createElementNS(root.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.appendChild(el);
    return el;
  }
  // Generate seams in card coordinates. SVG clips them to each original
  // garment path, so a raised sleeve cannot paint over a hand or face.
  const defs = add(root, "defs", {});
  const fabric = add(defs, "pattern", {
    id: "rfFabric",
    width: 600,
    height: 900,
    patternUnits: "userSpaceOnUse",
  });
  add(fabric, "rect", { width: 600, height: 900, fill: main });
  const x = c.id === "shizuka" ? 320 : c.id === "shinchan" ? 314 : 300;
  const y = c.id === "brian" ? 464 : neck;
  const width = Math.max(40, shoulder),
    height = Math.max(85, hip - y);
  const group = add(fabric, "g", {
    transform:
      "translate(" +
      x +
      " " +
      y +
      ") scale(" +
      width / 100 +
      " " +
      height / 200 +
      ")",
    "stroke-linejoin": "round",
  });
  const path = (d, fill, stroke = "#211d26", weight = 3) =>
    add(group, "path", {
      d,
      fill,
      stroke,
      "stroke-width": weight,
      "vector-effect": "non-scaling-stroke",
    });
  if (
    [
      "tee",
      "jersey",
      "track",
      "gym",
      "knit",
      "flannel",
      "sleep",
      "lounge",
      "club",
      "tropical",
      "festive",
    ].includes(style)
  ) {
    for (let j = 18; j < 350; j += 36) {
      if (
        style === "tropical" ||
        style === "festive" ||
        style === "sleep" ||
        style === "club"
      ) {
        for (let i = -190 + (j % 72); i < 210; i += 65) {
          const flower = add(group, "g", {
            transform: "translate(" + i + " " + j + ")",
            opacity: 0.75,
          });
          if (style === "tropical")
            for (let a = 0; a < 360; a += 72)
              add(flower, "ellipse", {
                rx: 4,
                ry: 7,
                cy: -6,
                fill: inner,
                transform: "rotate(" + a + ")",
              });
          add(flower, "circle", { r: style === "sleep" ? 3 : 5, fill: accent });
        }
      } else {
        path(
          "M-240 " + j + "q240 14 480 0",
          "none",
          inner,
          style === "tee" ? 11 : 4,
        ).setAttribute("opacity", style === "tee" ? 1 : 0.45);
      }
    }
    if (style === "flannel")
      for (let i = -210; i <= 210; i += 32)
        path("M" + i + " 0v360", "none", accent, 6).setAttribute(
          "opacity",
          0.5,
        );
  }
  if (
    [
      "formal",
      "tux",
      "blazer",
      "denim",
      "varsity",
      "biker",
      "lab",
      "snow",
      "trail",
      "rain",
      "hoodie",
    ].includes(style)
  ) {
    const suit = ["formal", "tux", "blazer", "lab"].includes(style);
    path(suit ? "M-45 0H45L0 119Z" : "M-21 0H21L14 260H-14Z", inner);
    for (const side of [-1, 1]) {
      const flip = "scale(" + side + " 1)";
      if (suit)
        path("M42 6L65 40L42 44L57 58L0 120Z", tint(main, 0.83)).setAttribute(
          "transform",
          flip,
        );
      if (!suit && style !== "hoodie")
        path(
          "M34 78h43v36l-22 10-21-10ZM34 78l21 13 22-13",
          main,
          accent,
          2,
        ).setAttribute("transform", flip);
      if (style === "hoodie")
        path("M32 31l4 55", "none", accent, 3).setAttribute("transform", flip);
    }
    if (style === "formal")
      path("M-11 24H11L5 37L11 89L0 106L-11 89L-5 37Z", accent);
    if (style === "tux") path("M-22 25L22 44V25L-22 44Z", accent);
  } else if (
    ["polo", "linen", "shirt", "everyday", "scrubs", "apron"].includes(style)
  ) {
    path("M-52 7L0 34L52 7L33 63L0 34L-33 63Z", inner);
    path("M0 35V200", "none", tint(main, 0.7), 2);
    for (let j = 58; j < 200; j += 34)
      add(group, "circle", { cy: j, r: 3, fill: accent });
  }
  const paints = [
    "url(#rfFabric)",
    tint(main, 0.74),
    bottom,
    tint(bottom, 0.76),
  ];
  const map = new Map();
  swatches[c.id].forEach((keys, i) =>
    keys.split(" ").forEach((k) => map.set(k, paints[i])),
  );
  for (const [kind, nodes] of layers) {
    if (kind === "h") continue;
    for (const node of nodes)
      for (const n of [node, ...node.querySelectorAll("[fill]")]) {
        const fill = n.getAttribute("fill")?.toLowerCase().replace(/^#/, "");
        if (map.has(fill)) n.setAttribute("fill", map.get(fill));
      }
  }
  if (c.id === "olive") {
    for (const seam of root.children[231].querySelectorAll(
      '[stroke="#e01e2b"]',
    ))
      seam.setAttribute("stroke", main);
  }
  if (c.id === "joey" && ["formal", "tux", "blazer"].includes(style)) {
    root.children[1855].setAttribute("fill", "url(#rfFabric)");
    root.children[1856].setAttribute("fill", inner);
  }
  // The dog has one continuous head and torso. Copy only below the collar.
  if (c.id === "brian") {
    const clip = add(defs, "clipPath", { id: "rfCollar" });
    add(clip, "rect", { x: 0, y: 464, width: 600, height: 240, rx: 12 });
    const body = root.children[269];
    const wrapper = doc.createElementNS(root.namespaceURI, "g");
    body.replaceWith(wrapper);
    wrapper.appendChild(body);
    const shirt = body.cloneNode(true);
    shirt.setAttribute("fill", "url(#rfFabric)");
    shirt.setAttribute("clip-path", "url(#rfCollar)");
    wrapper.appendChild(shirt);
    for (const [, nodes] of layers)
      if (nodes.includes(body)) nodes[nodes.indexOf(body)] = wrapper;
    root.children[270].setAttribute("opacity", "0.24");
    root.children[271].setAttribute("opacity", "0.08");
  }
}
