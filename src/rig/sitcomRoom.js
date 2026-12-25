// Paper-set coordinates. A quiet central wall leaves room for the speaker.
export function sitcomRoom({
  theme,
  ctx,
  W,
  rect,
  oval,
  line,
  night,
  home,
  plant,
}) {
  const loft = theme === "loft",
    cafe = !home;
  const ink = "#392735",
    cream = "#ffebc1",
    gold = "#edb969",
    teal = "#337878";
  const wall = cafe ? "#b86247" : loft ? "#927ca8" : "#e6b485";
  rect(-4, -4, W + 8, 685, wall, 0, 0);
  if (cafe) {
    for (let i = 0; i < 23; i++) {
      const y = i * 27;
      line("#71322c55", 2, 0, y, W, y);
      for (let x = (i % 2) * 34; x < W; x += 70)
        line("#71322c55", 2, x, y, x, y + 27);
    }
  } else {
    for (let x = 0; x < W; x += 19) line("#fff5d713", 3, x, 0, x, 482);
    rect(-5, 460, W + 10, 207, loft ? "#765985" : "#cf886b");
    for (let x = 0; x < W; x += 49) line("#47293533", 2, x, 469, x, 658);
    rect(-5, 452, W + 10, 12, cream, 2);
  }
  rect(-5, 649, W + 10, 34, "#653e3b");
  // City window with a deep sill, distant roofs, sash bars and reflections.
  const wx = W - 170;
  rect(wx - 6, 107, 186, 296, "#41293d44", 4, 0);
  rect(wx, 101, 179, 285, cafe ? teal : cream, 4, 4);
  rect(wx + 9, 110, 160, 260, night ? "#313354" : "#90c1c6");
  for (let i = 0; i < 5; i++) {
    const x = wx + 10 + 31 * i,
      y = 230 + Math.sin(i * 5) * 37;
    rect(x, y, 33, 368 - y, night ? "#1d2441" : "#698796", 1, 1);
    for (let k = y + 12; k < 357; k += 23)
      for (const dx of [6, 19])
        rect(x + dx, k, 7, 10, night ? gold : "#acc6c9", 0, 0);
  }
  for (const x of [wx + 48, wx + 119])
    line("#fff6d932", 9, x, 119, x - 37, 200);
  for (const x of [wx + 58, wx + 112]) rect(x, 109, 6, 261, cream, 0, 1);
  rect(wx + 9, 226, 160, 8, cream, 0, 1);
  rect(wx - 9, 379, 194, 14, cafe ? teal : cream, 3);
  if (!loft && !cafe) {
    for (const x of [wx + 1, wx + 146]) {
      rect(x, 91, 33, 305, "#bb6556", 8);
      line("#8d4046", 3, x + 10, 98, x + 17, 380);
      rect(x - 3, 249, 39, 12, gold, 4);
    }
  }
  if (cafe) {
    rect(17, 167, 142, 195, "#884122", 6, 4);
    rect(25, 175, 126, 178, "#244c48", 3);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "italic bold 23px Georgia";
    ctx.fillStyle = cream;
    ctx.fillText("Coffee", 88, 212);
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const y = 235 + 21 * i;
      line(cream, 2, 41, y, 94 + 7 * Math.sin(i), y - 1);
      line(gold, 2, 120, y, 134, y);
    }
    rect(-4, 368, 206, 94, "#704331", 2);
    rect(-6, 359, 218, 13, gold, 4);
    for (let j = 0; j < 3; j++) {
      oval(49 + j * 46, 343, 13, 10, cream);
      rect(17 + j * 46, 333, 32, 25, cream, 6);
      oval(33 + j * 46, 334, 15, 4, "#613524");
    }
  } else {
    // Framed landscape with mountain silhouettes and glazed mat.
    rect(25, 176, 156, 138, "#39273544", 2, 0);
    rect(20, 169, 155, 137, "#754331", 4, 4);
    rect(26, 175, 143, 125, gold, 2);
    rect(31, 180, 133, 115, cream);
    rect(41, 190, 113, 95, "#96b9b7");
    oval(119, 217, 15, 15, "#f5cf79", 0);
    line("#477977", 16, 53, 259, 78, 231, 108, 262, 141, 243);
    rect(42, 260, 111, 24, "#579691", 0, 0);
    line(cream, 2, 65, 270, 104, 270);
  }
  for (const x of cafe ? [69, W * 0.51, W - 52] : [67]) {
    line(ink, 4, x, 0, x, 72);
    oval(x, 101, 18, 21, "#ffe7a2");
    oval(x, 85, 43, 22, loft ? teal : "#793856");
    oval(x, 98, 44, 9, gold);
    oval(x, 98, 25, 5, cream, 0);
  }
  const rust = loft || cafe;
  const dark = rust ? "#8e392c" : "#6c474e",
    main = rust ? "#cc6032" : "#a5666c",
    lit = rust ? "#f39448" : "#ce8c81";
  // Woven rug, inset border and couch contact shadows.
  oval(W / 2, 737, W * 0.61, 84, "#904a39", 3);
  oval(W / 2, 734, W * 0.578, 72, "#dc9856", 2);
  oval(W / 2, 733, W * 0.54, 62, loft ? "#336160" : "#556d75", 2);
  for (let x = 36; x < W - 30; x += 34)
    line("#ffe0a991", 2, x, 750, x + 12, 764, x + 24, 750);
  const L = (W - Math.min(650, W * 0.88)) / 2,
    R = W - L;
  oval(W / 2, 680, (R - L) * 0.55, 31, "#35172955", 0);
  for (const x of [L + 27, R - 55]) {
    rect(x, 641, 27, 44, "#683b30", 6);
    rect(x - 2, 663, 31, 7, gold, 2);
  }
  rect(L + 8, 474, R - L - 16, 181, dark, 34, 4);
  rect(L + 12, 441, R - L - 24, 151, main, 42, 3);
  rect(L + 20, 448, R - L - 40, 135, lit, 37, 2);
  rect(L + 22, 455, R - L - 44, 129, main, 34, 0);
  const n = Math.max(5, Math.floor((R - L) / 64));
  for (let j = 0; j < n; j++) {
    const x = L + 43 + ((R - L - 86) * j) / (n - 1),
      y = 500 + 17 * (j % 2);
    line(dark, 2, x - 13, y - 12, x, y, x + 12, y - 11);
    line(lit, 2, x - 9, y + 13, x, y + 3, x + 10, y + 13);
    oval(x, y, 4, 4, dark, 1);
  }
  rect(L + 13, 589, R - L - 26, 62, dark, 12, 3);
  const span = (R - L - 70) / 3;
  for (let j = 0; j < 3; j++) {
    const x = L + 35 + span * j;
    rect(x, 551, span, 64, main, 17, 3);
    rect(x + 1, 548, span - 2, 42, lit, 14);
    line(cream, 1.6, x + 12, 588, x + span - 12, 588);
  }
  for (const q of [-1, 1]) {
    const x = q < 0 ? L + 27 : R - 27;
    ctx.save();
    ctx.translate(x - q * 52, 519);
    ctx.rotate(q * 0.21);
    rect(-37, -38, 74, 77, q < 0 ? teal : "#e7b961", 12, 3);
    rect(-31, -32, 62, 65, null, 10, 1);
    line(cream, 3, -23, 0, 0, -24, 23, 0, 0, 24, -23, 0);
    oval(0, 0, 7, 7, cream, 1);
    ctx.restore();
    rect(x - 27, 540, 54, 111, main, 21, 3);
    oval(x, 541, 31, 31, lit, 3);
    oval(x, 541, 23, 22, main, 1.6);
    line(dark, 3, x - 10, 551, x - 14, 534, x + 6, 530, x + 10, 542, x, 544);
    for (let k = 0; k < 4; k++) oval(x, 586 + 14 * k, 3, 3, gold, 1);
  }
  plant(W - 19, 699);
}
