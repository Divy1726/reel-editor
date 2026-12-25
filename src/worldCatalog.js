import { actingEnabled, actingStrength } from "./performance/strength.js";
// Shared by the browser, the offline planner and the local director grammar.
// name, room/set family, hero prop, alternatives, ambience, background population.
import {setFor} from "./pure2d/selection.js";
const groups = {
  Coast: [
    [
      "Beach",
      "shore",
      "sand",
      "beachside|beach side|sea shore|shoreline|seaside|oceanfront|seashore|surf beach",
      "Surf",
    ],
    [
      "Sunset Beach",
      "shore",
      "sunset",
      "sunset on the beach|beach at sunset|sunset by the sea",
      "Surf",
    ],
    [
      "Beach Party",
      "shore",
      "party",
      "beachside party club|beachside party|beach club|beach rave|beachside nightclub|seaside party|party on the beach|beach nightclub|beach side party club|beach side party|beachside club|party at the beach|party by the sea|beach party club",
      "Surf",
      "Party",
    ],
    ["Resort", "shore", "resort", "beach resort|resort hotel", "Surf", "Light"],
    [
      "Island",
      "shore",
      "island",
      "desert island|tropical island|lagoon",
      "Surf",
    ],
    ["Yacht", "shore", "deck", "yacht deck|cruise ship|on a boat", "Surf"],
    ["Pool", "shore", "pool", "swimming pool|poolside", "Water", "Light"],
    ["Pool Party", "shore", "pool party", "poolside party", "Water", "Party"],
    ["Pier", "shore", "pier", "boardwalk|jetty|fishing pier", "Surf"],
    ["Marina", "shore", "marina", "harbor|harbour|yacht club", "Surf", "Light"],
    [
      "Beach Cafe",
      "shore",
      "shack",
      "beach shack|beachside cafe|seaside cafe|beach bar",
      "Surf",
      "Light",
    ],
  ],
  Nightlife: [
    [
      "Nightclub",
      "venue",
      "disco",
      "night club|dance club|club|party club|disco|dance floor|clubbing|rave",
      "Club",
      "Party",
    ],
    ["DJ Stage", "venue", "stage", "dj booth|dj set", "Club", "Party"],
    [
      "Concert",
      "venue",
      "concert",
      "music festival|live concert|concert hall",
      "Crowd",
      "Party",
    ],
    [
      "Lounge",
      "venue",
      "lounge",
      "vip lounge|cocktail lounge",
      "Murmur",
      "Light",
    ],
    ["Pub", "venue", "pub", "sports bar|pub night", "Murmur", "Light"],
    [
      "Bar",
      "venue",
      "bar",
      "cocktail bar|at the bar|bar counter",
      "Murmur",
      "Light",
    ],
    [
      "House Party",
      "venue",
      "house",
      "houseparty|birthday party|house parties|apartment party|party",
      "Club",
      "Party",
    ],
    [
      "Rooftop Party",
      "venue",
      "roof",
      "rooftop club|rooftop bar",
      "Club",
      "Party",
    ],
    ["Karaoke", "venue", "karaoke", "karaoke bar", "Murmur", "Light"],
    [
      "Wedding",
      "venue",
      "wedding",
      "wedding venue|wedding reception|wedding hall",
      "Murmur",
      "Light",
    ],
  ],
  Home: [
    ["Home", "classic", "", "house|living room|apartment|flat"],
    ["Bedroom", "classic", "", "bed room"],
    ["Kitchen", "classic", "", "kitchenette"],
    ["Bathroom", "interior", "bath", "washroom|restroom"],
    ["Balcony", "overlook", "balcony", "veranda", "Breeze"],
    ["Rooftop", "classic", "", "terrace|roof", "Breeze"],
    ["Garage", "interior", "garage", "car garage"],
    ["Backyard", "nature", "garden", "back garden|back yard", "Birds"],
    ["Hallway", "interior", "hall", "corridor|hotel corridor"],
    ["Elevator", "interior", "lift", "in the lift|inside the lift"],
  ],
  City: [
    ["Town", "classic", "", "small town", "Traffic", "Light"],
    ["Street", "classic", "", "road|street corner", "Traffic"],
    ["Highway", "classic", "", "freeway|expressway", "Traffic"],
    ["Parking", "classic", "", "parking lot|car park", "Traffic"],
    [
      "Downtown",
      "city",
      "predio_misto",
      "city centre|city center|city street|city square",
      "Traffic",
      "Busy",
    ],
    ["Alley", "city", "lixeira", "alleyway|backstreet|back alley", "Traffic"],
    [
      "Market",
      "city",
      "feira_livre",
      "street market|outdoor market|bazaar",
      "Murmur",
      "Busy",
    ],
    [
      "Mall",
      "city",
      "shopping",
      "shopping mall|shopping center",
      "Murmur",
      "Busy",
    ],
    [
      "Gas Station",
      "city",
      "posto_combustivel",
      "petrol pump|fuel station|gas station",
      "Traffic",
    ],
    ["Bank", "city", "banco", "outside the bank", "Traffic", "Light"],
    ["Museum", "city", "museu", "art museum", "Traffic", "Light"],
    ["Fire Station", "city", "bombeiros", "firehouse", "Traffic"],
    ["Police Station", "city", "policia", "police department", "Traffic"],
    [
      "Old Town",
      "city",
      "igreja_matriz",
      "old city|historic district",
      "Traffic",
      "Light",
    ],
    [
      "Suburb",
      "city",
      "casa_sobrado",
      "suburbs|neighborhood|neighbourhood",
      "Birds",
    ],
    [
      "Crosswalk",
      "city",
      "loja_esquina",
      "crossing the street|pedestrian crossing|crossroads",
      "Traffic",
      "Light",
    ],
    ["Bridge", "overlook", "bridge", "overpass", "Traffic"],
  ],
  Travel: [
    [
      "Station",
      "classic",
      "",
      "train station|railway station|platform",
      "Train",
    ],
    ["Airport", "city", "aeroporto", "airport terminal", "Traffic", "Light"],
    [
      "Metro",
      "transit",
      "metro",
      "subway|underground train|metro station",
      "Train",
      "Light",
    ],
    [
      "Bus Stop",
      "city",
      "ponto_onibus",
      "bus station|bus stand",
      "Traffic",
      "Light",
    ],
    [
      "Car Interior",
      "transit",
      "car",
      "inside the car|in the car|inside a car|in a car|back seat",
      "Engine",
    ],
    [
      "Plane Interior",
      "transit",
      "plane",
      "on a plane|airplane cabin|plane cabin|on a flight|inside the plane",
      "Engine",
    ],
    [
      "Train Interior",
      "transit",
      "train",
      "on the train|inside the train|train carriage",
      "Train",
    ],
    [
      "Bus Interior",
      "transit",
      "bus",
      "on a bus|in a bus|on the bus",
      "Engine",
    ],
    ["Port", "city", "porto", "cargo port|shipping dock", "Surf"],
    ["Hotel", "city", "hotel", "outside the hotel", "Traffic", "Light"],
    [
      "Hotel Lobby",
      "interior",
      "reception",
      "reception desk|hotel reception|lobby",
      "Murmur",
      "Light",
    ],
    ["Hotel Room", "interior", "suite", "hotel suite|motel room"],
  ],
  "Food & dates": [
    ["Cafe", "classic", "", "coffee shop|coffeehouse", "Murmur"],
    ["Restaurant", "classic", "", "diner", "Murmur"],
    [
      "Candlelight Dinner",
      "interior",
      "date",
      "dinner date|candlelit dinner|romantic dinner|candle light dinner",
      "Murmur",
    ],
    ["Food Court", "interior", "food", "food hall", "Murmur", "Busy"],
    ["Bakery", "interior", "bakery", "bake shop", "Murmur"],
    ["Ice Cream Shop", "interior", "ice", "ice cream parlor|ice cream parlour"],
    [
      "Street Food",
      "city",
      "quiosque",
      "food truck|street food stall",
      "Murmur",
      "Light",
    ],
    [
      "Coffee Patio",
      "city",
      "restaurante",
      "outdoor cafe|sidewalk cafe",
      "Murmur",
      "Light",
    ],
  ],
  "Work & campus": [
    ["Library", "classic", "", "reading room"],
    ["Office", "classic", "", "at work"],
    ["Classroom", "classic", "", "class room"],
    ["Studio", "classic", "", "recording studio|music studio"],
    ["School", "city", "escola", "high school|schoolyard", "Murmur", "Light"],
    [
      "College",
      "city",
      "universidade",
      "university|campus|college campus",
      "Murmur",
      "Light",
    ],
    ["Hostel", "interior", "dorm", "dorm room|dormitory|dorm"],
    [
      "Cafeteria",
      "interior",
      "canteen",
      "canteen|school cafeteria",
      "Murmur",
      "Busy",
    ],
    ["Meeting Room", "interior", "meeting", "boardroom|conference room"],
    ["Coworking", "interior", "desk", "coworking space|shared office"],
    ["Reception", "interior", "front", "front desk", "Murmur"],
    [
      "Office Plaza",
      "city",
      "escritorio",
      "office building|office entrance",
      "Traffic",
      "Light",
    ],
    ["Lab", "interior", "lab", "laboratory|science lab"],
  ],
  Nature: [
    ["Park", "classic", "", "city park", "Birds"],
    ["Forest", "nature", "forest", "woods|jungle|rainforest", "Birds"],
    [
      "Mountain",
      "nature",
      "mountain",
      "mountains|mountaintop|hilltop|cliff",
      "Breeze",
    ],
    ["Lake", "nature", "lake", "lakeside|lake shore|by the lake", "Water"],
    ["Waterfall", "nature", "falls", "waterfalls", "River"],
    ["Garden", "nature", "garden", "botanical garden|flower garden", "Birds"],
    ["Camping", "nature", "camp", "campground|campsite|campfire", "Crackle"],
    [
      "Snow Valley",
      "nature",
      "snow",
      "snowy mountains|snowfield|snowy forest|snow mountain|ski resort",
      "Breeze",
    ],
    ["Desert", "nature", "desert", "sand dunes", "Breeze"],
    ["River", "nature", "river", "riverside|riverbank", "River"],
    ["Farm", "nature", "farm", "farmhouse|ranch", "Birds"],
    ["Cabin", "nature", "cabin", "log cabin|forest cabin", "Crackle"],
    ["Playground", "nature", "play", "play area", "Birds", "Light"],
  ],
  Lifestyle: [
    ["Arcade", "classic", "", "game arcade", "Murmur"],
    [
      "Cinema",
      "interior",
      "theatre",
      "movie theater|movie theatre|movie hall|cinema hall",
      "Murmur",
      "Light",
    ],
    ["Gym", "interior", "gym", "fitness center|workout room"],
    [
      "Supermarket",
      "interior",
      "grocer",
      "grocery store|convenience store",
      "Murmur",
      "Light",
    ],
    ["Salon", "interior", "salon", "barbershop|hair salon|barber shop"],
    [
      "Hospital",
      "city",
      "hospital",
      "hospital entrance|emergency room entrance",
      "Traffic",
    ],
    [
      "Clinic",
      "interior",
      "clinic",
      "medical clinic|hospital room|doctor's office",
    ],
    [
      "Shopping Store",
      "interior",
      "shop",
      "boutique|clothing store|shop|clothes shop",
      "Murmur",
    ],
    ["Bowling", "interior", "bowl", "bowling alley"],
    ["Gaming Room", "interior", "gaming", "gamer room|gaming setup"],
    [
      "Stadium",
      "city",
      "estadio",
      "football stadium|sports stadium",
      "Crowd",
      "Busy",
    ],
    [
      "Amusement Park",
      "city",
      "parque_diversoes",
      "theme park|funfair|carnival",
      "Crowd",
      "Busy",
    ],
    ["Bookstore", "interior", "books", "book shop|bookshop"],
    ["Basketball Court", "nature", "court", "basketball ground", "Murmur"],
  ],
};
export const library = Object.entries(groups).flatMap(([group, rows]) =>
  rows.map(
    ([name, kind, prop, terms = "", ambience = "Quiet", crowd = "Off"]) => ({
      name,
      kind,
      prop,
      group,
      terms: [name.toLowerCase(), ...terms.split("|").filter(Boolean)],
      ambience,
      crowd,
    }),
  ),
);
const index = new Map(library.map((w) => [w.name, w]));
export const locationNames = [
  "Cafe",
  ...library.map((w) => w.name).filter((n) => n !== "Cafe"),
];
export const worldInfo = (name) => index.get(name);
export const isVenue = (name) => index.get(name)?.kind === "venue";
export const isWater = (name) =>
  ["shore"].includes(index.get(name)?.kind) ||
  ["Lake", "River", "Waterfall"].includes(name);
export const crowdModes = ["Auto", "Off", "Light", "Busy", "Party"];
export const weatherModes = ["Auto", "Clear", "Rain", "Snow", "Fog"];
export const worldLight = (location) =>
  isVenue(location) || location === "Beach Party"
    ? "Night"
    : location === "Sunset Beach"
      ? "Warm"
      : isWater(location) || index.get(location)?.kind === "nature"
        ? "Day"
        : null;
const aliases = new Map();
for (const w of library) for (const term of w.terms) aliases.set(term, w.name);
const pattern = new RegExp(
  "\\b(?:" +
    [...aliases.keys()].sort((a, b) => b.length - a.length).join("|") +
    ")\\b",
  "g",
);
export function locationsIn(input) {
  const text = (input || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[-‐‑]/g, " ");
  const found = [];
  for (const m of text.matchAll(pattern)) {
    const word = m[0],
      after = text.slice(m.index + word.length),
      before = text.slice(0, m.index);
    if (
      word === "club" &&
      /\b(book|chess|school|golf|football|fan|sports|debate|reading|film|comedy|country|college|health) $/.test(
        before,
      )
    )
      continue;
    if (
      word === "party" &&
      (/third $|political $/.test(before) || /^ crowd/.test(after))
    )
      continue;
    if (word === "bar" && /^ (of |chart|code|graph)/.test(after)) continue;
    if (word === "bank" && /river $/.test(before)) continue;
    if (word === "flat" && /^ (tire|tyre|out)/.test(after)) continue;
    if (word === "road" && /^ trip/.test(after)) continue;
    if (word === "club" && /^ (sandwich|soda|card)/.test(after)) continue;
    const name = aliases.get(word);
    if (!found.includes(name)) found.push(name);
  }
  return found;
}
export const weatherIn = (t) =>
  /\b(?:snow|snowy|snowfall|snowing|blizzard)\b/i.test(t)
    ? "Snow"
    : /\b(?:rain|raining|rainy|downpour|drizzle|stormy)\b/i.test(t)
      ? "Rain"
      : /\b(?:mist|misty|fog|foggy)\b/i.test(t)
        ? "Fog"
        : null;
export function ambienceFor(s) {
  const w = worldInfo(s.place);
  if (s.ambience === "Off") return "Quiet";
  return w?.ambience || "Quiet";
}
export function shotWorld(s, d) {
  const custom = d.environments?.find((item) => item.id === s.place);
  return { ...s, customWorld: custom, drawnSet:custom?undefined:setFor(s,d), look: d.look, marks: d.marks, performanceLayer: actingEnabled(d), actingStrength: actingStrength(d), ...((d.look === "Toon" || d.look === "M2D") && {lipLead:(d.lipLeadMs ?? 45)/1000}) };
}
