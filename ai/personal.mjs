import { readdirSync, createReadStream } from "node:fs";
import { resolve } from "node:path";
// Personal files stay out of dist, the source tree and public bundles.
export function personalLibrary(server) {
  const root = resolve(".local/personal");
  const catalog = new Map();
  try {
    for (const item of readdirSync(root, { withFileTypes: true })) {
      if (item.isFile() && /\.(ogg|wav|mp3|glb)$/i.test(item.name))
        catalog.set(item.name, resolve(root, item.name));
    }
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  server.middlewares.use("/personal-library", (req, res) => {
    const deny = () => {
      res.statusCode = 404;
      res.end();
    };
    if (req.method !== "GET" || req.headers["sec-fetch-site"] === "cross-site")
      return deny();
    let name;
    try {
      name = decodeURIComponent(req.url.split("?")[0].slice(1));
    } catch {
      return deny();
    }
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (!name) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify([...catalog.keys()]));
      return;
    }
    if (!catalog.has(name)) return deny();
    res.setHeader(
      "Content-Type",
      {
        ogg: "audio/ogg",
        wav: "audio/wav",
        mp3: "audio/mpeg",
        glb: "model/gltf-binary",
      }[name.split(".").pop().toLowerCase()],
    );
    createReadStream(catalog.get(name)).on("error", deny).pipe(res);
  });
}
