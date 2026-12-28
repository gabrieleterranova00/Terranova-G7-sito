---
name: componenti-ui
description: Raccolta ridotta di componenti e animazioni già pronti (Kokonut UI, Bklit UI) più le note d'uso di Motion e anime.js. Consultala quando serve un effetto per il sito SEVENFROST o per un video, come testo che si trasforma, schede da sfogliare, sfondi vivi, evidenziatore, grafici, prima di scriverlo da zero.
---

# Componenti e animazioni

Copie locali, controllate il 28 dicembre 2026. Si leggono e si adattano: non si lancia nessun comando di installazione (`npx shadcn add …` scarica ogni volta l'ultima versione, non controllata). Se serve un pezzo che qui manca, si prende dal repository allo stesso commit, si legge e poi si usa.

| Raccolta | Origine | Licenza | Che cosa c'è qui |
|---|---|---|---|
| `kokonut/` | github.com/kokonut-labs/kokonutui, commit 11d676023e63e147f5df2835bbef01836b397036 | MIT | 20 componenti React adatti a un negozio di vestiti |
| `bklit/` | github.com/bklit/bklit-ui, commit a71feb4cd05a830388902c2e16de6d6e0a2345ec | MIT (solo `packages/ui`; Bklit Studio ha un'altra licenza e non è incluso) | Grafici React: linea, area, colonne, anello, mini grafici, comparsa a particelle |
| Motion 15.0.3, anime.js 5.1.0 | npm, in `pipeline/node_modules` | MIT | Motori di animazione, senza React |

Se si copia codice, tenere l'avviso di licenza nel file.

## Quale usare

- **Sito** (HTML, CSS e JS semplici, niente React): Motion o anime.js nella versione per browser, copiati in `public/assets/js/` solo quando servono davvero, uno solo dei due. Dei componenti Kokonut si riscrive l'idea in JS semplice. Prima di tutto, però, la skill `unslop` decide che cosa serve.
- **Video HyperFrames**: resta GSAP (ha già disegno delle linee, trasformazione dei tracciati e testo a lettere). anime.js va bene come seconda scelta. Entrambe le librerie danno lo stesso fotogramma se si salta allo stesso istante (provato).
- **Video Remotion** (React): si possono usare i componenti così come sono, ma quelli che si muovono da soli con il tempo del browser vanno legati al fotogramma.

```js
// anime.js in un video: linea temporale ferma, si va all'istante t in millisecondi
const tl = anime.createTimeline({autoplay:false}); tl.add("#a",{x:300,duration:1000}); tl.seek(t);
const [linea] = anime.svg.createDrawable("#tracciato"); tl.add(linea,{draw:["0 0","0 1"]},0);
// Motion: si ferma e si imposta il tempo in secondi; aggiorna lo stile al fotogramma dopo
const m = Motion.animate("#b",{x:[0,300]},{duration:1}); m.pause(); m.time = t;
```

## Kokonut: idee per SEVENFROST

| File | Che cosa fa | Dove può servire |
|---|---|---|
| `lightbox-grid` | la miniatura si ingrandisce e torna al suo posto | foto dei capi |
| `carousel-cards`, `card-stack` | schede da sfogliare con inerzia | capi in evidenza su telefono |
| `card-flip` | scheda che si gira, con spessore e ombra | fronte e retro della maglia |
| `lenticular-card` | cartolina a righe con più immagini | cambio di colore del capo |
| `page-flip` | libro da sfogliare | la storia del marchio, il quaderno |
| `contact-sheet` | provino da fotografo con cerchi a matita | scelta dei capi |
| `morph-popover` | il pulsante diventa il modulo | Avvisami |
| `slide-to-confirm`, `hold-button` | conferma trascinando o tenendo premuto | invio della richiesta |
| `marker-text` | evidenziature disegnate a mano | parole chiave; simile al nostro evidenziatore |
| `dynamic-text` | le lettere in comune viaggiano da una parola all'altra | ELEGANTE che diventa SPORTIVA |
| `extruded-text`, `shadow-text`, `split-flap-text` | scritte 3D, ombra solare, tabellone | titoli. Il tabellone somiglia ai numeri a rullo, bocciati nei video |
| `drape-background` | tenda di stoffa che si muove | sfondo di una sezione |
| `topo-background`, `flow-field`, `background-paths`, `halftone-background` | linee e punti vivi | sfondi sport, uno solo per pagina |

## Bklit

Grafici con entrata curata. Sul sito pubblico non servono. Utili per un grafico in un video (`line-chart`, `bar-chart`, `particle-line`) o per un riepilogo delle iscrizioni nel pannello privato.
