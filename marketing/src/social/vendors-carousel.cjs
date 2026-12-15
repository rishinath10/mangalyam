// Renders marketing/src/social/vendors-carousel.html to six 1080x1920 PNGs.
// Usage: node vendors-carousel.cjs <folder with ph-*.png phone screens> <output folder>
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const [shots, out] = process.argv.slice(2);
(async () => {
  const src = path.join(__dirname, "vendors-carousel.html");
  const html = fs.readFileSync(src, "utf8").replaceAll("SHOTS/", "file://" + path.resolve(shots) + "/");
  const tmp = path.join(__dirname, ".vendors-carousel.tmp.html");
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto("file://" + tmp, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  for (let i = 1; i <= 6; i++) {
    await p.locator("#s" + i).screenshot({ path: path.join(out, `slide-${i}.png`) });
  }
  await b.close();
  fs.unlinkSync(tmp);
})();
