#!/usr/bin/env python3
"""'Free until 31 December' push: one 15s video, three countdown versions."""
import build
from build import page, scene, end_card, write

VERSIONS = {
    "f14": ("14", "days left"),
    "f7": ("7", "days left"),
    "f3": ("Last 3", "days"),
}


def video(name, num, unit):
    t = "dark"
    html = scene("s1", 0, 2.3, f"""
      <div class="c a kick" style="top:400px">Our opening gift</div>
      <div class="c a serif big" style="top:480px">Your invitation<br/>is <span class="it">FREE</span>…</div>
      <div class="c a body" style="top:790px;font-size:46px">…only until <b style="color:var(--acc);font-weight:500">31 December</b></div>
      <div class="c a" style="top:930px"><div id="cd" class="card" style="display:inline-block;padding:34px 70px 30px">
        <div class="serif" style="font-size:150px;line-height:1;color:var(--acc)">{num}</div>
        <div class="kick" style="font-size:30px;margin-top:10px">{unit}</div>
      </div></div>""", 2) + """
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:560px;opacity:0"><div class="screen"><div class="island"></div>
          <video id="v1" class="clip" src="assets/wed.mp4" muted playsinline data-start="2.4" data-duration="6.4" data-media-start="0" data-track-index="4"></video>
        </div></div>
      </div>""" + scene("caps", 2.4, 6.8, """
      <div class="c cap" id="k1" style="top:360px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.04em;text-transform:none;font-size:38px;color:var(--ink)">🎶 Your <b style="color:var(--acc)">song</b> plays as it opens</span></div>
      <div class="c cap" id="k2" style="top:360px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.04em;text-transform:none;font-size:38px;color:var(--ink)">💌 <b style="color:var(--acc)">RSVPs</b> counted for you</span></div>
      <div class="c cap" id="k3" style="top:360px;opacity:0"><span class="pill" style="padding:14px 34px;letter-spacing:.04em;text-transform:none;font-size:38px;color:var(--ink)">📞 <b style="color:var(--acc)">Call &amp; WhatsApp</b> buttons</span></div>""", 5) + \
    scene("s3", 9.3, 2.9, """
      <div class="c a kick" style="top:480px">How it works</div>
      <div class="c a serif h2" style="top:570px">Publish before 31 Dec<br/><span class="it">and it's yours</span></div>
      <div class="c a body" style="top:820px">Stays live after 31 Dec.<br/>Everything included.</div>
      <div class="c" style="top:1040px"><div class="chips"><span class="chip a">💳 No card</span><span class="chip a">🔁 No subscription</span></div></div>""", 6)
    js = """
// The hook is already on screen at 0s: that frame is the thumbnail.
tl.fromTo("#cd", { scale: 1 }, { scale: 1.08, duration: .35, yoyo: true, repeat: 3, ease: "sine.inOut" }, .3);
out("#s1", 1.95);
tl.fromTo("#phone", { opacity: 0, y: 300, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .6, ease: "back.out(1.3)" }, 2.15);
const cap = (id, a, b) => { tl.fromTo(id, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4, ease: "power3.out" }, a); tl.to(id, { opacity: 0, y: -20, duration: .3 }, b); };
cap("#k1", 2.6, 4.6); cap("#k2", 4.8, 6.8); cap("#k3", 7.0, 8.9);
tl.to("#phone", { opacity: 0, y: 200, scale: .85, duration: .35, ease: "power2.in" }, 8.9);
rise("#s3 .a", 9.4); out("#s3", 11.85);
"""
    end = end_card(t, "Make yours", "free today", mascot="wave.webp", sub="Free until 31 Dec · RM45 after")
    write(name, page(t, "Free until 31 December", html, end, js, seed=91))


if __name__ == "__main__":
    for name, (num, unit) in VERSIONS.items():
        video(name, num, unit)
    print("built", ", ".join(VERSIONS))
