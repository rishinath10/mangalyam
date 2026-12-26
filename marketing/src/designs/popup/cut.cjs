// Turns painted cut-outs into paper ones: each gets a cream die-cut edge, the
// way a real pop-up card is cut. node marketing/src/designs/popup/cut.cjs
const sharp = require("sharp");
const P = "public/templates/pongal/", O = "public/templates/popup-pongal/";
const EDGE = 7;
async function cut(src, name, h) {
  const art = await sharp(src).trim().resize({ height: h }).extend({ top: 14, left: 14, right: 14, bottom: 0, background: "#0000" }).png().toBuffer();
  const { width, height } = await sharp(art).metadata();
  const mask = await sharp(art).extractChannel(3).blur(EDGE).threshold(26).blur(0.8).raw().toBuffer();
  const paper = await sharp({ create: { width, height, channels: 3, background: "#FFF8E8" } }).joinChannel(mask, { raw: { width, height, channels: 1 } }).png().toBuffer();
  await sharp(paper).composite([{ input: art }]).webp({ quality: 84 }).toFile(O + name + ".webp");
  console.log(name, width, height);
}
(async () => {
  await cut(P + "cane.webp", "cane", 1100);
  await cut(P + "pot.webp", "pot", 720);
  await cut(P + "turmeric.webp", "turmeric", 760);
  await cut("public/templates/chettinad/divider.webp", "garland", 110);
  await sharp(P + "bg.webp").resize(900, 1350, { fit: "cover", position: "bottom" }).webp({ quality: 80 }).toFile(O + "sky.webp");
  await sharp(P + "floor.webp").resize(1000, 1000, { fit: "fill" }).webp({ quality: 80 }).toFile(O + "kolam.webp");
  await sharp("public/templates/modern-minimal/kolam.webp").resize(700).webp({ quality: 80 }).toFile(O + "cover-kolam.webp");
})();
