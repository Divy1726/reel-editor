// Pure-2D turnaround sheets — front / three-quarter / side / back draw
// data for ANY character params, plus continuous head/body view
// interpolation for turns. Auto-wired: pass whatever params a character
// has ({id,name,style,skin,hair,jacket,shirt,stubble,glasses,beard,
// portrait,build,...}); missing fields get defaults, unknown fields pass
// through in palette/params. No registration, no per-character code.
//
// Core cast: big-head absurd proportions. Adult/political (portrait or
// adult flag): real-person proportions — head ~1/7 of height, adult
// shoulder/hip widths, face structure kept; never childish.
import { clamp, smooth, familyOf, hash01 } from "./locomotion.js";

export const VIEWS = Object.freeze(["front", "threeQuarter", "side", "back"]);
const VIEW_YAW = Object.freeze({ front: 0, threeQuarter: 38, side: 90, back: 180 });

/** Normalise any character params into the full param set the sheet needs. */
export function characterParams(c = {}) {
  const family = familyOf({}, c);
  const adult = family === "adult";
  return {
    id: c.id || c.name || "new-character",
    name: c.name || c.id || "New Character",
    family,
    style: c.style || (adult ? "swept" : "curly"),
    skin: c.skin || "#c07a4e", hair: c.hair || "#241a1c",
    jacket: c.jacket || "#3151ac", shirt: c.shirt || "#fff0ca",
    stubble: !!c.stubble, beard: !!c.beard, glasses: !!c.glasses,
    braid: !!c.braid || c.style === "braid", dupatta: !!c.dupatta,
    skirt: !!c.skirt, build: clamp(c.build ?? 0.5), // 0 slim .. 1 broad
    // Proportions (fractions of total height): core = big head, short legs;
    // adult = real-person ratios.
    headRatio: adult ? 0.145 : 0.30,
    legRatio: adult ? 0.47 : 0.34,
    shoulderW: (adult ? 0.30 : 0.34) * (0.85 + 0.3 * clamp(c.build ?? 0.5)),
    hipW: adult ? 0.20 : 0.24,
    // Identity micro-variation so a brand-new character still looks like
    // themselves from every angle (deterministic from id).
    eyeSize: (adult ? 0.055 : 0.085) * (0.9 + 0.2 * hash01(c.id || c.name)),
    noseLen: (adult ? 0.05 : 0.035) * (0.85 + 0.3 * hash01((c.id || "") + ":nose")),
    raw: c,
  };
}

/**
 * Draw spec for one view at a given yaw (degrees, 0 front, ±90 side,
 * 180 back). Continuous in yaw: eye spacing/visibility, nose offset, ear,
 * hair silhouette and shoulder width all interpolate geometrically, so a
 * turn is just yaw(t) — no view popping.
 */
export function viewAt(c, yawDeg = 0) {
  const p = c.headRatio ? c : characterParams(c);
  const yaw = ((yawDeg + 180) % 360 + 360) % 360 - 180;
  const rad = yaw * Math.PI / 180;
  const facing = Math.cos(rad);              // 1 front .. -1 back
  const profile = Math.abs(Math.sin(rad));   // 1 at side view
  const dir = Math.sign(Math.sin(rad)) || 1;
  const headW = p.headRatio * 0.82 * (1 - 0.16 * profile);
  return {
    yaw, family: p.family, params: p,
    head: {
      w: headW, h: p.headRatio,
      // Eyes: spacing compresses with cos(yaw); far eye hides past ~70°.
      eyeSpacing: headW * 0.42 * Math.abs(facing),
      eyeX: dir * headW * 0.30 * profile,   // pair shifts toward profile side
      eyeVisible: [Math.abs(yaw) < 115, Math.abs(yaw) < 72],
      eyeScale: [1, clamp(1.15 - Math.abs(yaw) / 90)], // far eye foreshortens
      pupilLook: dir * profile,             // pupils lead the turn
      noseX: dir * (headW * 0.5 * profile + p.noseLen * profile),
      noseVisible: facing > -0.2,
      mouthW: headW * 0.34 * (0.35 + 0.65 * Math.abs(facing)),
      mouthX: dir * headW * 0.28 * profile,
      earVisible: profile > 0.35 && Math.abs(yaw) < 150,
      earX: -dir * headW * 0.42 * profile,
      // Hair mass grows toward the back; face features switch off there.
      hairCoverage: 0.45 + 0.55 * clamp(-facing),
      stubble: p.stubble && facing > 0.1,
      beard: p.beard && facing > -0.1,
      glasses: p.glasses && facing > 0.05,
      glassesBridge: p.glasses ? headW * 0.42 * Math.abs(facing) : 0,
      braidSide: p.braid ? (Math.abs(yaw) > 60 ? dir : 0.6) : 0,
    },
    body: {
      shoulderW: p.shoulderW * (0.45 + 0.55 * Math.abs(facing)),
      hipW: p.hipW * (0.55 + 0.45 * Math.abs(facing)),
      torsoTwist: dir * profile * 0.5,
      armX: [-(p.shoulderW / 2) * (0.45 + 0.55 * Math.abs(facing)),
              (p.shoulderW / 2) * (0.45 + 0.55 * Math.abs(facing))],
      armVisible: [Math.abs(yaw) < 140, Math.abs(yaw) > 40 || Math.abs(yaw) < 140],
      chestVisible: facing > 0, backVisible: facing < 0,
      jacketOpen: facing > 0.3, // shirt panel only reads from the front
      dupattaDrape: p.dupatta ? (facing > 0 ? "front" : "back") : null,
      skirtFlare: p.skirt ? 0.16 + 0.05 * profile : 0,
      legRatio: p.legRatio,
    },
    palette: { skin: p.skin, hair: p.hair, jacket: p.jacket, shirt: p.shirt },
  };
}

/** The four-view model sheet (front, 3/4, side, back) for any character. */
export function turnaroundSheet(c) {
  const p = characterParams(c);
  const sheet = { id: p.id, name: p.name, family: p.family, params: p, views: {} };
  for (const v of VIEWS) sheet.views[v] = viewAt(p, VIEW_YAW[v]);
  return sheet;
}

/**
 * Animated turn: head leads, body follows with lag, feet shuffle last —
 * the classic 2D turn order. t seconds into a turn of `dur` seconds from
 * yaw `from` to yaw `to`. Returns interpolated head/body view specs.
 */
export function turnAt(c, from, to, t, dur = 0.55) {
  const p = characterParams(c);
  const u = clamp(t / Math.max(0.05, dur));
  // Shortest angular path.
  let delta = ((to - from + 180) % 360 + 360) % 360 - 180;
  const headU = smooth(u / 0.62);                    // head arrives first
  const bodyU = smooth((u - 0.18) / 0.7);            // torso follows
  const feetU = smooth((u - 0.42) / 0.58);           // feet shuffle last
  const overshoot = Math.sin(clamp(u) * Math.PI) * 4 * (p.family === "adult" ? 0.28 : 1);
  const headYaw = from + delta * headU + Math.sign(delta) * overshoot * (1 - headU);
  const bodyYaw = from + delta * bodyU;
  return {
    headYaw, bodyYaw, feetYaw: from + delta * feetU,
    head: viewAt(p, headYaw).head,
    body: viewAt(p, bodyYaw).body,
    palette: { skin: p.skin, hair: p.hair, jacket: p.jacket, shirt: p.shirt },
    // Mid-turn squash (core only): the flip-through-profile squash.
    squash: Math.sin(u * Math.PI) * 0.10 * (p.family === "adult" ? 0.28 : 1),
    done: u >= 1,
  };
}
