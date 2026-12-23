// Check embedded image headers before the GPU ever sees the texture. A tiny
// compressed file can occupy hundreds of megabytes after RGBA decoding.
function dimensions(view) {
  if (
    view.byteLength >= 24 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(12) === 0x49484452
  )
    return [view.getUint32(16), view.getUint32(20)];
  if (view.byteLength >= 4 && view.getUint16(0) === 0xffd8) {
    let i = 2;
    while (i + 8 < view.byteLength && view.getUint8(i++) === 0xff) {
      while (i < view.byteLength && view.getUint8(i) === 0xff) i++;
      if (i + 8 >= view.byteLength) break;
      const marker = view.getUint8(i++);
      const length = view.getUint16(i);
      if (
        length < 2 ||
        i + length > view.byteLength ||
        marker === 0xda ||
        marker === 0xd9
      )
        break;
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        ![0xc4, 0xc8, 0xcc].includes(marker) &&
        length >= 8
      )
        return [view.getUint16(i + 5), view.getUint16(i + 3)];
      i += length;
    }
  }
  throw Error("Use embedded PNG or JPEG avatar textures.");
}
export function checkAvatarBudget(json, view) {
  const images = json.images || [];
  if (
    images.length > 64 ||
    (json.meshes || []).reduce((n, m) => n + m.primitives.length, 0) > 256
  )
    throw Error(
      "Simplify the avatar to 64 images and 256 mesh primitives or fewer.",
    );
  if (!images.length) return;
  const start = 28 + view.getUint32(12, true);
  if (start > view.byteLength || view.getUint32(start - 4, true) !== 0x004e4942)
    throw Error("Missing embedded avatar data.");
  let pixels = 0;
  for (const image of images) {
    const block = json.bufferViews?.[image.bufferView];
    if (!block || block.buffer !== 0) throw Error("Use embedded textures.");
    const offset = block.byteOffset ?? 0;
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      !Number.isSafeInteger(block.byteLength) ||
      block.byteLength <= 0 ||
      start + offset + block.byteLength > view.byteLength
    )
      throw Error("Invalid texture range.");
    const [w, h] = dimensions(
      new DataView(
        view.buffer,
        view.byteOffset + start + offset,
        block.byteLength,
      ),
    );
    pixels += w * h;
    if (!w || !h || Math.max(w, h) > 4096 || pixels > 16777216)
      throw Error(
        "Use model textures up to 4096 px per edge and 16 megapixels combined.",
      );
  }
}
