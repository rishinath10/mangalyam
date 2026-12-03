const { chromium } = require("playwright");
const fs = require("fs");
const R = "/home/user/mangalyam/";
const d = (p, t = "webp") => `data:image/${t};base64,` + fs.readFileSync(R + p).toString("base64");
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(R + "app/fonts/" + f).toString("base64")})`;
let s = 11; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
let stars = ""; for (let i = 0; i < 90; i++) { const z = 3 + rnd() * 6; stars += `<i style="left:${rnd() * 3240}px;top:${rnd() * 1350}px;width:${z}px;height:${z}px;opacity:${0.25 + rnd() * 0.6}"></i>`; }
const card = (x, t, top, bot, w, kind, n1, n2, date, venue) => `<div class="a ph" style="left:${x}px;top:400px;width:300px;height:530px">
<img src="${d("public/templates/" + t + "/scene.webp")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<div style="position:absolute;left:${(100 - w) / 2}%;width:${w}%;top:${top}%;bottom:${bot}%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#faf5ea;text-shadow:0 2px 8px rgba(0,0,0,.6)">
<div style="font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#ebd79b">${kind}</div>
<div class="d" style="font-size:42px;line-height:1;margin-top:12px">${n1}</div>
<div class="d it" style="font-size:20px;margin:2px 0">${n2.startsWith("Turns") ? "" : "&amp;"}</div>
<div class="d" style="font-size:${n2.startsWith("Turns") ? 24 : 42}px;line-height:1;${n2.startsWith("Turns") ? "color:#ebd79b;font-style:italic" : ""}">${n2}</div>
<div style="width:50px;height:1px;background:#c9a227;margin:12px 0"></div>
<div style="font-size:13px;letter-spacing:.04em">${date}</div>
<div style="font-size:12px;margin-top:5px;color:#ebd79b">${venue}</div></div></div>`;
const cons = (pts, links) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf" filter="url(#gl)"/>`).join("") + links.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#c9a227" stroke-opacity=".55" stroke-width="2"/>`).join("");
const constellations = `<svg class="a" style="left:0;top:0;z-index:0" width="3240" height="1350"><defs><filter id="gl" x="-3" y="-3" width="7" height="7"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${cons([[905, 300, 5], [985, 230, 4], [1060, 270, 6], [1130, 190, 4], [1205, 250, 5], [1150, 345, 4]], [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 4]])}
${cons([[880, 1010, 4], [960, 1080, 6], [1050, 1040, 4], [1110, 1120, 5], [1180, 1075, 4]], [[0, 1], [1, 2], [2, 3], [3, 4]])}
${cons([[2150, 470, 4], [2220, 560, 6], [2175, 660, 4], [2260, 760, 5], [2210, 870, 4], [2290, 960, 6], [2360, 880, 4]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]])}
${cons([[2050, 160, 4], [2125, 230, 5], [2205, 180, 4], [2275, 110, 6]], [[0, 1], [1, 2], [2, 3]])}
</svg>`;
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
.foot{display:inline-block;padding:16px 46px;border-radius:99px;border:2px solid #c9a227;background:rgba(25,4,9,.6);color:#ebd79b;font-size:32px;letter-spacing:.08em}
</style><body>${stars}${constellations}<div class="line"></div>
<!-- tile 1 -->
<div class="a k" style="left:0;width:1080px;top:150px;text-align:center">Vanakkam!</div>
<div class="a d" style="left:0;width:1080px;top:215px;text-align:center;font-size:84px;line-height:1.05">Your celebration,<br><span class="it">beautifully invited</span></div>
<img class="a m" src="${d("public/mascot/namaste.webp")}" style="left:540px;top:470px;height:700px;transform:translateX(-50%)">
<!-- tile 2 -->
<div class="a d" style="left:1080px;width:1080px;top:120px;text-align:center;font-size:150px;letter-spacing:.03em">Mangalyam</div>
<div class="a k" style="left:1080px;width:1080px;top:300px;text-align:center;font-size:26px;letter-spacing:.24em">Celebrations that last a lifetime</div>
${card(1146,"kanchi-rani",18,22,56,"Wedding","Kavitha","Arun","Sunday · 14 June 2026","Sri Murugan Hall, Klang")}
${card(1470,"thanjavur",30,18,50,"Engagement","Priya","Karthik","Saturday · 9 May 2026","Grand Ballroom, Ipoh")}
${card(1794,"kanchi-mayil",18,22,56,"60th Birthday","Rajendran","Turns 60","Sunday · 2 August 2026","Seri Pacific Hotel, KL")}
<div class="a k" style="left:1080px;width:1080px;top:990px;text-align:center;font-size:28px">Weddings · Poojas · Birthdays · More</div>
<!-- tile 3 -->
<div class="a d" style="left:2160px;width:1080px;top:150px;text-align:center;font-size:82px;line-height:1.08">Share on WhatsApp.<br><span class="it">Track every RSVP.</span></div>
<div class="a" style="left:2160px;width:1080px;top:395px;text-align:center"><span class="pill">Free until 31 December</span></div>
<img class="a m" src="${d("public/mascot/wave.webp")}" style="left:2700px;top:560px;height:610px;transform:translateX(-50%)">
<div class="a" style="left:0px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
<div class="a" style="left:1080px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
<div class="a" style="left:2160px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
</body>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3240, height: 1350 } });
  await p.setContent(html); await p.waitForTimeout(800);
  const out = R + "marketing/posts/launch-row/";
  await p.screenshot({ path: out + "full-row.png" });
  for (let i = 0; i < 3; i++) await p.screenshot({ path: out + `post-${i + 1}.png`, clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
  await b.close();
})();
