// New Year 2027 poster, 9:16. node build.cjs <painting.png> <out folder>
// 2027 is drawn as a constellation, after the site's birth stars and the gold star in the logo.
const fs = require("fs"), path = require("path"), sharp = require("sharp"), { chromium } = require("playwright");
const [src, out] = process.argv.slice(2);
const root = path.join(__dirname, "../../../..");
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (n) => `url(data:font/woff2;base64,${b64(path.join(root, "marketing/src/tiktok-every-celebration/assets", n))})`;
const logo = b64(path.join(root, "public/brand/logo-gold.svg"));

// Each digit in a 100 x 150 box. The third number is how bright the star is.
const digits = [
  { p: [[6, 34, 3], [30, 7, 2], [66, 4, 1], [92, 31, 2], [76, 68, 1], [42, 103, 1], [5, 143, 3], [52, 146, 1], [97, 139, 2]] },
  { p: [[52, 2, 3], [86, 27, 1], [96, 76, 2], [82, 123, 1], [48, 146, 3], [14, 119, 1], [4, 71, 2], [19, 25, 1]], loop: true },
  { p: [[9, 28, 2], [35, 4, 1], [71, 7, 3], [93, 36, 1], [74, 72, 2], [37, 106, 1], [4, 140, 2], [49, 145, 1], [95, 144, 3]] },
  { p: [[4, 9, 2], [49, 4, 1], [97, 8, 3], [74, 52, 1], [55, 99, 2], [42, 146, 3]] },
];
const W = 100, GAP = 34, K = 1.62;
const spark = (x, y, r) => `<path transform="translate(${x} ${y})" d="M0 ${-r}C${r * 0.1} ${-r * 0.25} ${r * 0.25} ${-r * 0.1} ${r} 0C${r * 0.25} ${r * 0.1} ${r * 0.1} ${r * 0.25} 0 ${r}C${-r * 0.1} ${r * 0.25} ${-r * 0.25} ${r * 0.1} ${-r} 0C${-r * 0.25} ${-r * 0.1} ${-r * 0.1} ${-r * 0.25} 0 ${-r}Z" fill="url(#s)"/>`;
const year = digits.map((d, i) => {
  const pts = d.p.map(([x, y, m]) => [x + i * (W + GAP), y, m]);
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const el = d.loop ? "polygon" : "polyline";
  return `<${el} points="${line}" fill="none" stroke="#f0cf82" stroke-width="1.7" stroke-linejoin="round" opacity=".8"/>` +
    pts.map(([x, y, m]) => `<circle cx="${x}" cy="${y}" r="${[0, 9, 13, 20][m]}" fill="url(#h)"/>` +
      (m === 1 ? `<circle cx="${x}" cy="${y}" r="3.1" fill="#fff3d0"/>` : spark(x, y, m === 2 ? 9 : 14))).join("");
}).join("");
const vw = 4 * W + 3 * GAP;
const svg = `<svg class="year" style="width:${(vw + 40) * K}px" viewBox="-20 -20 ${vw + 40} 190"><defs>
<radialGradient id="h"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".75"/><stop offset=".35" stop-color="#f3c566" stop-opacity=".25"/><stop offset="1" stop-color="#f3c566" stop-opacity="0"/></radialGradient>
<radialGradient id="s"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#ffe9b4"/><stop offset="1" stop-color="#eebf5c"/></radialGradient></defs>${year}</svg>`;

// Loose stars in the sky, the same every time it is built, and none behind the words.
let seed = 27;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dust = Array.from({ length: 130 }, () => {
  const x = rnd() * 1080, y = rnd() * 980, r = 0.8 + rnd() * 1.7;
  if ((x > 90 && x < 990 && y > 130 && y < 385) || (x > 140 && x < 945 && y > 735)) return "";
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#f6dc9c" opacity="${(0.2 + rnd() * 0.5).toFixed(2)}"/>`;
}).join("");

(async () => {
  const art = await sharp(src).resize(2160, 3840, { fit: "cover", position: "bottom" }).jpeg({ quality: 94 }).toBuffer();
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:J;src:${font("jost-latin-400-normal.woff2")};font-weight:400}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;position:relative;overflow:hidden;text-align:center;color:#fbeccb;background:#35060f url(data:image/jpeg;base64,${art.toString("base64")}) center/cover}
.dust{position:absolute;inset:0}
.logo{position:absolute;top:150px;left:50%;transform:translateX(-50%);width:250px}
h1{position:absolute;top:218px;left:0;right:0;font:500 132px/1 C;letter-spacing:-.01em;color:#fdf1d6}
.year{position:absolute;top:388px;left:50%;transform:translateX(-50%)}
h2{position:absolute;top:748px;left:0;right:0;font:500 76px/1.1 C;color:#fdf1d6}
p{position:absolute;top:850px;left:0;right:0;font:400 37px/1.45 J;color:#f1d9b0}
b{font-weight:400;color:#ffdc8c}
</style><svg class="dust" viewBox="0 0 1080 1920">${dust}</svg>
<img class="logo" src="data:image/svg+xml;base64,${logo}">
<h1>Happy New Year</h1>${svg}
<h2>Is this your wedding year?</h2>
<p>Make your wedding invitation online<br>and send it on WhatsApp: <b>mangalyam.my</b></p>`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const png = await p.screenshot();
  await b.close();
  await sharp(png).jpeg({ quality: 93, chromaSubsampling: "4:4:4" }).toFile(path.join(out, "mangalyam-new-year-2027.jpg"));
})();
