// prova dal vivo: pagina normale, scorrimento vero; poi versione ferma
const { chromium, devices } = require("playwright");
const R = __dirname + "/sito";
(async () => {
  const s = require("./servi.cjs")(R, { "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'" }), U = `http://127.0.0.1:${s.address().port}/`;
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 }), p = await c.newPage(); const E = []; p.on("console", (m) => { if (m.type() === "error" || (m.type() === "warning" && !/GPU stall|GL Driver/.test(m.text()))) E.push(m.text().slice(0, 300)); }); p.on("pageerror", (e) => E.push(e.message));
  let kb = 0; p.on("response", async (r) => { try { kb += (await r.body()).length / 1024; } catch {} });
  if (process.argv[3] === "senzafilm") await p.route(/g7-metallo/, (r) => r.abort());   // il G7 si deve disegnare a linee
  await p.goto(U); await p.waitForSelector("#attesa.via", { state: "attached", timeout: 60000 }); console.log("caricato, KB", Math.round(kb), "piatto?", await p.evaluate("document.documentElement.className"));
  // stessa strada della pagina: da p (0-164) alla frazione di scorrimento
  const C = [[65, 1], [70.8, 1.5], [74.6, 1], [90.6, .62], [129, 1], [150, 1.25], [153.4, 2], [164, 1]], tot = C.reduce((x, [a, k], i) => x + (a - (i ? C[i - 1][0] : 0)) * k, 0), fr = (x) => { let d = 0, da = 0; for (const [a, k] of C) { if (x <= a) return (d + (x - da) * k) / tot; d += (a - da) * k; da = a; } return 1; };
  const sotto = () => p.evaluate(() => { const o = [...document.querySelectorAll("a")].filter((a) => a.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((a) => { const r = a.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return (a.getAttribute("aria-label") || a.textContent.trim()) + " " + [r.x, r.y, r.width, r.height].map(Math.round) + (e === a || a.contains(e) ? " tocco ok" : " COPERTO"); }); return o; });
  for (const x of (process.argv[2] || "33,68,79,94,141,154").split(",").map(Number)) { await p.evaluate((f) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), fr(x)); await p.waitForTimeout(x === 33 ? 9000 : 5200); await p.screenshot({ path: __dirname + `/scatti/${process.argv[3] || "vivo"}-${x}.png` }); console.log(x, await p.evaluate("[...document.querySelectorAll('section')].filter(s=>s.style.visibility=='visible').map(s=>s.innerText.replace(/\\s+/g,' ')).join('|')"), await sotto()); }
  console.log("larghezza oltre schermo:", await p.evaluate("document.documentElement.scrollWidth-innerWidth"), "errori:", E); await c.close();
  const d = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }), q = await d.newPage(); await q.goto(U); await q.waitForTimeout(800); await q.screenshot({ path: __dirname + "/scatti/ferma.png", fullPage: true }); await b.close(); s.close();
})();
