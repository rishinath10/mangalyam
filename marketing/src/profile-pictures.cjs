// Renders marketing/src/profile-pictures.html to the TikTok/Instagram profile pictures
// in marketing/brand/profile/. Usage: node marketing/src/profile-pictures.cjs [wave.webp]
// (the waving pose is not in public/mascot; pass its path to rebuild that one picture).
const { chromium } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(ROOT, "marketing/brand/profile");
const NAMES = {
  a: "profile-dark-with-name.png",
  b: "profile-light-with-name.png",
  c: "profile-dark-wave.png",
  d: "profile-peek-with-name.png",
  e: "profile-peek.png",
  f: "profile-peek-mangalyam-my.png",
};
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pfp-"));
  const assets = path.join(tmp, "assets");
  fs.mkdirSync(assets);
  const copy = (from, to) => fs.copyFileSync(from, path.join(assets, to));
  copy(path.join(ROOT, "app/fonts/cormorant-garamond-latin-500-normal.woff2"), "cormorant-garamond-latin-500-normal.woff2");
  copy(path.join(ROOT, "public/brand/logo-gold.svg"), "logo-gold.svg");
  copy(path.join(ROOT, "public/brand/logo-maroon.svg"), "logo-maroon.svg");
  for (const m of ["namaste", "peek"]) copy(path.join(ROOT, `public/mascot/${m}.webp`), `${m}.webp`);
  const wave = process.argv[2];
  if (wave) copy(wave, "wave.webp");
  fs.copyFileSync(path.join(__dirname, "profile-pictures.html"), path.join(tmp, "index.html"));

  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1200 } });
  await p.goto("file://" + path.join(tmp, "index.html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  for (const [id, name] of Object.entries(NAMES)) {
    if (id === "c" && !wave) continue;
    await p.locator("#" + id).screenshot({ path: path.join(OUT, name) });
  }
  await b.close();
  fs.rmSync(tmp, { recursive: true });
})();
