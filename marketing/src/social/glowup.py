#!/usr/bin/env python3
"""'Amma's wedding invitation (1995) vs yours (2027)' glow-up, light theme, 17.5s."""
import build
from build import page, scene, end_card, write

OLD_CSS = """
<style>
#old { position:absolute; left:200px; top:540px; width:680px; height:900px; transform:rotate(-2.5deg);
  background:#f7ecd0; border-radius:6px; padding:46px 50px; text-align:center; color:#5a1a12;
  box-shadow:0 30px 60px -24px rgba(58,26,18,.55), inset 0 0 90px rgba(150,110,40,.25);
  outline:3px double #8a1f1f; outline-offset:-22px; font-family:"C",serif; }
#old .turm { position:absolute; width:130px; height:110px; border-radius:46% 54% 40% 60%; filter:blur(5px); opacity:.6;
  background:radial-gradient(ellipse, rgba(236,176,20,.9) 0%, rgba(236,176,20,.45) 50%, transparent 72%); }
#old .kum { width:26px; height:26px; border-radius:50%; background:#b3121f; margin:10px auto 16px; }
#old .ta { font-size:44px; line-height:1.6; white-space:nowrap; color:#8a1f1f; margin-bottom:10px; }
#old .sub { font-size:26px; letter-spacing:.28em; text-transform:uppercase; margin-top:6px; color:#7a4a20; }
#old .txt { font-size:34px; line-height:1.5; margin-top:50px; color:#4a2a1a; font-style:italic; }
#old .nm { font-size:50px; font-style:normal; color:#8a1f1f; margin:14px 0; }
#old .foot { position:absolute; left:0; right:0; bottom:58px; font-size:26px; color:#6a4a2a; letter-spacing:.06em; }
.lbl { position:absolute; left:80px; right:80px; top:360px; text-align:center; opacity:0; }
.lbl span { display:inline-block; padding:16px 34px; border-radius:99px; background:#fffdf7; border:2px solid rgba(169,133,26,.45);
  font-size:38px; color:#3A1A12; box-shadow:0 16px 30px -18px rgba(58,26,18,.5); }
#flash { position:absolute; inset:0; background:radial-gradient(circle at 50% 50%, #fff8dc 0%, #f3d77a 60%, #e6c55a 100%); opacity:0; }
</style>"""

OLD_CARD = """
<div id="old">
  <div class="turm" style="left:-40px;top:-36px"></div><div class="turm" style="right:-44px;top:-30px"></div>
  <div class="turm" style="left:-36px;bottom:-40px"></div><div class="turm" style="right:-40px;bottom:-34px"></div>
  <div class="kum"></div>
  <div class="ta">திருமண அழைப்பிதழ்</div>
  <div class="sub">Shubha Muhurtham</div>
  <div class="txt">Thiru. Raman &amp; Tmt. Lakshmi<br/>request the pleasure of your company<br/><b style="font-weight:500">with family</b> at the marriage of their son</div>
  <div class="txt nm">Selvan Kumar<br/><span style="font-size:30px;font-style:italic">with</span><br/>Selvi Meena</div>
  <div class="foot">Sunday, 12th March 1995 · 9.00 a.m.</div>
</div>"""


def video():
    t = "light"
    html = OLD_CSS + scene("hook", 0, 2.5, """
      <div class="c a serif h2" style="top:330px;font-size:64px">Amma's wedding invitation <span class="it">(1995)</span><br/><span style="font-size:54px">vs yours <span class="it">(2027)</span> 💌</span></div>""", 2) + \
    scene("oldc", 0, 9.1, OLD_CARD, 3) + \
    scene("labs", 2.5, 6.4, """
      <div class="lbl" id="l1"><span>📮 Hand-delivered to 300 houses</span></div>
      <div class="lbl" id="l2"><span>☎️ RSVP: call the house phone</span></div>
      <div class="lbl" id="l3"><span>🗺️ Directions: "near the temple, ask anyone"</span></div>""", 4) + \
    scene("fl", 8.8, 1.2, """<div id="flash"></div>
      <div class="c serif big" id="gu" style="top:780px;opacity:0;color:#5a1a12">Glow up <span class="it">✨</span></div>""", 5) + """
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:560px;opacity:0"><div class="screen" style="background:#0d3d27"><div class="island"></div>
          <video id="v1" class="clip" src="assets/saree-deepam.mp4" muted playsinline data-start="9.8" data-duration="4.4" data-media-start="0.2" data-track-index="6"></video>
        </div></div>
      </div>""" + \
    scene("labs2", 9.8, 4.4, """
      <div class="lbl" id="n1"><span>🎶 Your song plays as it opens</span></div>
      <div class="lbl" id="n2"><span>📍 Directions &amp; ✅ RSVPs, one link</span></div>""", 7) + \
    scene("same", 14.3, 2.0, """
      <div class="c a serif big" style="top:640px">Same blessings.<br/><span class="it">New way</span> 💛</div>""", 8)
    js = """
// Hook and old card are on screen at 0s: that frame is the thumbnail.
out("#hook", 2.15);
const lab = (id, a, b) => { tl.fromTo(id, { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .4, ease: "back.out(2)" }, a); tl.to(id, { opacity: 0, y: -20, duration: .3 }, b); };
lab("#l1", 2.6, 4.55); lab("#l2", 4.75, 6.7); lab("#l3", 6.9, 8.8);
tl.to("#old", { rotation: -6, scale: .97, duration: 6.3, ease: "sine.inOut" }, 2.5);
tl.to("#old", { rotationY: 90, opacity: 0, transformPerspective: 1400, duration: .45, ease: "power2.in" }, 8.75);
tl.fromTo("#flash", { opacity: 0 }, { opacity: 1, duration: .25 }, 8.9);
tl.fromTo("#gu", { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .35, ease: "back.out(2)" }, 9.0);
tl.to(["#flash", "#gu"], { opacity: 0, duration: .3 }, 9.65);
tl.fromTo("#phone", { opacity: 0, y: 260, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .55, ease: "back.out(1.3)" }, 9.75);
lab("#n1", 10.2, 12.0); lab("#n2", 12.15, 13.95);
tl.to("#phone", { opacity: 0, y: 200, scale: .85, duration: .35, ease: "power2.in" }, 13.95);
rise("#same .a", 14.35); out("#same", 15.95);
"""
    end = end_card(t, "Tag your", "Amma 👇", mascot="namaste.webp")
    build.DUR = 20.0
    html_out = page(t, "Glow up", html, end, js, seed=19)
    for a, b in [('data-start="12.3" data-duration="7.7"', 'data-start="16.3" data-duration="3.7"'),
                 ('{ opacity: 0, duration: .3 }, 12.1);', '{ opacity: 0, duration: .3 }, 16.1);'),
                 ('rise("#end .a", 12.35);', 'rise("#end .a", 16.35);'),
                 ('repeat: 11, yoyo: true', 'repeat: 16, yoyo: true')]:
        assert a in html_out, a
        html_out = html_out.replace(a, b)
    write("glowup", html_out)


if __name__ == "__main__":
    video()
    print("built glowup")
