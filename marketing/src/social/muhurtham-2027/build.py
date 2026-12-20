import datetime, pathlib
D = pathlib.Path(__file__).parent
# 63 dates: dailycalendartamil.com + indianweddingplanners.in (Om Tamil Calendar, Chennai) agree exactly;
# monthlytamilcalendar.com contains all of them too. V = Valarpirai, T = Theipirai.
data = {
 1: "20V 28T", 2: "1T 5T 8V 10V 11V 18V 25T 26T", 3: "4T 10V 11V 17V 18V 24T 25T",
 4: "1T 4T 11V 12V 18V 23T 26T", 5: "3T 9V 12V 16V 17V 19V 23T 26T 27T",
 6: "7V 10V 13V 17V 24T 25T", 7: "5V 9V 14V", 8: "20T 29T", 9: "3V 5V 12V 13V 17T",
 10: "20T 22T 27T 28T", 11: "1V 5V 10V 11V 18T 25T", 12: "2V 8V 9V 16T"}
assert sum(len(v.split()) for v in data.values()) == 63
months = "January February March April May June July August September October November December".split()
rows = []
for m in range(1, 13):
    pills = []
    for tok in data[m].split():
        d, k = int(tok[:-1]), tok[-1]
        wk = datetime.date(2027, m, d).weekday() >= 5
        pills.append(f'<span class="p {"v" if k=="V" else "t"}{" wk" if wk else ""}">{d}</span>')
    rows.append(f'<div class="row"><div class="mo">{months[m-1]}</div><div class="ds">{"".join(pills)}</div></div>')
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:C;src:url(assets/cormorant-garamond-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:C;src:url(assets/cormorant-garamond-latin-500-italic.woff2);font-weight:500;font-style:italic}}
@font-face{{font-family:J;src:url(assets/jost-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:J;src:url(assets/jost-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:T;src:url(assets/noto-serif-tamil-tamil-500-normal.woff2);font-weight:500}}
*{{margin:0;padding:0;box-sizing:border-box}}
:root{{--maroon:#6e0f22;--deep:#3d0712;--gold:#c99a3e;--gold2:#e9c77a;--cream:#fbf4e6;--ink:#3b1a16}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:var(--cream)}}
#r{{position:relative;width:1080px;height:1920px;font-family:J,sans-serif;color:var(--ink);
 background:radial-gradient(1100px 700px at 50% 45%,#fffaf0 0,var(--cream) 60%,#f3e6cb 100%)}}
.top{{position:absolute;inset:0 0 auto 0;height:600px;background:
 radial-gradient(circle,rgba(233,199,122,.22) 2.5px,transparent 3.5px) 0 0/44px 44px,radial-gradient(700px 380px at 50% 100%,#8b1a30 0,var(--maroon) 45%,var(--deep) 100%);
 border-bottom:6px solid var(--gold)}}
.top:after{{content:"";position:absolute;left:0;right:0;bottom:-22px;height:14px;
 background:radial-gradient(circle at 7px 0,var(--gold) 6px,transparent 7px) 0 0/28px 14px repeat-x}}
.logo{{position:absolute;top:250px;left:50%;transform:translateX(-50%);width:300px;opacity:.95}}
.kick{{position:absolute;top:330px;width:100%;text-align:center;font:500 22px/1 J;letter-spacing:.32em;color:var(--gold2)}}
h1{{position:absolute;top:368px;width:100%;text-align:center;font:500 96px/1 C;color:#fff6e3}}
h1 i{{color:var(--gold2)}}
.ta{{position:absolute;top:486px;width:100%;text-align:center;font:500 36px/1.3 T;color:var(--gold2)}}
.card{{position:absolute;top:644px;left:56px;right:56px;padding:22px 34px 20px;border:2px solid #e3c98f;border-radius:28px;background:rgba(255,252,244,.78);
 box-shadow:0 18px 40px rgba(110,15,34,.10)}}
.leg{{display:flex;gap:26px;justify-content:center;font:400 22px/1 J;color:#6b4a3c;padding-bottom:16px;border-bottom:1.5px solid #ead7ad;margin-bottom:4px}}
.leg em{{font:500 19px/1 T;font-style:normal;color:#8a6a52;margin-left:-2px}}
.leg span{{display:flex;align-items:center;gap:10px}}
.row{{display:flex;align-items:center;height:69px;border-bottom:1px solid #efe1c3}}
.row:last-child{{border-bottom:0}}
.mo{{width:220px;font:500 38px/1 C;color:var(--maroon)}}
.ds{{display:flex;gap:9px;flex-wrap:nowrap}}
.p{{position:relative;width:54px;height:44px;border-radius:22px;display:grid;place-items:center;font:500 23px/1 J}}
.p.v{{background:linear-gradient(180deg,#8b1a30,var(--maroon));color:#fff3d8;box-shadow:inset 0 0 0 1.5px var(--gold)}}
.p.t{{background:#fffaf0;color:var(--maroon);box-shadow:inset 0 0 0 1.5px #d8b874}}
.p.wk:after,.k.wk:after{{content:"";position:absolute;top:-3px;right:-3px;width:15px;height:15px;border-radius:50%;background:var(--gold2);box-shadow:0 0 0 2.5px #fffaf0}}
.k{{position:relative;width:40px;height:30px;border-radius:15px;display:inline-block}}
.k.v{{background:var(--maroon);box-shadow:inset 0 0 0 1.5px var(--gold)}}
.k.t{{background:#fffaf0;box-shadow:inset 0 0 0 1.5px #d8b874}}
.k.wk{{background:transparent;width:16px;height:16px}}
.k.wk:after{{top:0;right:0}}
.cta{{position:absolute;top:1626px;left:56px;right:56px;height:96px;border-radius:48px;display:flex;align-items:center;justify-content:center;gap:18px;
 background:linear-gradient(180deg,#7a1428,var(--deep));color:#fff3d8;font:400 30px/1 J;box-shadow:inset 0 0 0 2px var(--gold),0 14px 30px rgba(61,7,18,.25)}}
.cta b{{font:500 34px/1 C;color:var(--gold2);font-size:40px}}
.note{{position:absolute;top:1748px;width:100%;text-align:center;font:italic 500 27px/1.35 C;color:#7a5a48;padding:0 120px}}
</style></head><body><div id="r">
<div class="top"></div>
<img class="logo" src="assets/logo-gold.svg">
<div class="kick">SAVE · SHARE · PLAN</div>
<h1>Muhurtham Dates <i>2027</i></h1>
<div class="ta">2027 திருமண முகூர்த்த நாட்கள்</div>
<div class="card">
 <div class="leg"><span><i class="k v"></i>Valarpirai <em>வளர்பிறை</em></span><span><i class="k t"></i>Theipirai <em>தேய்பிறை</em></span><span><i class="k wk"></i>Weekend</span></div>
 {"".join(rows)}
</div>
<div class="cta">Picked your date? Send the invite <b>mangalyam.my</b></div>
<div class="note">From the Tamil panchangam (Chennai). Please confirm the date and nalla neram with your family priest.</div>
</div></body></html>'''
(D/"index.html").write_text(html)
