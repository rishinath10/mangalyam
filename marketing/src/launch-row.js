const { chromium } = require("playwright");
const fs = require("fs");
const R = "/home/user/mangalyam/";
const d = (p, t = "webp") => `data:image/${t};base64,` + fs.readFileSync(R + p).toString("base64");
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(R + "app/fonts/" + f).toString("base64")})`;
let s = 11; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
let stars = ""; for (let i = 0; i < 90; i++) { const z = 3 + rnd() * 6; stars += `<i style="left:${rnd() * 3240}px;top:${rnd() * 1350}px;width:${z}px;height:${z}px;opacity:${0.25 + rnd() * 0.6}"></i>`; }
const html = `<style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-italic.woff2")};font-weight:500;font-style:italic}
@font-face{font-family:J;src:${font("jost-latin-500-normal.woff2")};font-weight:500}
body{margin:0;width:3240px;height:1350px;overflow:hidden;position:relative;color:#faf5ea;font-family:J;
background:radial-gradient(ellipse 700px 600px at 540px 700px,#6a1529,transparent),radial-gradient(ellipse 800px 650px at 1620px 640px,#5b1224,transparent),radial-gradient(ellipse 700px 600px at 2700px 700px,#6a1529,transparent),#22060e}
i{position:absolute;border-radius:50%;background:#ebd79b;box-shadow:0 0 12px 3px rgba(235,215,155,.5)}
.a{position:absolute}.k{letter-spacing:.3em;text-transform:uppercase;color:#ebd79b;font-size:30px}
.line{position:absolute;left:0;right:0;top:1180px;height:3px;background:linear-gradient(90deg,transparent,#c9a227 8%,#c9a227 92%,transparent)}
.d{font-family:C;font-weight:500}.it{font-style:italic;color:#ebd79b}
.m{filter:drop-shadow(0 30px 34px rgba(0,0,0,.5))}
.ph{border-radius:56px;border:9px solid #2b1a12;box-shadow:0 0 0 3px #c9a227,0 40px 80px rgba(0,0,0,.6);overflow:hidden}
.pill{display:inline-block;padding:26px 56px;border-radius:99px;background:linear-gradient(180deg,#e0bd4a,#b98f1c);color:#2a0711;font-size:46px;box-shadow:0 18px 40px rgba(0,0,0,.4)}
</style><body>${stars}<div class="line"></div>
<!-- tile 1 -->
<div class="a k" style="left:0;width:1080px;top:150px;text-align:center">Vanakkam!</div>
<div class="a d" style="left:0;width:1080px;top:215px;text-align:center;font-size:84px;line-height:1.05">Your celebration,<br><span class="it">beautifully invited</span></div>
<img class="a m" src="${d("public/mascot/namaste.webp")}" style="left:300px;top:470px;height:700px">
<!-- tile 2 -->
<div class="a d" style="left:1080px;width:1080px;top:120px;text-align:center;font-size:150px;letter-spacing:.03em">Mangalyam</div>
<div class="a k" style="left:1080px;width:1080px;top:300px;text-align:center;font-size:26px;letter-spacing:.24em">Celebrations that last a lifetime</div>
<div class="a ph" style="left:1385px;top:390px;width:300px;height:620px;transform:rotate(-7deg)"><img src="${d("public/templates/kanchi-rani/scene.webp")}" style="width:100%;height:100%;object-fit:cover"></div>
<div class="a ph" style="left:1555px;top:370px;width:320px;height:660px;z-index:2"><img src="${d("public/templates/thanjavur/scene.webp")}" style="width:100%;height:100%;object-fit:cover"></div>
<div class="a ph" style="left:1745px;top:400px;width:300px;height:620px;transform:rotate(7deg);z-index:1"><img src="${d("public/templates/kanchi-mayil/scene.webp")}" style="width:100%;height:100%;object-fit:cover"></div>
<div class="a k" style="left:1080px;width:1080px;top:1080px;text-align:center;font-size:28px">Weddings · Poojas · Birthdays · More</div>
<!-- tile 3 -->
<div class="a d" style="left:2160px;width:1080px;top:150px;text-align:center;font-size:82px;line-height:1.08">Share on WhatsApp.<br><span class="it">Track every RSVP.</span></div>
<div class="a" style="left:2160px;width:1080px;top:395px;text-align:center"><span class="pill">Free until 31 December</span></div>
<div class="a d it" style="left:2160px;width:1080px;top:525px;text-align:center;font-size:76px">mangalyam.my</div>
<img class="a m" src="${d("public/mascot/wave.webp")}" style="left:2470px;top:660px;height:510px">
</body>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3240, height: 1350 } });
  await p.setContent(html); await p.waitForTimeout(800);
  const out = R + "marketing/posts/launch-row/";
  await p.screenshot({ path: out + "full-row.png" });
  for (let i = 0; i < 3; i++) await p.screenshot({ path: out + `post-${i + 1}.png`, clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
  await b.close();
})();
