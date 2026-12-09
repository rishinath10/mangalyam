#!/usr/bin/env python3
"""'POV: you send Periyamma a digital invitation' — light theme skit."""
import build
from build import page, scene, end_card, write

CHAT_CSS = """
<style>
.chat { position:absolute; left:90px; right:90px; top:380px; height:820px; border-radius:40px; overflow:hidden;
  background:#efe7dc; box-shadow:0 30px 70px -30px rgba(58,26,18,.45), 0 0 0 2px rgba(169,133,26,.35); }
.chat-head { display:flex; align-items:center; gap:22px; padding:30px 36px; background:#fffdf7; border-bottom:2px solid rgba(169,133,26,.2); }
.chat-ava { width:84px; height:84px; border-radius:50%; background:#f3e3c3; display:grid; place-items:center; font-size:52px; }
.chat-name { font-size:40px; font-weight:500; color:#3A1A12; }
.chat-sub { font-size:26px; color:#6A5446; }
.chat-body { position:relative; padding:40px 34px; display:flex; flex-direction:column; gap:26px; }
.bub { max-width:80%; padding:24px 30px 18px; border-radius:30px; font-size:40px; line-height:1.3; color:#2a1a12; box-shadow:0 4px 10px -6px rgba(0,0,0,.25); opacity:0; }
.bub small { display:block; text-align:right; font-size:22px; color:#7b6a5c; margin-top:6px; }
.in { align-self:flex-start; background:#fff; border-top-left-radius:8px; }
.out { align-self:flex-end; background:#d9fdd3; border-top-right-radius:8px; }
.ticks { color:#34b7f1; letter-spacing:-.15em; }
</style>"""


def head():
    return """<div class="chat-head"><div class="chat-ava">👵🏽</div>
      <div><div class="chat-name">Periyamma</div><div class="chat-sub">online</div></div></div>"""


def video():
    t = "light"
    html = CHAT_CSS + scene("s1", 0, 3.0, """
      <div class="c a kick" style="top:420px">POV</div>
      <div class="c a serif h2" style="top:490px">You send Periyamma<br/><span class="it">a digital invitation</span> 📱</div>
      <div class="c a" style="top:840px"><img src="assets/think.webp" style="height:520px;display:inline-block" alt="" /></div>""", 2) + \
    scene("c1", 3.0, 5.6, f"""
      <div class="chat a">{head()}<div class="chat-body">
        <div class="bub in" id="b1">Where is the card?? 🤨<br/>Last time got proper card one…<small>9:41 pm</small></div>
        <div class="bub out" id="b2">Just open the link lah Periyamma 🙏<small>9:42 pm <span class="ticks">✓✓</span></small></div>
      </div></div>
      <div class="c" id="m1" style="top:1230px;opacity:0"><img src="assets/peek.webp" style="height:300px;display:inline-block" alt="" /></div>""", 3) + """
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:560px;opacity:0"><div class="screen"><div class="island"></div>
          <video id="v1" class="clip" src="assets/wed.mp4" muted playsinline data-start="8.6" data-duration="4.2" data-media-start="0.2" data-track-index="5"></video>
        </div></div>
      </div>""" + scene("cap", 8.6, 4.2, """
      <div class="c" id="k1" style="top:380px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.04em;text-transform:none;font-size:38px;color:var(--ink)">🎶 …and her <b style="color:var(--acc)">song</b> starts playing</span></div>""", 6) + \
    scene("c2", 12.8, 5.6, f"""
      <div class="chat">{head()}<div class="chat-body">
        <div class="bub in" id="b3">Aiyoo so nice!! 😍<small>9:44 pm</small></div>
        <div class="bub in" id="b4">Got song also?! 🎶<small>9:44 pm</small></div>
        <div class="bub in" id="b5">Send me the link, I forward to the whole family group 🙌<small>9:45 pm</small></div>
      </div></div>""", 7)
    js = """
// The hook is on screen at 0s: that frame is the thumbnail.
out("#s1", 2.65);
tl.fromTo("#c1 .chat", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: .45, ease: "power3.out" }, 3.0);
const bub = (id, at) => tl.fromTo(id, { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .35, ease: "back.out(2)" }, at);
bub("#b1", 3.4); bub("#b2", 5.6);
tl.fromTo("#m1", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4, ease: "back.out(1.6)" }, 6.1);
out("#c1", 8.25);
tl.fromTo("#phone", { opacity: 0, y: 300, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .55, ease: "back.out(1.3)" }, 8.55);
tl.fromTo("#k1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4, ease: "power3.out" }, 9.2);
tl.to("#k1", { opacity: 0, duration: .3 }, 12.45);
tl.to("#phone", { opacity: 0, y: 200, scale: .85, duration: .35, ease: "power2.in" }, 12.45);
tl.fromTo("#c2 .chat", { opacity: 0 }, { opacity: 1, duration: .25 }, 12.8);
bub("#b3", 13.0); bub("#b4", 14.0); bub("#b5", 15.0);
out("#c2", 18.05);
"""
    end = end_card(t, "Tag your", "Periyamma 👇", mascot="cheer.webp")
    # A slower cut: 22s, end card from 18.5s. page() is built for 15s with
    # the end card at 12.3s, so its end timings are moved here.
    build.DUR = 22.0
    out_html = page(t, "Every family has one", html, end, js, seed=41)
    for a, b in [('data-start="12.3" data-duration="9.7"', 'data-start="18.5" data-duration="3.5"'),
                 ('{ opacity: 0, duration: .3 }, 12.1);', '{ opacity: 0, duration: .3 }, 18.3);'),
                 ('rise("#end .a", 12.35);', 'rise("#end .a", 18.55);'),
                 ('repeat: 11, yoyo: true', 'repeat: 17, yoyo: true')]:
        assert a in out_html, a
        out_html = out_html.replace(a, b)
    write("periyamma", out_html)


if __name__ == "__main__":
    video()
    print("built periyamma")
