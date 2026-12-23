#!/usr/bin/env python3
"""TikTok: Pongal open house. Messy WhatsApp questions, then one invite link
(Griha Pravesham design, a made-up Kumar family), a guest reply, and the
'every occasion' end card."""
import json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(os.path.dirname(HERE))
DUR = 26.0
STAR = "M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"
QUESTIONS = [("Which day ah? 🤔", "Auntie Mala"), ("What time can come?", "Ravi"), ("Location pls 🙏", "Shanti"),
             ("Can bring kids?", "Prem"), ("Your house which one again 😅", "Uncle Siva"), ("Got parking ah?", "Deepa")]
CSS = """
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-normal.woff2); font-weight: 500; }
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-italic.woff2); font-weight: 500; font-style: italic; }
@font-face { font-family: "J"; src: url(assets/jost-latin-400-normal.woff2); font-weight: 400; }
@font-face { font-family: "J"; src: url(assets/jost-latin-500-normal.woff2); font-weight: 500; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #1c0f06; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "J", sans-serif; }
.clip { position: absolute; inset: 0; }
video.clip { width: 1080px; height: 1920px; object-fit: cover; }
.serif { font-family: "C", serif; font-weight: 500; }
.chat { position: absolute; inset: 0; background: #efe6d8 url(assets/none) ; }
.chat-bg { position: absolute; inset: 0; background:
  radial-gradient(circle at 20% 30%, rgba(120,90,40,.06) 2px, transparent 3px) 0 0/46px 46px,
  linear-gradient(180deg, #e9dfcf, #f3ecdf); }
.chat-top { position: absolute; left: 0; right: 0; top: 0; height: 230px; background: #3b5d3a; color: #fff; display: flex; align-items: flex-end; padding: 0 50px 34px; gap: 26px; }
.chat-top .gav { width: 96px; height: 96px; border-radius: 50%; background: #f2c14e; display: grid; place-items: center; font-size: 54px; }
.chat-top b { display: block; font-size: 44px; font-weight: 500; } .chat-top small { font-size: 28px; opacity: .8; }
.bub { position: absolute; left: 50px; max-width: 760px; padding: 18px 28px 20px; border-radius: 8px 30px 30px 30px; background: #fff;
  box-shadow: 0 6px 14px -8px rgba(0,0,0,.3); font-size: 44px; color: #1d1d1d; line-height: 1.2; }
.bub small { display: block; font-size: 26px; font-weight: 500; margin-bottom: 6px; }
.hook { position: absolute; left: 60px; right: 60px; top: 1330px; text-align: center; }
.hook span { display: inline-block; padding: 30px 46px 34px; border-radius: 40px; background: rgba(43,20,8,.9); color: #FFF7E6; font-family: "C", serif; font-weight: 500; font-size: 70px; line-height: 1.1; box-shadow: 0 24px 50px -20px rgba(0,0,0,.6); border: 2px solid rgba(235,215,155,.4); }
.hook span i { font-style: italic; color: #F3D98A; }
.cap { position: absolute; left: 70px; right: 70px; top: 290px; text-align: center; }
.cap span { display: inline-block; padding: 24px 44px 28px; border-radius: 40px; background: rgba(43,20,8,.66);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); color: #FFF7E6; font-family: "C", serif; font-weight: 500;
  font-size: 64px; line-height: 1.12; box-shadow: 0 20px 50px -20px rgba(0,0,0,.6); border: 2px solid rgba(235,215,155,.35); }
.cap span i { font-style: italic; color: #F3D98A; }
.tap { position: absolute; left: 540px; top: 960px; width: 160px; height: 160px; margin: -80px 0 0 -80px; border-radius: 50%; border: 6px solid rgba(255,255,255,.95); box-shadow: 0 0 30px rgba(255,255,255,.7); }
.finger { position: absolute; left: 560px; top: 990px; font-size: 130px; line-height: 1; filter: drop-shadow(0 10px 20px rgba(0,0,0,.4)); }
.toast { position: absolute; left: 90px; right: 90px; top: 1200px; padding: 30px 36px; border-radius: 34px; background: rgba(255,253,247,.97);
  border: 2px solid rgba(169,133,26,.45); box-shadow: 0 30px 60px -24px rgba(0,0,0,.5); display: flex; gap: 26px; align-items: center; }
.toast .ok { width: 84px; height: 84px; border-radius: 50%; background: #1F7A4D; color: #fff; font-size: 52px; display: grid; place-items: center; flex: none; }
.toast b { display: block; font-size: 40px; color: #2A1712; font-weight: 500; } .toast small { font-size: 30px; color: #6A5446; }
.end-bg { position: absolute; inset: 0; background: radial-gradient(ellipse 85% 55% at 50% 42%, #5e1326 0%, #2b0713 55%, #160308 100%); }
.sp { position: absolute; border-radius: 50%; background: #EBD79B; box-shadow: 0 0 12px 3px rgba(235,215,155,.5); }
.c { position: absolute; left: 70px; right: 70px; text-align: center; }
.endline { color: #FAF5EA; font-size: 82px; line-height: 1.06; }
.endline i { font-style: italic; color: #EBD79B; }
.occ { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.occ span { padding: 14px 28px; border-radius: 99px; border: 2px solid rgba(235,215,155,.45); color: #F6E7C4; font-size: 34px; background: rgba(255,255,255,.04); }
.gold-pill { display: inline-block; padding: 26px 64px; border-radius: 99px; background: linear-gradient(180deg, #F0D46E, #C29A22); color: #2a0711; font-size: 50px; font-weight: 500; box-shadow: 0 18px 44px -12px rgba(230,197,90,.6); }
"""

def sparkles(n, seed):
    s = seed; out = []
    for _ in range(n):
        v = []
        for _ in range(4):
            s = (s * 9301 + 49297) % 233280; v.append(s / 233280)
        out.append(f'<div class="sp" style="left:{v[0]*1080:.0f}px;top:{v[1]*1920:.0f}px;width:{2+v[2]*5:.1f}px;height:{2+v[2]*5:.1f}px;opacity:{.2+v[3]*.6:.2f}"></div>')
    return "".join(out)

def bubbles():
    return "".join(f'<div class="bub" id="q{i}" style="top:{290+i*160}px;{"left:auto;right:50px;" if i%2 else ""}"><small style="color:{c}">{who}</small>{q}</div>'
                   for i, ((q, who), c) in enumerate(zip(QUESTIONS, ["#c0392b","#2e7d5b","#8e44ad","#d35400","#2c6fa8","#b0306a"])))

def html():
    return f"""<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div class="clip" id="chat" data-start="0" data-duration="3.6" data-track-index="1">
    <div class="chat-bg"></div>
    <div class="chat-top"><div class="gav">🌾</div><div><b>Family Group 🏠</b><small>Mala, Ravi, Shanti, Prem, Siva +38</small></div></div>
    {bubbles()}
    <div class="hook" id="hook"><span>Pongal is coming 🌾<br/><i>Still texting "come house ah"?</i></span></div>
  </div>
  <video id="v-open" class="clip" src="assets/open.mp4" muted playsinline data-start="3.5" data-duration="6.4" data-media-start="0.3" data-track-index="2"></video>
  <video id="v-tour" class="clip" src="assets/tour.mp4" muted playsinline data-start="9.9" data-duration="7.4" data-media-start="0.4" data-track-index="3"></video>
  <video id="v-rsvp" class="clip" src="assets/rsvp.mp4" muted playsinline data-start="17.3" data-duration="5.6" data-media-start="0.9" data-track-index="4"></video>
  <div class="clip" id="c1" data-start="3.6" data-duration="2.9" data-track-index="10">
    <div class="cap"><span>Send <i>one link</i> instead 🪔</span></div>
    <div class="tap"></div><div class="finger">👆</div>
  </div>
  <div class="clip" id="c2" data-start="6.6" data-duration="3.2" data-track-index="11">
    <div class="cap"><span>It opens like<br/><i>your front door</i> 🏡</span></div>
  </div>
  <div class="clip" id="c3" data-start="10.0" data-duration="7.2" data-track-index="12">
    <div class="cap"><span>Date, time, map, countdown<br/><i>all in one link</i></span></div>
  </div>
  <div class="clip" id="c4" data-start="17.4" data-duration="5.5" data-track-index="13">
    <div class="cap"><span>Guests reply <i>in one tap</i></span></div>
    <div class="toast" id="toast"><div class="ok">✓</div><div><b>Selvi family · Coming</b><small>5 people · just now</small></div></div>
  </div>
  <div class="clip" id="end" data-start="22.9" data-duration="3.1" data-track-index="14">
    <div class="end-bg">{sparkles(60, 11)}</div>
    <div class="c a" style="top:250px"><svg viewBox="0 0 24 24" width="100" height="100" id="estar" style="filter:drop-shadow(0 0 14px rgba(240,207,99,.9)) drop-shadow(0 0 34px rgba(224,189,74,.6))"><path fill="#F0CF63" d="{STAR}"/></svg></div>
    <div class="c a" style="top:400px"><img src="assets/logo-gold.svg" style="width:660px;display:inline-block" alt="Mangalyam"/></div>
    <div class="c a serif endline" style="top:590px">One link for<br/><i>every occasion</i></div>
    <div class="c a occ" style="top:820px"><span>🌾 Pongal</span><span>🪔 Deepavali</span><span>🏡 Housewarmings</span><span>🙏 Poojas</span><span>💍 Weddings</span></div>
    <div class="c a" style="top:1010px"><span class="gold-pill">mangalyam.my</span></div>
    <div class="c a" style="top:1150px"><img src="assets/namaste.webp" style="height:330px;display:inline-block" alt=""/></div>
  </div>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
const rise = (s, at, o = {{}}) => tl.fromTo(s, {{ opacity: 0, y: 46, filter: "blur(8px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: .5, stagger: .1, ease: "power3.out", ...o }}, at);
const out = (s, at) => tl.to(s, {{ opacity: 0, y: -30, duration: .3, ease: "power2.in" }}, at);
tl.fromTo(".bub", {{ opacity: 0, scale: .6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: .28, stagger: .34, ease: "back.out(2)" }}, .15);
rise("#hook", 1.0);
tl.to("#chat", {{ opacity: 0, duration: .3 }}, 3.3);
rise("#c1 .cap", 3.7);
tl.fromTo("#c1 .finger", {{ opacity: 0, x: 120, y: 160 }}, {{ opacity: 1, x: 0, y: 0, duration: .5, ease: "power2.out" }}, 4.0);
tl.to("#c1 .finger", {{ scale: .86, duration: .12, yoyo: true, repeat: 1 }}, 4.75);
tl.fromTo("#c1 .tap", {{ opacity: 0, scale: .3 }}, {{ opacity: 1, scale: 1.4, duration: .45, ease: "power2.out" }}, 4.78);
tl.to("#c1 .tap", {{ opacity: 0, duration: .25 }}, 5.1);
tl.to("#c1 .finger", {{ opacity: 0, y: 60, duration: .25 }}, 5.05);
out("#c1 .cap", 6.2);
rise("#c2 .cap", 6.7); out("#c2 .cap", 9.5);
rise("#c3 .cap", 10.1); out("#c3 .cap", 16.8);
rise("#c4 .cap", 17.5);
tl.to("#c4 .cap span", {{ opacity: 0, duration: .2 }}, 20.3);
tl.fromTo("#toast", {{ opacity: 0, y: 80, scale: .9 }}, {{ opacity: 1, y: 0, scale: 1, duration: .55, ease: "back.out(1.8)" }}, 20.5);
out("#c4", 22.6);
tl.fromTo("#end", {{ opacity: 0 }}, {{ opacity: 1, duration: .35 }}, 22.9);
rise("#end .a", 23.0, {{ stagger: .12 }});
tl.fromTo("#estar", {{ rotate: 0, scale: .6 }}, {{ rotate: 90, scale: 1, duration: 1.1, ease: "back.out(2)" }}, 23.05);
tl.fromTo("#end .sp", {{ scale: .6 }}, {{ scale: 1.3, duration: 1, ease: "sine.inOut", stagger: {{ each: .03, repeat: 2, yoyo: true }} }}, 22.9);
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>"""

d = os.path.join(HERE, "pongal")
a = os.path.join(d, "assets")
if os.path.exists(a): shutil.rmtree(a)
os.makedirs(a)
for f in os.listdir(os.path.join(HERE, "assets")):
    if f.endswith(".woff2") or f == "namaste.webp": shutil.copy(os.path.join(HERE, "assets", f), a)
shutil.copy(os.path.join(HERE, "ad-assets", "logo-gold.svg"), a)
for c in ("open", "tour", "rsvp"): shutil.copy(os.path.join(S, "pg", f"{c}.mp4"), a)
for f in ("hyperframes.json", "package.json"): shutil.copy(os.path.join(HERE, f), d)
json.dump({"id": "pongal", "name": "pongal"}, open(os.path.join(d, "meta.json"), "w"))
open(os.path.join(d, "index.html"), "w").write(html())
print("ok")
