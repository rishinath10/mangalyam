// Builds the layers, the still, the page foot and the crest of the 3D designs
// (Chettinad, Bunga Raya, Modern Minimal) from the cut-outs. Run from the repo root:
//   node marketing/src/designs/depth/build.cjs <cut-outs folder> <pongal cut-outs folder>
const sharp = require("sharp"), fs = require("fs"), path = require("path"), Module = require("module");
const [A, P] = process.argv.slice(2);
const W = 1080, H = 1920;
const layouts = require("./layouts.json");
const out = (d, f) => path.join("public/templates", d, f);
const svg = (s) => Buffer.from(s);

// The site's own kolam generator, so the line work here is a real one.
function kolamPaths(n, unit) {
  const ts = require("typescript");
  const js = ts.transpile(fs.readFileSync("components/templates/art/Kolam.tsx", "utf8"), { module: "commonjs", jsx: 4, target: "es2020" });
  const m = new Module(path.resolve("components/templates/art/Kolam.cjs")); m.filename = path.resolve("components/templates/art/Kolam.cjs");
  m.paths = Module._nodeModulePaths(process.cwd()); m._compile(js, m.filename);
  const set = m.exports.diamondDots(n);
  return { paths: m.exports.sikku(set, unit), dots: [...set].map((k) => k.split(",").map((v) => v * unit)) };
}
function kolamSvg(size, width) {
  const n = 5, u = 20, half = (n + 1) * u, k = kolamPaths(n, u);
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-half} ${-half} ${2 * half} ${2 * half}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9b45c"/><stop offset=".45" stop-color="#a97c24"/><stop offset=".6" stop-color="#e6c878"/><stop offset="1" stop-color="#9c7020"/></linearGradient></defs>
  <g fill="none" stroke="url(#g)" stroke-width="${width}" stroke-linecap="round">${k.paths.map((d) => `<path d="${d}"/>`).join("")}</g>
  <g fill="#b58a30">${k.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join("")}</g></svg>`);
}
/** A piece of an image, by fractions of its size. */
const part = async (f, x, y, w, h) => {
  const m = await sharp(f).metadata();
  return sharp(f).extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(w * m.width), height: Math.round(h * m.height) });
};
const webp = (i, h, f, q = 85) => sharp(i).resize({ height: h }).webp({ quality: q, alphaQuality: 90 }).toFile(f);
const shadow = (f) => sharp(svg(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="90"><defs><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><ellipse cx="250" cy="45" rx="215" ry="24" fill="#2a1508" opacity=".5" filter="url(#b)"/></svg>`)).webp({ quality: 85 }).toFile(f);

// A sunlit plaster wall over a stone ledge, with a leaf shadow, drawn in code.
async function plaster(f) {
  const noise = await sharp({ create: { width: W / 4, height: H / 4, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 26 } } }).png().toBuffer();
  const grain = await sharp(noise).resize(W, H, { kernel: "cubic" }).blur(5).greyscale().linear(1.5, -64).png().toBuffer();
  const leafA = await sharp(P + "/cane-cut.png").resize({ height: 1500 }).extractChannel("alpha").toBuffer({ resolveWithObject: true });
  const leaf = await sharp({ create: { width: leafA.info.width, height: leafA.info.height, channels: 3, background: "#5b4630" } }).joinChannel(leafA.data, { raw: undefined }).png().toBuffer()
    .then((b) => sharp(b).extract({ left: 0, top: 0, width: leafA.info.width, height: 520 }).resize({ width: 1000 }).rotate(128, { background: "#0000" }).png().toBuffer());
  const lm = await sharp(leaf).metadata();
  const lw = Math.min(lm.width, W), lh = Math.min(lm.height, 1000);
  const leafCrop = await sharp(leaf).extract({ left: 0, top: lm.height - lh, width: lw, height: lh }).ensureAlpha(0).png().toBuffer();
  const canvas = await sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } }).composite([{ input: leafCrop, left: W - lw, top: 0 }]).png().toBuffer();
  const soft = await sharp(canvas).blur(16).composite([{ input: svg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff" opacity=".24"/></svg>`), blend: "dest-in" }]).png().toBuffer();
  const light = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="46"/></filter><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dcc4"/><stop offset=".12" stop-color="#d9c8aa"/><stop offset="1" stop-color="#cdb995"/></linearGradient></defs>
    <polygon points="1200,-80 1200,520 60,1700 -400,1700" fill="#fff8e6" opacity=".8" filter="url(#b)"/>
    <rect x="0" y="1640" width="${W}" height="280" fill="url(#l)"/><rect x="0" y="1638" width="${W}" height="5" fill="#fffaf0" opacity=".9"/><rect x="0" y="1600" width="${W}" height="38" fill="#7a6040" opacity=".09"/></svg>`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#efe5d2" } })
    .composite([{ input: light }, { input: soft }, { input: grain, blend: "soft-light" }]).webp({ quality: 84 }).toFile(f);
}

// One hibiscus on its own: the petals and stamen by colour, the leaves dropped.
async function bloom(f) {
  const { data, info } = await (await part(A + "/hibiscus-cut.png", 0.332, 0, 0.452, 0.279)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, on = new Uint8Array(n), seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) on[i] = data[i * 4 + 3] > 120 && (data[i * 4] > data[i * 4 + 1] + 45 || (data[i * 4] > 165 && data[i * 4] > data[i * 4 + 1] + 12 && data[i * 4] > data[i * 4 + 2] + 60)) ? 1 : 0;
  let best = [];
  for (let i = 0; i < n; i++) {
    if (!on[i] || seen[i]) continue;
    const q = [i]; seen[i] = 1;
    for (let h = 0; h < q.length; h++) for (const d of [1, -1, info.width, -info.width]) { const j = q[h] + d; if (j >= 0 && j < n && on[j] && !seen[j]) { seen[j] = 1; q.push(j); } }
    if (q.length > best.length) best = q;
  }
  const m = Buffer.alloc(n); for (const i of best) m[i] = 255;
  const soft = await sharp(m, { raw: { width: info.width, height: info.height, channels: 1 } }).median(5).blur(1).extractChannel(0).raw().toBuffer();
  for (let i = 0; i < n; i++) data[i * 4 + 3] = Math.min(data[i * 4 + 3], soft[i]);
  await sharp(await sharp(data, { raw: info }).png().toBuffer()).trim().resize({ height: 260 }).webp({ quality: 88 }).toFile(f);
}

async function place(d, l, w, h) {
  const f = out(d, path.basename(l.src)), m = await sharp(f).metadata();
  const ww = Math.round(l.w ?? (l.h * m.width) / m.height), hh = Math.round(l.h);
  let b = await sharp(f).resize(ww, hh, { fit: "fill" }).toBuffer();
  if (l.flip) b = await sharp(b).flop().toBuffer();
  const left = Math.round(l.cx - ww / 2), top = Math.round(l.bottom - hh);
  const x0 = Math.max(0, -left), y0 = Math.max(0, -top), x1 = Math.min(ww, w - left), y1 = Math.min(hh, h - top);
  if (x1 <= x0 || y1 <= y0) return null;
  return { input: await sharp(b).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).toBuffer(), left: left + x0, top: top + y0 };
}

async function finish(d) {
  const L = layouts[d];
  const comp = [];
  for (const l of [...L.layers].sort((a, b) => a.z - b.z)) if (l.cx !== undefined) comp.push(await place(d, l, W, H));
  await sharp(out(d, "bg.webp")).composite(comp.filter(Boolean)).webp({ quality: 82 }).toFile(out(d, "scene.webp"));
  await sharp(out(d, "scene.webp")).resize(360, 640).webp({ quality: 78 }).toFile(out(d, "scene-sm.webp"));
  const foot = [];
  for (const l of L.closing) foot.push(await place(d, l, W, 620));
  await sharp({ create: { width: W, height: 620, channels: 4, background: "#0000" } }).composite(foot.filter(Boolean)).webp({ quality: 82, alphaQuality: 88 }).toFile(out(d, "closing.webp"));
}

(async () => {
  for (const d of Object.keys(layouts)) { fs.mkdirSync(out(d, ""), { recursive: true }); await shadow(out(d, "shadow.webp")); }
  await Promise.all([
    sharp(A + "/chettinad-bg.jpg").resize(W, H, { fit: "cover" }).webp({ quality: 82 }).toFile(out("chettinad", "bg.webp")),
    webp(A + "/pillar-cut.png", 1700, out("chettinad", "pillar.webp")),
    webp(A + "/lamp-cut.png", 1100, out("chettinad", "lamp.webp")),
    webp(A + "/uruli-cut.png", 520, out("chettinad", "uruli.webp")),
    webp(A + "/lamp-cut.png", 320, out("chettinad", "crest.webp")),
    sharp(A + "/bungabg.png").resize(W, H, { fit: "cover" }).webp({ quality: 82 }).toFile(out("bunga-raya", "bg.webp")),
    webp(A + "/hibiscus-cut.png", 1200, out("bunga-raya", "hibiscus.webp")),
    webp(A + "/jasmine-cut.png", 1000, out("bunga-raya", "jasmine.webp")),
    webp(A + "/uruli-cut.png", 520, out("bunga-raya", "uruli.webp")),
    bloom(out("bunga-raya", "crest.webp")),
    // The painted wall when there is one, else the plain plaster to paint from.
    fs.existsSync(A + "/minimal-bg.png")
      ? sharp(A + "/minimal-bg.png").webp({ quality: 84 }).toFile(out("modern-minimal", "bg.webp"))
      : plaster(out("modern-minimal", "bg.webp")),
    sharp(kolamSvg(1200, 0.9)).webp({ quality: 88, alphaQuality: 90 }).toFile(out("modern-minimal", "kolam.webp")),
    sharp(kolamSvg(320, 1.5)).webp({ quality: 90 }).toFile(out("modern-minimal", "crest.webp")),
    webp(A + "/lamp-cut.png", 1100, out("modern-minimal", "lamp.webp")),
    (await part(A + "/jasmine-cut.png", 0.45, 0, 0.3, 1)).resize({ height: 1000 }).webp({ quality: 85, alphaQuality: 90 }).toFile(out("modern-minimal", "jasmine.webp")),
    sharp(svg(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="40"><g stroke="#b58a30" stroke-width="2" fill="none"><path d="M20 20H285M355 20H620"/><path d="M320 6L334 20L320 34L306 20Z"/></g><circle cx="320" cy="20" r="3" fill="#b58a30"/></svg>`)).webp({ quality: 90 }).toFile(out("modern-minimal", "divider.webp")),
  ]);
  fs.copyFileSync("public/templates/kalyana-mandapam/divider.webp", out("chettinad", "divider.webp"));
  fs.copyFileSync("public/templates/malligai/divider.webp", out("bunga-raya", "divider.webp"));
  await Promise.all(Object.keys(layouts).map(finish));
})();
