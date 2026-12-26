// Puts the cut-outs of the painted pop-up cards into public/templates, with
// each card's front, crest, divider and closing picture.
//   node marketing/src/designs/popup/compose.cjs <folder with c/*.webp and the painted backgrounds>
const sharp = require("sharp");
const fs = require("fs");
const A = process.argv[2] + "/";
const C = A + "c/";
const none = { r: 0, g: 0, b: 0, alpha: 0 };
const img = (f, h, o = {}) => {
  let s = sharp(C + f + ".webp");
  if (o.flip) s = s.flop();
  return s.resize({ height: h, ...(o.w ? { width: o.w, fit: "fill" } : {}) }).png().toBuffer();
};
/** Lays [file, height, centre x, bottom y, options] on a clear sheet. */
async function lay(w, h, items) {
  const parts = [];
  for (const [f, ih, cx, by, o] of items) {
    const input = typeof f === "string" ? await img(f, ih, o) : f;
    const m = await sharp(input).metadata();
    const left = Math.round(cx - m.width / 2), top = Math.round(by - m.height);
    // Anything over the edge is cropped: sharp refuses to place it otherwise.
    const x = Math.max(0, -left), y = Math.max(0, -top);
    const cw = Math.min(m.width - x, w - Math.max(0, left)), ch = Math.min(m.height - y, h - Math.max(0, top));
    parts.push({ input: await sharp(input).extract({ left: x, top: y, width: cw, height: ch }).toBuffer(), left: Math.max(0, left), top: Math.max(0, top) });
  }
  return sharp({ create: { width: w, height: h, channels: 4, background: none } }).composite(parts).png().toBuffer();
}
/** A flat-ground painting with its ground taken away. */
async function lift(file, near, far) {
  const { data, info } = await sharp(A + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const [r0, g0, b0] = [0, 1, 2].map((k) => (data[k + 3 * 40] + data[k + 3 * (info.width * 40 + 40)]) / 2);
  const o = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const d = Math.hypot(data[i * 3] - r0, data[i * 3 + 1] - g0, data[i * 3 + 2] - b0);
    data.copy(o, i * 4, i * 3, i * 3 + 3);
    o[i * 4 + 3] = 255 * Math.min(1, Math.max(0, (d - near) / (far - near)));
  }
  return sharp(o, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
const round = async (file, size) => {
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="#fff"/></svg>`);
  return sharp(A + file).resize(size, size).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
};
const vivid = (buf) => sharp(buf).modulate({ brightness: 1.12, saturation: 1.3 }).toBuffer();
const save = (buf, folder, name, q = 84) => {
  fs.mkdirSync(`public/templates/${folder}`, { recursive: true });
  return sharp(buf).webp({ quality: q }).toFile(`public/templates/${folder}/${name}.webp`);
};
const copy = async (folder, map) => {
  for (const [name, [f, h]] of Object.entries(map)) await save(await img(f, h), folder, name);
};

(async () => {
  let F = "popup-floral";
  await copy(F, { arch: ["fl-arch", 1200], vine: ["fl-vine", 1100], foxglove: ["foxglove", 720], mound: ["mound", 380], posy: ["posy", 320], crest: ["posy", 240], divider: ["mound", 170] });
  await save(await sharp(A + "fl-bg.png").resize(900, 1350, { fit: "cover" }).toBuffer(), F, "sky");
  await save(await sharp(A + "fl-floor.png").resize(1000, 1000).toBuffer(), F, "floor", 80);
  const ring = await sharp(await lift("fl-floor.png", 26, 60)).resize(1300, 1300).png().toBuffer();
  await save(await lay(900, 1350, [[ring, 0, 450, 1325]]), F, "cover");
  await save(await lay(1080, 620, [["foxglove", 560, 120, 620], ["foxglove", 520, 960, 620, { flip: true }], ["mound", 330, 330, 620], ["mound", 330, 750, 620, { flip: true }], ["posy", 300, 540, 620]]), F, "closing");

  F = "popup-mandapam";
  await copy(F, { mandapam: ["ma-man", 1000], toran: ["ma-toran", 320], banana: ["banana", 700], lamp: ["lamp", 520], kalasam: ["kalasam", 260], urli: ["urli", 180], crest: ["kalasam", 260], divider: ["ma-toran", 190] });
  await save(await sharp(A + "ma-bg.png").extract({ left: 100, top: 40, width: 632, height: 1160 }).resize(900, 1350, { fit: "cover", position: "bottom" }).toBuffer(), F, "sky");
  await save(await sharp(A + "ma-floor.png").resize(1000, 1000).median(5).toBuffer(), F, "floor", 80);
  await save(await lay(900, 1350, [[await round("ma-floor.png", 800), 0, 450, 1075]]), F, "cover");
  await save(await lay(1080, 620, [["ma-man", 560, 540, 610], ["banana", 520, 150, 615], ["banana", 520, 930, 615, { flip: true }], ["lamp", 360, 270, 618], ["lamp", 360, 810, 618]]), F, "closing");

  F = "popup-peacock";
  await copy(F, { arch: ["pe-arch", 1200], peacock: ["pe-cock", 900], "lotus-tall": ["lotus-tall", 560], "lotus-low": ["lotus-low", 320], "lotus-bud": ["lotus-bud", 300], crest: ["lotus-bud", 260], divider: ["lotus-low", 170] });
  await save(await vivid(await img("pe-cock", 900)), F, "peacock");
  await save(await sharp(A + "pe-bg.png").resize(900, 1350, { fit: "cover" }).modulate({ brightness: 1.35, saturation: 1.05 }).toBuffer(), F, "sky");
  await save(await sharp(A + "pe-floor.png").resize(1000, 1000).toBuffer(), F, "floor", 80);
  const lotus = await sharp(await lift("pe-floor.png", 60, 100)).resize(800, 800).png().toBuffer();
  await save(await lay(900, 1350, [[lotus, 0, 450, 1075]]), F, "cover");
  await save(await lay(1080, 620, [["pe-cock", 600, 270, 615], ["pe-cock", 600, 810, 615, { flip: true }], ["lotus-low", 300, 540, 618]]), F, "closing");

  F = "popup-thottil";
  await copy(F, { cradle: ["cr-cradle", 950], mobile: ["cr-mobile", 330], elephant: ["elephant", 340], parrot: ["parrot", 360], basket: ["basket", 240], blocks: ["blocks", 270], crest: ["elephant", 240], divider: ["cr-mobile", 190] });
  await save(await sharp(A + "cr-bg.png").resize(900, 1350, { fit: "cover" }).modulate({ saturation: 1.35 }).toBuffer(), F, "sky");
  await save(await sharp(A + "cr-bg.png").extract({ left: 10, top: 1080, width: 212, height: 160 }).resize(1000, 760).modulate({ saturation: 1.2 }).toBuffer(), F, "floor", 80);
  await save(await lay(900, 1350, [["cr-mobile", 270, 450, 350, { w: 800 }], ["elephant", 230, 235, 1192], ["blocks", 210, 470, 1194], ["parrot", 240, 690, 1194]]), F, "cover");
  await save(await lay(1080, 620, [["cr-cradle", 560, 540, 610], ["elephant", 250, 170, 612], ["parrot", 270, 900, 612], ["basket", 170, 330, 616]]), F, "closing");
})();
