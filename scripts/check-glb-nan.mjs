import fs from "node:fs";
const dir = "public/bridge/kenney";
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".glb")).sort()) {
  const buf = fs.readFileSync(`${dir}/${f}`);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binStart = 20 + jsonLen + 8; // skip BIN chunk header (length + type)
  const bin = buf.subarray(binStart);
  let bad = 0, checked = 0;
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      const posIdx = prim.attributes?.POSITION;
      if (posIdx === undefined) continue;
      const acc = json.accessors[posIdx];
      const bv = json.bufferViews[acc.bufferView];
      const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const n = acc.count * 3;
      for (let i = 0; i < n; i++) {
        const v = bin.readFloatLE(off + i * 4);
        checked++;
        if (!Number.isFinite(v)) bad++;
      }
      // also check accessor min/max
      if (acc.min?.some((v) => !Number.isFinite(v)) || acc.max?.some((v) => !Number.isFinite(v))) bad += 1000000;
    }
  }
  console.log(f, "positions checked:", checked, "NaN:", bad);
}
console.log("done");
