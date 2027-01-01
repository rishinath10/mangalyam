// "What does RM 45 get you?" post, 4:5. node build.cjs <folder of screenshots> <out folder>
// Screenshots are of the real product with made-up names, 390 x 800 at 3x:
// popup-floral-01-open.png, s1.png (a flat design, scrolled to the date), guests.png, checklist.png.
const fs = require("fs"), path = require("path"), sharp = require("sharp"), { chromium } = require("playwright");
const [shots, out] = process.argv.slice(2);
const root = path.join(__dirname, "../../../..");
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (n) => `url(data:font/woff2;base64,${b64(path.join(root, "marketing/src/tiktok-every-celebration/assets", n))})`;
const phone = (f, cls = "") => `<div class="ph ${cls}"><img src="data:image/png;base64,${b64(path.join(shots, f))}"></div>`;

(async () => {
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:J;src:${font("jost-latin-400-normal.woff2")};font-weight:400}
@font-face{font-family:J;src:${font("jost-latin-500-normal.woff2")};font-weight:500}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;color:#5a0d22;background:#f1bf4b;font-family:J;text-align:center}
.logo{position:absolute;top:56px;left:50%;transform:translateX(-50%);width:200px}
h1{position:absolute;top:118px;left:0;right:0;font:500 94px/1 C;letter-spacing:-.015em;font-variant-numeric:lining-nums}
.sub{position:absolute;top:230px;left:0;right:0;font:400 36px/1.3 J}
.row{position:absolute;top:326px;left:36px;right:36px;display:grid;grid-template-columns:repeat(3,324px);justify-content:space-between}
.ph{width:320px;height:654px;margin:0 auto;border-radius:44px;padding:9px;background:#2a0710;box-shadow:0 26px 44px -18px rgba(90,40,0,.55)}
.ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:36px}
h2{font:500 48px/1 C;margin-top:32px}
.row p{font:400 30px/1.34 J;margin-top:12px;color:#4a1220}
.go{position:absolute;bottom:0;left:0;right:0;height:112px;background:#5a0d22;color:#fbe9c4;display:flex;align-items:center;justify-content:center;gap:22px;font:400 33px/1 J}
.go b{font-weight:500;color:#ffd36b}
</style>
<img class="logo" src="data:image/svg+xml;base64,${b64(path.join(root, "public/brand/logo-maroon.svg"))}">
<h1>What does RM 45 get you?</h1>
<p class="sub">Everything here. Pay once, no subscription.</p>
<div class="row">
<div>${phone("popup-floral-01-open.png")}<h2>Your invitation</h2><p>Every design, flat or<br>3D, with your music</p></div>
<div>${phone("s1.png")}<h2>For your guests</h2><p>Map, countdown, photos<br>and unlimited replies</p></div>
<div>${phone("checklist.png")}<h2>Your planner</h2><p>A 55-step wedding<br>checklist and guest list</p></div>
</div>
<div class="go"><span>Design it free, pay when you publish</span><b>mangalyam.my</b></div>`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const png = await p.screenshot();
  await b.close();
  await sharp(png).jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).toFile(path.join(out, "mangalyam-rm45.jpg"));
})();
