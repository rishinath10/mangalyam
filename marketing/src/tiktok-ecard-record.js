// Records an invitation being opened and auto-scrolled, as JPEG frames with
// timestamps (Chrome's screencast), then builds a constant 30 fps MP4.
const { chromium } = require("playwright");
const fs = require("fs");
const { execSync } = require("child_process");
const slug = process.argv[2], maxSec = Number(process.argv[3] || 22);
const dir = `${__dirname}/${slug}`;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2.4, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:3311/i/${slug}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    frames.push({ t: f.metadata.timestamp, data: f.data });
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
  await p.waitForTimeout(1300);                       // the closed cover, a beat
  await p.mouse.click(195, 400);                        // tap to open
  await p.waitForTimeout(3000);                         // the opening plays
  // Eased glides between sections, run inside the page so every frame is smooth.
  const glide = (to, ms) => p.evaluate(([to, ms]) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, from + (to - from) * ease(t)); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  }), [to, ms]);
  const tops = await p.evaluate(() => [...document.querySelectorAll("section")].map((s) => Math.round(s.getBoundingClientRect().top + scrollY)));
  const mode = process.argv[4] || "full";
  if (mode === "full") {
    for (const t of tops) { await glide(Math.max(0, t - 40), 1100); await p.waitForTimeout(1300); }
    const name = p.locator("#rsvp input").first();
    if (await name.count()) {
      await name.click(); await p.keyboard.type("Selvi Arumugam", { delay: 70 }); await p.waitForTimeout(400);
      const yes = p.getByRole("button", { name: /Joyfully accept/i }).first();
      if (await yes.count()) { await yes.click(); await p.waitForTimeout(700); }
      // Bring the send button into view with the same easing, then send.
      const send = p.getByRole("button", { name: /Send our reply/i }).first();
      const sy = await send.evaluate((el) => Math.round(el.getBoundingClientRect().top + scrollY - innerHeight * 0.55));
      await glide(sy, 900); await p.waitForTimeout(500);
      await send.click();
      await p.waitForTimeout(900);
      const ty = await p.evaluate(() => { const el = document.getElementById("rsvp"); return Math.round(el.getBoundingClientRect().top + scrollY - 40); });
      await glide(ty, 800);
      await p.waitForTimeout(2200);
    }
  } else {
    await p.waitForTimeout(600);
    await glide(Math.max(0, (tops[1] ?? tops[0]) - 40), 1400); await p.waitForTimeout(1200);
  }
  await cdp.send("Page.stopScreencast");
  await b.close();
  // constant 30 fps: hold each frame until the next one's timestamp
  const list = [];
  frames.forEach((f, i) => {
    const file = `${dir}/f${String(i).padStart(5, "0")}.jpg`;
    fs.writeFileSync(file, Buffer.from(f.data, "base64"));
    const next = frames[i + 1]?.t ?? f.t + 0.5;
    list.push(`file '${file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  list.push(`file '${dir}/f${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  fs.writeFileSync(`${dir}/list.txt`, list.join("\n"));
  execSync(`ffmpeg -v error -y -f concat -safe 0 -i ${dir}/list.txt -vf "fps=30,scale=936:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 16 -preset slow ${__dirname}/${slug}.mp4`);
  const dur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${__dirname}/${slug}.mp4`).toString().trim();
  console.log(slug, "frames", frames.length, "duration", dur);
})();
