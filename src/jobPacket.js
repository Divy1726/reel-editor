// Keep large files binary and preserve shared custom assets across shots.
export function pack(data) {
  const parts = [],
    refs = [],
    seen = new Map();
  const meta = JSON.stringify(data, (_, v) => {
    if (!v || typeof v !== "object") return v;
    if (!(
      v instanceof Blob ||
      v instanceof ArrayBuffer ||
      ArrayBuffer.isView(v)
    ))
      return v;
    if (!seen.has(v)) {
      seen.set(v, parts.length);
      parts.push(v);
      refs.push([v.constructor.name, v.size ?? v.byteLength, v.type, v.name]);
    }
    return { __rfBlob: seen.get(v) };
  });
  const header = new TextEncoder().encode(JSON.stringify({ meta, refs }));
  return new Blob([new Uint32Array([header.length]), header, ...parts]);
}
export async function unpack(blob) {
  const length = new DataView(await blob.slice(0, 4).arrayBuffer()).getUint32(
    0,
    true,
  );
  const { meta, refs } = JSON.parse(await blob.slice(4, 4 + length).text());
  const values = [];
  let pos = length + 4;
  for (const [kind, size, type, name] of refs) {
    const data = blob.slice(pos, pos + size, type);
    pos += size;
    if (kind === "File") values.push(new File([data], name, { type }));
    else if (kind === "Blob") values.push(data);
    else {
      const b = await data.arrayBuffer();
      if (kind === "ArrayBuffer") values.push(b);
      else {
        const ctor = [
          Uint8Array,
          Int16Array,
          Uint16Array,
          Uint32Array,
          Float32Array,
          Int32Array,
          Uint8ClampedArray,
          Float64Array,
        ].find((c) => c.name === kind);
        if (!ctor) throw Error("Unsupported media type");
        values.push(new ctor(b));
      }
    }
  }
  if (pos !== blob.size) throw Error("Incomplete render snapshot");
  return JSON.parse(meta, (_, v) =>
    v && Object.hasOwn(v, "__rfBlob") ? values[v.__rfBlob] : v,
  );
}
