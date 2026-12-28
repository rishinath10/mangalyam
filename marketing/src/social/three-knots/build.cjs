// "Why three knots?" fact post, 4:5. node build.cjs <painting.png> <out folder>
// The painting is MAHfBqyjIb8 in Canva. Its round bead is replaced here by a round (pottu) thali.
const fs = require("fs"), path = require("path"), sharp = require("sharp"), { chromium } = require("playwright");
const [src, out] = process.argv.slice(2);
const root = path.join(__dirname, "../../../..");
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (n) => `url(data:font/woff2;base64,${b64(path.join(root, "marketing/src/tiktok-every-celebration/assets", n))})`;
const logo = fs.readFileSync(path.join(root, "public/brand/logo-maroon.svg")).toString("base64");

const spin = (n, f) => Array.from({ length: n }, (_, i) => f((360 / n) * i)).join("");
const petal = (w, h, base) => `M0 ${-base} C ${w} ${-base - h * 0.35} ${w * 0.8} ${-base - h * 0.8} 0 ${-base - h} C ${-w * 0.8} ${-base - h * 0.8} ${-w} ${-base - h * 0.35} 0 ${-base}Z`;
const thali = `<svg class="thali" viewBox="-60 -60 120 120">
<defs><radialGradient id="g" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#f7dc86"/><stop offset=".45" stop-color="#e2b23f"/><stop offset="1" stop-color="#b57a1c"/></radialGradient>
<radialGradient id="r" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#b3354f"/><stop offset="1" stop-color="#5e0c1f"/></radialGradient></defs>
<g stroke="#6b3f12" stroke-linejoin="round" stroke-linecap="round">
<circle r="50" fill="url(#g)" stroke-width="2.2"/>
${spin(28, (a) => `<circle cy="-44.5" r="3.5" transform="rotate(${a})" fill="#f0c961" stroke-width="1"/>`)}
<circle r="38.5" fill="#dba936" stroke-width="1.5"/>
${spin(8, (a) => `<path transform="rotate(${a + 22.5})" d="${petal(9, 25, 11)}" fill="#c98f28" stroke-width="1.1"/>`)}
${spin(8, (a) => `<path transform="rotate(${a})" d="${petal(9.5, 24, 9)}" fill="#f1cc67" stroke-width="1.3"/><path transform="rotate(${a})" d="M0 -14V-24" stroke-width=".9" fill="none"/>`)}
<circle r="10" fill="#f0c961" stroke-width="1.3"/><circle r="6.5" fill="url(#r)" stroke-width="1"/>
</g><path d="M-37 -30A47.5 47.5 0 0 1 -6 -47" stroke="#fff3c4" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".75"/></svg>`;

(async () => {
  // Paper from beside the bead, feathered, laid over the bead.
  const w = 190, h = 150, x = 860, y = 1604;
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><defs><linearGradient id="f" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".07" stop-color="#fff"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="7 0"/></filter></defs><rect x="18" y="0" width="${w - 36}" height="${h - 8}" fill="url(#f)" filter="url(#b)"/></svg>`);
  const paper = await sharp(src).extract({ left: x + 230, top: y, width: w, height: h }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const art = await sharp(src).composite([{ input: paper, left: x - Math.round(w / 2) + 50, top: y }]).jpeg({ quality: 95 }).toBuffer();

  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-italic.woff2")};font-weight:500;font-style:italic}
@font-face{font-family:J;src:${font("jost-latin-400-normal.woff2")};font-weight:400}
@font-face{font-family:J;src:${font("jost-latin-500-normal.woff2")};font-weight:500}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;color:#5e0f24;background:url(data:image/jpeg;base64,${art.toString("base64")}) center/cover;text-align:center;font-family:J}
h1{position:absolute;top:172px;left:0;right:0;font:500 112px/.98 C;letter-spacing:-.012em}
p{position:absolute;left:0;right:0;font:400 37px/1.42 J;color:#4a2a20}
.a{top:442px;font-size:40px}
.k{position:absolute;width:300px;margin-left:-150px;font:italic 500 60px/1 C}
.thali{position:absolute;left:539px;top:946px;width:112px;margin-left:-56px;filter:drop-shadow(0 3px 3px rgba(90,50,10,.22))}
.b{top:1076px;font-size:31px;line-height:1.4}
.logo{position:absolute;left:50%;transform:translateX(-50%);top:70px;width:236px}
</style>
<h1>Why does the thali<br>have three knots?</h1>
<p class="a">Many families say each knot is a promise<br>the couple make to one another.</p>
<div class="k" style="left:322px;top:716px">in thought</div>
<div class="k" style="left:539px;top:785px">in word</div>
<div class="k" style="left:762px;top:716px">in deed</div>
${thali}
<p class="b">Often the groom ties the first knot,<br>and his sister ties the other two.</p>
<img class="logo" src="data:image/svg+xml;base64,${logo}">`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const png = await p.screenshot();
  await b.close();
  await sharp(png).jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).toFile(path.join(out, "mangalyam-three-knots.jpg"));
})();
