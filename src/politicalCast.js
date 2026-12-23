import { designs, costumes } from "./portraitCatalog.js";
import { portraitDesign } from "./portraitDesign.js";
export const collection = "Global Political Characters";
export const tailoring = {
  ...costumes,
  "navy-red": ["Navy suit · red tie", "#172b49", "#c31c32"],
  "navy-blue": ["Navy suit · blue tie", "#172b49", "#3762a5"],
  "black-red": ["Black suit · red tie", "#17191d", "#bb2036"],
  "red-cap": ["Navy suit · red cap", "#172b49", "#c31c32", "cap"],
  "white-polo": ["White polo", "#f3f1eb", "#bdd1e0", "polo"],
  "dark-coat": ["Dark overcoat", "#202533", "#973343", "coat"],
  "slate-ice": ["Charcoal suit · sky tie", "#232e40", "#9bb5d1"],
  "black-navy": ["Black suit · navy tie", "#17191d", "#283c60"],
  "navy-wine": ["Navy suit · burgundy tie", "#172d4a", "#79223c"],
  "zip-jacket": ["Zip jacket", "#273039", "#97a1af", "zip"],
  "black-coat": ["Black overcoat", "#171920", "#6782a5", "coat"],
  "white-shirt": ["White dress shirt", "#f4f4f0", "#d7d7cc", "shirt"],
};
export const politicalCast = [
  {
    id: "rf-putin",
    name: "Vladimir Putin",
    country: "Russia",
    portrait: "receding",
    style: "fade",
    hair: "#908574",
    skin: "#e6b39b",
    design: {
      jaw: -16,
      cheeks: 12,
      age: 69,
      height: 8,
      frame: -18,
      expression: 76,
      bounce: 0,
    },
    looks: [
      "slate-ice",
      "black-navy",
      "navy-wine",
      "zip-jacket",
      "black-coat",
      "white-shirt",
    ],
    notes: "High temples, hooded eyes and a tapered jaw.",
  },
  {
    id: "rf-trump",
    name: "Donald Trump",
    country: "United States",
    portrait: "sweep",
    style: "swept",
    hair: "#d7b376",
    skin: "#e3a07b",
    design: {
      jaw: 23,
      cheeks: 25,
      age: 77,
      height: 12,
      frame: 36,
      expression: 86,
      bounce: 46,
    },
    looks: [
      "navy-red",
      "navy-blue",
      "black-red",
      "red-cap",
      "white-polo",
      "dark-coat",
    ],
    notes: "Swept hair, wide lower face and defined brows.",
  },
  ...designs.map(({ sculpt, ...c }) => ({
    ...c,
    notes: [sculpt.hair, sculpt.beard, sculpt.frames]
      .filter((v) => v !== "none")
      .join(" · "),
  })),
].map((c) => ({
  ...c,
  collection,
  shirt: "#f7f5f1",
  jacket: tailoring[c.looks[0]][1],
  stubble: false,
  thumbnail: "/cast/" + c.id + ".webp",
  rig: "ReelForge procedural 3D",
  performance: "Gaze, eyelids, mood, speech shapes, body and hand actions",
  source: "Original procedural geometry based on user-supplied reference art",
  license: "No third-party meshes or textures. No likeness rights granted.",
}));
export const portraitFor = (p) => politicalCast.find((c) => c.portrait === p);
export function suitFor(c, look = {}) {
  const def = portraitFor(c.portrait);
  const key = def.looks.includes(look.signature)
    ? look.signature
    : def.looks[0];
  const [, cloth, tie, kind = "suit"] = tailoring[key];
  return {
    ...c,
    signature: key,
    cut: kind,
    jacket: look.color || (key === def.looks[0] ? c.jacket : cloth),
    shirt: kind === "open" ? tie : c.shirt,
    pants:
      portraitDesign[c.portrait].body.pants ||
      (["kurta", "nehru", "shawl", "thobe", "bisht"].includes(kind)
        ? "#f2eee7"
        : kind === "robe"
          ? cloth
          : ["crew", "field"].includes(kind)
            ? "#31352c"
            : ["polo", "shirt", "zip"].includes(kind)
              ? "#202636"
              : look.color || cloth),
    trim: look.accent || tie,
  };
}
