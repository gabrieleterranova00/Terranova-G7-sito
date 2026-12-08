// TERRANOVA · suoni discreti
// Due soli suoni, generati nel browser (nessun file, nessun servizio esterno), a volume basso:
// - «g7»: un rintocco cristallino con un soffio d'aria, quando il G7 dell'apertura si accende;
// - «ghiaccio»: due piccoli tocchi di vetro, uno per occhio, quando gli occhi del lupo si illuminano.
// Il suono parte solo se il visitatore lo attiva dal pulsante (i browser non permettono suoni
// prima di un tocco o di un clic); la scelta resta ricordata su questo dispositivo.
(() => {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  const CHIAVE = "tn-suono";
  let attivo = false;
  try { attivo = localStorage.getItem(CHIAVE) === "1"; } catch { /* storage non disponibile */ }
  let ctx = null, uscita = null, rumore = null;

  // ---------------------------------------------------------------- motore
  const avvia = () => {
    // iPhone/iPad: senza questa indicazione i suoni delle pagine web tacciono con il telefono in silenzioso.
    // Il visitatore ha appena scelto di attivare il suono, quindi va trattato come riproduzione voluta.
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* non supportato */ }
    if (!ctx) {
      ctx = new AC();
      uscita = ctx.createGain();
      uscita.gain.value = 1;                      // volume generale: sottile (picco intorno a -21 dBFS)
      const morbido = ctx.createDynamicsCompressor(); // nessun picco improvviso
      morbido.threshold.value = -24; morbido.ratio.value = 4;
      uscita.connect(morbido).connect(ctx.destination);
      // un secondo di rumore bianco, per il soffio
      rumore = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = rumore.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    // Safari sblocca l'audio solo se un suono parte nell'istante del tocco: un campione muto basta
    const muto = ctx.createBufferSource();
    muto.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    muto.connect(ctx.destination);
    muto.start(0);
  };
  const pronto = () => {
    if (!attivo || !ctx) return false;
    if (ctx.state !== "running") ctx.resume().catch(() => {}); // per esempio dopo una telefonata («interrupted»)
    return ctx.state === "running";
  };

  const nota = (t, freq, vol, durata, pan = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    let nodo = o.connect(g);
    if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; nodo = nodo.connect(p); }
    nodo.connect(uscita);
    o.start(t); o.stop(t + durata + 0.05);
  };
  const soffio = (t, centro, vol, salita, durata) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumore; s.loop = true;
    f.type = "bandpass"; f.frequency.value = centro; f.Q.value = 0.9;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + salita);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    s.connect(f).connect(g).connect(uscita);
    s.start(t); s.stop(t + durata + 0.05);
  };

  const SUONI = {
    // rintocco: parziali di una campana leggera, le più acute si spengono prima, più un soffio d'aria
    g7() {
      const t = ctx.currentTime + 0.02;
      soffio(t, 5200, 0.018, 0.35, 1.6);
      nota(t, 1318.5, 0.05, 2.6);
      nota(t, 1975.5, 0.022, 1.9, -0.15);
      nota(t, 2637.0, 0.014, 1.3, 0.15);
      nota(t, 3640.0, 0.007, 0.8);
      nota(t + 0.06, 659.25, 0.018, 2.2);
    },
    // ghiaccio: due tocchi di vetro (parziali non armoniche), uno a sinistra e uno a destra
    ghiaccio() {
      const t = ctx.currentTime + 0.02;
      [[0, 2793, -0.35], [0.13, 3136, 0.35]].forEach(([dt, f, pan]) => {
        nota(t + dt, f, 0.028, 1.1, pan);
        nota(t + dt, f * 2.76, 0.009, 0.45, pan);
        nota(t + dt, f * 5.4, 0.004, 0.25, pan);
      });
      soffio(t, 8500, 0.008, 0.05, 0.6);
    },
  };
  const suona = (nome) => { if (pronto() && SUONI[nome]) SUONI[nome](); };
  // subito dopo il tocco Safari può impiegare un attimo ad avviare l'audio: si aspetta che sia pronto
  const appenaPronto = (nome) => {
    if (!ctx) return;
    if (ctx.state === "running") suona(nome);
    else ctx.resume().then(() => suona(nome)).catch(() => {});
  };
  window.tnSuono = { suona };

  // con la scelta già attiva, il motore si sveglia al primo tocco o tasto
  if (attivo) {
    const sveglia = () => { avvia(); ["pointerdown", "keydown", "touchend"].forEach((e) => removeEventListener(e, sveglia, true)); };
    ["pointerdown", "keydown", "touchend"].forEach((e) => addEventListener(e, sveglia, { capture: true, passive: true }));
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
      // un piccolo segnale di conferma, ma non durante l'apertura: lì arriva subito il rintocco del G7
      // durante l'apertura: se il G7 si è già acceso, il suo rintocco parte adesso; altrimenti arriverà al momento giusto
      if (attivo) {
        avvia();
        const intro = document.getElementById("intro");
        if (!intro) appenaPronto("ghiaccio");
        else if (document.documentElement.dataset.g7 === "acceso") appenaPronto("g7");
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
