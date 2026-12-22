import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage();
  p.on("pageerror", (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  p.on("console", (e) => {
    if (e.type() === "error") {
      console.error(e.text().slice(0, 400));
      process.exitCode = 1;
    }
  });
  await p.routeWebSocket(/.*/, () => {});
  await p.goto("http://127.0.0.1:5173/");
  fs.mkdirSync(".local", { recursive: true });
  const all = !process.argv.includes("--portrait");
  const actions = process.argv.includes("--actions");
  const res = await p.evaluate(
    async ({ all, actions }) => {
      const { choices } = await import("/src/story.js");
      const { stage } = await import("/src/clayStage.js");
      const { guestCast } = await import("/src/characters.js");
      const { library, worldLight } = await import("/src/worldCatalog.js");
      const w = all ? 128 : 215,
        h = all ? 154 : 380,
        cv = document.createElement("canvas");
      const view = stage(cv, w * 2, h * 2, false),
        errors = [],
        pictures = {};
      const cast = { Boy: guestCast[2], Girl: guestCast[3] };
      const list = actions
        ? ["Clay", "Ink", "Facet"].flatMap((look) =>
            choices.action.map((action) => look + " / " + action),
          )
        : all
          ? library.map((i) => i.name)
          : [
              "Beach",
              "Sunset Beach",
              "Beach Party",
              "Nightclub",
              "DJ Stage",
              "Bar",
              "Island",
              "Resort",
              "Downtown",
              "Hotel Lobby",
              "Forest",
              "Airport",
            ];
      for (const [j, name] of list.entries()) {
        const [look, motion] = actions ? name.split(" / ") : ["Clay"];
        const place = actions
          ? {
              Swim: "Pool",
              Sprint: "Downtown",
              Walk: "Street",
              Drive: "Highway",
              "Parked car": "Parking",
              "Idle car": "Street",
              Passenger: "Car Interior",
              "Sit on hood": "Parking",
              DJ: "Nightclub",
              Dance: "DJ Stage",
              "Couple dance": "Beach Party",
              "Lie down": "Bedroom",
              "Enter car": "Downtown",
              "Exit car": "Downtown",
              Sit: "Cafe",
              Drink: "Cafe",
              Type: "Office",
              Read: "Library",
              "Take seat": "Restaurant",
              "Get up": "Coffee Patio",
              "Open door": "Home",
              "Close door": "Hallway",
            }[motion] || "Sunset Beach"
          : name;
        const info = library.find((i) => i.name === place);
        const action = motion
          ? motion
          : info.crowd === "Party"
            ? "Dance"
            : "Stand";
        try {
          const draw = await view.load(
            {
              place,
              action,
              actor: j % 2 ? "Boy" : "Girl",
              look,
              light:
                worldLight(place) ||
                (["city", "overlook"].includes(info.kind) ? "Day" : "Warm"),
              start: 0,
              end: 2,
              mood: "Happy",
              lens: "Wide",
              who: "Narrator",
            },
            cast,
          );
          if (actions) {
            draw(0, 0.2);
            draw(1.85, 0.43);
          }
          draw(actions ? 1.04 : 0.51, 0);
          if (!Object.values(draw.metrics).every(Number.isFinite))
            throw Error("Non-finite motion stats");
          const icon = document.createElement("canvas");
          icon.width = w * 2;
          icon.height = h * 2;
          const ctx = icon.getContext("2d");
          ctx.drawImage(cv, 0, 0);
          const pixels = ctx.getImageData(0, 0, icon.width, icon.height).data;
          const tones = new Set();
          for (let n = 0; n < pixels.length; n += 128) tones.add(pixels[n]);
          if (tones.size < 15) throw Error("Empty frame");
          pictures[name] = icon.toDataURL("image/webp", 0.84).split(",")[1];
        } catch (e) {
          errors.push([name, e.stack.slice(0, 300)]);
        }
      }
      view.close();
      const pages = [],
        cols = all ? 9 : 6,
        rows = all ? 4 : 2;
      for (
        let page = 0;
        page < Math.ceil(list.length / (cols * rows));
        page++
      ) {
        const sheet = document.createElement("canvas");
        sheet.width = w * cols;
        sheet.height = (h + 19) * rows;
        const ctx = sheet.getContext("2d");
        ctx.fillStyle = "#151517";
        ctx.fillRect(0, 0, sheet.width, sheet.height);
        ctx.fillStyle = "white";
        ctx.font = "bold 11px Arial";
        for (const [index, name] of list
          .slice(page * cols * rows, (page + 1) * cols * rows)
          .entries()) {
          const x = w * (index % cols),
            y = (h + 19) * Math.floor(index / cols);
          if (pictures[name]) {
            const img = new Image();
            img.src = "data:image/webp;base64," + pictures[name];
            await img.decode();
            ctx.drawImage(img, x, y, w, h);
          }
          ctx.fillText(name, x + 5, y + h + 13);
        }
        pages.push(sheet.toDataURL("image/jpeg", 0.94).split(",")[1]);
      }
      return { pages, errors, pictures };
    },
    { all, actions },
  );
  console.log(res.errors.slice(0, 5), Object.keys(res.pictures).length);
  for (const [j, data] of res.pages.entries())
    fs.writeFileSync(
      ".local/world-" +
        (actions ? "motion" : all ? "all" : "first") +
        j +
        ".jpg",
      Buffer.from(data, "base64"),
    );
  if (
    all &&
    !actions &&
    process.argv.includes("--update") &&
    !process.exitCode &&
    !res.errors.length
  ) {
    fs.mkdirSync("public/worlds/thumbs", { recursive: true });
    for (const [name, data] of Object.entries(res.pictures))
      fs.writeFileSync(
        "public/worlds/thumbs/" +
          name.toLowerCase().replaceAll(" ", "-") +
          ".webp",
        Buffer.from(data, "base64"),
      );
  }
  if (res.errors.length) process.exitCode = 1;
} finally {
  await b.close();
}
