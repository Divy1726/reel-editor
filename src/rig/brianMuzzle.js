// Plate coordinates, in the same head-local matrix as the ears and pupils.
// The snout underside is the upper lip. The lower contour shares its hinges.
export function brianMuzzle(ctx, f) {
  const ink = "#171513",
    cream = "#fdfbef",
    shade = "#e9e2d0";
  const draw = (d, fill, stroke = ink, w = 1.96) => {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.lineWidth = w;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
    return path;
  };
  const { volume = 0, shape = "X", round = 0 } = f.speech || {};
  const mood = f.intent?.mood || f.mood;
  const energy = Math.max(0, Math.min(1, volume));
  const arc =
    f.intent?.arc ??
    (/Happy|Laugh|Smirk/.test(mood)
      ? 0.6
      : /Sad|Cry|Angry/.test(mood)
        ? -0.5
        : 0);
  const smile = arc * 5;
  const roundness = Math.min(
    1,
    Math.max(round, /^[EF]$/.test(shape) ? 0.83 : 0),
  );
  const vowel =
    { B: 0.24, C: 0.54, D: 1, E: 0.72, F: 0.4, G: 0.25, H: 0.46 }[shape] ??
    0.58;
  const reaction = /Shocked|Disbelief|Scared/.test(mood);
  const open = f.speaking
    ? /^[AX]$/.test(shape)
      ? 0
      : vowel * Math.min(1, energy * 1.6)
    : (reaction ? 0.72 : mood === "Laugh" ? 0.92 : mood === "Cry" ? 0.34 : 0) *
      (f.intent?.face ?? 1);
  const gap = 12 * open;
  const left = 81 + (f.speaking ? roundness * 7 : reaction ? 8 : 0),
    right = 108;
  const seal = f.speaking && shape === "A" ? 1 : 0;
  const corner = 100 - smile - seal * 1.5;
  const lower = 107 + gap * 0.81 - seal * 1.35;
  ctx.save();
  ctx.lineJoin = ctx.lineCap = "round";
  // Ear behind cheek. No glass or rim pixels from the source illustration.
  draw("M107 60 Q121 57 136 61 Q135 89 127 122 Q119 132 111 121 Z", "#e5deca");
  draw(
    `M53 118 Q77 125 111 119 L110 ${lower} Q92 ${lower + 2} 78 100 L65 84 Z`,
    cream,
    null,
  );
  draw(
    `M76 88 L108 84 L110 ${lower} Q97 ${lower + 1} 84 ${lower - 4} Q77 ${lower - 7} 76 88`,
    cream,
  );
  const lip = `M${left} ${corner} Q94 ${104 + smile * 0.4 - seal} ${right} 102`;
  if (gap > 0.04) {
    const mouth = draw(
      lip +
        ` Q108 ${102 + gap} 102 ${102 + gap} Q${left + 1} ${102 + gap} ${left} ${corner}Z`,
      "#55252a",
      null,
    );
    ctx.save();
    ctx.clip(mouth);
    draw(
      `M84 ${104 + gap} Q97 ${96 + gap} 108 ${103 + gap} L108 118H84Z`,
      "#e77b77",
      null,
    );
    if (!reaction && roundness < 0.55)
      draw(
        `M78 94H110V${shape === "B" ? 107 : 104} Q94 106 78 ${corner + 2}Z`,
        "#fffef7",
        null,
      );
    ctx.restore();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = ink;
    ctx.stroke(mouth);
  }
  // One closed silhouette, no erase pass through the jaw or head cut mask.
  draw(
    `M78 62 Q75 62 74 67 C71 85 72 98 ${left} ${corner} Q94 ${104 + smile * 0.4 - seal} 108 102 C133 103 148 101 150 82 Q152 60 127 59.6 Z`,
    cream,
  );
  draw(
    "M123 60.7 Q143 63 148.9 78 Q150 101 116 101 Q137 99 138 83 Q139 67 123 60.7",
    shade,
    null,
  );
  draw(
    "M128.6 74 C128 65 140 62 147 69 C155 78 147 84 137 81 Q130 79 128.6 74Z",
    ink,
    null,
  );
  draw("M132.5 69 Q137 67 138.6 71 Q137 74 133 72Z", "#f3f2ee", null);
  if (Math.abs(smile) > 1)
    draw(`M${left - 1} ${corner + 2} q-1 -3 2 -5`, null, ink, 1.35);
  ctx.restore();
}
