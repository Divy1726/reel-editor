export const labels = {
  prop: "Set prop",
  propSide: "Prop side",
  propScale: "Prop size",
  blink: "Blink",
  actor: "On screen",
  place: "Location",
  action: "Action",
  lens: "Framing",
  cameraMove: "Camera move",grade:"Light treatment",
  focus: "Cutaway",
  mood: "Expression",
  actingCue: "Acting",
  gazeTarget: "Gaze",
  energy: "Energy",
  gesture: "Free hand",
  cadence: "Stride speed",
  light: "Lighting",
  crowd: "Crowd",
  weather: "Weather",
  look: "Visual style",
  marks: "Comic reactions",
  drink: "Drink during call",
  wardrobeRole: "Dress",
  outfit: "Outfit",
  glasses: "Sunglasses",
  color: "Outfit color",
  accent: "Trim",
  Boy: "Boy character",
  Girl: "Girl character",
  restore: "Restore original",
};
const fieldNames = new Map(
  Object.entries(labels).flatMap(([key, name]) =>
    ["Boy", "Girl", "restore"].includes(key)
      ? []
      : [
          [key.toLowerCase(), key],
          [name.toLowerCase(), key],
        ],
  ),
);
const untimed = (request) =>
  request
    .replace(rangePattern, "")
    .replace(
      /^\s*(?:from\s+)?\d+(?:\.\d+)?\s*(?:-|–|—|to|se)\s*\d+(?:\.\d+)?(?:\s+|$)/i,
      "",
    )
    .trim();
export function controlList(request) {
  const s = untimed(request);
  if (!s.includes(":") && !s.includes("=")) return;
  const entries = s.split(/[,\n;]+/).map((part) => {
    const [name, ...rest] = part.split(/[:=]/);
    return [
      fieldNames.get(name.trim().toLowerCase()),
      rest.join(":").trim(),
      name.trim(),
    ];
  });
  if (entries[0]?.[0]) return entries;
}
export const rangePattern =
  /\b(?:from\s+)?(\d+(?:\.\d+)?)\s*(?:s(?:ec(?:onds?)?)?)?\s*(?:-|–|—|to|se)\s*(\d+(?:\.\d+)?)\s*(?:s(?:ec(?:onds?)?)?)\b/i;
export function captionReading(request) {
  const match = untimed(request).match(
    /^(?:(?:set|change|replace|rewrite)\s+(?:the\s+)?)?(?:caption|subtitle|text)\s*(?::|\bto\b)\s*(.+)$/i,
  );
  return match?.[1].replace(/^["“](.*)["”]$/, "$1").trim();
}
export function noteRange(request) {
  const m =
    request.match(rangePattern) ||
    request.match(
      /^\s*(?:from\s+)?(\d+(?:\.\d+)?)\s*(?:-|–|—|to|se)\s*(\d+(?:\.\d+)?)(?:\s+|$)/i,
    );
  if (m) return { at: Number(m[1]), end: Number(m[2]) };
}
export const wardrobeTerms =
  /\b(outfit|clothes|dress|wear|hoodie|jacket|shirt|sunglasses|costume|suit|kurta|blazer|shades|gown|tee|cardigan|jersey|sweater|pajamas|overshirt|apron)\b/;
const shotTerms =
  /\b(3d|cast|actor|animation shot|acting|mood|gesture|expression|face|camera|close ?up|zoom|location|background crowd|weather|lighting|hand|gaze|blink|walk(?:ing)?|running|sitting|dancing|phone call|smile|framing|outdoors?|prop|palm trees?|bicycle|park bench|cutaway|restore original|crowd|wide shot|wink|eye roll|beach|sunset|sunglasses|driving|nod|fidget|rain|snow|fog|tilt|arc left|arc right|dolly zoom|crane down|orbit reveal|follow camera|tracking shot|soft studio|golden hour|moonlight|neon split|noir|gussa|khush|ghabra|light crowd)\b/;
export function wantsShot(request) {
  if (controlList(request)) return true;
  const s = request.toLowerCase();
  if (
    /\b(caption|text|subtitle|logo|font|underline|sfx|sound effect|soundtrack|voice|pronunciation|music volume|narration|voiceover)\b/.test(
      s,
    )
  )
    return false;
  return (
    (/\b(add|place|put|rakho)\b/.test(s) &&
      /\b(car|tree|tent|lamp post|boat|canoe|taxi|bike rack|kiosk|bus|truck|hydrant|rocks|bush|ambulance|bin)\b/.test(
        s,
      )) ||
    wardrobeTerms.test(s) ||
    shotTerms.test(s) ||
    /\b(nervous|confused|sarcastic|happy|sad|angry|shocked|suspicious|embarrassed|smirk|deadpan|laughing|calm)\b/.test(
      s,
    ) ||
    (/\b(boy|girl|both|ladka|ladki|character)\b/.test(s) &&
      !/\b(yes|wrong|red screen|white screen|overlay|stamp|glitch|bigger|smaller|sync)\b/.test(
        s,
      ))
  );
}
