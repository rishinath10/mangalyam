#!/usr/bin/env python3
"""'We're looking for event partners' call-out video."""
from build import page, scene, end_card, write, standard_js


def video():
    t = "dark"
    S = [("s2", 3.0, 3.4), ("s3", 6.4, 2.9), ("s4", 9.3, 2.9)]
    html = scene("s1", 0, 3.0, """
      <div class="c a kick" style="top:420px">We're looking for partners</div>
      <div class="c a serif big" style="top:500px">Calling all<br/><span class="it">event people</span> 🤝</div>
      <div class="c a" style="top:860px"><img src="assets/point.webp" style="height:480px;display:inline-block" alt="" /></div>""", 2) + \
    scene("s2", 3.0, 3.4, """
      <div class="c a serif h2" style="top:430px">Are you a…</div>
      <div class="c" style="top:590px"><div class="chips">
        <span class="chip a">🏛️ Wedding hall</span><span class="chip a">📋 Event planner</span>
        <span class="chip a">🌸 Decorator</span><span class="chip a">📸 Photographer</span>
        <span class="chip a">🍛 Caterer</span><span class="chip a">💄 Makeup artist</span>
        <span class="chip a">🎶 DJ &amp; musician</span><span class="chip a">🪔 Priest &amp; temple</span>
      </div></div>""", 3) + \
    scene("s3", 6.4, 2.9, """
      <div class="c a emo" style="top:440px">💌</div>
      <div class="c a serif h2" style="top:600px">Give your couples<br/><span class="it">a beautiful e-invite</span></div>
      <div class="c a body" style="top:860px">Free until 31 December.<br/>A lovely extra, from you.</div>""", 4) + \
    scene("s4", 9.3, 2.9, """
      <div class="c a kick" style="top:440px">Let's collab</div>
      <div class="c a serif h2" style="top:520px">DM us <span class="it">"COLLAB"</span></div>
      <div class="c a body" style="top:700px">or tag someone in events 👇</div>
      <div class="c a" style="top:880px"><img src="assets/peek.webp" style="height:420px;display:inline-block" alt="" /></div>""", 5)
    js = """
// The hook is on screen at 0s: that frame is the thumbnail.
out("#s1", 2.62);
""" + standard_js(S)
    end = end_card(t, "Let's grow", "together", mascot="namaste.webp", sub="DM us · Mangalyam.my")
    write("partners", page(t, "Partners wanted", html, end, js, seed=33))


if __name__ == "__main__":
    video()
    print("built partners")
