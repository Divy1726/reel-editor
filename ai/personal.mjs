import { createReadStream } from "node:fs";
import { readdir, lstat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const names = {
  avatarsdk: "AvatarSDK",
  avaturn: "Avaturn",
  brunette: "Brunette",
  "brunette-t": "Brunette T",
  vroid: "VRoid",
};
export function personalLibrary(server) {
  const root = resolve(process.env.REELFORGE_ASSET_ROOT || ".local/personal");
  let files = new Map(),
    pending,
    previous = new Map();
  async function scan() {
    const list = new Map();
    try {
      for (const entry of await readdir(root, { withFileTypes: true })) {
        if (entry.isFile() && /\.(ogg|wav|mp3|glb|vrm)$/i.test(entry.name))
          list.set(entry.name, resolve(root, entry.name));
      }
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    files = list;
  }
  async function index() {
    await scan();
    const fresh = new Map(),
      items = [],
      ids = new Set();
    for (const [file, path] of files) {
      if (!/\.(glb|vrm)$/i.test(file)) continue;
      const stat = await lstat(path);
      if (!stat.isFile()) continue;
      const stem = file.slice(0, -4),
        pack = stem.startsWith("KayKit-")
          ? "KayKit"
          : stem.startsWith("Vuena-")
            ? "Vuena"
            : names[stem]
              ? "TalkingHead"
              : "Local";
      const label = stem
        .replace(/^Vuena-blocky_\d+_|^KayKit-/, "")
        .replaceAll("_", " ");
      const name =
        names[stem] ||
        label[0]?.toUpperCase() +
          label.slice(1) +
          (pack === "Vuena" ? " · Blocky" : "");
      const stamp = stat.ctimeMs + ":" + stat.size;
      const old = previous.get(file);
      const blocked = stat.size > 33554432 || !stat.size;
      let hash = old?.stamp === stamp ? old.hash : null;
      if (!hash && !blocked) {
        const digest = createHash("sha256");
        for await (const bytes of createReadStream(path)) digest.update(bytes);
        hash = digest.digest("hex");
      }
      fresh.set(file, { stamp, hash });
      const id = "local-" + (hash || file);
      if (ids.has(id)) continue;
      ids.add(id);
      items.push({
        id,
        name,
        file,
        pack,
        hash,
        bytes: stat.size,
        error: blocked ? "Use a model under 32 MB." : undefined,
      });
    }
    previous = fresh;
    return items;
  }
  server.middlewares.use("/personal-library", async (req, res) => {
    const deny = () => {
      res.statusCode = 404;
      res.end();
    };
    if (req.method !== "GET" || req.headers["sec-fetch-site"] === "cross-site")
      return deny();
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    try {
      const name = decodeURIComponent(req.url.split("?")[0].slice(1));
      if (name === "@cast" || !name) {
        res.setHeader("Content-Type", "application/json");
        if (!name) {
          await scan();
          return res.end(JSON.stringify([...files.keys()]));
        }
        pending ??= index().finally(() => (pending = null));
        return res.end(JSON.stringify(await pending));
      }
      if (name === "@portraits") {
        const manifest = resolve(".local/portraits.json");
        res.setHeader("Content-Type", "application/json");
        if (
          process.env.REELFORGE_ASSET_ROOT ||
          !(await lstat(manifest).catch(() => null))?.isFile()
        )
          return res.end("{}");
        return createReadStream(manifest).on("error", deny).pipe(res);
      }
      if (name === "@fox") {
        const fox = resolve(".local/originals/Fox/Fox.glb");
        if (!(await lstat(fox)).isFile()) return deny();
        res.setHeader("Content-Type", "model/gltf-binary");
        return createReadStream(fox).on("error", deny).pipe(res);
      }
      if (!files.size) await scan();
      const file = files.get(name);
      if (!file || !(await lstat(file)).isFile()) return deny();
      res.setHeader(
        "Content-Type",
        {
          ogg: "audio/ogg",
          wav: "audio/wav",
          mp3: "audio/mpeg",
          glb: "model/gltf-binary",
          vrm: "model/gltf-binary",
        }[name.split(".").pop().toLowerCase()],
      );
      createReadStream(file).on("error", deny).pipe(res);
    } catch {
      deny();
    }
  });
}
