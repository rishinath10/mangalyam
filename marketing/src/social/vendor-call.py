#!/usr/bin/env python3
"""TikTok: calling wedding and event vendors. A free listing and their own
portfolio page on Mangalyam, shown on a real recording of a made-up vendor's
page. Claims are only what the site does: families message the vendor
directly, and there is no booking fee."""
import os
from rm0 import S, STAR, build, clip
CSS = """
html, body { background: #FAF5EA; }
#root { background: radial-gradient(ellipse 80% 40% at 15% 5%, rgba(224,189,74,.38), transparent 65%), radial-gradient(ellipse 70% 40% at 95% 60%, rgba(178,30,86,.14), transparent 65%), #FAF3E3; }
.sp { display: none; }
.c { color: #2A1712; } i { color: #8E1B3A; }
.chip { background: #fff; border-color: rgba(138,107,20,.4); color: #33201B; box-shadow: 0 14px 26px -18px rgba(96,62,18,.6); }
.phone { top: 500px; box-shadow: 0 0 0 3px rgba(138,107,20,.3), 0 60px 100px -40px rgba(96,62,18,.75); }
.big { font-size: 128px; line-height: .98; }
.vtag { position: absolute; left: 200px; top: 620px; width: 680px; height: 470px; border-radius: 60px; display: grid; place-items: center; text-align: center; background: linear-gradient(170deg,#7d1a33,#4a0d1c); color: #FAF0DC; box-shadow: 0 50px 80px -34px rgba(74,13,28,.9), inset 0 0 0 5px rgba(230,197,90,.7), inset 0 0 0 18px rgba(230,197,90,.14); }
.vtag b { display: block; font-weight: 500; font-size: 280px; line-height: .9; color: #F0D46E; } .vtag small { font-size: 46px; letter-spacing: .06em; }
.tiles { position: absolute; left: 60px; top: 930px; width: 960px; display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.tile { position: relative; height: 284px; border-radius: 34px; overflow: hidden; box-shadow: 0 24px 40px -22px rgba(74,40,10,.8), 0 0 0 5px #fff; }
.tile img { width: 100%; height: 100%; object-fit: cover; }
.tile span { position: absolute; left: 14px; bottom: 14px; padding: 9px 22px 11px; border-radius: 99px; background: rgba(255,250,238,.95); color: #33201B; font-size: 36px; font-weight: 500; }
.more { font-size: 42px; color: #6B5346; }
.pill { font-size: 60px; padding: 34px 64px 38px; }
"""
TILES = [("camera", "📸 Photographers"), ("stage", "🌸 Décor"), ("food", "🍛 Caterers"), ("henna", "💄 Makeup & mehendi")]
A, B, C, D, E = 3.8, 7.2, 14.3, 17.7, 22.0
says = [(A, 3.4, "Get listed on<br/><i>Mangalyam</i>"), (B, 2.4, "Your own<br/><i>portfolio page</i> ✨"),
        (B + 2.4, 2.4, "Families WhatsApp<br/><i>you direct</i> 💬"), (B + 4.8, 2.3, "Your best work,<br/><i>all in one link</i>")]
html = clip("s1", 0, A + .1, f'''
  <div class="c" style="top:190px"><span class="chip" style="background:#5b1224;color:#FAF0DC;border-color:#C9A227;font-size:48px">📣 Wedding &amp; event vendors!</span></div>
  <div class="c serif big" id="h" style="top:340px">Your work<br/>so nice…</div>
  <div class="c serif big" id="h2" style="top:620px"><i>but couples cannot<br/>find you ah? 🥲</i></div>
  <div class="tiles">{"".join(f'<div class="tile a"><img src="assets/tile-{n}.jpg" alt=""/><span>{k}</span></div>' for n, k in TILES)}</div>
  <div class="c more" style="top:1552px">Halls, nadaswaram, DJs and planners too</div>''', 2)
html += f'''<div id="ph" style="position:absolute;inset:0;opacity:0"><div class="phone" id="phone"><div class="screen">
  <video id="v0" class="clip" src="assets/vendor.mp4" muted playsinline data-start="{A}" data-duration="{C-A:.2f}" data-media-start="0.1" data-track-index="20"></video></div></div>
  <div class="mini serif" id="mini" style="opacity:0;top:1230px"><b>RM 0</b><small style="font-family:J">to be listed</small></div></div>'''
html += "".join(clip(f"say{i}", round(t, 2), d, f'<div class="c serif say" style="top:220px">{w}</div>', 40 + i) for i, (t, d, w) in enumerate(says))
html += clip("s4", C, D - C, '''<div class="c serif big" style="top:300px">How much <i>ah?</i></div>
  <div class="vtag" id="vtag"><div><b class="serif">RM 0</b><small>free to be listed</small></div></div>
  <div class="c chips" style="top:1190px"><span class="chip b">No booking fee</span><span class="chip b">No middleman</span></div>''', 50)
html += clip("end", D, E - D, f'''
  <div class="c a" style="top:200px"><svg viewBox="0 0 24 24" width="104" height="104" id="estar" style="display:inline-block;filter:drop-shadow(0 0 16px rgba(224,180,60,.8))"><path fill="#C99A1E" d="{STAR}"/></svg></div>
  <div class="c a" style="top:330px"><img src="assets/logo-maroon.svg" style="width:620px;display:inline-block" alt=""/></div>
  <div class="c a serif" style="top:530px;font-size:116px;line-height:1">Be one of<br/><i>the first vendors</i></div>
  <div class="c a" style="top:820px"><span class="pill" id="pill">mangalyam.my/vendors</span></div>
  <div class="c a" style="top:1000px;font-size:46px;line-height:1.4;color:#6B5346">Tap &ldquo;Ask to be listed&rdquo;<br/>or DM us <b style="font-weight:500;color:#8E1B3A">VENDOR</b></div>
  <div class="c a" style="top:1180px"><img src="assets/namaste.webp" style="height:370px;display:inline-block" alt=""/></div>''', 60)
js = f'''tl.fromTo("#h",{{scale:1}},{{scale:1.04,duration:.4,yoyo:true,repeat:1,ease:"sine.inOut"}},.1);
tl.fromTo("#h2",{{scale:1}},{{scale:1.05,duration:.3,yoyo:true,repeat:1,ease:"sine.inOut"}},.8);
tl.fromTo("#s1 .a",{{scale:1}},{{scale:1.06,duration:.28,stagger:.42,yoyo:true,repeat:1,ease:"sine.inOut"}},1.1);
tl.to("#s1",{{opacity:0,y:-80,duration:.28,ease:"power2.in"}},{A-.25:.2f});
tl.set("#ph",{{opacity:1}},{A-.05:.2f});tl.fromTo("#phone",{{y:1500,rotate:5}},{{y:0,rotate:0,duration:.6,ease:"power3.out"}},{A-.05:.2f});
tl.fromTo("#mini",{{opacity:0,scale:.2,rotate:-30}},{{opacity:1,scale:1,rotate:8,duration:.5,ease:"back.out(2.2)"}},{A+.8:.2f});
tl.to("#ph",{{opacity:0,y:-60,duration:.25,ease:"power2.in"}},{C-.25:.2f});
tl.fromTo("#s4 .big",{{opacity:0,y:40}},{{opacity:1,y:0,duration:.35,ease:"power3.out"}},{C+.03:.2f});
tl.fromTo("#vtag",{{opacity:0,rotateY:-180,scale:.6}},{{opacity:1,rotateY:0,scale:1,duration:.75,ease:"back.out(1.5)"}},{C+.6:.2f});
tl.fromTo("#s4 .b",{{opacity:0,y:36,scale:.8}},{{opacity:1,y:0,scale:1,duration:.38,stagger:.2,ease:"back.out(2)"}},{C+1.5:.2f});
tl.to("#s4",{{opacity:0,y:-60,duration:.25}},{D-.25:.2f});
tl.fromTo("#end .a",{{opacity:0,y:46}},{{opacity:1,y:0,duration:.5,stagger:.1,ease:"power3.out"}},{D+.05:.2f});
tl.fromTo("#estar",{{rotate:0,scale:.6}},{{rotate:90,scale:1,duration:1,ease:"back.out(2)"}},{D+.1:.2f});
tl.fromTo("#pill",{{scale:1}},{{scale:1.05,duration:.4,yoyo:true,repeat:5,ease:"sine.inOut"}},{D+1.2:.2f});'''
for i, (t, d, _) in enumerate(says):
    js += f'tl.fromTo("#say{i} .say",{{opacity:0,y:44,scale:.94}},{{opacity:1,y:0,scale:1,duration:.32,ease:"back.out(1.8)"}},{t+.04:.2f});tl.to("#say{i} .say",{{opacity:0,duration:.18}},{t+d-.2:.2f});'
build("vendor-call", E, html, js, {"vendor": os.path.join(S, "vend", "vendor.mp4")}, CSS, ("namaste.webp",) + tuple(f"tile-{n}.jpg" for n, _ in TILES))
