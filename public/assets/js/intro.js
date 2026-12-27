// SEVENFROST · entrata
// Il G7 di metallo arriva di fronte, si raccoglie in una lama di luce che apre SEVENFROST; le doppie linee si chiudono
// sulla scritta e resta il piccolo G7, che scendendo traccia il lupo; il lupo si ricama e tutto si posa sulla pagina.
// Il disegno è in entrata.js (una funzione del solo tempo); qui c'è la regia: quando partire, cosa aspettare, come finire.
// Una volta per sessione. Qualsiasi tocco, rotella o tasto porta subito alla pagina.
(() => {
  "use strict";
  const intro = document.getElementById("intro");
  if (!intro) return;
  const root = document.documentElement;
  let visto = false;
  try { visto = sessionStorage.getItem("tn-intro") === "1"; } catch { /* storage non disponibile */ }
  // chi arriva dal link di un capo (es. l'email «è arrivata») va dritto alla scheda, senza entrata
  if (visto || /^#capo-/.test(location.hash) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("senza-intro");
    intro.remove();
    return;
  }
  try { sessionStorage.setItem("tn-intro", "1"); } catch { /* niente */ }

  const V = "?v=31", tela = document.getElementById("intro-tela"), film = document.getElementById("intro-film"), x = tela.getContext("2d");
  const lupoPag = document.querySelector(".hero__lupo"), scrittaPag = document.querySelector(".hero__scritta"), ricamo = document.querySelector(".hero__ricamo");
  // intro-attiva: la pagina sotto è ferma · intro-corso: lupo e scritta della pagina nascosti, li disegna la tela
  root.classList.add("entrata", "intro-attiva", "intro-corso");
  intro.classList.add("intro--parte");

  // ---------------------------------------------------------------- fine
  let raf = 0, chiusa = false, sotto = false, posato = false;
  const gesti = ["wheel", "touchstart", "keydown", "pointerdown"];
  // la pagina prende vita sopra la tela: «Linea elegante», la barra in alto, i pulsanti
  const pagina = () => { if (sotto) return; sotto = true; intro.classList.add("intro--sotto"); root.classList.remove("intro-attiva"); };
  // con un tocco il disegno si spegne e il velo si apre sulla pagina
  const chiudi = () => {
    if (chiusa) return;
    chiusa = true;
    cancelAnimationFrame(raf);
    clearTimeout(guardia);
    gesti.forEach((e) => removeEventListener(e, chiudi, true));
    root.classList.remove("intro-attiva", "intro-corso");
    intro.classList.add("intro--via");
    setTimeout(() => { film.pause(); film.removeAttribute("src"); intro.remove(); }, 800);
  };
  // alla fine naturale il velo è già sotto il contenuto: lupo e scritta della pagina prendono il posto di quelli
  // disegnati, identici, e solo quando sono davvero sullo schermo il velo sfuma
  const posa = () => {
    if (chiusa || posato) return;
    posato = true;
    root.classList.remove("intro-corso");
    const poi = () => requestAnimationFrame(() => requestAnimationFrame(chiudi));
    Promise.race([ricamo.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 400))]).then(poi);
  };
  const guardia = setTimeout(chiudi, 18000);        // qualunque cosa succeda, la pagina arriva
  gesti.forEach((e) => addEventListener(e, chiudi, { capture: true, passive: true }));

  // ---------------------------------------------------------------- cosa serve: motore, immagini, filmato
  let motore = null, dati = null, immagini = null, M = null, quadro = null, disegnato = false, fermo = "";
  const immagine = (nome) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `/assets/entrata/lupo-${nome}.webp${V}`; });
  Promise.all([import(`/assets/js/entrata.js${V}`), import(`/assets/js/entrata-dati.js${V}`)]).then(([a, b]) => { motore = a; dati = b.DATI; }).catch(chiudi);
  const nomi = ["orlo", "segni", "luce", "filo", "alone"];
  Promise.all(nomi.map(immagine)).then((l) => { immagini = Object.fromEntries(nomi.map((n, i) => [n, l[i]])); }).catch(chiudi);

  // la tela combacia al punto con la pagina: lupo e scritta si posano esattamente dove stanno sotto
  const misura = () => {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)));
    const s = scrittaPag.getBoundingClientRect(), l = lupoPag.getBoundingClientRect(), k = s.width / 858, segno = [w, h, s.left, s.top, s.width, l.left, l.top, l.width].map((v) => v.toFixed(1)).join();
    if (segno === fermo) return;
    fermo = segno;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    M = motore.misure(tela.width, tela.height, { x: (s.left + 4 * k) * dpr, y: (s.top - 26 * k) * dpr, k: k * dpr }, { x: l.left * dpr, y: l.top * dpr, k: l.width / 484 * dpr }, w <= 860);
    quadro = motore.ingresso(dati, immagini || {}, M, { disegnato });
  };
  let daMisurare = false;
  addEventListener("resize", () => { daMisurare = true; });

  // ---------------------------------------------------------------- riproduzione
  let t = 0, prima = 0, attesa = 0, conImmagini = false, ricontrollato = false;
  const senzaFilmato = () => { if (disegnato || t > 3) return; disegnato = true; t = 1.5; fermo = ""; film.style.opacity = "0"; };
  const passo = (ora) => {
    const dt = Math.min((ora - prima) / 1000, 0.05);
    prima = ora;
    raf = requestAnimationFrame(passo);
    if (motore) {
      if (daMisurare || (immagini && !conImmagini && t > 3.4)) { daMisurare = false; conImmagini = !!immagini; fermo = ""; }
      if (!ricontrollato && t > 5.95) { ricontrollato = true; misura(); }      // la pagina può essersi assestata mentre caricava
      if (!M || !fermo) misura();
    }
    // si aspetta solo in due punti naturali: il G7 fermo di fronte, la doppia linea con il piccolo G7
    const manca = (t >= 3.02 && t < 3.1 && !motore) || (t >= 1.5 && disegnato && !motore) || (t >= 6.2 && t < 6.3 && !conImmagini);
    if (manca) { attesa += dt; if (attesa > 4) chiudi(); return; }
    t += dt;
    if (!disegnato && t < 3.3) {
      const v = film.currentTime, scarto = v - t;
      t += Math.abs(scarto) > 0.12 ? scarto : scarto * 0.12;                  // l'orologio segue il filmato
      if (film.ended && t < 3.3) t = Math.max(t, 3.3);
      const e = motore && M ? 1 - motore.curva(Math.max(0, Math.min(1, (t - 3.12) / 0.14))) : 1;
      film.style.opacity = e.toFixed(3);
      if (motore && M && !M.alto) {
        const z = motore.lontano(M, t), a = Math.max(0, 1 - (1 - z) * 6).toFixed(3);
        film.style.transform = `translateY(-50%) scale(${z.toFixed(4)})`;
        film.style.webkitMaskImage = film.style.maskImage = `linear-gradient(90deg, rgba(0,0,0,${a}), #000 16%, #000 84%, rgba(0,0,0,${a}))`;
      }
    } else if (!disegnato && film.style.visibility !== "hidden") { film.style.visibility = "hidden"; film.pause(); }
    if (quadro && (disegnato || t > (M.alto ? 3 : 1.25))) quadro(x, t);
    if (t > 9.15) pagina();
    if (t > 9.62) posa();
  };
  const via = () => { if (chiusa) return; prima = performance.now(); raf = requestAnimationFrame(passo); };

  // il filmato parte appena può; se il telefono non lo permette (es. risparmio energetico) il G7 si disegna a linee
  let partito = false, ultimo = -1;
  const parti = (conFilmato) => { if (partito) return; partito = true; if (!conFilmato) senzaFilmato(); via(); };
  film.muted = true;
  film.addEventListener("playing", () => { film.classList.add("intro__film--su"); parti(true); }, { once: true });
  film.addEventListener("error", () => { parti(false); senzaFilmato(); }, { once: true });
  film.src = `/assets/entrata/g7-metallo.mp4${V}`;
  const p = film.play();
  if (p) p.catch(() => { if (!chiusa) { parti(false); senzaFilmato(); } });
  setTimeout(() => { if (!partito) parti(false); }, 3000);
  // filmato bloccato a metà: si prosegue a linee
  const vigila = setInterval(() => { if (chiusa || disegnato || t > 3) return clearInterval(vigila); if (partito && film.currentTime === ultimo) senzaFilmato(); ultimo = film.currentTime; }, 1500);
})();
