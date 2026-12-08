// Record the sample invitation opening in each design. Usage: node record.cjs
const { chromium } = require("playwright");
const { execSync } = require("child_process");
const fs = require("fs");
const DB = "postgresql://postgres@127.0.0.1:5433/mangalyam";
const OUT = __dirname + "/rec";
const DESIGNS = ["kanchi-rani-01", "kanchi-mayil-01", "thanga-kolam-01", "deepam-01", "mandapam-01"];
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch();
  for (const id of DESIGNS) {
    execSync(`psql ${DB} -Atc "update invitations set template_id='${id}' where slug='tt-priya-karthik'"`);
    // warm the page so the recording starts on a loaded card
    const warm = await (await b.newContext({ viewport: { width: 430, height: 874 } })).newPage();
    await warm.goto("http://localhost:3311/i/tt-priya-karthik", { waitUntil: "networkidle" });
    await warm.context().close();

    const ctx = await b.newContext({
      viewport: { width: 430, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      recordVideo: { dir: OUT + "/tmp-" + id, size: { width: 860, height: 1748 } },
    });
    const p = await ctx.newPage();
    const t0 = Date.now();
    await p.goto("http://localhost:3311/i/tt-priya-karthik", { waitUntil: "networkidle" });
    await p.waitForTimeout(600);
    const loaded = (Date.now() - t0) / 1000;
    const seal = p.locator(".inv-seal").first();
    if (await seal.count()) await seal.click();
    await p.waitForTimeout(2600);
    // a gentle scroll down the card
    for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 45); await p.waitForTimeout(70); }
    await p.waitForTimeout(800);
    await ctx.close();
    const dir = OUT + "/tmp-" + id;
    const f = fs.readdirSync(dir).find((n) => n.endsWith(".webm"));
    fs.renameSync(dir + "/" + f, `${OUT}/${id}.webm`);
    fs.rmdirSync(dir);
    fs.writeFileSync(`${OUT}/${id}.start`, String(loaded));
    console.log(id, "recorded; page ready at", loaded.toFixed(2), "s");
  }
  execSync(`psql ${DB} -Atc "update invitations set template_id='thanjavur-01' where slug='tt-priya-karthik'"`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
