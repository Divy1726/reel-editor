import React, { useState, useEffect } from "react";
import { indexCards, importPack } from "./catalog.js";
import { store } from "./media.js";
const prefKey = "character-browse-v1";
export function CastShelf({ items, current, choose, refresh, role, run }) {
  const picker = React.useRef(null);
  const [report, record] = useState(),
    [recent, history] = useState([]);
  useEffect(() => {
    store("cast-recent").then((x) => history(x || []));
  }, [current]);
  const [cards, set] = useState({}),
    [query, search] = useState(""),
    [filter, scope] = useState("All"),
    [favorites, star] = useState([]);
  useEffect(() => {
    store(prefKey)
      .then((v) => star(v || []))
      .catch(() => {});
  }, []);
  useEffect(() => {
    let closed = false;
    indexCards(
      items.filter((i) => !i.error),
      (item, card) => {
        if (!closed) set((old) => ({ ...old, [item.id]: card }));
      },
      () => closed,
    );
    return () => {
      closed = true;
    };
  }, [items]);
  const results = items.filter(
    (x) =>
      (filter === "All" ||
        (filter === "Recent" && recent.includes(x.id)) ||
        filter === x.pack ||
        (filter === "Favorites" && favorites.includes(x.id))) &&
      [x.name, x.pack, ...(cards[x.id]?.clips || [])]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const info = cards[current],
    selected = items.find((x) => x.id === current);
  return (
    <section className="cast-shelf">
      <div className="sr-row">
        <h3>Installed characters · {items.length}</h3>
        <b />
        <button onClick={() => picker.current.click()}>Import pack</button>
        <button onClick={refresh}>Refresh</button>
      </div>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        accept=".glb,.vrm"
        aria-label="Import character files"
        onChange={(e) => {
          const files = Array.from(e.target.files);
          e.target.value = "";
          if (files.length)
            run("Checking character pack", async (signal) => {
              try {
                await importPack(files, items, signal, record);
              } finally {
                refresh();
              }
            });
        }}
      />
      {report && (
        <small role="status">
          {report.added} imported · {report.duplicates} duplicates ·{" "}
          {report.errors.length} rejected{" "}
          {report.errors.map((e, i) => (
            <span style={{ display: "block" }} key={i}>
              {e}
            </span>
          ))}
        </small>
      )}
      <div className="sr-row">
        <input
          type="search"
          aria-label="Search installed characters"
          placeholder="Search name, pack or animation"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Character pack"
          value={filter}
          onChange={(e) => scope(e.target.value)}
        >
          {[
            "All",
            "Favorites",
            "Recent",
            ...new Set(items.map((x) => x.pack)),
          ].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>
      {selected && info && !info.error && (
        <details>
          <summary>
            {selected.name} · {info.clips.length} clips ·{" "}
            {info.facial.length ? "Face shapes" : "No face shapes"}
          </summary>
          <p>
            {info.rig} · {info.bones} bones · {info.triangles.toLocaleString()}{" "}
            triangles · {(selected.bytes / 1048576).toFixed(1)} MB
          </p>
          <p>
            {info.native.length
              ? "Native motion includes " + info.native.join(", ")
              : "Uses procedural body motion"}
            . {info.full ? "" : "Some limbs have limited motion. "}
            {!info.facial.length &&
              "This model has no facial morphs for lip sync."}
          </p>
        </details>
      )}
      <div
        role="group"
        aria-label={role + " installed characters"}
        className="sr-cast-grid"
      >
        {results.map((x) => {
          const data = cards[x.id],
            favorite = favorites.includes(x.id),
            reason = x.error || data?.error;
          return (
            <div key={x.id} className="cast-tile">
              <button
                className="sr-choice"
                aria-label={x.name}
                aria-pressed={x.id === current}
                disabled={!!reason}
                title={reason || x.pack}
                onClick={() => choose(x.id)}
              >
                {data?.thumbnail ? (
                  <img src={data.thumbnail} alt="" />
                ) : (
                  <span className="sr-custom-face">
                    {reason ? "Unavailable" : "Loading…"}
                  </span>
                )}
                <span className="sr-choice-label">
                  {x.name}
                  <small>{reason || x.pack}</small>
                </span>
              </button>
              <button
                className="cast-star"
                aria-label={"Favorite " + x.name}
                aria-pressed={favorite}
                onClick={() => {
                  const next = favorite
                    ? favorites.filter((i) => i !== x.id)
                    : [x.id, ...favorites];
                  star(next);
                  store(prefKey, next);
                }}
              >
                {favorite ? "★" : "☆"}
              </button>
            </div>
          );
        })}
      </div>
      {!results.length && <p>No matching characters.</p>}
    </section>
  );
}
