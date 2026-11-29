import { Config } from "@remotion/cli/config";

// Render headless di Linux tanpa GPU: pakai swangle (ANGLE + SwiftShader).
// "swiftshader" murni dan "angle" saja gagal membuat konteks WebGL di headless
// shell ini; yang berhasil: swangle + flag --enable-unsafe-swiftshader
// (Chrome 139+ memblokir software WebGL tanpa flag itu). Flag itu diteruskan
// lewat CLI: --chromium-flags=--enable-unsafe-swiftshader (lihat SETUP.md).
Config.setBrowserExecutable("/data/data/com.termux/files/usr/bin/chromium");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumDisableWebSecurity(true);
Config.setChromiumIgnoreCertificateErrors(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// PENTING: Remotion menyalin public/ (~1,3 GB) ke folder temp di setiap bundle
// dan tidak menghapusnya. /tmp di mesin ini hanya 512 MB, jadi SELALU jalankan
// render/stills dengan REMOTION_TMP=$HOME/workspace/remotion-tmp, misal:
//   REMOTION_TMP=$HOME/workspace/remotion-tmp npx remotion render ...
// Lihat SETUP.md.
