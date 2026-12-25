// Registra la schermata iniziale del sito fotogramma per fotogramma (tempo simulato), più la versione pulita per il finale.
// Uso: node schermata.cjs <cartella> (con il server locale acceso su :8899)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const O = process.argv[2], V = 1.5, N = 150; // velocità 1,5x, 5 secondi a 30 fps
  fs.mkdirSync(O + '/schermata', { recursive: true });
  const b = await chromium.launch();
  const nuova = async () => (await b.newContext({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, bypassCSP: true })).newPage();
  const p = await nuova();
  await p.addInitScript(() => {
    let ora = 0, n = 0; const raf = new Map(), tim = new Map();
    performance.now = () => ora;
    window.requestAnimationFrame = (f) => { raf.set(++n, f); return n; }; window.cancelAnimationFrame = (i) => raf.delete(i);
    window.setTimeout = (f, ms = 0, ...a) => { tim.set(++n, { q: ora + ms, f: () => f(...a) }); return n; }; window.clearTimeout = (i) => tim.delete(i);
    const inizio = new Map();
    window.__passo = (ms) => {
      ora += ms;
      for (const [i, x] of [...tim]) if (x.q <= ora) { tim.delete(i); x.f(); }
      const giro = [...raf.values()]; raf.clear(); for (const f of giro) f(ora);
      for (const a of document.getAnimations({ subtree: true })) {
        if (!inizio.has(a)) { inizio.set(a, ora); a.pause(); }
        const t = ora - inizio.get(a); a.currentTime = t;
        if (t >= a.effect.getComputedTiming().endTime) a.finish();
      }
    };
  });
  await p.goto('http://localhost:8899/', { waitUntil: 'networkidle' });
  const ms = 1000 / 30 * V; let resto = 0;
  for (let i = 0; i < N; i++) {
    resto += ms; const d = Math.floor(resto); resto -= d;
    await p.evaluate((x) => window.__passo(x), d);
    await p.screenshot({ path: `${O}/schermata/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 });
  }
  const q = await nuova();
  await q.addInitScript(() => sessionStorage.setItem('tn-intro', '1'));
  await q.goto('http://localhost:8899/', { waitUntil: 'networkidle' });
  await q.waitForTimeout(6000); // il disegno del lupo e della doppia linea deve essere finito
  await q.addStyleTag({ content: 'header,.kicker,.hero__testo,.hero__azioni,.scorri{visibility:hidden!important}*{animation-play-state:paused!important}' });
  await q.waitForTimeout(400);
  await q.screenshot({ path: `${O}/pulita.png` });
  await b.close();
})();
