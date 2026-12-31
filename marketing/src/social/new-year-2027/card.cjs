// New Year 2027 poster, the opened invitation, 9:16. node card.cjs <painting.png> <out folder>
// The painting is MAHfTI6jZh4 in Canva.
const fs = require("fs"), path = require("path"), sharp = require("sharp"), { chromium } = require("playwright");
const [src, out] = process.argv.slice(2);
const root = path.join(__dirname, "../../../..");
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (n) => `url(data:font/woff2;base64,${b64(path.join(root, "marketing/src/tiktok-every-celebration/assets", n))})`;

(async () => {
  const art = await sharp(src).resize(2160, 3840, { fit: "cover" }).jpeg({ quality: 95 }).toBuffer();
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:J;src:${font("jost-latin-400-normal.woff2")};font-weight:400}
@font-face{font-family:J;src:${font("jost-latin-500-normal.woff2")};font-weight:500}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;position:relative;overflow:hidden;text-align:center;color:#5e0f24;background:url(data:image/jpeg;base64,${art.toString("base64")}) center/cover}
.logo{position:absolute;top:128px;left:50%;transform:translateX(-50%);width:250px}
h1{position:absolute;top:200px;left:0;right:0;font:500 166px/1.06 C;letter-spacing:-.015em}
h2{position:absolute;top:596px;left:0;right:0;font:500 68px/1.1 C}
p{position:absolute;top:686px;left:0;right:0;font:400 38px/1.4 J;color:#4a2a20}
b{font-weight:500;color:#5e0f24}
</style>
<img class="logo" src="data:image/svg+xml;base64,${b64(path.join(root, "public/brand/logo-maroon.svg"))}">
<h1>Happy<br>New Year</h1>
<h2>Is this your wedding year?</h2>
<p>Make your invitation at <b>mangalyam.my</b></p>`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const png = await p.screenshot();
  await b.close();
  await sharp(png).jpeg({ quality: 93, chromaSubsampling: "4:4:4" }).toFile(path.join(out, "mangalyam-new-year-2027-card.jpg"));
})();
