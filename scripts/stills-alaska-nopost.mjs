// diagnostic: render one frame with ALL post effects off (raw scene) + full browser logs
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "AlaskaShort", chromiumOptions });
const onBrowserLog = (l) => { console.log(`[browser ${l.type}]`, (l.text || "").slice(0, 500)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    chromiumOptions, timeoutInMilliseconds: 900000, onBrowserLog,
    inputProps: { post: { ink: false, lens: false, pre: false, bloom: false, grade: false, grain: false } } });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
