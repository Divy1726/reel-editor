// Validate declared ranges before the loader allocates arrays or constructs a rig.
export function validateLayout(json, view) {
  const size = json.buffers[0].byteLength,
    base = 28 + view.getUint32(12, true);
  const fail = () => {
    throw Error("Invalid embedded mesh, bone or animation data.");
  };
  if (
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    base + size > view.byteLength ||
    view.getUint32(base - 4, true) !== 0x004e4942
  )
    fail();
  const blocks = json.bufferViews || [],
    accessors = json.accessors || [],
    nodes = json.nodes || [];
  if (
    blocks.length > 30000 ||
    accessors.length > 30000 ||
    (json.animations?.length || 0) > 512
  )
    fail();
  const valid = (v, max) => Number.isSafeInteger(v) && v >= 0 && v < max;
  for (const b of blocks) {
    if (
      b.buffer !== 0 ||
      !valid(b.byteOffset ?? 0, size) ||
      !valid(b.byteLength - 1, size) ||
      (b.byteOffset ?? 0) + b.byteLength > size
    )
      fail();
  }
  let total = 0;
  for (const a of accessors) {
    const b = blocks[a.bufferView],
      bytes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[
        a.componentType
      ],
      components = {
        SCALAR: 1,
        VEC2: 2,
        VEC3: 3,
        VEC4: 4,
        MAT2: 4,
        MAT3: 9,
        MAT4: 16,
      }[a.type];
    if (
      !b ||
      !bytes ||
      !Number.isInteger(components) ||
      !valid(a.count - 1, 500000)
    )
      fail();
    const element = bytes * components,
      stride = b.byteStride ?? element,
      offset = a.byteOffset ?? 0;
    if (
      !valid(offset, b.byteLength) ||
      !valid(stride, 253) ||
      stride < element ||
      offset + stride * (a.count - 1) + element > b.byteLength
    )
      fail();
    total += a.count * element;
    if (total > 128 * 1024 * 1024)
      throw Error("Reduce decoded accessor data to 128 MB.");
  }
  const parents = new Map();
  nodes.forEach((n, i) => {
    for (const child of n.children || []) {
      if (!valid(child, nodes.length) || parents.has(child)) fail();
      parents.set(child, i);
    }
  });
  for (const n of parents.keys()) {
    let k = n;
    for (let i = 0; parents.has(k); i++) {
      if (i >= nodes.length) fail();
      k = parents.get(k);
    }
  }
  for (const skin of json.skins || []) {
    if (
      !skin.joints?.length ||
      skin.joints.length > 500 ||
      skin.joints.some((i) => !valid(i, nodes.length)) ||
      new Set(skin.joints).size !== skin.joints.length
    )
      fail();
    if (skin.inverseBindMatrices != null) {
      const m = accessors[skin.inverseBindMatrices];
      if (m?.type !== "MAT4" || m.count < skin.joints.length) fail();
    }
  }
  let count = 0;
  for (const mesh of json.meshes || [])
    for (const p of mesh.primitives) {
      const v = accessors[p.attributes.POSITION];
      if (
        v?.type !== "VEC3" ||
        Object.values(p.attributes).some((i) => accessors[i]?.count !== v.count)
      )
        fail();
      if (p.indices == null) continue;
      const a = accessors[p.indices],
        read = { 5121: "getUint8", 5123: "getUint16", 5125: "getUint32" }[
          a?.componentType
        ];
      if (!read || a.type !== "SCALAR" || (count += a.count) > 6000000) fail();
      const b = blocks[a.bufferView],
        stride = b.byteStride ?? { 5121: 1, 5123: 2, 5125: 4 }[a.componentType];
      for (
        let i = 0, j = base + (b.byteOffset ?? 0) + (a.byteOffset ?? 0);
        i < a.count;
        i++, j += stride
      )
        if (view[read](j, true) >= v.count) fail();
    }
  for (const anim of json.animations || [])
    for (const c of anim.channels) {
      const s = anim.samplers[c.sampler];
      if (
        !s ||
        accessors[s.input]?.type !== "SCALAR" ||
        !accessors[s.output] ||
        !valid(c.target.node, nodes.length)
      )
        fail();
    }
}
