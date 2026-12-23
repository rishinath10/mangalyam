// Builds the Pongal layers and the flat still (the fallback) from one layout.
const sharp = require("sharp");
const S = process.argv[2], O = process.argv[3];
const L = JSON.parse(require("fs").readFileSync(process.argv[4], "utf8"));
(async () => {
  // Layers.
  await sharp(S + "/../pongal-art/bg.jpg").resize(1080, 1920, { fit: "cover" }).webp({ quality: 80 }).toFile(O + "/bg.webp");
  await sharp(S + "/pot-cut.png").resize({ height: 1100 }).webp({ quality: 85, alphaQuality: 90 }).toFile(O + "/pot.webp");
  await sharp(S + "/turmeric-cut.png").resize({ height: 1200 }).webp({ quality: 85, alphaQuality: 90 }).toFile(O + "/turmeric.webp");
  await sharp(S + "/cane-cut.png").resize({ height: 1700 }).webp({ quality: 85, alphaQuality: 90 }).toFile(O + "/cane.webp");
  await sharp(S + "/pot-cut.png").resize({ height: 320 }).webp({ quality: 88 }).toFile(O + "/crest.webp");
  // The kolam seen at a low angle: squashed, with its edge melting into the ground.
  const FW = 1200, FH = 360;
  const mask = Buffer.from(`<svg width="${FW}" height="${FH}"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="70%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="${FW/2}" cy="${FH/2}" rx="${FW/2}" ry="${FH/2}" fill="url(#g)"/></svg>`);
  const sq = await sharp(S + "/../pongal-art/kolam.jpg").resize(FW, FH, { fit: "fill" }).ensureAlpha().toBuffer();
  await sharp(sq).composite([{ input: await sharp(mask).png().toBuffer(), blend: "dest-in" }]).webp({ quality: 80, alphaQuality: 85 }).toFile(O + "/floor.webp");
  const shadow = Buffer.from(`<svg width="500" height="90"><defs><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><ellipse cx="250" cy="45" rx="215" ry="26" fill="#3a1d08" opacity=".55" filter="url(#b)"/></svg>`);
  await sharp(shadow).webp({ quality: 85, alphaQuality: 85 }).toFile(O + "/shadow.webp");

  // The still: every layer where the 3D camera sees it at rest.
  const comp = [];
  for (const l of [...L.layers].sort((a, b) => a.z - b.z)) {
    if (l.id === "bg") continue;
    let img = sharp(O + "/" + l.src.split("/").pop());
    const m = await img.metadata();
    const w = Math.round(l.w ?? (l.h * m.width) / m.height), h = Math.round(l.h);
    let buf = await sharp(O + "/" + l.src.split("/").pop()).resize(w, h, { fit: "fill" }).toBuffer();
    if (l.flip) buf = await sharp(buf).flop().toBuffer();
    let left = Math.round(l.cx - w / 2), top = Math.round(l.bottom - h);
    // Clip to the frame (sharp refuses overlays that hang off the edge).
    const x0 = Math.max(0, -left), y0 = Math.max(0, -top);
    const x1 = Math.min(w, 1080 - left), y1 = Math.min(h, 1920 - top);
    if (x1 <= x0 || y1 <= y0) continue;
    buf = await sharp(buf).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).toBuffer();
    comp.push({ input: buf, left: left + x0, top: top + y0 });
  }
  await sharp(O + "/bg.webp").composite(comp).webp({ quality: 82 }).toFile(O + "/scene.webp");
  await sharp(O + "/scene.webp").resize(360, 640).webp({ quality: 78 }).toFile(O + "/scene-sm.webp");
  // The page foot: plants either side of the pot on the kolam.
  console.log("done");
})();
