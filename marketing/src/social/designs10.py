#!/usr/bin/env python3
"""'10 wedding invitation designs: which one is yours?' showcase, light theme, 25s."""
import build
from build import page, scene, end_card, write

DESIGNS = [  # name, clip, light card?
    ("Kalyana Mandapam", "des-kalyana-mandapam.mp4"),
    ("Mayil", "des-mayil.mp4"),
    ("Malligai", "des-malligai.mp4"),
    ("Kanchi Rani", "saree-kanchi-rani.mp4"),
    ("Thamarai", "des-thamarai.mp4"),
    ("Neelam", "saree-mandapam.mp4"),
    ("Maragatham", "saree-deepam.mp4"),
    ("Thanjavur", "des-thanjavur.mp4"),
    ("Kanchi Mayil", "saree-kanchi-mayil.mp4"),
    ("Manickam", "saree-thanga-kolam.mp4"),
]
START, EACH = 3.0, 1.6

CSS = """
<style>
#badge-n { position:absolute; left:742px; top:478px; width:170px; height:170px; border-radius:50%; z-index:4;
  background:linear-gradient(180deg,#f0d277,#c29a22); box-shadow:0 18px 36px -12px rgba(120,80,10,.6), inset 0 0 0 5px rgba(255,255,255,.55);
  display:grid; place-items:center; opacity:0; }
#badge-n .n { position:absolute; inset:0; display:grid; place-items:center; font-family:"C",serif; font-weight:500; font-size:96px; line-height:1; color:#3a1a12; opacity:0; font-variant-numeric:lining-nums; font-feature-settings:"lnum" 1; }
.dname { position:absolute; left:80px; right:80px; top:356px; text-align:center; opacity:0; }
.dname span { display:inline-block; padding:14px 38px; border-radius:99px; background:#fffdf7; border:2px solid rgba(169,133,26,.45);
  font-family:"C",serif; font-weight:500; font-size:52px; color:#5a1a12; box-shadow:0 16px 30px -18px rgba(58,26,18,.5); }
#ring { position:absolute; left:540px; top:1100px; width:880px; height:880px; margin:-440px 0 0 -440px; border-radius:50%;
  background:radial-gradient(circle, rgba(201,162,39,.22), transparent 62%); opacity:0; }
.fan { position:absolute; top:880px; width:300px; height:600px; border-radius:36px; overflow:hidden;
  box-shadow:0 30px 60px -24px rgba(58,26,18,.55); border:6px solid #fffdf7; }
.fan img { width:100%; height:100%; object-fit:cover; object-position:top; }
</style>"""


def video():
    t = "light"
    names = "".join(f'<div class="dname" id="dn{i}"><span>{n}</span></div>' for i, (n, _) in enumerate(DESIGNS))
    nums = "".join(f'<div class="n" id="nn{i}">{i + 1}</div>' for i in range(len(DESIGNS)))
    vids = "".join(
        f'<video id="v{i}" class="clip" src="assets/{c}" muted playsinline data-start="{START + i * EACH:.1f}" '
        f'data-duration="{EACH}" data-media-start="1.7" data-track-index="{20 + i}"></video>'
        for i, (_, c) in enumerate(DESIGNS))
    fan = "".join(
        f'<div class="fan" id="fan{i}" style="left:{x}px;transform:rotate({r}deg)"><img src="assets/{img}" alt="" /></div>'
        for i, (x, r, img) in enumerate([(120, -12, "fan-1.jpg"), (390, 0, "fan-2.jpg"), (660, 12, "fan-3.jpg")]))
    html = CSS + scene("hook", 0, 3.0, f"""
      <div class="c a kick" style="top:380px">Made with Mangalyam</div>
      <div class="c a serif big" style="top:460px;font-variant-numeric:lining-nums;font-feature-settings:&quot;lnum&quot; 1">10 wedding<br/>invitations 💌</div>
      <div class="c a serif h2" style="top:720px;font-size:66px"><span class="it">Which one is yours?</span></div>
      {fan}""", 2) + f"""
      <div id="ph" style="position:absolute;inset:0">
        <div id="ring"></div>
        <div id="phone" style="left:260px;top:540px;opacity:0"><div class="screen" style="background:#f6efe0"><div class="island"></div>{vids}</div></div>
        <div id="badge-n">{nums}</div>
      </div>""" + scene("names", START, EACH * len(DESIGNS), names, 3) + \
    scene("more", 19.2, 2.2, """
      <div class="c a serif h2" style="top:560px">+ designs for<br/><span class="it">60ths, housewarmings</span><br/>&amp; more ✨</div>""", 4)
    js = f"""
// The hook is on screen at 0s: that frame is the thumbnail.
tl.fromTo(".fan", {{ y: 0 }}, {{ y: -18, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: .15 }}, 0);
tl.to(".fan", {{ opacity: 0, y: 200, duration: .4, stagger: .06, ease: "power2.in" }}, 2.55);
out("#hook", 2.65);
tl.fromTo("#ring", {{ opacity: 0, scale: .6 }}, {{ opacity: 1, scale: 1, duration: .7, ease: "power2.out" }}, 2.9);
tl.fromTo("#phone", {{ opacity: 0, y: 300, scale: .85 }}, {{ opacity: 1, y: 0, scale: 1, duration: .6, ease: "back.out(1.3)" }}, 2.85);
tl.fromTo("#badge-n", {{ opacity: 0, scale: 0, rotation: -90 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: .5, ease: "back.out(2)" }}, 3.05);
const N = {len(DESIGNS)}, S = {START}, E = {EACH};
for (let i = 0; i < N; i++) {{
  const a = S + i * E;
  tl.fromTo("#v" + i, {{ opacity: .2, scale: 1.08, x: 40 }}, {{ opacity: 1, scale: 1, x: 0, duration: .35, ease: "power2.out" }}, a);
  tl.fromTo("#phone", {{ rotation: i % 2 ? -1.5 : 1.5 }}, {{ rotation: 0, duration: .5, ease: "back.out(2)" }}, a);
  tl.fromTo("#nn" + i, {{ opacity: 0, scale: 1.8 }}, {{ opacity: 1, scale: 1, duration: .35, ease: "back.out(2.2)" }}, a + .02);
  tl.to("#nn" + i, {{ opacity: 0, duration: .15 }}, a + E - .15);
  tl.fromTo("#dn" + i, {{ opacity: 0, y: 26 }}, {{ opacity: 1, y: 0, duration: .32, ease: "power3.out" }}, a + .05);
  tl.to("#dn" + i, {{ opacity: 0, y: -16, duration: .2 }}, a + E - .2);
}}
tl.to(["#phone", "#badge-n", "#ring"], {{ opacity: 0, y: 200, duration: .4, ease: "power2.in" }}, S + N * E - .1);
rise("#more .a", 19.3); out("#more", 21.0);
"""
    end = end_card(t, "Comment your", "number 👇", mascot="point.webp")
    build.DUR = 25.0
    html_out = page(t, "10 designs", html, end, js, seed=29)
    for a, b in [('data-start="12.3" data-duration="12.7"', 'data-start="21.4" data-duration="3.6"'),
                 ('{ opacity: 0, duration: .3 }, 12.1);', '{ opacity: 0, duration: .3 }, 21.2);'),
                 ('rise("#end .a", 12.35);', 'rise("#end .a", 21.45);'),
                 ('repeat: 11, yoyo: true', 'repeat: 19, yoyo: true')]:
        assert a in html_out, a
        html_out = html_out.replace(a, b)
    write("designs10", html_out)


if __name__ == "__main__":
    video()
    print("built designs10")
