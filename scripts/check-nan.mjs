import fs from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
const loader = new GLTFLoader();
const dir = "public/bridge/kenney";
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".glb")).sort()) {
  try {
    const buf = fs.readFileSync(`${dir}/${f}`);
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const g = await loader.parseAsync(ab, "");
    let bad = 0, total = 0, meshes = 0;
    g.scene.traverse((o) => {
      if (o.isMesh && o.geometry?.attributes?.position) {
        meshes++;
        const a = o.geometry.attributes.position.array;
        total += a.length;
        for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++;
      }
    });
    console.log(f, "meshes:", meshes, "NaN:", bad);
  } catch (e) { console.log("LOAD FAIL:", f, String(e).slice(0, 120)); }
}
console.log("check done");
