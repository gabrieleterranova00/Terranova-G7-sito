// SEVENFROST · i suoni della galleria.
// Ascolta lo stato della visita e fa partire un suono per ogni cosa che succede. Le stesse righe servono al sito (dal vivo) e al video (mescola.cjs):
// chi chiama passa l'orologio, quindi l'audio cade sempre sul fotogramma giusto. I file li fa pipeline/galleria/suoni/sintesi.py.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tra = (x, a, b) => clamp((x - a) / (b - a)), db = (v) => Math.pow(10, v / 20);
const GIRO = { "tappeto-e": 14, "tappeto-s": 12, lupo: 12, aria: 7 }, MARGINE = .2;   // secondi del giro; margine: l'mp3 aggiunge un po' di silenzio in testa
// quanto forte, in dB: li calcola sintesi.py perché dall'altoparlante di un telefono ogni suono abbia il suo peso
const LIV = { apre: 2.3, finale: 0.1, firma: 0.7, schermone: 0.5, metallo: -1.1, varco: -1.4, impulso: -4.5, sportiva: -1.4, piega: -2.1, chiude: -5.5, ricamo: -6.1, stelle: -3.2, avviso: -9.3, sei: -8.1, spento: -11.4, tocco: -4.0, grano: -13.5, pulsar: -3.3, lupo: -12.1, aria: -14.2, "schermo-1": -2.2, "schermo-2": -3.5, "schermo-3": -3.6, "schermo-4": -2.8, "schermo-5": -4.5, "schermo-6": -3.2, "frase-e": -6.3, "frase-s": -5.6, "tappeto-e": -9.1, "tappeto-s": -7.4 };
const FRASI = { 1: [1, "e"], 2: [.749, "e"], 3: [1.122, "e"], 4: [.89, "e"], 5: [1.26, "e"], 6: [.749, "e"], 7: [1, "s"], 8: [1.122, "s"], 9: [.749, "s"], 10: [1.26, "s"]};   // "Scegli il tuo." non ha un suono suo: si alza mentre si apre SEVENFROST   // altezza della frase: Re, La sotto, Mi, Si, Fa diesis
const LATO = [-.35, .35, -.33, .35, -.35, .35], NOTE = [1, 1.498, 1.122, 1.26, 1.498, 2];

// prima i suoni dell'ingresso, così si parte subito; gli altri arrivano mentre si cammina, nell'ordine in cui servono. B.resto: finiti tutti
const PRIMI = ["stelle", "firma", "tappeto-e", "varco", "aria"], POI = ["frase-e", "schermo-1", "grano", "tocco", "spento", "schermo-2", "schermo-3", "sportiva", "tappeto-s", "frase-s", "schermo-4", "schermo-5", "schermo-6", "pulsar", "impulso", "schermone", "metallo", "piega", "sei", "apre", "chiude", "ricamo", "finale", "lupo", "avviso"];
const pronti = {}, scarica = async (u) => { const x = await fetch(u); if (!x.ok) throw new Error("suono mancante: " + u); return x.arrayBuffer(); };
export const anticipa = (base = "a/suoni/") => { for (const n of PRIMI) { pronti[n] = scarica(base + n + ".mp3"); pronti[n].catch(() => { delete pronti[n]; }); } };   // solo i file: per aprirli serve il tocco
export async function caricaSuoni(ctx, base = "a/suoni/") {
  const B = {}, uno = async (n) => {
    for (let prova = 0; ; prova++) try { const gia = pronti[n]; delete pronti[n]; const b = await (gia || scarica(base + n + ".mp3")); B[n] = await new Promise((ok, no) => { const p = ctx.decodeAudioData(b, ok, no); if (p) p.catch(no); }); return; } catch (e) { if (prova) throw e; await new Promise((ok) => setTimeout(ok, 500)); }
  };
  await Promise.all(PRIMI.map(uno)); const coda = [...POI], fila = async () => { while (coda.length) { const n = coda.shift(); try { await uno(n); } catch (e) { console.warn(e.message); } } };
  Object.defineProperty(B, "resto", { value: Promise.all([fila(), fila(), fila(), fila()]), enumerable: false }); return B;
}

export function creaSuoni(ctx, B, uscita = ctx.destination, quando = 0) {
  const master = ctx.createGain(), freno = ctx.createDynamicsCompressor(); freno.threshold.value = -9; freno.knee.value = 8; freno.ratio.value = 6; freno.attack.value = .004; freno.release.value = .28; master.gain.value = .8; master.connect(freno); freno.connect(uscita);
  const bus = ctx.createGain(); bus.connect(master);
  // strati che non finiscono mai: due tappeti (sala elegante, sala sportiva), l'aria, il lupo del finale
  const strato = (n, dove) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.loop = true; s.loopStart = MARGINE; s.loopEnd = MARGINE + GIRO[n]; g.gain.value = 0; s.connect(g); g.connect(dove); const parte = () => { if (B[n]) { s.buffer = B[n]; s.start(quando, MARGINE); } }; if (B[n]) parte(); else B.resto.then(parte); return g.gain; };
  const cala = ctx.createBiquadFilter(); cala.type = "lowpass"; cala.frequency.value = 900; cala.Q.value = .4; cala.connect(bus); const elegante = strato("tappeto-e", cala), sportivo = strato("tappeto-s", cala);
  const soffio = ctx.createBiquadFilter(); soffio.type = "lowpass"; soffio.frequency.value = 600; soffio.Q.value = .5; const corpo = ctx.createBiquadFilter(); corpo.type = "peaking"; corpo.frequency.value = 420; corpo.Q.value = 1.1; corpo.gain.value = 0; corpo.connect(soffio); soffio.connect(bus); const aria = strato("aria", corpo), lupo = strato("lupo", bus);
  const muovi = (q, v, t, tc) => q.setTargetAtTime(v, t, tc); let vive = [], ultimo = {}, prima = null, conto = 0, veloce = 0, battito = 0, filo = 0, sale = 0, sorte = 7; const caso = () => (sorte = (sorte * 16807) % 2147483647) / 2147483647;
  // un suono: quando, quanto (dB in più o in meno), altezza, da che parte
  function suona(n, t, { piu = 0, alt = 1, lato = 0, taci = .25 } = {}) {
    if (!B[n] || t - (ultimo[n] ?? -9) < taci) return; ultimo[n] = t; vive = vive.filter((q) => q.fine > t); if (vive.length > 13) { const q = vive.shift(); q.g.gain.setTargetAtTime(0, t, .06); }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = B[n]; s.playbackRate.value = alt; g.gain.value = db(LIV[n] + piu); s.connect(g); if (lato && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = lato; g.connect(p); p.connect(bus); } else g.connect(bus); s.start(t); vive.push({ g, n, fine: t + B[n].duration / alt }); return g;
  }
  const smorza = (n, t, tc = .12) => { for (const q of vive) if (q.n === n) q.g.gain.setTargetAtTime(0, t, tc); };

  // s: stato della visita (mostra.js), t: istante audio, dt: secondi passati
  function passo(s, t, dt) {
    const v = prima; prima = s; if (!v || dt <= 0) return; const salto = Math.abs(s.p - v.p); veloce += ((s.p - v.p) / dt - veloce) * Math.min(1, dt * 6); const va = Math.abs(veloce), p = s.p;
    const su = (a, b, x) => a <= x && b > x, avanti = (x) => su(v.p, p, x);
    if (salto < 5) {   // un salto lungo (tasto Fine, link) non deve far partire tutto insieme
      // il lupo di puntini
      if (p < 6 && s.nato > .02 && v.nato <= .02) suona("stelle", t); if (p < 6 && su(v.nato, s.nato, 3.25)) suona("firma", t); if (avanti(8.3)) suona("varco", t, { taci: 6 });
      // frasi che si alzano
      for (const k in FRASI) if (s.frasi[k] > .02 && v.frasi[k] <= .02 && s.frasi[k] > v.frasi[k]) suona("frase-" + FRASI[k][1], t, { alt: FRASI[k][0], piu: +k === 5 ? -4 : 0, taci: .4 });
      if (s.frasi[12] > .02 && v.frasi[12] <= .02) suona("avviso", t, { taci: 2 });
      // schermi dietro ai capi
      if (avanti(12.4)) suona("schermo-1", t, { lato: LATO[0], piu: -2, taci: 4 });   // il primo è già acceso quando si entra: suona quando lo si vede
      for (let i = 0; i < 6; i++) { if (i && v.su[i] <= 0 && s.su[i] > 0) suona("schermo-" + (i + 1), t + .02, { lato: LATO[i], taci: 1.2 }); else if (v.su[i] > 1.2 && s.su[i] <= 1.2 && s.su[i] < v.su[i]) suona("spento", t, { lato: LATO[i] }); if (v.giu[i] <= 0 && s.giu[i] > 0) suona("spento", t, { lato: LATO[i] }); }
      if (avanti(80.4)) suona("sportiva", t, { taci: 6 });
      // parete in fondo
      if (v.su[6] <= 0 && s.su[6] > 0) suona("impulso", t, { taci: 2 }); if (su(v.su[6], s.su[6], 1.05)) suona("schermone", t, { taci: 3 });
      const a = v.apri, b = s.apri; if (a <= 0 && b > 0) suona("metallo", t, { taci: 3 }); if (b > a && b - a < .5) { if (su(a, b, 3.24)) { smorza("metallo", t, .25); suona("piega", t); } if (su(a, b, 3.6)) suona("sei", t); if (su(a, b, 3.88)) suona("apre", t); if (su(a, b, 4.98)) suona("chiude", t); if (su(a, b, 5.62)) suona("ricamo", t); }
      if (avanti(153.7)) suona("finale", t, { taci: 5 });
      s.scelto.forEach((x, i) => { if (x > v.scelto[i]) suona("grano", t, { alt: NOTE[i] / 2, piu: 7, lato: (i - 2.5) * .28, taci: .12 }); });
    }
    // pulsar: due battiti nel buio, poi silenzio prima che la luce corra sul soffitto
    if (p > 124.2 && p < 127.4 && s.su[6] <= 0) { battito -= dt; if (battito <= 0) { suona("pulsar", t); battito = 1.85; } } else battito = 0;
    // primo piano del ricamo: quasi silenzio, un filo di cristallo ogni tanto
    if (p > 65.2 && p < 71.5) { filo -= dt; if (filo <= 0) { suona("grano", t, { alt: [1, 1.498, 1.122, 1.26][Math.floor(caso() * 4)], piu: -1 - 4 * caso(), lato: caso() * 1.2 - .6, taci: .1 }); filo = .7 + caso() * .5; } } else filo = .3;
    // finale: i puntini salgono piano
    if (p > 159.5) { sale -= dt; if (sale <= 0) { suona("grano", t, { alt: [1, 1.122, 1.26, 1.498, 2][conto++ % 5], piu: -2 - 3 * caso(), lato: caso() * 1.4 - .7, taci: .1 }); sale = 1.0 + caso() * .6; } } else sale = 1.6;
    if (t - (ultimo.strati ?? -9) < .045) return; ultimo.strati = t;
    // quanto si sente la sala: piano davanti al lupo, pieno mentre si cammina, quasi muto sul ricamo e zero nel buio prima dello schermo grande
    const macro = tra(p, 63, 66) * (1 - tra(p, 72, 75)), buio = tra(p, 125, 127.4) * (1 - tra(s.su[6], 1.0, 2.4)), fine = tra(p, 153.8, 157), sala = lerp(.55, 1, tra(p, 6, 17)) * (1 - .72 * macro) * (1 - .94 * buio) * (1 - .8 * fine), sport = tra(p, 74, 84) * (1 - .55 * tra(p, 130, 136));
    muovi(elegante, db(LIV["tappeto-e"]) * sala * Math.cos(sport * Math.PI / 2), t, .35); muovi(sportivo, db(LIV["tappeto-s"]) * sala * Math.sin(sport * Math.PI / 2), t, .35); muovi(cala.frequency, 700 + 900 * tra(p, 9, 18) + 700 * sport + 160 * Math.min(va, 5), t, .4);
    const pietra = tra(p, 5, 8) * (1 - tra(p, 15, 20)), cammina = 1 - Math.exp(-va / 2.2); muovi(aria, db(LIV.aria) * (.10 + cammina * cammina * (1.1 + 1.1 * pietra)) * (1 - .97 * buio) * (1 - .8 * macro) * (1 - .8 * fine), t, .18); muovi(soffio.frequency, 420 + 2600 * cammina, t, .22); muovi(corpo.frequency, lerp(380, 1150, tra(p, 5, 18)), t, .2); muovi(corpo.gain, 9 * pietra, t, .2);
    muovi(lupo, db(LIV.lupo) * tra(p, 155, 159), t, .7);
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  return { passo, suona, master, scorda: () => { prima = null; veloce = 0; } };   // scorda: dopo una pausa non si recuperano gli eventi persi
}
