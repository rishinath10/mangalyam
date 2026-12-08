#!/usr/bin/env python3
"""'Match your invitation to your saree': five Kanchipuram colours, five designs."""
from build import page, scene, end_card, write

LOOKS = [
    # saree label, design name, silk colour (light, dark), clip
    ("Red Kanchipuram", "Kanchi Rani", "#d0234f", "#7d0a2a", "saree-kanchi-rani.mp4"),
    ("Peacock teal", "Kanchi Mayil", "#1b7f86", "#0a3d44", "saree-kanchi-mayil.mp4"),
    ("Deep maroon", "Manickam", "#8a1f33", "#3d0712", "saree-thanga-kolam.mp4"),
    ("Emerald green", "Maragatham", "#1f8a5a", "#0a3d26", "saree-deepam.mp4"),
    ("Royal blue", "Neelam", "#3047a8", "#121c52", "saree-mandapam.mp4"),
]
START, EACH = 2.1, 2.0
ZARI = ("repeating-linear-gradient(90deg,#f3d77a 0 6px,#b8901f 6px 12px,#f3d77a 12px 14px,#8f6c12 14px 22px)")


def swatch(light, dark):
    silk = f"linear-gradient(115deg,{dark} 0%,{light} 38%,{dark} 55%,{light} 78%,{dark} 100%)"
    return f"""<div class="sw" style="position:relative;display:inline-block;width:720px;height:150px;border-radius:18px;overflow:hidden;
      background:{silk};box-shadow:0 24px 50px -24px rgba(0,0,0,.7),0 0 0 2px rgba(235,215,155,.5)">
      <div style="position:absolute;left:0;right:0;bottom:0;height:34px;background:{ZARI}"></div>
      <div style="position:absolute;left:0;right:0;bottom:34px;height:5px;background:#f3d77a"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:10px;background:{ZARI};opacity:.85"></div>
    </div>"""


def video():
    t = "dark"
    html = scene("s1", 0, 2.4, """
      <div class="c a kick" style="top:430px">For the bride</div>
      <div class="c a serif big" style="top:520px">Your saree<br/>is chosen… <span style="font-size:96px">✨</span></div>
      <div class="c a serif h2" style="top:860px"><span class="it">Now match your<br/>invitation</span></div>""", 2)
    looks, vids, js = [], [], []
    for i, (label, design, light, dark, clip) in enumerate(LOOKS):
        s = START + i * EACH
        looks.append(scene(f"l{i}", s, EACH, f"""
      <div class="c a" style="top:300px">{swatch(light, dark)}</div>
      <div class="c a" style="top:478px;font-size:40px;color:var(--ink)">{label} <span style="color:var(--gold)">→</span> <b class="serif" style="font-size:52px;color:var(--acc);font-weight:500">{design}</b></div>""", 3 + i))
        vids.append(f'<video id="v{i}" class="clip" src="assets/{clip}" muted playsinline data-start="{s}" data-duration="{EACH}" data-media-start="1.25" data-track-index="{10 + i}"></video>')
        js.append(f'tl.fromTo("#l{i} .sw", {{ x: -260, opacity: 0 }}, {{ x: 0, opacity: 1, duration: .45, ease: "power3.out" }}, {s + .02:.2f});')
        js.append(f'tl.fromTo("#l{i} .a:last-child", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: .4, ease: "power3.out" }}, {s + .15:.2f});')
        js.append(f'tl.fromTo("#v{i}", {{ opacity: .2, scale: 1.06 }}, {{ opacity: 1, scale: 1, duration: .3, ease: "power2.out" }}, {s:.2f});')
    phone = f"""
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone" style="left:290px;top:600px;opacity:0;width:500px;height:996px;border-radius:70px;padding:10px">
          <div class="screen" style="width:480px;height:976px;border-radius:61px"><div class="island" style="width:140px;margin-left:-70px;height:38px"></div>
          {''.join(vids)}
        </div></div>
      </div>"""
    js_all = """
// The hook is on screen at 0s: that frame is the thumbnail.
out("#s1", 2.05);
tl.fromTo("#phone", { opacity: 0, y: 260, scale: .88 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(1.3)" }, 2.05);
""" + "\n".join(js) + f"""
tl.to("#phone", {{ opacity: 0, y: 200, scale: .88, duration: .35, ease: "power2.in" }}, {START + 5 * EACH - .2:.2f});
"""
    end = end_card(t, "Which saree", "are you wearing?", mascot="wave.webp", sub="Comment below · Free until 31 Dec")
    write("saree", page(t, "Saree × Invitation", html + "".join(looks) + phone, end, js_all, seed=57))


if __name__ == "__main__":
    video()
    print("built saree")
