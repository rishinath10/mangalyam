#!/usr/bin/env python3
"""TikTok: 'RSVP replies every Malaysian Indian wedding gets'. Funny reply cards,
then the real replies page sorting them. Names are made up."""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(os.path.dirname(HERE))
STEP = 2.6; T0 = 2.6; TW = 1.8
DASH = 7.85
TEND = T0 + 6 * STEP
END = round(TEND + TW + 0.1 + DASH, 2)
DUR = round(END + 3.5, 2)
REPLIES = [
  # name, initials, colour, attending, party, message, reaction
  ("Ravi Uncle", "RU", "#b5651d", True, 9, "Me + wife. Also amma, appa, athai, 3 kids and the driver 😅", "Party of 2… <i>then 9</i> 😳"),
  ("Kavitha Aunty", "KA", "#7a1427", False, 0, "Sorry ma, got kenduri same day 🙏 Will come for the reception!", "The kenduri <i>always</i> wins 😭"),
  ("Suresh", "S", "#2f6f5e", True, 4, "Attending! What time is lunch ah? 🍛 Asking for the whole family.", "Priorities <i>sorted</i> 🍛"),
  ("Deepa & Arun", "DA", "#6b4fa0", True, 2, "Coming, but will be a bit late. Malaysian timing 😌", "Muhurtham 9am. <i>See you 11am.</i>"),
  ("Periappa", "P", "#4a5a6a", True, 1, "👍", "That's it. <i>That's the reply.</i>"),
  ("Vinod", "V", "#a3712a", True, 2, "Can I bring Rocky? He's family also 🐶", "Even Rocky replied <i>faster</i> 🐶"),
]
CSS = """
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-normal.woff2); font-weight: 500; }
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-italic.woff2); font-weight: 500; font-style: italic; }
@font-face { font-family: "J"; src: url(assets/jost-latin-400-normal.woff2); font-weight: 400; }
@font-face { font-family: "J"; src: url(assets/jost-latin-500-normal.woff2); font-weight: 500; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #160308; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "J", sans-serif; }
.clip { position: absolute; inset: 0; }
.serif { font-family: "C", serif; font-weight: 500; }
.bg { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 60% at 50% 45%, #5e1326 0%, #2b0713 58%, #160308 100%); }
.sp { position: absolute; border-radius: 50%; background: #EBD79B; box-shadow: 0 0 12px 3px rgba(235,215,155,.5); }
.hook { position: absolute; left: 70px; right: 70px; top: 640px; text-align: center; color: #FFF7E6; font-size: 104px; line-height: 1.02; }
.hook i { color: #F3D98A; font-style: italic; display: block; font-size: 84px; margin-top: 18px; }
.bell { position: absolute; left: 50%; top: 1130px; transform: translateX(-50%); padding: 22px 40px; border-radius: 99px; white-space: nowrap;
  background: rgba(255,253,247,.96); color: #2A1712; font-size: 40px; box-shadow: 0 20px 40px -16px rgba(0,0,0,.6); }
.bell b { display: inline-grid; place-items: center; width: 56px; height: 56px; margin-left: 12px; border-radius: 50%; background: #c0392b; color: #fff; font-size: 30px; font-weight: 500; vertical-align: middle; }
.topcap { position: absolute; left: 70px; right: 70px; top: 270px; text-align: center; }
.topcap span { display: inline-block; padding: 20px 40px 24px; border-radius: 36px; background: rgba(28,6,12,.55); border: 2px solid rgba(235,215,155,.35);
  color: #FFF7E6; font-family: "C", serif; font-weight: 500; font-size: 56px; line-height: 1.1; }
.topcap span i { font-style: italic; color: #F3D98A; }
.card { position: absolute; left: 70px; width: 940px; top: 760px; padding: 40px 44px 44px; border-radius: 44px; background: #FFFDF7;
  box-shadow: 0 40px 80px -30px rgba(0,0,0,.75), inset 0 2px 0 #fff; border: 2px solid rgba(201,154,62,.45); transform-origin: 50% 0; }
.who { display: flex; align-items: center; gap: 24px; }
.av { width: 92px; height: 92px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-size: 36px; font-weight: 500; flex: none; }
.nm { font-size: 48px; color: #2A1712; font-weight: 500; line-height: 1.1; }
.when { font-size: 26px; color: #8a7462; margin-top: 4px; }
.st { margin-left: auto; padding: 14px 26px; border-radius: 99px; font-size: 30px; font-weight: 500; white-space: nowrap; }
.yes { background: #e3f3e9; color: #1F7A4D; border: 2px solid #9fd1b4; }
.no { background: #fbe7e7; color: #a12a2a; border: 2px solid #e9b1b1; }
.msg { margin-top: 30px; padding: 30px 34px; border-radius: 30px 30px 30px 8px; background: #F6EEDD; color: #2A1712; font-size: 44px; line-height: 1.3; }
.msg.big { font-size: 150px; line-height: 1; padding: 26px 34px; background: transparent; }
.react { position: absolute; left: 60px; right: 60px; top: 1350px; text-align: center; color: #FFF3D6; font-size: 64px; line-height: 1.1; text-shadow: 0 4px 20px rgba(0,0,0,.5); }
.react i { color: #F3D98A; font-style: italic; }
.twist { position: absolute; left: 60px; right: 60px; top: 760px; text-align: center; color: #FFF7E6; font-size: 110px; line-height: 1.02; }
.twist i { color: #F3D98A; font-style: italic; }
.chip { position: absolute; left: 50%; top: 1596px; transform: translateX(-50%); white-space: nowrap; padding: 24px 40px; border-radius: 99px; background: linear-gradient(180deg,#8b1a30,#5e1326); color: #FFF3D6; font-size: 38px; font-weight: 500; border: 2px solid #E6C55A; box-shadow: 0 24px 50px -18px rgba(61,7,18,.7); }
.chip b { color: #F3D98A; font-weight: 500; }
.cream { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 60% at 50% 40%, #FFFDF6 0%, #F8EFDC 60%, #EFE2C6 100%); }
.dh { position: absolute; left: 60px; right: 60px; top: 228px; text-align: center; color: #3A1A12; font-size: 76px; line-height: 1.04; }
.dh i { color: #7A1427; font-style: italic; }
.frame { position: absolute; left: 37px; top: 449px; width: 1006px; height: 1106px; border-radius: 44px; overflow: hidden;
  border: 3px solid rgba(169,133,26,.5); box-shadow: 0 40px 80px -36px rgba(96,62,18,.6); background: #fffaf0; }
.frame video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.end-bg { position: absolute; inset: 0; background: radial-gradient(ellipse 85% 55% at 50% 42%, #5e1326 0%, #2b0713 55%, #160308 100%); }
.c { position: absolute; left: 80px; right: 80px; text-align: center; }
.endline { color: #FAF5EA; font-size: 84px; line-height: 1.06; }
.endline i { font-style: italic; color: #EBD79B; }
.gold-pill { display: inline-block; padding: 26px 64px; border-radius: 99px; background: linear-gradient(180deg, #F0D46E, #C29A22); color: #2a0711; font-size: 50px; font-weight: 500; box-shadow: 0 18px 44px -12px rgba(230,197,90,.6); }
"""
STAR = "M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"

def sparkles(n, seed):
    s = seed; out = []
    for _ in range(n):
        vals = []
        for _ in range(4):
            s = (s * 9301 + 49297) % 233280; vals.append(s / 233280)
        out.append(f'<div class="sp" style="left:{vals[0]*1080:.0f}px;top:{vals[1]*1920:.0f}px;width:{2+vals[2]*5:.1f}px;height:{2+vals[2]*5:.1f}px;opacity:{.2+vals[3]*.6:.2f}"></div>')
    return "".join(out)

def cards():
    out = []
    for i, (nm, ini, col, yes, n, msg, react) in enumerate(REPLIES):
        st = (f'<div class="st yes">✓ Attending · <span id="n{i}">{2 if i == 0 else n}</span></div>' if yes
              else '<div class="st no">✗ Can\'t make it</div>')
        big = " big" if msg == "👍" else ""
        out.append(f'''<div class="card" id="card{i}"><div class="who"><div class="av" style="background:{col}">{ini}</div>
<div><div class="nm">{nm}</div><div class="when">replied just now</div></div>{st}</div>
<div class="msg{big}">{msg}</div></div>
<div class="react serif" id="react{i}">{react}</div>''')
    return "\n".join(out)

def script():
    js = []
    for i in range(len(REPLIES)):
        t = T0 + i * STEP
        js.append(f'tl.fromTo("#card{i}", {{opacity:0, y:420, scale:.92, rotation:{-3 if i%2 else 3}}}, {{opacity:1, y:0, scale:1, rotation:0, duration:.45, ease:"back.out(1.5)"}}, {t:.2f});')
        js.append(f'tl.fromTo("#react{i}", {{opacity:0, y:30}}, {{opacity:1, y:0, duration:.35, ease:"power2.out"}}, {t+.55:.2f});')
        js.append(f'tl.to("#react{i}", {{opacity:0, duration:.2}}, {t+STEP-.2:.2f});')
        if i + 1 < len(REPLIES):
            js.append(f'tl.to("#card{i}", {{y:-330, scale:.86, opacity:.28, duration:.45, ease:"power2.inOut"}}, {t+STEP:.2f});')
        if i >= 1:
            js.append(f'tl.to("#card{i-1}", {{opacity:0, y:-520, duration:.4}}, {t+STEP:.2f});')
    js.append(f'const cnt = {{v:2}}; tl.to(cnt, {{v:9, duration:1.0, ease:"power1.in", onUpdate:()=>{{document.getElementById("n0").textContent=Math.round(cnt.v)}}}}, {T0+.75:.2f});')
    js.append(f'tl.fromTo("#card0 .st", {{scale:1}}, {{scale:1.18, duration:.12, yoyo:true, repeat:3}}, {T0+1.75:.2f});')
    js.append(f'tl.fromTo("#card4 .msg", {{scale:.2}}, {{scale:1, duration:.5, ease:"back.out(3)"}}, {T0+4*STEP+.1:.2f});')
    return "\n".join(js)

def html():
    tend = T0 + len(REPLIES) * STEP  # 12.75
    return f"""<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div class="clip" id="chaos" data-start="0" data-duration="{tend+TW+.05:.2f}" data-track-index="1">
    <div class="bg">{sparkles(50, 7)}</div>
    <div class="hook serif" id="hook">RSVP replies<i>every Malaysian Indian wedding gets 😭</i></div>
    <div class="bell" id="bell">🔔 New replies <b>12</b></div>
    <div class="topcap" id="tc"><span>Priya &amp; Karthik's <i>RSVPs</i> 👀</span></div>
    {cards()}
    <div class="twist serif" id="twist">Chaos?<br/><i>Not with Mangalyam</i> ✨</div>
  </div>
  <div class="clip" id="dash" data-start="{tend+TW:.2f}" data-duration="{END-(tend+TW):.2f}" data-track-index="2">
    <div class="cream"></div>
    <div class="dh serif">Every reply, <i>sorted</i><br/>in one place</div>
    <div class="frame"></div>
  </div>
  <video id="v-dash" class="clip" src="assets/dash.mp4" muted playsinline data-start="{tend+TW+.1:.2f}" data-duration="{END-(tend+TW+.1):.2f}" data-media-start="0" data-track-index="3"
    style="left:-57px;top:302px;width:1194px;height:1554px;clip-path:inset(150px 97px 304px 97px round 40px)"></video>
  <div class="clip" id="chipw" data-start="{tend+TW+.8:.2f}" data-duration="{END-(tend+TW+.8):.2f}" data-track-index="5">
    <div class="chip" id="chip">✓ <b>10</b> coming · <b>31</b> people · <b>2</b> can't make it</div>
  </div>
  <div class="clip" id="end" data-start="{END}" data-duration="{DUR-END:.2f}" data-track-index="4">
    <div class="end-bg">{sparkles(60, 11)}</div>
    <div class="c a" style="top:300px"><svg viewBox="0 0 24 24" width="110" height="110" id="estar" style="filter:drop-shadow(0 0 14px rgba(240,207,99,.9)) drop-shadow(0 0 34px rgba(224,189,74,.6))"><path fill="#F0CF63" d="{STAR}"/></svg></div>
    <div class="c a" style="top:460px"><img src="assets/logo-gold.svg" style="width:680px;display:inline-block" alt="Mangalyam"/></div>
    <div class="c a serif endline" style="top:660px">Guests reply in one tap.<br/><i>You see it all.</i></div>
    <div class="c a" style="top:900px"><span class="gold-pill">mangalyam.my</span></div>
    <div class="c a" style="top:1060px"><img src="assets/cheer.webp" style="height:360px;display:inline-block" alt=""/></div>
  </div>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#hook", {{opacity:0, y:50, filter:"blur(8px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.5, ease:"power3.out"}}, .05);
tl.fromTo("#bell", {{opacity:0, y:40}}, {{opacity:1, y:0, duration:.35}}, .6);
tl.to("#bell", {{x:"+=14", duration:.05, yoyo:true, repeat:9}}, .95);
tl.to(["#hook","#bell"], {{opacity:0, y:-40, duration:.3}}, {T0-.35:.2f});
tl.fromTo("#tc", {{opacity:0, y:-20}}, {{opacity:1, y:0, duration:.35}}, {T0-.1:.2f});
{script()}
tl.to("#tc", {{opacity:0, duration:.25}}, {tend-.05:.2f});
tl.to("#card5", {{opacity:0, y:-500, duration:.4, ease:"power2.in"}}, {tend-.05:.2f});
tl.fromTo("#twist", {{opacity:0, scale:.8}}, {{opacity:1, scale:1, duration:.5, ease:"back.out(2)"}}, {tend+.1:.2f});
tl.fromTo("#dash", {{opacity:0}}, {{opacity:1, duration:.3}}, {tend+TW:.2f});
tl.fromTo("#dash .dh", {{opacity:0, y:30}}, {{opacity:1, y:0, duration:.45}}, {tend+TW+.05:.2f});
tl.fromTo("#dash .frame", {{opacity:0, y:80, scale:.96}}, {{opacity:1, y:0, scale:1, duration:.5, ease:"power3.out"}}, {tend+TW+.05:.2f});
tl.fromTo("#v-dash", {{opacity:0, y:80, scale:.96}}, {{opacity:1, y:0, scale:1, duration:.5, ease:"power3.out"}}, {tend+TW+.1:.2f});
tl.fromTo("#chip", {{opacity:0, y:40, scale:.9}}, {{opacity:1, y:0, scale:1, duration:.45, ease:"back.out(2)"}}, {tend+TW+.85:.2f});
tl.fromTo("#end", {{opacity:0}}, {{opacity:1, duration:.35}}, {END});
tl.fromTo("#end .a", {{opacity:0, y:46, filter:"blur(8px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.5, stagger:.12, ease:"power3.out"}}, {END+.1:.2f});
tl.fromTo("#estar", {{rotate:0, scale:.6}}, {{rotate:90, scale:1, duration:1.1, ease:"back.out(2)"}}, {END+.15:.2f});
tl.fromTo("#end .sp", {{scale:.6}}, {{scale:1.3, duration:1, ease:"sine.inOut", stagger:{{each:.03, repeat:4, yoyo:true}}}}, {END});
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>"""

d = os.path.join(HERE, "rsvp-replies")
a = os.path.join(d, "assets")
if os.path.exists(a): shutil.rmtree(a)
os.makedirs(a)
for f in os.listdir(os.path.join(HERE, "assets")):
    if f.endswith(".woff2") or f in ("cheer.webp",): shutil.copy(os.path.join(HERE, "assets", f), a)
shutil.copy(os.path.join(HERE, "ad-assets", "logo-gold.svg"), a)
shutil.copy(os.path.join(S, "rr", "dash-slow.mp4"), os.path.join(a, "dash.mp4"))
for f in ("hyperframes.json", "package.json"): shutil.copy(os.path.join(HERE, f), d)
json.dump({"id": "rsvp-replies", "name": "rsvp-replies"}, open(os.path.join(d, "meta.json"), "w"))
open(os.path.join(d, "index.html"), "w").write(html())
print("ok")
