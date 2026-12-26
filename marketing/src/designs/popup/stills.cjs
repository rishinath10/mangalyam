// Photographs a pop-up card, closed and open, for the still pictures. Needs the
// site running with an invitation on the design:
//   node marketing/src/designs/popup/stills.cjs http://localhost:3311/i/<slug> public/templates/<folder>
const { chromium } = require("playwright");
const sharp = require("sharp");
const [, , url, out] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  // The page's clock is stepped by hand, so a slow machine draws every frame.
  await c.addInitScript(() => {
    let t = 1000;
    const q = [];
    const real = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => q.push(f);
    performance.now = () => t;
    // Nothing is drawn while fast-forwarding, only the frame photographed.
    const P = WebGL2RenderingContext.prototype;
    for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
      const draw = P[k];
      P[k] = function (...a) { if (!window.skip) return draw.apply(this, a); };
    }
    window.step = (ms) => { t += ms; q.splice(0).forEach((f) => f(t)); };
    real(function k() { if (!window.hold) window.step(16); real(k); });
  });
  const g = await c.newPage();
  await g.goto(url, { waitUntil: "networkidle" });
  await g.addStyleTag({ content: ".inv-seal,.inv-popup-still,.art-scene-text,.art-particles,.inv-bar,.art-popup-hint,.inv-greeter,.consent,.art-scene::after{display:none!important}" });
  await g.waitForSelector(".art-popup[data-ready]");
  await g.waitForTimeout(1200);
  const save = async (name, w) => sharp(await g.screenshot()).resize(w).webp({ quality: 82 }).toFile(`${out}/${name}.webp`);
  await save("closed", 1080);
  await g.evaluate(() => { window.hold = true; document.querySelector(".inv-seal").click(); });
  await g.waitForTimeout(200);
  await g.evaluate(() => { window.skip = true; for (let i = 0; i < 200; i++) window.step(33); window.skip = false; window.step(16); });
  await g.evaluate(() => scrollTo(0, 0));
  await g.waitForTimeout(200);
  await save("scene", 1080);
  await save("scene-sm", 360);
  await b.close();
})();
