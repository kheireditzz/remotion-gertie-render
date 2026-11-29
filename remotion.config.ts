import { Config } from "@remotion/cli/config";
import fs from "fs";

// Render headless di Linux tanpa GPU: pakai swangle (ANGLE + SwiftShader).
// Jika di Termux Android dan binary chromium ada di sistem, gunakan path tersebut.
// Jika di environment CI / cloud (GitHub Actions), biarkan null agar Remotion mengunduh/memakai Chrome bawaan.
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
