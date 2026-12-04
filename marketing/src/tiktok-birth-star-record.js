// Records the landing page's Birth Star finder on a phone: a birth date and
// time go in, "Find my star" is tapped, and the page glides down to the
// constellation as it draws. Chrome screencast frames → constant 30 fps MP4.
const { chromium } = require("playwright");
const fs = require("fs");
const { execSync } = require("child_process");
const dir = `${__dirname}/frames`;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
(async () => {
  const b = await chromium.launch({ args: ["--lang=en-GB"] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2.4, isMobile: true, hasTouch: true, locale: "en-GB" });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3311/", { waitUntil: "networkidle" });
  await p.addStyleTag({ content: ".wa-fab{display:none!important}" });
  const pos = await p.evaluate(() => {
    const top = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY);
    return { date: top("#star-date"), stage: top(".star-stage") };
  });
  await p.evaluate((y) => scrollTo(0, y), pos.date - 250);
  await p.waitForTimeout(1500);
  const glide = (to, ms) => p.evaluate(([to, ms]) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, from + (to - from) * ease(t)); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  }), [to, ms]);
  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    frames.push({ t: f.metadata.timestamp, data: f.data });
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
  const marks = {}; const t0 = Date.now(); const mark = (k) => (marks[k] = (Date.now() - t0) / 1000);
  await p.waitForTimeout(500);
  mark("date"); await p.focus("#star-date"); await p.fill("#star-date", "1995-04-14");
  await p.waitForTimeout(800);
  mark("time"); await p.focus("#star-time"); await p.fill("#star-time", "18:45");
  await p.waitForTimeout(800);
  mark("tap"); await p.click(".star-form button[type=submit]");
  await p.waitForTimeout(250);
  mark("glide"); await glide(pos.stage - 150, 1000);
  mark("stage"); await p.waitForTimeout(3600);
  mark("end");
  await cdp.send("Page.stopScreencast");
  await b.close();
  const list = [];
  frames.forEach((f, i) => {
    const file = `${dir}/f${String(i).padStart(5, "0")}.jpg`;
    fs.writeFileSync(file, Buffer.from(f.data, "base64"));
    const next = frames[i + 1]?.t ?? f.t + 0.5;
    list.push(`file '${file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  list.push(`file '${dir}/f${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  fs.writeFileSync(`${dir}/list.txt`, list.join("\n"));
  execSync(`ffmpeg -v error -y -f concat -safe 0 -i ${dir}/list.txt -vf "fps=30,scale=936:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 16 -preset slow ${__dirname}/finder.mp4`);
  const dur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${__dirname}/finder.mp4`).toString().trim();
  console.log("frames", frames.length, "duration", dur, JSON.stringify(marks));
})();
