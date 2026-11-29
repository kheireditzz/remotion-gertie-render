import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const browserExecutable = "/data/data/com.termux/files/usr/bin/chromium";
const chromiumOptions = {};

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "GertieShort", chromiumOptions, browserExecutable });
const onBrowserLog = (l) => { console.log(`[browser ${l.type}]`, (l.text || "").slice(0, 300)); };

// Test 1: No post
console.log("Rendering no-post...");
await renderStill({
  composition, serveUrl, frame: 100, output: "out/test-nopost.jpg", imageFormat: "jpeg", jpegQuality: 88, scale: 0.5,
  chromiumOptions, browserExecutable, timeoutInMilliseconds: 180000, onBrowserLog,
  inputProps: { post: { enabled: false } }
});

console.log("Done!");
