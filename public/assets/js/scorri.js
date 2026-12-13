// SEVENFROST · animazioni allo scorrimento
// - le scritte delle sezioni compaiono gradualmente, i titoli parola per parola;
// - i capi entrano in sequenza: una fascia con il loro segno attraversa la foto in diagonale e la scopre,
//   come una ventata che alza un velo di polvere del colore del capo;
// - la linea sportiva si accende quando arriva: le linee d'oro, la scritta e il simbolo G7 dorato si disegnano.
// Le classi servono solo da segnale: gli stati e i movimenti sono nel CSS, dentro
// @media (prefers-reduced-motion: no-preference). Senza JavaScript o con «riduci movimento» tutto è già visibile.
(() => {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Ogni gruppo di elementi che entra insieme parte in cascata, nell'ordine della pagina.
  const osserva = (els, { passo, massimo, margine, soglia = 0, quando }) => {
    const io = new IntersectionObserver((entries) => {
      const nuovi = [];
      for (const e of entries) {
        if (e.isIntersecting) nuovi.push(e.target);
        // già passato sopra lo schermo (pagina ricaricata a metà): si mostra senza animazione
        else if (e.boundingClientRect.bottom < 0) { e.target.classList.add("vista", "subito"); io.unobserve(e.target); }
      }
      nuovi.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      nuovi.forEach((el, k) => {
        el.style.setProperty("--d", `${Math.min(k, massimo) * passo}ms`);
        el.classList.add("vista");
        if (quando) quando(el, Math.min(k, massimo) * passo);
        io.unobserve(el);
      });
    }, { rootMargin: margine, threshold: soglia });
    els.forEach((el) => io.observe(el));
    return io;
  };

  // ---------------------------------------------------------------- scritte
  const TESTI = ".kicker, h2, h3, p, li, .btn, .doppia, .firma__punti > div";
  const FUORI = ".hero--elegante, .card, .griglia, .galleria__griglia, form, dialog, .filtri, .visually-hidden";
  const scelti = $$("main section").flatMap((sez) => $$(TESTI, sez)).filter((el) => !el.closest(FUORI));
  const insieme = new Set(scelti);
  const testi = scelti.filter((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (insieme.has(p)) return false; return true; });
  testi.forEach((el) => {
    el.classList.add("tx");
    // il contenitore non si muove più da solo: ora si muovono le sue scritte
    const r = el.closest(".rivela");
    if (r && !r.matches("svg")) r.classList.remove("rivela");
    // i titoli salgono parola per parola, ognuna dalla propria riga
    if (el.matches("h2") && el.children.length === 0) {
      const parole = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      parole.forEach((w, i) => {
        const fuori = document.createElement("span");
        fuori.className = "parola";
        const dentro = document.createElement("span");
        dentro.textContent = w;
        dentro.style.setProperty("--w", i);
        fuori.append(dentro);
        el.append(fuori, i < parole.length - 1 ? " " : "");
      });
    }
  });
  osserva(testi, { passo: 90, massimo: 7, margine: "0px 0px -10% 0px" });

  // ---------------------------------------------------------------- capi
  // La polvere: mentre la fascia attraversa la foto, una ventata alza dietro di lei granelli e veli di polvere
  // del colore del capo, che si disperdono e svaniscono. Un <canvas> per capo, solo durante l'entrata.
  const movimento = matchMedia("(prefers-reduced-motion: no-preference)");
  const FASCIA = 1500, CODA = 1100; // durata della fascia (come tn-velo nel CSS) e della polvere dopo
  const polvere = (c, ritardo) => {
    if (!movimento.matches) return;
    const box = c.querySelector(".card__foto"), velo = c.querySelector(".card__velo");
    if (!box || !velo) return;
    setTimeout(() => {
      // i nastri della fascia cominciano a ondeggiare
      velo.querySelectorAll("animate").forEach((a) => { try { a.beginElement(); } catch (e) { /* resta dritto */ } });
      const W = box.clientWidth, H = box.clientHeight;
      if (!W || !H || !c.isConnected) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cv = document.createElement("canvas");
      cv.className = "card__polvere";
      cv.setAttribute("aria-hidden", "true");
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      box.insertBefore(cv, velo);
      const g = cv.getContext("2d");
      if (!g) { cv.remove(); return; }
      g.scale(dpr, dpr);
      // il colore del capo, schiarito un poco: la polvere colpita dalla luce si vede anche sul tessuto scuro
      const base = (getComputedStyle(velo).color.match(/[\d.]+/g) || [130, 135, 145]).slice(0, 3).map(Number);
      const rgb = base.map((v) => Math.round(v + (255 - v) * .3)).join(",");
      // un velo morbido disegnato una volta sola, poi riusato per ogni sbuffo
      const sb = document.createElement("canvas"); sb.width = sb.height = 64;
      const sg = sb.getContext("2d"), rg = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, `rgba(${rgb},1)`); rg.addColorStop(.45, `rgba(${rgb},.45)`); rg.addColorStop(1, `rgba(${rgb},0)`);
      sg.fillStyle = rg; sg.fillRect(0, 0, 64, 64);
      const k = W / 340, D = Math.SQRT1_2, parti = [];
      const nasce = (x, y, velo) => {
        const v = (velo ? 70 + Math.random() * 100 : 110 + Math.random() * 170) * k;
        const a = Math.PI / 4 + (Math.random() - .5) * .9 - .25; // il vento soffia verso il basso a destra e solleva un po'
        parti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (velo ? 8 : 18) * k, eta: 0,
          vita: velo ? 1.1 + Math.random() * .8 : .8 + Math.random() * .9, velo,
          r: velo ? (22 + Math.random() * 34) * k : (.5 + Math.random() * 1.6) * Math.max(k, .8),
          al: velo ? .13 + Math.random() * .12 : .45 + Math.random() * .5, s: Math.random() * 6.28 });
      };
      const t0 = performance.now();
      let prima = t0;
      const passo = (ora) => {
        const t = ora - t0, dt = Math.min(.05, (ora - prima) / 1000);
        prima = ora;
        if (!c.isConnected) { cv.remove(); return; }
        if (t < FASCIA) {
          const cs = getComputedStyle(velo), px = parseFloat(cs.left), py = parseFloat(cs.top);
          // granelli e veli nascono lungo la fascia, solo dove la fascia è sulla foto
          const quanti = Math.round(dt * 560 * Math.min(1.4, k)), veli = Math.random() < dt * 40 ? 1 : 0;
          for (let i = 0; i < quanti + veli; i++) {
            const s = (Math.random() - .5) * 1.6 * Math.max(W, H), dietro = Math.random() * 26 * k;
            const x = px + s * D - dietro * D, y = py - s * D - dietro * D;
            if (x > -10 && x < W + 10 && y > -10 && y < H + 10) nasce(x, y, i >= quanti);
          }
        }
        g.clearRect(0, 0, W, H);
        for (let i = parti.length - 1; i >= 0; i--) {
          const p = parti[i];
          p.eta += dt;
          if (p.eta >= p.vita) { parti.splice(i, 1); continue; }
          // turbolenza: piccoli vortici che fanno ondeggiare la polvere, poi l'aria la frena
          p.vx += Math.sin(p.y * .045 / k + t * .0023 + p.s) * 38 * k * dt;
          p.vy += Math.cos(p.x * .04 / k + t * .0019 + p.s) * 30 * k * dt - 6 * k * dt;
          const attrito = Math.pow(.3, dt);
          p.vx *= attrito; p.vy *= attrito;
          p.x += p.vx * dt; p.y += p.vy * dt;
          const f = p.eta / p.vita, a = p.al * Math.min(1, f * 6) * (1 - f) * (1 - f);
          g.globalAlpha = a;
          if (p.velo) { const r = p.r * (1 + f * .8); g.drawImage(sb, p.x - r, p.y - r, r * 2, r * 2); }
          else { g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill(); }
        }
        g.globalAlpha = 1;
        if (t < FASCIA + CODA || parti.length) requestAnimationFrame(passo); else cv.remove();
      };
      requestAnimationFrame(passo);
    }, ritardo + 100);
  };
  const ioCapi = (() => {
    const pronti = new WeakSet();
    const io = osserva([], { passo: 110, massimo: 6, margine: "0px 0px -8% 0px", soglia: 0.12, quando: polvere });
    return (radice) => $$(".card", radice).forEach((c) => {
      if (pronti.has(c)) return;
      pronti.add(c);
      c.classList.add("entra");
      io.observe(c);
    });
  })();
  $$(".griglia").forEach((g) => {
    ioCapi(g);
    // il catalogo viene ricreato dai dati e dai filtri: i nuovi capi entrano a loro volta
    new MutationObserver(() => ioCapi(g)).observe(g, { childList: true });
  });

  // ---------------------------------------------------------------- linea sportiva
  const sport = document.getElementById("sportiva");
  if (sport) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { sport.classList.add("in-scena"); io.disconnect(); }
        else if (e.boundingClientRect.bottom < 0) { sport.classList.add("in-scena", "subito"); io.disconnect(); }
      }
    }, { threshold: 0.3 });
    io.observe(sport);
  }
})();
