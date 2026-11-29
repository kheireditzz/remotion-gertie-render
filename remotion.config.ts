import { Config } from "@remotion/cli/config";
import fs from "fs";

// Render headless di Linux tanpa GPU: pakai swangle (ANGLE + SwiftShader).
const termuxChromium = "/data/data/com.termux/files/usr/bin/chromium";
if (fs.existsSync(termuxChromium)) {
  Config.setBrowserExecutable(termuxChromium);
} else {
  Config.setBrowserExecutable(null);
}

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumDisableWebSecurity(true);
Config.setChromiumIgnoreCertificateErrors(true);
Config.setChromiumFlags({
  "enable-unsafe-swiftshader": true,
  "disable-gpu-sandbox": true,
});
