#!/usr/bin/env python3
"""'500 printed wedding cards vs 1 link' cost promo, light theme, 20s."""
import build
from build import page, scene, end_card, write

ITEMS = [
    ("🖨️", "Printing 500 cards"),
    ("✉️", "Envelopes &amp; stickers"),
    ("⛽", "Petrol &amp; courier to deliver"),
    ("🔁", "Reprint (spelling mistake 😅)"),
]
TOTALS = [450, 650, 820, 1000]
T0, STEP = 3.5, 1.45

CSS = """
<style>
.stackc { position:absolute; width:300px; height:400px; border-radius:8px; background:#f7ecd0;
  box-shadow:0 18px 30px -16px rgba(58,26,18,.5), inset 0 0 50px rgba(150,110,40,.22); outline:2px double #8a1f1f; outline-offset:-14px; }
.stackc i { position:absolute; width:70px; height:60px; border-radius:50%; filter:blur(4px); opacity:.55;
  background:radial-gradient(ellipse, rgba(236,176,20,.9), transparent 70%); }
#n500 { position:absolute; left:150px; top:1330px; width:300px; text-align:center; font-family:"C",serif; font-size:64px; color:#5a1a12;
  font-variant-numeric:lining-nums; font-feature-settings:"lnum" 1; }
#mini { position:absolute; left:640px; top:860px; width:280px; height:560px; border-radius:42px; padding:7px;
  background:linear-gradient(160deg,#3a2a20,#120a07 40%,#2a1d15); box-shadow:0 0 0 2px rgba(201,162,39,.75), 0 30px 60px -24px rgba(0,0,0,.55); }
#mini img { width:100%; height:100%; object-fit:cover; object-position:top; border-radius:36px; display:block; }
#n1 { position:absolute; left:630px; top:1450px; width:300px; text-align:center; font-family:"C",serif; font-size:64px; color:#5a1a12;
  font-variant-numeric:lining-nums; font-feature-settings:"lnum" 1; }
#vs { position:absolute; left:0; right:0; top:1060px; text-align:center; font-family:"C",serif; font-style:italic; font-size:90px; color:#7A1427; }
#rcpt { position:absolute; left:170px; top:430px; width:740px; padding:50px 54px 70px; background:#fffefa; color:#2a1a12;
  font-family:"J",sans-serif; box-shadow:0 30px 60px -28px rgba(58,26,18,.5);
  -webkit-mask:linear-gradient(#000,#000) top/100% calc(100% - 24px) no-repeat, radial-gradient(circle at 12px 0, transparent 11px, #000 12px) bottom/24px 24px repeat-x;
  mask:linear-gradient(#000,#000) top/100% calc(100% - 24px) no-repeat, radial-gradient(circle at 12px 0, transparent 11px, #000 12px) bottom/24px 24px repeat-x; }
#rcpt h4 { font-weight:500; font-size:30px; letter-spacing:.3em; text-align:center; color:#6A5446; padding-left:.3em; }
#rcpt .rule { border-top:3px dashed rgba(106,84,70,.35); margin:26px 0; }
.ri { display:flex; align-items:center; gap:22px; font-size:38px; line-height:1.25; padding:13px 0; opacity:0; }
.ri b { font-size:42px; width:56px; text-align:center; }
.tot { display:flex; justify-content:space-between; align-items:baseline; font-size:40px; font-weight:500; }
.tot .v { font-family:"C",serif; font-size:72px; color:#7A1427; font-variant-numeric:lining-nums tabular-nums; font-feature-settings:"lnum" 1, "tnum" 1; }
#stamp { position:absolute; left:470px; top:1250px; padding:16px 30px; border:6px solid #c0262d; border-radius:16px; color:#c0262d;
  font-family:"J",sans-serif; font-weight:500; font-size:56px; letter-spacing:.06em; transform:rotate(-10deg); opacity:0; text-align:center; line-height:1.1;
  font-variant-numeric:lining-nums; }
#stamp small { display:block; font-size:22px; letter-spacing:.12em; margin-top:6px; }
#or { position:absolute; left:0; right:0; top:700px; text-align:center; font-family:"C",serif; font-weight:500; font-size:180px; color:#5a1a12; opacity:0; }
#aiy { position:absolute; left:50%; top:1000px; height:560px; margin-left:-180px; opacity:0; }
.tick { position:absolute; left:80px; right:80px; top:360px; text-align:center; opacity:0; }
.tick span { display:inline-block; padding:16px 36px; border-radius:99px; background:#fffdf7; border:2px solid rgba(63,122,58,.5);
  font-size:40px; color:#2a1a12; box-shadow:0 16px 30px -18px rgba(58,26,18,.5); }
#rm0 { position:absolute; left:0; right:0; top:900px; text-align:center; opacity:0; z-index:6; }
#rm0 .big { display:inline-block; padding:10px 60px 22px; border-radius:28px; background:linear-gradient(180deg,#f0d277,#c29a22);
  font-family:"C",serif; font-weight:500; font-size:150px; line-height:1; color:#3a1a12; box-shadow:0 26px 50px -18px rgba(120,80,10,.65);
  font-variant-numeric:lining-nums; font-feature-settings:"lnum" 1; }
#rm0 .np { display:table; margin:14px auto 0; padding:6px 26px; border-radius:14px; background:rgba(255,253,247,.94); font-size:42px; color:#5a1a12; font-variant-numeric:lining-nums; }
#rm0 .np s { color:#7b6247; text-decoration-thickness:4px; text-decoration-color:#c0262d; }
#rm0 .sm { display:inline-block; margin-top:16px; padding:10px 28px; border-radius:99px; background:#fffdf7; border:2px solid rgba(169,133,26,.5); font-size:34px; color:#5a1a12; letter-spacing:.06em; }
</style>"""


CARD_FACE = (
    '<div style="position:absolute;left:0;right:0;top:46px;text-align:center;font-family:C,serif;color:#8a1f1f">'
    '<div style="width:14px;height:14px;border-radius:50%;background:#b3121f;margin:0 auto 10px"></div>'
    '<div style="font-family:T,serif;font-size:24px">திருமண அழைப்பிதழ்</div>'
    '<div style="font-size:15px;letter-spacing:.2em;color:#7a4a20;margin-top:4px">SHUBHA MUHURTHAM</div>'
    '<div style="margin:30px auto 0;width:180px;height:6px;border-radius:3px;background:rgba(90,26,18,.18)"></div>'
    '<div style="margin:12px auto 0;width:200px;height:6px;border-radius:3px;background:rgba(90,26,18,.18)"></div>'
    '<div style="margin:12px auto 0;width:150px;height:6px;border-radius:3px;background:rgba(90,26,18,.18)"></div>'
    '<div style="font-size:30px;margin-top:30px">Kumar &amp; Meena</div></div>')


def video():
    t = "light"
    stack = "".join(
        f'<div class="stackc" style="left:{150 + i * 6}px;top:{860 + i * 10}px;transform:rotate({-8 + i * 3}deg)"><i style="left:-20px;top:-18px"></i><i style="right:-20px;bottom:-18px"></i>{CARD_FACE if i == 4 else ""}</div>'
        for i in range(5))
    items = "".join(f'<div class="ri" id="ri{i}"><b>{e}</b><span>{txt}</span></div>' for i, (e, txt) in enumerate(ITEMS))
    html = CSS + scene("hook", 0, 2.9, f"""
      <div class="c a serif big" style="top:380px;font-size:96px;font-variant-numeric:lining-nums;font-feature-settings:&quot;lnum&quot; 1">500 printed<br/>wedding cards</div>
      <div class="c a serif h2" style="top:640px"><span class="it">vs 1 link</span> 💸</div>
      {stack}<div id="n500">500 cards</div>
      <div id="vs">vs</div>
      <div id="mini"><img src="assets/des-kalyana-mid.jpg" alt="" /></div><div id="n1">1 link</div>""", 2) + \
    scene("bill", 2.9, 8.0, f"""
      <div id="rcpt"><h4>PRINTED CARDS · BILL</h4><div class="rule"></div>{items}<div class="rule"></div>
        <div class="tot"><span>TOTAL</span><span class="v">≈ RM<span id="cnt">0</span></span></div></div>
      <div id="stamp">≈ RM1,000+<small>estimate · prices vary</small></div>""", 3) + \
    scene("ors", 10.6, 1.5, """<div id="or">OR…</div><img id="aiy" src="assets/point.webp" alt="" />""", 4) + """
      <div id="ph" style="position:absolute;inset:0">
        <div id="phone" style="left:260px;top:520px;opacity:0"><div class="screen" style="background:#f6efe0"><div class="island"></div>
          <img src="assets/des-kalyana-end.jpg" alt="" />
          <video id="v1" class="clip" src="assets/des-kalyana-mandapam.mp4" muted playsinline data-start="12.0" data-duration="4.4" data-media-start="0.2" data-track-index="6"></video>
          <div id="dim" style="position:absolute;inset:0;z-index:2;opacity:0;background:radial-gradient(ellipse at 50% 50%, rgba(251,244,230,.97) 0%, rgba(251,244,230,.9) 45%, rgba(251,244,230,.6) 100%)"></div>
        </div></div>
      </div>""" + scene("ticks", 12.0, 5.2, """
      <div class="tick" id="t0"><span>✅ Unlimited RSVPs, counted for you</span></div>
      <div class="tick" id="t1"><span>✅ Your song plays as it opens</span></div>
      <div id="rm0"><span class="big">RM0</span><span class="np">Normal price <s>RM45</s></span><span class="sm">FREE until 31 December</span></div>""", 7)
    totals = ",".join(str(v) for v in TOTALS)
    js = f"""
// The hook is on screen at 0s: that frame is the thumbnail.
tl.fromTo(".stackc", {{ y: 0 }}, {{ y: -12, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: .08 }}, 0);
tl.fromTo("#mini", {{ y: 0, rotation: 0 }}, {{ y: -16, rotation: 2, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 1 }}, 0);
tl.fromTo("#vs", {{ scale: 1 }}, {{ scale: 1.15, duration: .5, ease: "sine.inOut", yoyo: true, repeat: 3 }}, .4);
out("#hook", 2.6);
// the receipt prints down, the total rolls up
tl.fromTo("#rcpt", {{ opacity: 0, y: -260, clipPath: "inset(0 0 100% 0)" }}, {{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1.0, ease: "power2.out" }}, 2.95);
const TOT = [{totals}], cnt = {{ v: 0 }};
const show = () => {{ document.getElementById("cnt").textContent = Math.round(cnt.v).toLocaleString("en-MY"); }};
for (let i = 0; i < TOT.length; i++) {{
  const a = {T0} + i * {STEP};
  tl.fromTo("#ri" + i, {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: .6, ease: "power3.out" }}, a);
  tl.to(cnt, {{ v: TOT[i], duration: .9, ease: "power1.out", onUpdate: show }}, a + .15);
  tl.fromTo(".tot .v", {{ scale: 1 }}, {{ scale: 1.08, duration: .2, yoyo: true, repeat: 1 }}, a + 1.05);
}}
tl.fromTo("#stamp", {{ opacity: 0, scale: 2.4, rotation: -2 }}, {{ opacity: 1, scale: 1, rotation: -10, duration: .5, ease: "power4.in" }}, 9.0);
tl.fromTo("#rcpt", {{ x: 0 }}, {{ keyframes: [{{ x: -10 }}, {{ x: 9 }}, {{ x: -5 }}, {{ x: 0 }}], duration: .45 }}, 9.5);
tl.to(["#rcpt", "#stamp"], {{ scale: .15, rotation: 200, x: 260, y: 520, opacity: 0, duration: .7, ease: "power2.in" }}, 10.5);
tl.fromTo("#or", {{ opacity: 0, scale: .5 }}, {{ opacity: 1, scale: 1, duration: .6, ease: "back.out(2)" }}, 10.7);
tl.fromTo("#aiy", {{ opacity: 0, y: 300 }}, {{ opacity: 1, y: 0, duration: .6, ease: "back.out(1.6)" }}, 10.8);
tl.to(["#or", "#aiy"], {{ opacity: 0, y: -40, duration: .4 }}, 11.75);
// one link
tl.fromTo("#phone", {{ opacity: 0, y: 300, rotationY: -30, scale: .85, transformPerspective: 1600 }}, {{ opacity: 1, y: 0, rotationY: 0, scale: 1, duration: 1.0, ease: "back.out(1.3)" }}, 11.95);
tl.to("#phone", {{ y: -14, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 2 }}, 12.95);
const tick = (id, a, b) => {{ tl.fromTo(id, {{ opacity: 0, y: 34, scale: .85 }}, {{ opacity: 1, y: 0, scale: 1, duration: .6, ease: "back.out(2.2)" }}, a); tl.to(id, {{ opacity: 0, y: -20, duration: .35 }}, b); }};
tick("#t0", 12.4, 14.4); tick("#t1", 14.55, 16.7);
tl.fromTo("#rm0", {{ opacity: 0, y: -300, scale: 1.4 }}, {{ opacity: 1, y: 0, scale: 1, duration: .8, ease: "bounce.out" }}, 14.6);
tl.fromTo("#dim", {{ opacity: 0 }}, {{ opacity: 1, duration: .5, ease: "power1.out" }}, 14.45);
tl.to("#rm0 .big", {{ scale: 1.08, duration: .4, yoyo: true, repeat: 3, ease: "sine.inOut" }}, 15.5);
tl.to(["#phone", "#rm0"], {{ opacity: 0, y: 160, duration: .45, ease: "power2.in" }}, 16.75);
"""
    end = end_card(t, "Which one would", "you choose? 👇", mascot="think.webp", sub="RM45 after 31 Dec · still cheaper 😉")
    build.DUR = 20.0
    html_out = page(t, "Printed vs digital", html, end, js, seed=37)
    for a, b in [('data-start="12.3" data-duration="7.7"', 'data-start="17.2" data-duration="2.8"'),
                 ('{ opacity: 0, duration: .3 }, 12.1);', '{ opacity: 0, duration: .3 }, 17.0);'),
                 ('rise("#end .a", 12.35);', 'rise("#end .a", 17.25);'),
                 ('repeat: 11, yoyo: true', 'repeat: 15, yoyo: true')]:
        assert a in html_out, a
        html_out = html_out.replace(a, b)
    write("costvs", html_out)


if __name__ == "__main__":
    video()
    print("built costvs")
