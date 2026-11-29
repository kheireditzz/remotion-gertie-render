import { Config } from "@remotion/cli/config";
import fs from "fs";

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
Config.setChromiumOpenGlRenderer("swangle");
Config.setTimeoutInMilliseconds(180000);
Config.setChromiumFlags({
  "enable-unsafe-swiftshader": true,
  "disable-gpu-sandbox": true,
  "no-sandbox": true,
  "disable-setuid-sandbox": true,
  "disable-dev-shm-usage": true,
  "ignore-gpu-blocklist": true,
  "enable-webgl": true,
});
