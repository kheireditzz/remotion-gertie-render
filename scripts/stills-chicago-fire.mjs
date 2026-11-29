// usage: node scripts/bridge-stills.mjs <outPrefix> <frame,frame,...> [scale]  (bundles once, GPU via SwiftShader, jpeg)
// BRIDGE_ENTRY=src/sandboxes/<name>/index.tsx renders a sandbox copy instead of the main project entry.
// Linux adaptation of the skill's Windows original (which hard-coded a Chrome path on C: and D: temp):
//   - no browserExecutable: Remotion uses its own installed browser (`npx remotion browser ensure`)
//   - GL via SwiftShader (software rendering, headless Linux without GPU)
//   - REMOTION_TMP must point at ~/workspace/remotion-tmp (see SETUP.md); /tmp here is only 512 MB.
import fs from "node:fs";
// each bundle copies public/ (~1.3 GB) into the temp dir; keep bundles on a big drive:
// Remotion bundles fill the temp folder (~1.3 GB each): set REMOTION_TMP to a folder on a big drive
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const chromiumOptions = {
  gl: "swangle", // --use-gl=angle --use-angle=swiftshader
  // Chrome 139+ memblokir software WebGL tanpa flag ini; headless shell 158 butuh ini
  // untuk membuat konteks WebGL di mesin tanpa GPU.
  flags: { "enable-unsafe-swiftshader": true },
};
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "ChicagoShort", chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  // inputProps post.dpr 0.5 forces the WebGL buffer to 540x960 (Chicago.tsx dprOverride): a quarter
  // of the pixels, far less SwiftShader memory on this VM shared with 9 sibling builders.
  // The look (ink/DOF/bloom/grade) is unchanged, only the buffer is smaller.
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    chromiumOptions, timeoutInMilliseconds: 600000, onBrowserLog, inputProps: { post: { dpr: 0.5 } } });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
