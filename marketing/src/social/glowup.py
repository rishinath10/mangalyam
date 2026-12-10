#!/usr/bin/env python3
"""'Amma's wedding invitation (1995) vs yours (2027)' glow-up, light theme, 26s."""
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
#flash { position:absolute; inset:0; background:radial-gradient(circle at 50% 46%, #fffbe8 0%, #f6dc86 45%, #e2b94a 100%); opacity:0; }
#rays { position:absolute; left:50%; top:46%; width:2600px; height:2600px; margin:-1300px 0 0 -1300px; opacity:0;
  background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.55) 0deg 7deg, rgba(255,255,255,0) 7deg 22deg);
  -webkit-mask:radial-gradient(circle, #000 0%, #000 30%, transparent 62%); mask:radial-gradient(circle, #000 0%, #000 30%, transparent 62%); }
#gu { position:absolute; left:0; right:0; top:420px; text-align:center; font-family:"C",serif; font-weight:500; font-size:150px; line-height:1; color:#5a1a12; opacity:0; }
#gu .it { color:#7A1427; }
#gaiyer { position:absolute; left:50%; top:700px; height:760px; margin-left:-260px; opacity:0; }
.spk { position:absolute; left:540px; top:900px; width:70px; height:70px; margin:-35px 0 0 -35px; opacity:0; }
.ring2 { position:absolute; left:50%; top:46%; width:300px; height:300px; margin:-150px 0 0 -150px; border-radius:50%; border:8px solid rgba(255,255,255,.9); opacity:0; }
#phone-glow { position:absolute; left:540px; top:1118px; width:900px; height:900px; margin:-450px 0 0 -450px; border-radius:50%;
  background:radial-gradient(circle, rgba(31,138,90,.28), transparent 62%); opacity:0; }
.mini { position:absolute; width:46px; height:46px; opacity:0; }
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
    html = OLD_CSS + scene("hook", 0, 3.2, """
      <div class="c a serif h2" style="top:330px;font-size:64px">Amma's wedding invitation <span class="it">(1995)</span><br/><span style="font-size:54px">vs yours <span class="it">(2027)</span> 💌</span></div>""", 2) + \
    scene("oldc", 0, 11.6, OLD_CARD, 3) + \
    scene("labs", 3.2, 8.2, """
      <div class="lbl" id="l1"><span>📮 Hand-delivered to 300 houses</span></div>
      <div class="lbl" id="l2"><span>☎️ RSVP: call the house phone</span></div>
      <div class="lbl" id="l3"><span>🗺️ Directions: "near the temple, ask anyone"</span></div>""", 4) + \
    scene("fl", 11.3, 3.0, """<div id="flash"></div><div id="rays"></div>
      <div class="ring2" id="rg1"></div><div class="ring2" id="rg2"></div>
      <div class="spk" id="sp0"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#b8901f" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp1"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#fffdf2" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp2"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#b8901f" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp3"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#fffdf2" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp4"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#b8901f" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp5"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#fffdf2" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp6"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#b8901f" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp7"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#fffdf2" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp8"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#b8901f" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="spk" id="sp9"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#fffdf2" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div>
      <div id="gu">Glow <span class="it">up</span> ✨</div>
      <img id="gaiyer" src="assets/cheer.webp" alt="" />""", 5) + """
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone-glow"></div>
        <div class="mini" id="mn0" style="left:200px;top:700px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#c9a227" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="mini" id="mn1" style="left:830px;top:760px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#c9a227" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="mini" id="mn2" style="left:170px;top:1300px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#c9a227" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="mini" id="mn3" style="left:860px;top:1420px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#c9a227" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div><div class="mini" id="mn4" style="left:240px;top:1600px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#c9a227" d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z"/></svg></div>
        <div id="phone" style="left:260px;top:560px;opacity:0"><div class="screen" style="background:#0d3d27"><div class="island"></div>
          <img src="assets/saree-deepam-end.jpg" alt="" />
          <video id="v1" class="clip" src="assets/saree-deepam.mp4" muted playsinline data-start="14.2" data-duration="4.4" data-media-start="0.2" data-track-index="6"></video>
        </div></div>
      </div>""" + \
    scene("labs2", 14.2, 6.2, """
      <div class="lbl" id="n1"><span>🎶 Your song plays as it opens</span></div>
      <div class="lbl" id="n2"><span>📍 One-tap directions</span></div>
      <div class="lbl" id="n3"><span>✅ RSVPs counted for you</span></div>""", 7) + \
    scene("same", 20.5, 2.7, """
      <div class="c serif big" style="top:600px"><span class="w" style="display:inline-block">Same</span> <span class="w" style="display:inline-block">blessings.</span><br/><span class="it w" style="display:inline-block">New way</span> <span class="w" id="heart" style="display:inline-block">💛</span></div>""", 8)
    js = """
// Hook and old card are on screen at 0s: that frame is the thumbnail.
tl.fromTo("#old", { y: 0 }, { y: -14, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
out("#hook", 2.85);
const lab = (id, a, b) => { tl.fromTo(id, { opacity: 0, y: 40, scale: .8 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(2.2)" }, a); tl.to(id, { opacity: 0, y: -24, duration: .35 }, b); };
lab("#l1", 3.3, 5.75); lab("#l2", 5.95, 8.4); lab("#l3", 8.6, 11.05);
// the card reacts to each label
tl.to("#old", { x: 60, rotation: 1, duration: .5, ease: "power2.out" }, 3.4);
tl.to("#old", { x: 0, rotation: -2.5, duration: .6, ease: "power2.inOut" }, 5.4);
tl.to("#old", { keyframes: [{ rotation: -5 }, { rotation: 1 }, { rotation: -4 }, { rotation: 0 }, { rotation: -2.5 }], duration: .9, ease: "none" }, 6.1);
tl.to("#old", { x: -50, y: 20, rotation: -7, duration: .7, ease: "sine.inOut" }, 8.7);
tl.to("#old", { x: 0, y: 0, rotation: -3, duration: .6, ease: "sine.inOut" }, 10.4);
tl.to("#old", { rotationY: 90, scale: .9, opacity: 0, transformPerspective: 1400, duration: .5, ease: "power2.in" }, 11.1);
// the glow up
tl.fromTo("#flash", { opacity: 0 }, { opacity: 1, duration: .3 }, 11.35);
tl.fromTo("#rays", { opacity: 0, rotation: 0, scale: .6 }, { opacity: 1, rotation: 70, scale: 1, duration: 2.8, ease: "power1.out" }, 11.4);
tl.fromTo(["#rg1", "#rg2"], { opacity: .9, scale: .2 }, { opacity: 0, scale: 5, duration: 1.1, stagger: .3, ease: "power2.out" }, 11.45);
tl.fromTo("#gu", { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: .55, ease: "back.out(1.8)" }, 11.55);
tl.to("#gu", { scale: 1.06, duration: .35, yoyo: true, repeat: 3, ease: "sine.inOut" }, 12.2);
tl.fromTo("#gaiyer", { opacity: 0, y: 500 }, { opacity: 1, y: 0, duration: .6, ease: "back.out(1.6)" }, 11.8);
tl.to("#gaiyer", { y: -50, duration: .3, yoyo: true, repeat: 3, ease: "power1.out" }, 12.45);
const SP = [[-380,-420],[360,-440],[-470,-60],[460,-40],[-330,330],[350,320],[0,-560],[-160,520],[170,540],[0,600]];
SP.forEach(([x, y], i) => tl.fromTo("#sp" + i, { opacity: 0, x: 0, y: 0, scale: .2, rotation: 0 }, { opacity: 1, x: x, y: y, scale: 1 + (i % 3) * .3, rotation: 180, duration: .9, ease: "power3.out" }, 11.6 + (i % 4) * .06));
tl.to(".spk", { opacity: 0, duration: .5 }, 13.3);
tl.to(["#flash", "#rays", "#gu", "#gaiyer"], { opacity: 0, duration: .4 }, 13.85);
// 2027 on the phone
tl.fromTo("#phone-glow", { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .8, ease: "power2.out" }, 14.1);
tl.fromTo("#phone", { opacity: 0, y: 300, rotationY: -35, scale: .8, transformPerspective: 1600 }, { opacity: 1, y: 0, rotationY: 0, scale: 1, duration: .8, ease: "back.out(1.3)" }, 14.1);
tl.to("#phone", { y: -16, rotation: 1.2, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: 3 }, 14.9);
tl.fromTo(".mini", { opacity: 0, scale: 0, rotation: -90 }, { opacity: 1, scale: 1, rotation: 0, duration: .5, stagger: .25, ease: "back.out(2.5)" }, 14.6);
tl.to(".mini", { scale: .6, opacity: .5, duration: .8, yoyo: true, repeat: 5, stagger: .2, ease: "sine.inOut" }, 15.4);
lab("#n1", 14.6, 16.5); lab("#n2", 16.65, 18.45); lab("#n3", 18.6, 20.3);
tl.to(["#phone", ".mini", "#phone-glow"], { opacity: 0, y: 160, duration: .4, ease: "power2.in" }, 20.2);
tl.fromTo("#same .w", { opacity: 0, y: 60, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: .55, stagger: .22, ease: "power3.out" }, 20.6);
tl.fromTo("#heart", { scale: .3 }, { scale: 1, duration: .5, ease: "back.out(3)" }, 21.25);
tl.to("#heart", { scale: 1.25, duration: .25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 21.8);
out("#same", 22.85);
"""
    end = end_card(t, "Tag your", "Amma 👇", mascot="namaste.webp")
    build.DUR = 26.0
    html_out = page(t, "Glow up", html, end, js, seed=19)
    for a, b in [('data-start="12.3" data-duration="13.7"', 'data-start="23.2" data-duration="2.8"'),
                 ('{ opacity: 0, duration: .3 }, 12.1);', '{ opacity: 0, duration: .3 }, 23.0);'),
                 ('rise("#end .a", 12.35);', 'rise("#end .a", 23.25);'),
                 ('repeat: 11, yoyo: true', 'repeat: 20, yoyo: true')]:
        assert a in html_out, a
        html_out = html_out.replace(a, b)
    write("glowup", html_out)


if __name__ == "__main__":
    video()
    print("built glowup")
