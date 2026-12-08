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
  const SILENZIO = "/assets/audio/silenzio.mp3";
  let attivo = false;
  try { attivo = localStorage.getItem(CHIAVE) === "1"; } catch { /* storage non disponibile */ }

  // ---------------------------------------------------------------- lettore
  // Un solo lettore per entrambi i suoni (non si sovrappongono mai). iPhone/iPad lasciano suonare
  // più tardi solo un lettore che è già partito, con il volume aperto, durante un tocco: nell'istante
  // del tocco il lettore suona un attimo di silenzio vero; da lì in poi può suonare il G7 e il ghiaccio.
  let lettore = null;
  let sbloccato = false; // diventa vero al primo tocco: da lì in poi i suoni possono partire da soli
  const prepara = () => {
    if (!lettore) {
      lettore = new Audio();
      lettore.preload = "auto";
      lettore.setAttribute("playsinline", "");
      // i due file entrano subito nella cache del browser, così al momento giusto partono senza attese
      Object.values(FILE).forEach((src) => { try { fetch(src).catch(() => {}); } catch { /* niente */ } });
    }
    return lettore;
  };
  const metti = (src) => {
    const a = prepara();
    if (!a.src.endsWith(src)) a.src = src;
    else try { a.currentTime = 0; } catch { /* non ancora caricato */ }
    a.muted = false;
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  };
  const sblocca = () => {
    sbloccato = true;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* non supportato */ }
    if (lettore && !lettore.paused) return; // sta già suonando, quindi è già sbloccato
    metti(SILENZIO);
  };
  const suona = (nome) => { if (attivo && FILE[nome]) metti(FILE[nome]); };
  window.tnSuono = { suona };

  // con la scelta già attiva, il lettore si sblocca al primo tocco o tasto
  if (attivo) {
    const EVENTI = ["pointerdown", "keydown", "touchend"];
    const sveglia = (e) => {
      if (sbloccato) return;
      if (e.target && e.target.closest && e.target.closest(".suono")) return; // ci pensa il pulsante
      sblocca();
      EVENTI.forEach((n) => removeEventListener(n, sveglia, true));
    };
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
      // suono già scelto in una visita precedente ma non ancora sbloccato da un tocco:
      // il primo tocco sul pulsante lo sblocca e basta, senza spegnerlo
      if (!(attivo && !sbloccato)) {
        attivo = !attivo;
        try { localStorage.setItem(CHIAVE, attivo ? "1" : "0"); } catch { /* niente */ }
      }
      if (attivo) {
        // nessun suono di conferma: se il G7 dell'apertura è acceso e ancora sullo schermo,
        // il suo rintocco parte adesso; altrimenti i suoni arriveranno al loro momento
        const intro = document.getElementById("intro");
        if (intro && document.documentElement.dataset.g7 === "acceso") { sbloccato = true; suona("g7"); }
        else sblocca();
      } else if (lettore) {
        lettore.pause();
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
