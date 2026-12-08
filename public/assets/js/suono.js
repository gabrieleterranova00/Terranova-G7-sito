// TERRANOVA · suoni discreti
// Due soli suoni, due piccoli file audio del sito (nessun servizio esterno), a volume basso:
// - «g7»: un rintocco cristallino con un soffio d'aria, quando il G7 dell'apertura si accende;
// - «ghiaccio»: due piccoli tocchi di vetro, uno per occhio, quando gli occhi del lupo si illuminano.
// Il suono parte solo se il visitatore lo attiva dal pulsante (i browser non permettono suoni
// prima di un tocco o di un clic); la scelta resta ricordata su questo dispositivo.
// Sono normali file audio e non suoni sintetizzati: su iPhone i suoni sintetizzati dalle pagine
// tacciono con il telefono in silenzioso, i file audio no. Il volume è già basso nei file,
// perché su iPhone una pagina non può abbassare il volume di un audio.
(() => {
  "use strict";
  if (!window.HTMLAudioElement) return;

  const CHIAVE = "tn-suono";
  const FILE = { g7: "/assets/audio/g7.mp3", ghiaccio: "/assets/audio/ghiaccio.mp3" };
  let attivo = false;
  try { attivo = localStorage.getItem(CHIAVE) === "1"; } catch { /* storage non disponibile */ }

  // ---------------------------------------------------------------- lettori
  let lettori = null;
  const inUso = new WeakSet(); // lettori che stanno suonando davvero (lo sblocco non deve fermarli)
  const prepara = () => {
    if (!lettori) {
      lettori = {};
      for (const [nome, src] of Object.entries(FILE)) {
        const a = new Audio();
        a.preload = "auto";
        a.src = src;
        a.addEventListener("ended", () => inUso.delete(a));
        lettori[nome] = a;
      }
    }
    return lettori;
  };
  // iPhone/iPad: un lettore può suonare più tardi solo se è partito una prima volta durante un tocco.
  // Nell'istante del tocco ogni lettore parte muto e si ferma subito: da lì in poi è libero di suonare.
  const sblocca = (salvo) => {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* non supportato */ }
    for (const [nome, a] of Object.entries(prepara())) {
      if (nome === salvo || inUso.has(a)) continue;
      a.muted = true;
      const p = a.play();
      const fine = () => { if (!inUso.has(a)) { a.pause(); a.currentTime = 0; } a.muted = false; };
      if (p && p.then) p.then(fine, () => { a.muted = false; }); else fine();
    }
  };
  const suona = (nome) => {
    if (!attivo || !FILE[nome]) return;
    const a = prepara()[nome];
    inUso.add(a);
    a.muted = false;
    try { a.currentTime = 0; } catch { /* non ancora caricato */ }
    const p = a.play();
    if (p && p.catch) p.catch(() => inUso.delete(a));
  };
  window.tnSuono = { suona };

  // con la scelta già attiva, i lettori si sbloccano al primo tocco o tasto
  if (attivo) {
    const EVENTI = ["pointerdown", "keydown", "touchend"];
    const sveglia = () => { sblocca(); EVENTI.forEach((e) => removeEventListener(e, sveglia, true)); };
    EVENTI.forEach((e) => addEventListener(e, sveglia, { capture: true, passive: true }));
  }

  // ---------------------------------------------------------------- pulsante
  const icona = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="suono__onde" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="suono__muto" d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const pulsanti = [];
  const aggiorna = () => pulsanti.forEach((b) => {
    b.setAttribute("aria-pressed", String(attivo));
    b.title = attivo ? "Disattiva il suono" : "Attiva il suono";
  });
  const crea = (dove, classe) => {
    if (!dove) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "suono " + classe;
    b.setAttribute("aria-label", "Suono");
    b.insertAdjacentHTML("afterbegin", icona); // markup fisso scritto qui, nessun dato esterno
    b.addEventListener("click", () => {
      attivo = !attivo;
      try { localStorage.setItem(CHIAVE, attivo ? "1" : "0"); } catch { /* niente */ }
      // fuori dall'apertura: un piccolo segnale di conferma;
      // durante l'apertura: se il G7 si è già acceso, il suo rintocco parte adesso; altrimenti arriverà al momento giusto
      if (attivo) {
        const intro = document.getElementById("intro");
        const subito = !intro ? "ghiaccio" : document.documentElement.dataset.g7 === "acceso" ? "g7" : null;
        if (subito) suona(subito); // parte dentro il tocco: così iPhone lo lascia suonare
        sblocca(subito);
      } else if (lettori) {
        Object.values(lettori).forEach((a) => { a.pause(); inUso.delete(a); });
      }
      aggiorna();
    });
    dove.append(b);
    pulsanti.push(b);
  };
  crea(document.querySelector(".topbar__inner"), "suono--barra");
  crea(document.getElementById("intro"), "suono--intro");
  aggiorna();

  // ---------------------------------------------------------------- il lupo: gli occhi si accendono
  const stella = document.querySelector(".lupo__stella");
  if (stella) stella.addEventListener("animationstart", () => suona("ghiaccio"), { once: true });
})();
