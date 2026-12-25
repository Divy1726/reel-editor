// DROP-IN PATCH for reel-editor-latest/src/rig/m2d/poses.js (+ engine.js notes).
// NOT applied: show generators were being edited live during stress test;
// parent to apply/merge. Fixes measured failures: phone-ear gap 58px,
// coffee rim-to-mouth 160px, prop always over fingers, 4 props only.
//
// ENGINE CHANGES REQUIRED (engine.js):
// 1. Apply PROPS[prop].offset when placing prop part (today only rotation read).
// 2. Anchor-solve: if pose.contact, hand target = anchorWorld(contact.anchor)
//    + contact.offset, converted back to arm units from shoulder. This makes
//    phone/coffee correct for EVERY character incl. Brian muzzle / Olive neck.
// 3. propBack z64 + fingerWrap z68 (fingers over prop front); propL for 2-hand.
// 4. sit: hipsY from seat anchor; hug: hands to partner anchors.

export const HANDS_ADD = {
  'book-grip':    { curl: [0.55, 0.6, 0.65, 0.7], thumb: 0.25, spread: 0.35 },
  'neck-grip':    { curl: [0.8, 0.85, 0.9, 0.9], thumb: 0.5, spread: 0.2 },
  'bow-grip':     { curl: [0.6, 0.5, 0.7, 0.8], thumb: 0.4, spread: 0.3 },
  'handle-grip':  { curl: [0.9, 0.95, 0.95, 0.95], thumb: 0.75, spread: 0.05 },
  'stem-grip':    { curl: [0.45, 0.5, 0.85, 0.9], thumb: 0.35, spread: 0.25 },
  'can-squeeze':  { curl: [0.7, 0.75, 0.8, 0.85], thumb: 0.6, spread: 0.3 },
  'squeeze-sides':{ curl: [0.5, 0.55, 0.6, 0.65], thumb: 0.3, spread: 0.55 },
  'paw-wrap':     { curl: [0.65, 0.65, 0.65, 0.65], thumb: 0.65, spread: 0.15 },
  'strap-hold':   { curl: [0.85, 0.9, 0.9, 0.9], thumb: 0.5, spread: 0.1 },
};

export const PROPS_V2 = Object.freeze({
  phone:    { handShape: 'phone-grip', size: [78, 150], offset: { x: 0, y: -40 }, rotation: -0.14, screen: true, contact: { anchor: 'earR', point: 'speaker', dx: 18, dy: -6 } },
  coffee:   { handShape: 'cup-grip', size: [76, 68], offset: { x: 6, y: -26 }, rotation: 0.3, screen: false, contact: { anchor: 'mouth', point: 'rim', dx: 52, dy: 18 } },
  laptop:   { handShape: 'open', size: [170, 120], offset: { x: 0, y: 10 }, rotation: 0, screen: true },
  map:      { handShape: 'phone-grip-2', size: [150, 110], offset: { x: 0, y: -10 }, rotation: 0.08, screen: true, hands: 2 },
  book:     { handShape: 'book-grip', size: [150, 190], offset: { x: 0, y: -30 }, rotation: -0.2, hands: 2 },
  violin:   { handShape: 'neck-grip', size: [210, 86], offset: { x: -60, y: -20 }, rotation: -0.35, hands: 2, contact: { anchor: 'chin', point: 'chinRest', dx: -70, dy: 6 }, extra: 'bow' },
  bow:      { handShape: 'bow-grip', size: [230, 14], offset: { x: 40, y: -10 }, rotation: 0.5 },
  sandwich: { handShape: 'squeeze-sides', size: [112, 106], offset: { x: 0, y: -34 }, rotation: 0.1, contact: { anchor: 'mouth', point: 'corner', dx: 46, dy: 8 } },
  spatula:  { handShape: 'handle-grip', size: [44, 150], offset: { x: 0, y: -70 }, rotation: 0.4 },
  handbag:  { handShape: 'strap-hold', size: [120, 104], offset: { x: 10, y: 60 }, rotation: 0.05 },
  rabbit:   { handShape: 'squeeze-sides', size: [130, 170], offset: { x: 0, y: -40 }, rotation: 0, hands: 2, contact: { anchor: 'chest', point: 'body', dx: 0, dy: 30 } },
  martini:  { handShape: 'stem-grip', size: [104, 120], offset: { x: 0, y: -56 }, rotation: 0.24, contact: { anchor: 'mouth', point: 'rim', dx: 48, dy: 14 } },
  spinach:  { handShape: 'can-squeeze', size: [84, 104], offset: { x: 0, y: -40 }, rotation: 0, hands: 2 },
  comb:     { handShape: 'handle-grip', size: [90, 26], offset: { x: 0, y: -16 }, rotation: -0.3, contact: { anchor: 'hairFront', point: 'teeth', dx: 30, dy: -40 } },
});

// Poses with contact solving (hand targets are fallbacks; engine overrides
// from anchors when available). P = existing pose factory in poses.js.
export const POSES_ADD = (P) => ({
  'phone-call':   P({ handR: { x: 0.12, y: -0.6 }, handShapeR: 'phone-grip', headTilt: 0.1, prop: 'phone', contact: { hand: 'R', anchor: 'earR' } }),
  'coffee-sip':   P({ handR: { x: 0.05, y: -0.32 }, handShapeR: 'cup-grip', headTilt: -0.12, prop: 'coffee', contact: { hand: 'R', anchor: 'mouth' } }),
  'martini-sip':  P({ handR: { x: 0.08, y: -0.3 }, handShapeR: 'stem-grip', headTilt: -0.1, prop: 'martini', contact: { hand: 'R', anchor: 'mouth' } }),
  'sandwich-bite':P({ handR: { x: 0.02, y: -0.3 }, handShapeR: 'squeeze-sides', prop: 'sandwich', contact: { hand: 'R', anchor: 'mouth' } }),
  'book-read':    P({ handL: { x: -0.34, y: 0.18 }, handR: { x: 0.34, y: 0.18 }, handShapeL: 'book-grip', handShapeR: 'book-grip', headY: 14, prop: 'book', propHands: 2 }),
  'violin-play':  P({ handL: { x: -0.55, y: -0.42 }, handR: { x: 0.62, y: -0.28 }, handShapeL: 'neck-grip', handShapeR: 'bow-grip', headTilt: 0.16, prop: 'violin', propHands: 2, contact: { hand: 'L', anchor: 'chin' } }),
  'spatula-flip': P({ handR: { x: 0.55, y: 0.25 }, handShapeR: 'handle-grip', prop: 'spatula' }),
  'handbag-carry':P({ handR: { x: 0.42, y: 0.62 }, handShapeR: 'strap-hold', prop: 'handbag' }),
  'rabbit-hug':   P({ handL: { x: -0.3, y: 0.22 }, handR: { x: 0.3, y: 0.22 }, handShapeL: 'squeeze-sides', handShapeR: 'squeeze-sides', torsoLean: 0.06, prop: 'rabbit', propHands: 2 }),
  'spinach-squeeze': P({ handL: { x: -0.24, y: 0.3 }, handR: { x: 0.24, y: 0.3 }, handShapeL: 'can-squeeze', handShapeR: 'can-squeeze', prop: 'spinach', propHands: 2 }),
  'spinach-pour': P({ handL: { x: -0.1, y: -0.55 }, handR: { x: 0.18, y: -0.5 }, handShapeL: 'can-squeeze', handShapeR: 'can-squeeze', headTilt: -0.22, prop: 'spinach', propHands: 2, contact: { hand: 'R', anchor: 'mouth' } }),
  flex:           P({ handL: { x: -0.72, y: -0.55 }, handR: { x: 0.72, y: -0.55 }, handShapeL: 'fist', handShapeR: 'fist', torsoLean: -0.06 }),
  'cry-rub-eyes': P({ handL: { x: -0.28, y: -0.52 }, handR: { x: 0.28, y: -0.52 }, handShapeL: 'fist', handShapeR: 'fist', headY: 16, torsoLean: 0.14 }),
  'scold-wag':    P({ handL: { x: -0.4, y: 0.55 }, handR: { x: 0.55, y: -0.35 }, handShapeL: 'fist', handShapeR: 'point', torsoLean: 0.14, headTilt: 0.06 }),
  'hair-toss':    P({ handR: { x: 0.62, y: -0.62 }, handShapeR: 'open', headTilt: -0.14 }),
  'glasses-push': P({ handR: { x: 0.1, y: -0.48 }, handShapeR: 'point', headY: 6, contact: { hand: 'R', anchor: 'noseBridge' } }),
  'comb-slick':   P({ handR: { x: 0.4, y: -0.85 }, handShapeR: 'handle-grip', prop: 'comb', contact: { hand: 'R', anchor: 'hairFront' } }),
  'hug-contact':  P({ handL: { x: -0.7, y: -0.05 }, handR: { x: 0.7, y: -0.05 }, handShapeL: 'open', handShapeR: 'open', torsoLean: 0.12, contact: { hand: 'both', anchor: 'partnerBack' } }),
});
