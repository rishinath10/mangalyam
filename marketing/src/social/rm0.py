#!/usr/bin/env python3
"""TikTok: RM 45 becomes RM 0. A hanging price tag is struck out and flips to
RM 0, real invitations open one after another, calendar pages tear off to
31 December, then the sign-up card. 'rm0' is the main cut; 'rm0-last' is the
short one for 31 December itself. The offer: free when published by 31 Dec."""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(os.path.dirname(HERE))
STAR = "M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"
CSS = """
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-normal.woff2); font-weight: 500; }
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-italic.woff2); font-weight: 500; font-style: italic; }
@font-face { font-family: "J"; src: url(assets/jost-latin-400-normal.woff2); font-weight: 400; }
@font-face { font-family: "J"; src: url(assets/jost-latin-500-normal.woff2); font-weight: 500; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #190409; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "J", sans-serif;
  background: radial-gradient(ellipse 90% 60% at 50% 38%, #6a162c 0%, #2f0815 58%, #170308 100%); }
.clip { position: absolute; inset: 0; }
.serif { font-family: "C", serif; font-weight: 500; font-variant-numeric: lining-nums; }
.c { position: absolute; left: 70px; right: 70px; text-align: center; color: #FAF5EA; }
i { font-style: italic; color: #F0D486; }
.sp { position: absolute; border-radius: 50%; background: #EBD79B; box-shadow: 0 0 12px 3px rgba(235,215,155,.5); }
.hook { font-size: 116px; line-height: 1; }
/* the price tag */
.hang { position: absolute; left: 540px; top: 0; width: 0; height: 0; transform-origin: 0 0; }
.string { position: absolute; left: -3px; top: 0; width: 6px; background: linear-gradient(90deg,#8A6B14,#EBD79B,#8A6B14); }
.flip { position: absolute; transform-style: preserve-3d; }
.tag { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 60px; display: grid; place-items: center; text-align: center;
  box-shadow: 0 50px 90px -30px rgba(0,0,0,.8), inset 0 0 0 5px rgba(138,107,20,.55), inset 0 0 0 16px rgba(255,255,255,.28), inset 0 0 0 19px rgba(138,107,20,.35); }
.tag::before { content: ""; position: absolute; top: 34px; left: 50%; width: 54px; height: 54px; margin-left: -27px; border-radius: 50%; background: #2f0815; box-shadow: 0 0 0 9px #C9A227; }
.tag.old { background: linear-gradient(170deg, #FFF9EA, #F1E2BE); color: #5b1224; }
.tag.new { background: linear-gradient(170deg, #F8E08A, #CFA42B); color: #4a0d1c; transform: rotateY(180deg); }
.tag small { display: block; font-size: 38px; letter-spacing: .16em; text-transform: uppercase; }
.tag b { display: block; font-weight: 500; line-height: .95; white-space: nowrap; }
.slash { position: absolute; left: 60px; top: 50%; height: 26px; width: 640px; border-radius: 20px; background: #D4242F; transform-origin: 0 50%; box-shadow: 0 6px 18px rgba(120,0,0,.45); }
.ray { position: absolute; left: 540px; width: 10px; height: 150px; margin-left: -5px; border-radius: 9px; background: linear-gradient(180deg, transparent, #F0CF63); }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; }
.chip { padding: 20px 38px 22px; border-radius: 99px; border: 2px solid rgba(235,215,155,.55); background: rgba(255,255,255,.07); font-size: 44px; color: #FAF0DC; }
/* the phone */
.phone { position: absolute; left: 235px; top: 480px; width: 610px; height: 1170px; border-radius: 92px; padding: 17px; background: linear-gradient(160deg,#3a2a20,#0d0504 60%); box-shadow: 0 0 0 3px rgba(235,215,155,.35), 0 70px 120px -40px rgba(0,0,0,.9); }
.screen { position: relative; width: 100%; height: 100%; border-radius: 76px; overflow: hidden; background: #2a0711; }
.screen video { position: absolute; left: 0; top: 0; width: 576px; height: 1171px; object-fit: cover; object-position: top; }
.say { font-size: 96px; line-height: 1.04; }
.mini { position: absolute; left: 700px; top: 1200px; width: 290px; padding: 34px 0 36px; border-radius: 40px; text-align: center; background: linear-gradient(170deg,#F8E08A,#CFA42B); color: #4a0d1c; box-shadow: 0 30px 50px -18px rgba(0,0,0,.75), inset 0 0 0 4px rgba(138,107,20,.5); }
.mini b { display: block; font-size: 104px; line-height: .9; font-weight: 500; }
.mini small { font-size: 32px; }
/* the calendar */
.cal { position: absolute; left: 250px; width: 580px; height: 620px; perspective: 1800px; }
.pg { position: absolute; inset: 0; border-radius: 44px; background: linear-gradient(180deg,#FFFDF6,#F6EBD2); color: #2A1712; text-align: center; overflow: hidden; box-shadow: 0 40px 80px -30px rgba(0,0,0,.8); transform-origin: 50% 0; backface-visibility: hidden; }
.pg .mon { height: 150px; background: #A3202E; color: #FFF3DC; font-size: 66px; letter-spacing: .2em; padding-top: 36px; font-weight: 500; }
.pg .d { font-size: 440px; line-height: 1; margin-top: 8px; }
.pg.last .mon { background: linear-gradient(180deg,#E6C55A,#C29A22); color: #4a0d1c; }
.ring { position: absolute; top: -26px; width: 22px; height: 70px; border-radius: 12px; background: linear-gradient(90deg,#8A6B14,#F0D486,#8A6B14); z-index: 9; }
.two { display: flex; justify-content: center; gap: 36px; }
.two > div { width: 420px; padding: 44px 0 48px; border-radius: 48px; }
.two small { display: block; font-size: 46px; } .two b { display: block; font-size: 150px; font-weight: 500; line-height: 1; margin-top: 8px; }
.yes { background: linear-gradient(170deg,#F8E08A,#CFA42B); color: #4a0d1c; }
.no { background: rgba(255,255,255,.09); border: 2px solid rgba(235,215,155,.35); color: #E9D9BC; }
.pill { display: inline-block; padding: 34px 84px 38px; border-radius: 99px; background: linear-gradient(180deg,#F0D46E,#C29A22); color: #2a0711; font-size: 68px; font-weight: 500; box-shadow: 0 22px 54px -12px rgba(230,197,90,.7); }
"""

def sparkles(n, seed):
    s = seed; out = []
    for _ in range(n):
        v = []
        for _ in range(4):
            s = (s * 9301 + 49297) % 233280; v.append(s / 233280)
        out.append(f'<div class="sp" style="left:{v[0]*1080:.0f}px;top:{v[1]*1920:.0f}px;width:{2+v[2]*5:.1f}px;height:{2+v[2]*5:.1f}px;opacity:{.15+v[3]*.5:.2f}"></div>')
    return "".join(out)

def clip(cid, start, dur, inner, z):
    return f'<div class="clip" id="{cid}" data-start="{start}" data-duration="{dur:.2f}" data-track-index="{z}">{inner}</div>'

DESIGNS = [("kalyana", 0.0, "Wedding?<br/><i>Can. 💍</i>"), ("mayil", 0.0, "Want peacock?<br/><i>Can. 🦚</i>"),
           ("thamarai", 0.0, "Want lotus?<br/><i>Also can. 🌸</i>"), ("griha", 1.45, "Pongal open house?<br/><i>Confirm can! 🌾</i>")]

def phone(t0, slot, picks):
    vids = "".join(f'<video id="v{i}" class="clip" src="assets/{n}.mp4" muted playsinline data-start="{t0+i*slot:.2f}" data-duration="{slot:.2f}" data-media-start="{m}" data-track-index="{20+i}"></video>'
                   for i, (n, m, _) in enumerate(picks))
    says = "".join(clip(f"say{i}", round(t0+i*slot, 2), slot, f'<div class="c serif say" style="top:210px">{w}</div>', 40+i) for i, (_, _, w) in enumerate(picks))
    js = "".join(f'tl.fromTo("#say{i} .say",{{opacity:0,y:44,scale:.94}},{{opacity:1,y:0,scale:1,duration:.32,ease:"back.out(1.8)"}},{t0+i*slot+.04:.2f});' for i in range(len(picks)))
    end = t0 + slot * len(picks)
    js += f'''tl.set("#ph",{{opacity:1}},{t0-.1:.2f});tl.fromTo("#phone",{{y:900,rotate:5}},{{y:0,rotate:0,duration:.55,ease:"power3.out"}},{t0-.1:.2f});
tl.fromTo("#mini",{{opacity:0,scale:.2,rotate:-30}},{{opacity:1,scale:1,rotate:9,duration:.5,ease:"back.out(2.2)"}},{t0+.55:.2f});
tl.to("#mini",{{rotate:4,duration:.5,yoyo:true,repeat:{int((end-t0-1.4)/.5)},ease:"sine.inOut"}},{t0+1.1:.2f});
tl.to("#ph",{{opacity:0,y:-60,duration:.25,ease:"power2.in"}},{end-.25:.2f});'''
    html = f'<div id="ph" style="position:absolute;inset:0;opacity:0"><div class="phone" id="phone"><div class="screen">{vids}</div></div><div class="mini serif" id="mini" style="opacity:0"><b>RM 0</b><small style="font-family:J">all included</small></div></div>{says}'
    return html, js, end

def end_card(t, dur, line, note, z=60):
    html = clip("end", t, dur, f'''{sparkles(60, 11)}
    <div class="c a" style="top:200px"><svg viewBox="0 0 24 24" width="104" height="104" id="estar" style="display:inline-block;filter:drop-shadow(0 0 14px rgba(240,207,99,.9)) drop-shadow(0 0 34px rgba(224,189,74,.6))"><path fill="#F0CF63" d="{STAR}"/></svg></div>
    <div class="c a" style="top:340px"><img src="assets/logo-gold.svg" style="width:640px;display:inline-block" alt=""/></div>
    <div class="c a serif" style="top:540px;font-size:112px;line-height:1.02">{line}</div>
    <div class="c a" style="top:830px"><span class="pill" id="pill">mangalyam.my</span></div>
    <div class="c a" style="top:1020px;font-size:44px;line-height:1.4;color:#EBDDC4">{note}</div>
    <div class="c a" style="top:1190px"><img src="assets/wave.webp" style="height:360px;display:inline-block" alt=""/></div>''', z)
    js = f'''tl.fromTo("#end .a",{{opacity:0,y:46}},{{opacity:1,y:0,duration:.5,stagger:.1,ease:"power3.out"}},{t+.05:.2f});
tl.fromTo("#estar",{{rotate:0,scale:.6}},{{rotate:90,scale:1,duration:1,ease:"back.out(2)"}},{t+.1:.2f});
tl.fromTo("#pill",{{scale:1}},{{scale:1.06,duration:.4,yoyo:true,repeat:{int((dur-1.2)/.4)},ease:"sine.inOut"}},{t+1:.2f});'''
    return html, js

def page(name, dur, html, js):
    return f"""<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="1080" data-height="1920">{sparkles(40, 7)}{html}</div>
<script>window.__timelines = window.__timelines || {{}}; const tl = gsap.timeline({{ paused: true }});
{js}
window.__timelines["main"] = tl; tl.seek(0);</script></body></html>"""

def tag_scene():
    W, H, NAIL, TOP = 760, 560, 560, 130
    rays = "".join(f'<div class="ray" style="top:{NAIL+TOP+H/2-75:.0f}px;transform:rotate({k*30}deg) translateY(-470px)"></div>' for k in range(12))
    html = clip("s1", 0, 5.5, f'''
    <div class="c serif hook" id="h1" style="top:230px">E-invite<br/><i>how much ah? 🤔</i></div>
    <div class="c serif hook" id="h2" style="top:230px;opacity:0">Now <i>FREE lah! 🎉</i><br/><span style="font-size:70px">until 31 December</span></div>
    <div id="rays" style="position:absolute;inset:0;opacity:0;transform-origin:540px {NAIL+TOP+H/2}px">{rays}</div>
    <div class="hang" id="hang" style="top:{NAIL}px"><div class="string" style="height:{TOP+58}px"></div>
      <svg viewBox="0 0 24 24" width="76" height="76" style="position:absolute;left:-38px;top:-38px;filter:drop-shadow(0 0 14px rgba(240,207,99,.9))"><path fill="#F0CF63" d="{STAR}"/></svg>
      <div style="position:absolute;left:-{W/2}px;top:{TOP}px;width:{W}px;height:{H}px;perspective:2200px"><div class="flip" id="flip" style="inset:0">
        <div class="tag old"><div style="margin-top:60px"><small>Normal price</small><b class="serif" style="font-size:250px">RM 45</b></div><div class="slash" id="slash" ></div></div>
        <div class="tag new"><div style="margin-top:60px"><small>Now</small><b class="serif" style="font-size:310px">RM 0</b></div></div>
      </div></div></div>
    <div class="c chips" id="chips" style="top:1330px"><span class="chip a">No card</span><span class="chip a">No subscription</span><span class="chip a">Everything included</span></div>''', 2)
    js = '''tl.set("#chips .a",{opacity:0},0);
tl.fromTo("#hang",{rotate:5},{rotate:-4,duration:.7,ease:"sine.inOut",yoyo:true,repeat:1},0);
tl.to("#hang",{rotate:0,duration:.4,ease:"sine.out"},1.4);
tl.fromTo("#slash",{rotate:-9,y:50,scaleX:0},{rotate:-9,y:50,scaleX:1,duration:.22,ease:"power3.in"},1.75);
tl.fromTo("#hang",{x:0},{x:14,duration:.05,yoyo:true,repeat:5},1.97);
tl.to("#h1",{opacity:0,y:-40,duration:.25},2.35);
tl.to("#flip",{rotateY:180,duration:.7,ease:"back.inOut(1.4)"},2.4);
tl.fromTo("#h2",{opacity:0,y:50,scale:.9},{opacity:1,y:0,scale:1,duration:.45,ease:"back.out(1.8)"},2.8);
tl.fromTo("#rays",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.3,ease:"power2.out"},2.85);
tl.to("#rays",{opacity:0,scale:1.35,rotate:14,duration:.7},3.2);
tl.fromTo("#chips .a",{opacity:0,y:36,scale:.8},{opacity:1,y:0,scale:1,duration:.38,stagger:.16,ease:"back.out(2)"},3.3);
tl.to("#s1",{opacity:0,y:-80,duration:.3,ease:"power2.in"},5.15);'''
    return html, js

def cal(days, top):
    pages = "".join(f'<div class="pg{" last" if d == 31 else ""}" id="p{d}" style="z-index:{100-d}"><div class="mon">DEC</div><div class="d serif">{d}</div></div>' for d in days)
    return f'<div class="cal" id="cal" style="top:{top}px"><div class="ring" style="left:120px;z-index:200"></div><div class="ring" style="right:120px;z-index:200"></div>{pages}</div>'

def main_cut():
    a, ja = tag_scene()
    b, jb, t = phone(5.4, 1.95, DESIGNS)
    days = [27, 28, 29, 30, 31]
    c = clip("s3", t, 4.4, f'''<div class="c serif hook" id="c1" style="top:250px">But <i>faster lah…</i></div>{cal(days, 480)}
      <div class="c serif" id="c2" style="top:1190px;font-size:84px;line-height:1.08;opacity:0">Publish by <i>31 December</i>,<br/>it&rsquo;s yours to keep</div>
      <div class="c" id="c3" style="top:1425px;opacity:0"><span class="chip">1 January: RM 45 again 😅</span></div>''', 50)
    jc = f'tl.fromTo("#s3",{{opacity:0}},{{opacity:1,duration:.25}},{t});tl.fromTo("#cal",{{y:120,scale:.85}},{{y:0,scale:1,duration:.4,ease:"back.out(1.6)"}},{t});'
    for k, d in enumerate(days[:-1]):
        jc += f'tl.to("#p{d}",{{rotateX:-115,y:160,opacity:0,duration:.34,ease:"power2.in"}},{t+.5+k*.3:.2f});'
    jc += f'''tl.fromTo("#p31",{{scale:1}},{{scale:1.07,duration:.18,yoyo:true,repeat:1}},{t+2.0:.2f});
tl.to("#c2",{{opacity:1,duration:.35}},{t+2.0:.2f});tl.fromTo("#c2",{{y:40}},{{y:0,duration:.4,ease:"power3.out"}},{t+2.0:.2f});
tl.to("#c3",{{opacity:1,duration:.3}},{t+2.7:.2f});tl.to("#s3",{{opacity:0,duration:.25}},{t+4.15:.2f});'''
    e = t + 4.4
    d, jd = end_card(e, 3.8, "Sign up now,<br/><i>make yours free</i>", "Free when you publish by 31 December 2026.<br/>RM 45 from 1 January.")
    return round(e + 3.8, 2), a + b + c + d, ja + jb + jc + jd

def last_cut():
    a = clip("s1", 0, 4.3, f'''<div class="c serif hook" id="h1" style="top:215px">Aiyo, <i>last day already! ⏰</i></div>{cal([30, 31], 560)}
      <div class="c two" id="two" style="top:1250px;left:40px;right:40px"><div class="yes a"><small>Today</small><b class="serif">RM 0</b></div><div class="no a"><small>Tomorrow</small><b class="serif">RM 45</b></div></div>''', 2)
    ja = '''tl.to("#p30",{rotateX:-115,y:160,opacity:0,duration:.4,ease:"power2.in"},.7);
tl.fromTo("#p31",{scale:1},{scale:1.07,duration:.18,yoyo:true,repeat:1},1.1);
tl.fromTo("#two .a",{opacity:0,y:60,scale:.8},{opacity:1,y:0,scale:1,duration:.45,stagger:.55,ease:"back.out(1.9)"},1.4);
tl.to("#s1",{opacity:0,y:-80,duration:.3,ease:"power2.in"},3.95);'''
    b, jb, t = phone(4.2, 1.95, [DESIGNS[0], (DESIGNS[3][0], DESIGNS[3][1], "Open house?<br/><i>Also can! 🌾</i>")])
    d, jd = end_card(t, 4.0, "Publish before<br/><i>midnight tonight</i>", "Free when you publish by 31 December 2026.<br/>RM 45 from 1 January.")
    return round(t + 4.0, 2), a + b + d, ja + jb + jd

def build(name, dur, html, js, videos, css="", images=("wave.webp",)):
    d = os.path.join(HERE, name); a = os.path.join(d, "assets")
    if os.path.exists(a): shutil.rmtree(a)
    os.makedirs(a)
    for f in os.listdir(os.path.join(HERE, "assets")):
        if (f.endswith(".woff2") and "tamil" not in f) or f in images: shutil.copy(os.path.join(HERE, "assets", f), a)
    shutil.copy(os.path.join(HERE, "ad-assets", "logo-gold.svg"), a)
    shutil.copy(os.path.join(HERE, "ad-assets", "logo-maroon.svg"), a)
    for n, src in videos.items(): shutil.copy(src, os.path.join(a, n + ".mp4"))
    for f in ("hyperframes.json", "package.json"): shutil.copy(os.path.join(HERE, f), d)
    json.dump({"id": name, "name": name}, open(os.path.join(d, "meta.json"), "w"))
    open(os.path.join(d, "index.html"), "w").write(page(name, dur, html, js).replace("</style>", css + "</style>", 1))
    print(name, dur)

if __name__ == "__main__":
    A = os.path.join(HERE, "assets")
    CLIPS = {"kalyana": f"{A}/des-kalyana-mandapam.mp4", "mayil": f"{A}/des-mayil.mp4", "thamarai": f"{A}/des-thamarai.mp4", "griha": os.path.join(S, "pg", "open.mp4")}
    build("rm0", *main_cut(), CLIPS)
    build("rm0-last", *last_cut(), {k: CLIPS[k] for k in ("kalyana", "griha")})
