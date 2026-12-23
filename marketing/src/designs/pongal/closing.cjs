const sharp = require("sharp");
const O = process.argv[2];
(async () => {
  const W = 1080, H = 640;
  const put = async (f, h, cx, bottom, flip, w) => {
    let img = sharp(O + "/" + f);
    const m = await img.metadata();
    const ww = Math.round(w ?? (h * m.width) / m.height);
    let b = await sharp(O + "/" + f).resize(ww, h, { fit: "fill" }).toBuffer();
    if (flip) b = await sharp(b).flop().toBuffer();
    let left = Math.round(cx - ww / 2), top = Math.round(bottom - h);
    const x0 = Math.max(0, -left), y0 = Math.max(0, -top), x1 = Math.min(ww, W - left), y1 = Math.min(h, H - top);
    b = await sharp(b).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).toBuffer();
    return { input: b, left: left + x0, top: top + y0 };
  };
  const layers = [
    await put("floor.webp", 300, 540, 660, false, 1100),
    await put("cane.webp", 560, 70, 690, true),
    await put("shadow.webp", 70, 545, 605, false, 380),
    await put("pot.webp", 420, 540, 590),
    await put("turmeric.webp", 470, 920, 680),
  ];
  // The top melts into the page.
  const fade = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  const base = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png().toBuffer();
  await sharp(base).composite([{ input: await sharp(fade).png().toBuffer(), blend: "dest-in" }]).webp({ quality: 82, alphaQuality: 85 }).toFile(O + "/closing.webp");
  console.log("closing ok");
})();
