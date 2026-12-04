// "Lock it in free for 2027" Instagram carousel: three 1080×1350 slides cut
// from one 3240-wide canvas, so the constellations carry across the swipe.
const { chromium } = require("playwright");
const fs = require("fs");
const R = "/home/user/mangalyam/";
const d = (p, t = "webp") => `data:image/${t};base64,` + fs.readFileSync(R + p).toString("base64");
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(R + "app/fonts/" + f).toString("base64")})`;
let s = 27; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
let stars = ""; for (let i = 0; i < 100; i++) { const z = 3 + rnd() * 6; stars += `<i style="left:${rnd() * 3240}px;top:${rnd() * 1350}px;width:${z}px;height:${z}px;opacity:${0.25 + rnd() * 0.6}"></i>`; }

// One invitation card (the template's own artwork with names laid on it), drawn at 300×530 then scaled.
const card = ({ x, y, sc = 1, rot = 0, t, top, bot, w, kind, n1, n2, date, venue, ink = "#faf5ea", acc = "#ebd79b", shadow = true }) => `
<div class="a ph" style="left:${x}px;top:${y}px;width:300px;height:530px;transform:rotate(${rot}deg) scale(${sc});transform-origin:top left">
<img src="${d("public/templates/" + t + "/scene.webp")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<div style="position:absolute;left:${(100 - w) / 2}%;width:${w}%;top:${top}%;bottom:${bot}%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${ink};${shadow ? "text-shadow:0 2px 8px rgba(0,0,0,.6)" : ""}">
<div style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:${acc}">${kind}</div>
<div class="d" style="font-size:${n2 ? 40 : 36}px;line-height:1;margin-top:12px">${n1}</div>
${n2 ? `<div class="d it" style="font-size:20px;margin:2px 0;color:${acc}">&amp;</div><div class="d" style="font-size:40px;line-height:1">${n2}</div>` : ""}
<div style="width:50px;height:1px;background:#c9a227;margin:12px 0"></div>
<div style="font-size:13px;letter-spacing:.04em">${date}</div>
<div style="font-size:12px;margin-top:5px;color:${acc}">${venue}</div></div></div>`;

const cons = (pts, links) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf" filter="url(#gl)"/>`).join("") + links.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#c9a227" stroke-opacity=".55" stroke-width="2"/>`).join("");
const constellations = `<svg class="a" style="left:0;top:0;z-index:0" width="3240" height="1350"><defs><filter id="gl" x="-3" y="-3" width="7" height="7"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${cons([[960, 120, 4], [1040, 70, 6], [1120, 130, 4], [1190, 80, 5]], [[0, 1], [1, 2], [2, 3]])}
${cons([[930, 1040, 5], [1010, 1100, 4], [1090, 1060, 6], [1170, 1120, 4], [1230, 1070, 4]], [[0, 1], [1, 2], [2, 3], [3, 4]])}
${cons([[2050, 150, 4], [2120, 90, 5], [2200, 140, 4], [2270, 80, 6], [2240, 200, 4]], [[0, 1], [1, 2], [2, 3], [2, 4]])}
${cons([[2060, 1010, 4], [2140, 1080, 6], [2230, 1050, 4], [2300, 1120, 5]], [[0, 1], [1, 2], [2, 3]])}
</svg>`;

const step = (n, title, sub, y) => `<div class="a" style="left:1190px;top:${y}px;width:860px;display:flex;align-items:center;gap:36px">
<div class="num d">${n}</div><div><div class="d" style="font-size:58px;line-height:1.05">${title}</div><div style="font-size:28px;color:#ebd79b;margin-top:8px">${sub}</div></div></div>`;

const html = `<style>
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-normal.woff2")};font-weight:500}
@font-face{font-family:C;src:${font("cormorant-garamond-latin-500-italic.woff2")};font-weight:500;font-style:italic}
@font-face{font-family:J;src:${font("jost-latin-400-normal.woff2")};font-weight:400}
@font-face{font-family:J;src:${font("jost-latin-500-normal.woff2")};font-weight:500}
body{margin:0;width:3240px;height:1350px;overflow:hidden;position:relative;color:#faf5ea;font-family:J;font-weight:400;
background:radial-gradient(ellipse 700px 600px at 540px 640px,#6a1529,transparent),radial-gradient(ellipse 800px 650px at 1620px 640px,#5b1224,transparent),radial-gradient(ellipse 700px 600px at 2700px 640px,#6a1529,transparent),#22060e}
i{position:absolute;border-radius:50%;background:#ebd79b;box-shadow:0 0 12px 3px rgba(235,215,155,.5)}
.a{position:absolute}.k{letter-spacing:.3em;text-transform:uppercase;color:#ebd79b;font-size:30px;font-weight:500}
.line{position:absolute;left:0;right:0;top:1180px;height:3px;background:linear-gradient(90deg,transparent,#c9a227 8%,#c9a227 92%,transparent)}
.d{font-family:C;font-weight:500;font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1}.it{font-style:italic;color:#ebd79b}
.m{filter:drop-shadow(0 30px 34px rgba(0,0,0,.5))}
.ph{border-radius:44px;border:8px solid #2b1a12;box-shadow:0 0 0 3px #c9a227,0 40px 80px rgba(0,0,0,.6);overflow:hidden}
.pill{display:inline-block;padding:24px 54px;border-radius:99px;background:linear-gradient(180deg,#e0bd4a,#b98f1c);color:#2a0711;font-size:44px;font-weight:500;box-shadow:0 18px 40px rgba(0,0,0,.4)}
.foot{display:inline-block;padding:16px 46px;border-radius:99px;border:2px solid #c9a227;background:rgba(25,4,9,.6);color:#ebd79b;font-size:32px;letter-spacing:.08em}
.num{flex:none;width:118px;height:118px;border-radius:50%;display:grid;place-items:center;font-size:66px;color:#2a0711;background:linear-gradient(180deg,#e6c55a,#c29a22);box-shadow:0 14px 30px rgba(0,0,0,.4)}
.strike{position:relative;display:inline-block}.strike::after{content:"";position:absolute;left:-5%;right:-5%;top:50%;height:10px;border-radius:6px;background:linear-gradient(90deg,#e6c55a,#c29a22);transform:rotate(-6deg)}
.fine{font-size:22px;color:#d9c9a8;letter-spacing:.02em}
</style><body>${stars}${constellations}<div class="line"></div>

<!-- slide 1: the offer -->
<div class="a k" style="left:0;width:1080px;top:110px;text-align:center">Celebrating in 2027?</div>
<div class="a d" style="left:0;width:1080px;top:170px;text-align:center;font-size:82px;line-height:1.04">Lock in your<br>e-invitation</div>
<div class="a d" style="left:70px;top:420px;width:500px;text-align:center">
  <div class="strike" style="font-size:130px;line-height:1;opacity:.85">RM45</div>
  <div class="it" style="font-size:210px;line-height:.95;text-shadow:0 0 50px rgba(235,215,155,.5)">FREE</div>
  <div class="k" style="font-family:J;font-size:26px;letter-spacing:.22em;margin-top:22px">until 31 Dec 2026</div>
  <div style="font-family:J;font-size:28px;margin-top:34px;line-height:1.45;color:#faf5ea">Publish it now,<br>use it for your big day<br>next year.</div>
</div>
${card({ x: 640, y: 430, sc: 1.12, rot: 4, t: "kanchi-rani", top: 18, bot: 22, w: 56, kind: "Wedding", n1: "Kavitha", n2: "Arun", date: "Sunday · 14 February 2027", venue: "Sri Murugan Hall, Klang" })}
<img class="a m" src="${d("public/mascot/card.webp")}" style="left:540px;top:830px;height:340px">

<!-- slide 2: how it works -->
<div class="a k" style="left:1080px;width:1080px;top:110px;text-align:center">How it works</div>
<div class="a d" style="left:1080px;width:1080px;top:170px;text-align:center;font-size:80px;line-height:1.04">Make it now,<br><span class="it">celebrate in 2027</span></div>
${step(1, "Pick a design", "Kanchipuram silk, Thanjavur gold & more", 450)}
${step(2, "Add your 2027 date", "Names, venue, programme, photos", 640)}
${step(3, "Publish by 31 Dec", "Free, with everything included", 830)}
<div class="a" style="left:1080px;width:1080px;top:1030px;text-align:center;font-size:30px">Stays live for your event · RSVPs included · <span style="color:#ebd79b">edit anytime</span></div>
<div class="a fine" style="left:1080px;width:1080px;top:1090px;text-align:center">Free for invitations published by 31 Dec 2026, 11:59 PM (Malaysia time).</div>

<!-- slide 3: every occasion -->
<div class="a k" style="left:2160px;width:1080px;top:110px;text-align:center">For every celebration</div>
<div class="a d" style="left:2160px;width:1080px;top:170px;text-align:center;font-size:80px;line-height:1.04">Weddings, birthdays,<br><span class="it">blessings & homes</span></div>
${card({ x: 2196, y: 440, sc: 0.84, rot: -5, t: "thanjavur", top: 30, bot: 18, w: 50, kind: "Engagement", n1: "Priya", n2: "Karthik", date: "Sat · 9 January 2027", venue: "Grand Ballroom, Ipoh" })}
<!-- placeholder cards replaced below -->
__CARDS3__
<div class="a" style="left:2160px;width:1080px;top:1040px;text-align:center"><span class="pill">Free until 31 December</span></div>

<div class="a" style="left:0px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
<div class="a" style="left:1080px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
<div class="a" style="left:2160px;width:1080px;top:1222px;text-align:center"><span class="foot">www.mangalyam.my</span></div>
</body>`;

const cards3 = [
  card({ x: 2440, y: 420, sc: 0.84, rot: -1.5, t: "kanchi-mayil", top: 18, bot: 22, w: 56, kind: "60th Birthday", n1: "Rajendran", n2: "", date: "Sun · 7 March 2027", venue: "Seri Pacific Hotel, KL" }),
  card({ x: 2684, y: 420, sc: 0.84, rot: 1.5, t: "mayil", top: 22, bot: 22, w: 58, kind: "Naming Ceremony", n1: "Baby Aadhya", n2: "", date: "Sun · 24 January 2027", venue: "Our home, Shah Alam" }),
  card({ x: 2918, y: 440, sc: 0.84, rot: 5, t: "griha-pravesham", top: 26, bot: 30, w: 60, kind: "Housewarming", n1: "The Kumar Family", n2: "", date: "Sun · 21 February 2027", venue: "Taman Desa, Kuala Lumpur", ink: "#3a1a12", acc: "#8a5a12", shadow: false }),
].join("");

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3240, height: 1350 } });
  await p.setContent(html.replace("__CARDS3__", cards3)); await p.waitForTimeout(800);
  const out = R + "marketing/posts/promo-2027/";
  fs.mkdirSync(out, { recursive: true });
  await p.screenshot({ path: out + "full-row.png" });
  for (let i = 0; i < 3; i++) await p.screenshot({ path: out + `slide-${i + 1}.png`, clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
  await b.close();
})();
