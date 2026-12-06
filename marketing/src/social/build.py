#!/usr/bin/env python3
"""Builds the week's 7 social videos as HyperFrames projects (d1..d7).

Shared: brand header (logo + series badge), light/dark backgrounds, motion
helpers, end card. Each day supplies its scenes and any extra animation.
"""
import json, math, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 15.0
STAR = "M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"

CSS = """
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-normal.woff2); font-weight: 500; }
@font-face { font-family: "C"; src: url(assets/cormorant-garamond-latin-500-italic.woff2); font-weight: 500; font-style: italic; }
@font-face { font-family: "J"; src: url(assets/jost-latin-400-normal.woff2); font-weight: 400; }
@font-face { font-family: "J"; src: url(assets/jost-latin-500-normal.woff2); font-weight: 500; }
@font-face { font-family: "T"; src: url(assets/noto-serif-tamil-tamil-500-normal.woff2); font-weight: 500; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "J", sans-serif; }
.dark { --bg: #160308; --ink: #FAF5EA; --muted: #D9C7A8; --acc: #EBD79B; --gold: #C9A227; --card: rgba(58,12,26,.72); --edge: rgba(235,215,155,.45);
  color: var(--ink); background: radial-gradient(ellipse 85% 55% at 50% 42%, #5e1326 0%, #2b0713 55%, #160308 100%); }
.light { --bg: #FBF6EA; --ink: #3A1A12; --muted: #6A5446; --acc: #7A1427; --gold: #A9851A; --card: rgba(255,253,247,.92); --edge: rgba(169,133,26,.45);
  color: var(--ink); background: radial-gradient(ellipse 90% 60% at 50% 38%, #FFFDF6 0%, #F8EFDC 60%, #EFE2C6 100%); }
.clip { position: absolute; inset: 0; }
.serif { font-family: "C", serif; font-weight: 500; font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; }
.it { font-style: italic; color: var(--acc); }
.ta { font-family: "T", serif; font-weight: 500; }
.c { position: absolute; left: 110px; right: 110px; text-align: center; }
.kick { font-weight: 500; letter-spacing: .3em; padding-left: .3em; text-transform: uppercase; color: var(--gold); font-size: 30px; }
.light .kick { color: #8A6B14; }
.big { font-size: 112px; line-height: 1.02; }
.h2 { font-size: 78px; line-height: 1.06; }
.body { font-size: 40px; line-height: 1.4; color: var(--muted); }
.pill { display: inline-block; padding: 14px 34px 14px calc(34px + .22em); border-radius: 99px; border: 2px solid var(--edge); font-size: 26px; letter-spacing: .22em; text-transform: uppercase; font-weight: 500; color: var(--acc); background: var(--card); }
.gold-pill { display: inline-block; padding: 26px 58px; border-radius: 99px; background: linear-gradient(180deg, #e6c55a, #c29a22); color: #2a0711; font-size: 46px; font-weight: 500; box-shadow: 0 18px 40px -14px rgba(201,162,39,.7); }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; }
.chip { padding: 18px 30px; border-radius: 99px; border: 2px solid var(--edge); background: var(--card); font-size: 34px; color: var(--ink); }
.card { border-radius: 36px; border: 2px solid var(--edge); background: var(--card); box-shadow: 0 30px 60px -30px rgba(0,0,0,.45); }
.emo { font-size: 120px; line-height: 1; }
.star { position: absolute; border-radius: 50%; }
.dark .star { background: #EBD79B; box-shadow: 0 0 12px 3px rgba(235,215,155,.5); }
.light .star { background: #C9A227; opacity: .5; }
.dots { position: absolute; inset: 0; opacity: .5; background-image: radial-gradient(rgba(169,133,26,.35) 2px, transparent 2.5px); background-size: 46px 46px; }
#logo { position: absolute; left: 0; right: 0; top: 118px; text-align: center; }
#logo img { height: 60px; }
#badge { position: absolute; left: 0; right: 0; top: 214px; text-align: center; }
.mascot { position: absolute; }
#phone { position: absolute; width: 560px; height: 1116px; border-radius: 78px; padding: 11px;
  background: linear-gradient(160deg, #3a2a20, #120a07 40%, #2a1d15); box-shadow: 0 0 0 3px rgba(201,162,39,.75), 0 60px 120px -40px rgba(0,0,0,.6); }
#phone .screen { position: relative; width: 538px; height: 1094px; border-radius: 68px; overflow: hidden; background: #6b0b0b; }
#phone .screen img, #phone .screen video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; }
#phone .island { position: absolute; left: 50%; top: 18px; width: 160px; height: 44px; margin-left: -80px; border-radius: 30px; background: #050302; z-index: 3; }
"""

def stars(n, seed):
    s = seed
    out = []
    for _ in range(n):
        s = (s * 9301 + 49297) % 233280; x = s / 233280 * 1080
        s = (s * 9301 + 49297) % 233280; y = s / 233280 * 1920
        s = (s * 9301 + 49297) % 233280; z = 2 + s / 233280 * 5
        s = (s * 9301 + 49297) % 233280; o = .2 + s / 233280 * .6
        out.append(f'<div class="star" style="left:{x:.0f}px;top:{y:.0f}px;width:{z:.1f}px;height:{z:.1f}px;opacity:{o:.2f}"></div>')
    return "".join(out)

def page(theme, badge, scenes_html, end_html, js, seed=7):
    logo = "logo-on-dark.svg" if theme == "dark" else "logo-on-light.svg"
    bg = stars(70, seed) if theme == "dark" else '<div class="dots"></div>' + stars(26, seed)
    return f"""<!doctype html>
<html lang="en" data-resolution="portrait">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{CSS}</style>
</head>
<body>
<div id="root" class="{theme}" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div class="clip" id="bg" data-start="0" data-duration="{DUR}" data-track-index="0">{bg}</div>
  <div class="clip" id="brand" data-start="0" data-duration="{DUR}" data-track-index="1">
    <div id="logo"><img src="assets/{logo}" alt="Mangalyam" /></div>
    <div id="badge"><span class="pill">{badge}</span></div>
  </div>
  {scenes_html}
  <div class="clip" id="end" data-start="12.3" data-duration="{DUR - 12.3:.1f}" data-track-index="9">{end_html}</div>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
const rise = (sel, at, o = {{}}) => tl.fromTo(sel, {{ opacity: 0, y: 50, filter: "blur(8px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: .55, stagger: .12, ease: "power3.out", ...o }}, at);
const pop = (sel, at, o = {{}}) => tl.fromTo(sel, {{ opacity: 0, scale: .6 }}, {{ opacity: 1, scale: 1, duration: .5, stagger: .09, ease: "back.out(2)", ...o }}, at);
const out = (sel, at) => tl.to(sel, {{ opacity: 0, y: -40, duration: .35, ease: "power2.in" }}, at);
tl.fromTo(".star", {{ scale: .6 }}, {{ scale: 1.3, duration: 1.3, ease: "sine.inOut", stagger: {{ each: .03, repeat: 11, yoyo: true }} }}, 0);
tl.fromTo("#bg", {{ y: 0 }}, {{ y: -40, duration: {DUR}, ease: "none" }}, 0);
rise("#logo", .05); rise("#badge", .25);
{js}
// end card
tl.to(["#logo", "#badge"], {{ opacity: 0, duration: .3 }}, 12.1);
rise("#end .a", 12.35);
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
"""

def end_card(theme, line1, line2, cta="mangalyam.my", mascot="namaste.webp", sub="Free until 31 December"):
    logo = "logo-on-dark.svg" if theme == "dark" else "logo-on-light.svg"
    return f"""
    <div class="c a serif h2" style="top:430px">{line1}<br/><span class="it">{line2}</span></div>
    <div class="c a" style="top:700px"><img src="assets/{logo}" style="height:84px;display:inline-block" alt="" /></div>
    <div class="c a kick" style="top:840px;font-size:28px">{sub}</div>
    <div class="c a" style="top:930px"><span class="gold-pill">{cta}</span></div>
    <div class="c a" style="top:1120px"><img src="assets/{mascot}" style="height:440px;display:inline-block" alt="" /></div>
    """

def scene(id_, start, dur, inner, track):
    return f'<div class="clip" id="{id_}" data-start="{start}" data-duration="{dur}" data-track-index="{track}">{inner}</div>'

def standard_js(ids_times):
    """Every scene: children .a rise in at start, the scene fades out before it ends."""
    lines = []
    for id_, start, dur in ids_times:
        lines.append(f'rise("#{id_} .a", {start + .1:.2f}); out("#{id_}", {start + dur - .38:.2f});')
    return "\n".join(lines)

def write(name, html):
    d = os.path.join(HERE, name)
    os.makedirs(d, exist_ok=True)
    if os.path.exists(os.path.join(d, "assets")):
        shutil.rmtree(os.path.join(d, "assets"))
    shutil.copytree(os.path.join(HERE, "assets"), os.path.join(d, "assets"))
    for f in ("hyperframes.json", "package.json"):
        shutil.copy(os.path.join(HERE, f), d)
    json.dump({"id": name, "name": name}, open(os.path.join(d, "meta.json"), "w"))
    open(os.path.join(d, "index.html"), "w").write(html)

# ---------------------------------------------------------------- day 1
def d1():
    t = "light"
    S = [("s1", 0.5, 3.0), ("s2", 3.5, 2.9), ("s3", 6.4, 2.9), ("s4", 9.3, 2.9)]
    html = scene("s1", .5, 3.0, """
      <div class="c a kick" style="top:520px">Ritual explained</div>
      <div class="c a serif big" style="top:600px">What is<br/><span class="it">Nalangu?</span></div>
      <div class="c a ta" style="top:880px;font-size:64px;color:#8A6B14">நலங்கு</div>
      <div class="c a" style="top:1060px"><img src="assets/think.webp" style="height:440px;display:inline-block" alt="" /></div>""", 2) + \
    scene("s2", 3.5, 2.9, """
      <div class="c a emo" style="top:540px">🌼</div>
      <div class="c a serif h2" style="top:720px">A joyful family ritual<br/><span class="it">close to the wedding day</span></div>
      <div class="c a body" style="top:960px">for the bride and the groom,<br/>with both families around them</div>""", 3) + \
    scene("s3", 6.4, 2.9, """
      <div class="c a serif h2" style="top:540px">Elders bless the couple</div>
      <div class="c a body" style="top:720px">applying</div>
      <div class="c" style="top:820px"><div class="chips">
        <span class="chip a">🫚 Manjal · turmeric</span><span class="chip a">🤍 Santhanam · sandalwood</span><span class="chip a">🔴 Kungumam · kumkum</span>
      </div></div>""", 4) + \
    scene("s4", 9.3, 2.9, """
      <div class="c a emo" style="top:540px">🥥🎉</div>
      <div class="c a serif h2" style="top:720px">Then come the games</div>
      <div class="c a body" style="top:860px">light-hearted games that help<br/>two families become one</div>
      <div class="c a kick" style="top:1140px;font-size:24px">Traditions vary by family 🙏</div>""", 5)
    js = standard_js(S)
    end = end_card(t, "Ritual Explained", "follow for #2", mascot="namaste.webp")
    write("d1", page(t, "Ritual explained · #1", html, end, js, seed=11))

# ---------------------------------------------------------------- day 2
def d2():
    t = "dark"
    html = scene("s1", .5, 2.6, """
      <div class="c a kick" style="top:520px">Made with Mangalyam</div>
      <div class="c a serif big" style="top:600px">Your invitation,<br/><span class="it">with your song</span> 🎶</div>""", 2) + """
      <div id="phoneWrap" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:560px;opacity:0"><div class="screen"><div class="island"></div>
          <img id="sc1" src="assets/screen-youtube.png" alt="" />
          <img id="sc2" src="assets/screen-upload.png" alt="" style="opacity:0" />
          <img id="sc3" src="assets/screen-guest.png" alt="" style="opacity:0" />
        </div></div>
      </div>""" + scene("caps", 3.0, 9.0, """
      <div class="c cap" id="k1" style="top:340px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.06em;text-transform:none;font-size:38px;color:var(--ink)">① Paste a <b style="color:var(--acc)">YouTube</b> link</span></div>
      <div class="c cap" id="k2" style="top:340px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.06em;text-transform:none;font-size:38px;color:var(--ink)">② …or upload your <b style="color:var(--acc)">own song</b></span></div>
      <div class="c cap" id="k3" style="top:340px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.06em;text-transform:none;font-size:38px;color:var(--ink)">③ It plays as guests <b style="color:var(--acc)">open the card</b></span></div>""", 3)
    js = """
rise("#s1 .a", .6); out("#s1", 2.75);
tl.fromTo("#phone", { opacity: 0, y: 300, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .75, ease: "back.out(1.3)" }, 2.9);
tl.to("#phone", { y: -12, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: 4 }, 3.7);
const cap = (id, a, b) => { tl.fromTo(id, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .45, ease: "power3.out" }, a); tl.to(id, { opacity: 0, y: -20, duration: .3 }, b); };
cap("#k1", 3.2, 5.9); cap("#k2", 6.1, 8.8); cap("#k3", 9.0, 11.8);
tl.to("#sc1", { opacity: 0, duration: .4 }, 6.0); tl.fromTo("#sc2", { opacity: 0 }, { opacity: 1, duration: .4 }, 6.0);
tl.to("#sc2", { opacity: 0, duration: .4 }, 8.9); tl.fromTo("#sc3", { opacity: 0 }, { opacity: 1, duration: .4 }, 8.9);
tl.fromTo("#sc1", { y: 0 }, { y: -120, duration: 2.6, ease: "sine.inOut" }, 3.3);
tl.to("#phone", { opacity: 0, y: 200, scale: .85, duration: .4, ease: "power2.in" }, 11.9);
"""
    end = end_card(t, "Music, RSVPs & more", "all in one link", mascot="cheer.webp")
    write("d2", page(t, "Made with Mangalyam", html, end, js, seed=23))

# ---------------------------------------------------------------- day 3
def d3():
    t = "dark"
    figs = json.load(open(os.path.join(HERE, "assets", "figs.json")))
    f = figs[1]  # Rishabam / Taurus
    sc, off = 5.2, -260
    lines = "".join(f'<line class="cl" pathLength="1" x1="{f["stars"][a][0]*sc+off:.1f}" y1="{f["stars"][a][1]*sc+off:.1f}" x2="{f["stars"][b][0]*sc+off:.1f}" y2="{f["stars"][b][1]*sc+off:.1f}" stroke="#ebd79b" stroke-width="3.5" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:1"/>' for a, b in f["lines"])
    dots = "".join(f'<circle class="cs" cx="{x*sc+off:.1f}" cy="{y*sc+off:.1f}" r="{ {1:13,2:9,3:7}[m] }" fill="#fff6d8" style="filter:drop-shadow(0 0 12px rgba(255,236,170,.95))"/>' for x, y, m in f["stars"])
    ring = '<circle cx="0" cy="0" r="330" fill="none" stroke="rgba(235,215,155,.35)" stroke-width="2"/>'
    svg = f'<svg id="cons" viewBox="-360 -360 720 720" width="720" height="720" style="position:absolute;left:180px;top:620px;overflow:visible">{ring}{lines}{dots}</svg>'
    html = scene("s1", .5, 2.8, """
      <div class="c a kick" style="top:470px">Star of the week</div>
      <div class="c a ta" style="top:560px;font-size:150px;line-height:1.2">ரோகிணி</div>
      <div class="c a serif big" style="top:780px">Rohini <span class="it">⭐</span></div>
      <div class="c a body" style="top:960px">Born under this star? This one's for you.</div>""", 2) + \
      f'<div class="clip" id="sky" data-start="3.2" data-duration="9.0" data-track-index="3">{svg}' + """
      <div class="c" id="facts" style="top:1380px">
        <div class="chips">
          <span class="chip f">♉ Raasi · Rishabam</span><span class="chip f">🛕 Deity · Brahma</span>
          <span class="chip f">🛞 Symbol · a chariot</span><span class="chip f">🌙 Ruler · the Moon</span>
        </div>
      </div>
      <div class="c serif" id="ask" style="top:420px;font-size:72px;opacity:0">Comment <span class="it">your star</span> 👇</div>
      </div>"""
    js = """
rise("#s1 .a", .6); out("#s1", 2.95);
tl.fromTo("#cons", { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .8, ease: "power3.out" }, 3.25);
gsap.utils.toArray("#cons .cl").forEach((l, i) => tl.to(l, { strokeDashoffset: 0, duration: .4, ease: "power1.inOut" }, 3.7 + i * .35));
tl.fromTo("#cons .cs", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .45, stagger: .2, ease: "back.out(3)" }, 3.6);
pop("#facts .f", 6.4, { stagger: .25 });
tl.fromTo("#ask", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: "power3.out" }, 8.6);
tl.to("#ask", { scale: 1.06, duration: .45, yoyo: true, repeat: 3, ease: "sine.inOut" }, 9.2);
out("#sky", 11.85);
"""
    end = end_card(t, "Find your birth star", "free at mangalyam.my", cta="Comment your star 👇", mascot="point.webp", sub="Natchathiram · Raasi · Constellation")
    write("d3", page(t, "Star of the week", html, end, js, seed=31))

# ---------------------------------------------------------------- day 4
def d4():
    t = "light"
    card = """
      <div id="inv" class="card" style="position:absolute;left:250px;top:620px;width:580px;height:760px;background:#FFFDF8">
        <div style="position:absolute;inset:26px;border:2px solid rgba(169,133,26,.5);border-radius:22px"></div>
        <div class="serif" style="position:absolute;left:0;right:0;top:200px;text-align:center;font-size:30px;letter-spacing:.3em;color:#8A6B14">WEDDING</div>
        <div class="serif" style="position:absolute;left:0;right:0;top:260px;text-align:center;font-size:84px;line-height:1.05;color:#3A1A12">Priya<br/><span style="font-style:italic;font-size:44px;color:#A9851A">&amp;</span><br/>Karthik</div>
        <div style="position:absolute;left:0;right:0;top:600px;text-align:center;font-size:26px;color:#6A5446">Sunday · 14 February 2027</div>
        <div class="dab" style="left:-26px;top:-26px"></div><div class="dab" style="right:-26px;top:-26px"></div>
        <div class="dab" style="left:-26px;bottom:-26px"></div><div class="dab" style="right:-26px;bottom:-26px"></div>
      </div>"""
    html = "<style>.dab{position:absolute;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,#F2B705 0%,#E4A800 55%,rgba(228,168,0,0) 72%);opacity:0}</style>" + \
    scene("s1", .5, 2.9, """
      <div class="c a kick" style="top:500px">Why do we…?</div>
      <div class="c a serif big" style="top:580px">Why is turmeric<br/><span class="it">on everything?</span></div>
      <div class="c a ta" style="top:880px;font-size:64px;color:#8A6B14">மஞ்சள்</div>
      <div class="c a emo" style="top:1040px">🫚</div>""", 2) + \
    scene("s2", 3.4, 2.7, """
      <div class="c a serif h2" style="top:560px">Manjal is <span class="it">auspicious</span></div>
      <div class="c a body" style="top:720px">a sign of purity, health<br/>and a good beginning</div>""", 3) + \
    f'<div class="clip" id="s3" data-start="6.1" data-duration="3.4" data-track-index="4"><div class="c a serif" style="top:400px;font-size:62px;line-height:1.1">That’s why invitations get<br/><span class="it">turmeric on the corners</span></div>{card}</div>' + \
    scene("s4", 9.5, 2.8, """
      <div class="c a emo" style="top:520px">💛</div>
      <div class="c a serif h2" style="top:700px">and the thaali is tied<br/>on a <span class="it">manjal kayiru</span></div>
      <div class="c a body" style="top:960px">a turmeric-dyed thread</div>
      <div class="c a kick" style="top:1140px;font-size:24px">Traditions vary by family 🙏</div>""", 5)
    js = standard_js([("s1", .5, 2.9), ("s2", 3.4, 2.7), ("s4", 9.5, 2.8)]) + """
rise("#s3 .a", 6.2);
tl.fromTo("#inv", { opacity: 0, y: 120, rotation: -4 }, { opacity: 1, y: 0, rotation: 0, duration: .7, ease: "back.out(1.4)" }, 6.35);
tl.fromTo("#inv .dab", { opacity: 0, scale: .2 }, { opacity: .95, scale: 1, duration: .4, stagger: .28, ease: "back.out(2.2)" }, 7.2);
out("#s3", 9.15);
"""
    end = end_card(t, "Our e-invitations", "keep the gold 💛", mascot="card.webp")
    write("d4", page(t, "Why do we…? · #1", html, end, js, seed=41))

# ---------------------------------------------------------------- day 5
def d5():
    t = "dark"
    cards = "".join(
        f'<div class="pc" style="left:{170 + (i * 97) % 600}px;top:-260px;transform:rotate({(i * 37) % 50 - 25}deg)"></div>' for i in range(16))
    html = "<style>.pc{position:absolute;width:250px;height:330px;border-radius:14px;background:#FFF8EA;border:6px solid #C9A227;box-shadow:0 14px 30px rgba(0,0,0,.4)}.bub{display:inline-block;padding:20px 30px;border-radius:30px 30px 30px 8px;background:#1F2C33;color:#E9EDEF;font-size:34px;margin:10px 0}.bub.me{background:#005C4B;border-radius:30px 30px 8px 30px}</style>" + \
    scene("s1", .4, 2.8, """
      <div class="c a kick" style="top:500px">Little Aiyer POV</div>
      <div class="c a serif big" style="top:580px">POV: Amma wants<br/><span class="it">500 printed cards</span> 😅</div>
      <div class="c a" style="top:1050px"><img src="assets/walk.webp" style="height:420px;display:inline-block" alt="" /></div>""", 2) + \
    f'<div class="clip" id="pile" data-start="3.2" data-duration="3.3" data-track-index="3">{cards}<div class="c a serif h2" style="top:420px">Designing. Printing.<br/><span class="it">Folding. Delivering…</span> 🛵</div></div>' + \
    scene("s3", 6.5, 2.9, """
      <div class="c a serif h2" style="top:420px">…and the RSVPs?<br/><span class="it">Lost in 4 WhatsApp groups</span></div>
      <div style="position:absolute;left:150px;right:150px;top:780px">
        <div class="a"><span class="bub">Aunty: coming! 6 people 🙏</span></div>
        <div class="a" style="text-align:right"><span class="bub me">Which group was that? 😵</span></div>
        <div class="a"><span class="bub">Uncle: maybe 2 or 3?</span></div>
        <div class="a" style="text-align:right"><span class="bub me">Amma who is coming??</span></div>
      </div>""", 4) + \
    f"""<div id="phoneWrap" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:600px;opacity:0"><div class="screen"><div class="island"></div>
          <video id="v1" class="clip" src="assets/wed.mp4" muted playsinline data-start="9.6" data-duration="2.7" data-media-start="2.2" data-track-index="6"></video>
        </div></div></div>""" + \
    scene("s4", 9.4, 2.9, """<div class="c a serif h2" style="top:400px">Or… <span class="it">one link</span> ✨</div>""", 5)
    js = standard_js([("s1", .4, 2.8), ("s3", 6.5, 2.9), ("s4", 9.4, 2.9)]) + """
rise("#pile .a", 3.3);
gsap.utils.toArray(".pc").forEach((el, i) => tl.fromTo(el, { y: 0, opacity: 0 }, { y: 1500 + (i % 4) * 60, opacity: 1, duration: .7, ease: "bounce.out" }, 3.4 + i * .12));
out("#pile", 6.15);
tl.fromTo("#phone", { opacity: 0, y: 300, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .6, ease: "back.out(1.3)" }, 9.5);
tl.to("#phone", { opacity: 0, y: 200, duration: .35, ease: "power2.in" }, 11.95);
"""
    end = end_card(t, "Every reply,", "counted for you", mascot="cheer.webp")
    write("d5", page(t, "Little Aiyer POV", html, end, js, seed=53))

# ---------------------------------------------------------------- day 6
def d6():
    t = "light"
    card = """
      <div id="inv" style="position:absolute;left:290px;top:560px;width:500px;height:884px;border-radius:44px;overflow:hidden;border:8px solid #2b1a12;box-shadow:0 0 0 3px #c9a227,0 40px 80px -30px rgba(0,0,0,.5)">
        <img src="assets/mayil-scene.webp" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" alt="" />
        <div style="position:absolute;left:21%;width:58%;top:20%;bottom:24%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#faf5ea;text-shadow:0 2px 8px rgba(0,0,0,.6)">
          <div style="font-size:20px;letter-spacing:.24em;color:#ebd79b">60TH BIRTHDAY</div>
          <div class="serif" style="font-size:62px;line-height:1;margin-top:16px">Rajendran</div>
          <div class="serif" style="font-style:italic;font-size:34px;color:#ebd79b;margin-top:6px">Turns 60</div>
          <div style="width:70px;height:2px;background:#c9a227;margin:18px 0"></div>
          <div style="font-size:21px">Sunday · 7 March 2027</div>
        </div>
      </div>"""
    html = scene("s1", .5, 3.0, """
      <div class="c a kick" style="top:480px">Occasion spotlight</div>
      <div class="c a serif big" style="top:560px">Turning 60 is<br/><span class="it">a celebration</span></div>
      <div class="c a ta" style="top:860px;font-size:52px;color:#8A6B14">சஷ்டியப்த பூர்த்தி</div>
      <div class="c a body" style="top:960px">Sashtiabdapoorthi</div>""", 2) + \
    scene("s2", 3.5, 2.9, """
      <div class="c a emo" style="top:520px">🪔</div>
      <div class="c a serif h2" style="top:700px">60 years completes<br/><span class="it">one full cycle</span></div>
      <div class="c a body" style="top:940px">of the traditional 60-year calendar</div>""", 3) + \
    scene("s3", 6.4, 2.9, """
      <div class="c a emo" style="top:520px">💍</div>
      <div class="c a serif h2" style="top:700px">Many couples celebrate it<br/><span class="it">like a second wedding</span></div>
      <div class="c a body" style="top:940px">with prayers, and blessings<br/>from children and grandchildren</div>""", 4) + \
    f'<div class="clip" id="s4" data-start="9.3" data-duration="3.0" data-track-index="5"><div class="c a serif" style="top:400px;font-size:62px">Invite everyone with <span class="it">one link</span></div>{card}</div>'
    js = standard_js([("s1", .5, 3.0), ("s2", 3.5, 2.9), ("s3", 6.4, 2.9)]) + """
rise("#s4 .a", 9.4);
tl.fromTo("#inv", { opacity: 0, y: 140, rotation: 3 }, { opacity: 1, y: 0, rotation: 0, duration: .7, ease: "back.out(1.4)" }, 9.55);
out("#s4", 11.95);
"""
    end = end_card(t, "Weddings, 60ths,", "naming ceremonies & more", mascot="wave.webp", sub="Traditions vary by family 🙏")
    write("d6", page(t, "Occasion spotlight · #1", html, end, js, seed=61))

# ---------------------------------------------------------------- day 7
def d7():
    t = "light"
    def cal(id_, mon, day, yr, ta, note):
        return f"""<div id="{id_}" class="card" style="position:absolute;left:330px;top:560px;width:420px;height:520px;background:#FFFDF8;overflow:hidden;opacity:0">
          <div style="height:120px;display:grid;place-items:center;background:linear-gradient(180deg,#8f1a30,#6b0f22);color:#ebd79b;font-size:40px;font-weight:500;letter-spacing:.24em">{mon}</div>
          <div class="serif" style="text-align:center;font-size:170px;line-height:1;padding-top:16px;color:#3A1A12">{day}</div>
          <div style="text-align:center;font-size:30px;letter-spacing:.2em;color:#7A1427;font-weight:500">{yr}</div>
          <div class="ta" style="text-align:center;font-size:34px;color:#8A6B14;margin-top:10px">{ta}</div>
          <div style="position:absolute;left:0;right:0;bottom:-90px;text-align:center;font-size:24px;color:#6A5446">{note}</div></div>"""
    html = scene("s1", .5, 2.8, """
      <div class="c a kick" style="top:500px">This week in the calendar</div>
      <div class="c a serif big" style="top:580px">Margazhi<br/><span class="it">begins</span> 🪔</div>
      <div class="c a ta" style="top:880px;font-size:72px;color:#8A6B14">மார்கழி</div>""", 2) + \
      '<div class="clip" id="s2" data-start="3.3" data-duration="3.0" data-track-index="3">' + cal("c1", "DEC", "16", "2026", "மார்கழி 1", "") + \
      '<div class="c a body" style="top:1160px;color:var(--ink)">Margazhi runs from<br/><b>16 December to 14 January</b></div></div>' + \
    scene("s3", 6.3, 3.0, """
      <div class="c a emo" style="top:500px">🌅</div>
      <div class="c a serif h2" style="top:680px">A month for <span class="it">prayer</span></div>
      <div class="c a body" style="top:820px">early-morning kolams,<br/>Thiruppavai and bhajans</div>
      <div class="c a body" style="top:1060px;color:var(--ink)">so many Tamil families<br/><b>avoid weddings in Margazhi</b></div>""", 4) + \
      '<div class="clip" id="s4" data-start="9.3" data-duration="3.0" data-track-index="5">' + cal("c2", "JAN", "15", "2027", "தை 1 · Thai Pongal", "") + \
      '<div class="c a serif" style="top:400px;font-size:60px">Weddings return in <span class="it">Thai</span> 🌾</div><div class="c a ta" style="top:1150px;font-size:40px;color:#7A1427">தை பிறந்தால் வழி பிறக்கும்</div></div>'
    js = standard_js([("s1", .5, 2.8), ("s3", 6.3, 3.0)]) + """
rise("#s2 .a", 3.5);
tl.fromTo("#c1", { opacity: 0, rotationX: -80, transformPerspective: 1200, transformOrigin: "50% 0%" }, { opacity: 1, rotationX: 0, duration: .7, ease: "back.out(1.4)" }, 3.35);
out("#s2", 5.95);
rise("#s4 .a", 9.45);
tl.fromTo("#c2", { opacity: 0, rotationX: -80, transformPerspective: 1200, transformOrigin: "50% 0%" }, { opacity: 1, rotationX: 0, duration: .7, ease: "back.out(1.4)" }, 9.35);
out("#s4", 11.95);
"""
    end = end_card(t, "Planning a Thai wedding?", "make your invitation now", mascot="card.webp", sub="Free if published by 31 December")
    write("d7", page(t, "This week in the calendar", html, end, js, seed=71))

if __name__ == "__main__":
    for f in (d1, d2, d3, d4, d5, d6, d7):
        f()
    print("built d1..d7")
