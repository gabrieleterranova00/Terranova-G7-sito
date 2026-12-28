# Rifare il sito: appunti di partenza

Richiesta di chi gestisce il marchio, 28 dicembre 2026. **Prima versione fatta il 28 dicembre 2026** sul ramo `claude/schermata-nuova`, senza Grok (il Mac era spento). Non è online.

- Si rifanno design, animazioni e scritte.
- **La nuova schermata iniziale animata c'è già ed è approvata**: G7 di metallo, linea che si apre su SEVENFROST, lupo che si ricama (`public/assets/js/entrata.js`, note in `pipeline/ingresso/LEGGIMI.md`). Va applicata, non riprogettata.
- Il lavoro vero è **come compaiono vestiti, sezioni e sfondi**.
- Si lavora con Grok, soprattutto per gli sfondi. Grok gira sul Mac: il computer deve essere acceso e collegato. Ogni immagine generata va chiesta prima. La scritta «Created with Grok» deve restare visibile dove si usano i suoi sfondi.
- Il giudizio di Grok si riferisce in chat e si applica solo dopo il consenso.

Ordine di lavoro: esame con la skill `unslop` → direzione scritta e approvata → una sola sezione di prova, vista su telefono → il resto. Animazioni con una sola libreria (Motion o anime.js, vedi skill `componenti-ui`), movimento ridotto rispettato, nessun lampeggio.

Da ricordare: niente prezzi, misure o materiali non confermati; obiettivo principale le iscrizioni ad Avvisami; galleria su `/galleria` con il pulsante «Entra nella galleria»; pubblicazione unica, solo quando viene chiesta e quando Netlify riparte.

## Esame con Unslop (28 dicembre 2026, sola lettura, telefono 390 px e computer 1440 px)

Esito: **pochi segni da «fatto dall'IA»**. Niente sfumature viola, emoji, testi sfumati o aloni a caso; marchio, foto e colori sono suoi. Quello che lo rende simile a un modello già visto:

1. Ogni sezione comincia uguale: etichetta piccola tutta maiuscola e distanziata, titolo, lineetta, paragrafo.
2. Troppe scritte minuscole tutte maiuscole: su telefono circa 50, molte a 11-12 px, alcune a 9-10 px (si leggono male).
3. 17 misure di carattere diverse nella stessa pagina: ne bastano 6-7.
4. I 15 capi sono tutti nella stessa scheda, stessa grandezza e stesso sfondo; nessuno è protagonista. «In arrivo · Avvisami» ripetuto 15 volte.
5. Fra una sezione e l'altra solo un cambio secco di colore: nessun passaggio.
6. Ultime righe con posti vuoti (Maglione G7 da solo; due magliette sportive su quattro posti).
7. Lupo, G7 e FROST sotto il collo spiegati tre volte con parole quasi uguali.
8. La foto di «Verticale» ha uno sfondo diverso da tutte le altre.
9. Tutto compare con la stessa salita morbida.

Idee da discutere, non decise: capi grandi uno alla volta che si accendono come nella galleria; la doppia linea che accompagna da una sezione all'altra; sfondi di Grok solo dietro ai capi protagonisti; «Avvisami» sempre a portata di mano una volta sola.

## Direzione scelta e lavoro fatto

Un racconto unico con le frasi già approvate nella galleria 3D. La luce va dalla notte al giorno e torna alla notte:
ingresso → polo sul lago («Un segno solo») → maglione nel bosco («Il lupo») → T-shirt sulla neve («O il G7») → collezione elegante → G7 a doppia linea →
zoom fino al ricamo («Perché il nostro logo è così piccolo?», «Non serve gridare») → oro e marmo («Tranne quando fai sport») → Verticale e Spalle → sei magliette → chi siamo → «Ti avvisiamo noi, quando arriva».

- **Linea elegante**: il luogo si spegne e il successivo si accende piano, il capo entra di lato. Nella griglia ogni foto si accende come uno schermo.
- **Linea sportiva**: il luogo nuovo taglia quello vecchio con l'inclinazione del 7 e la doppia linea d'oro sul taglio.
- Tutto segue il dito, avanti e indietro (`public/assets/js/scena.js`). Con «riduci movimento» o senza JavaScript le scene stanno ferme, una sotto l'altra.
- «Avvisami» sta sempre nella barra: si sceglie il capo e si arriva subito al suo modulo.
- Righe della griglia sempre piene, capi di grandezza diversa, poche misure di carattere, niente testo sotto i 14 px (tranne «Linea Elegante» nell'ingresso, già approvata).
- Testi più corti: la migrazione 6 li porta sul sito già salvato, ma solo dove nessuno li ha cambiati dal pannello.
- Immagini delle scene: `pipeline/sito/scene.py` le ricava da `pipeline/galleria/sito`. I luoghi sono fatti con Grok; il credito «Created with Grok» è in fondo alla pagina.

Da fare con Grok quando il Mac è acceso: luoghi larghi per il computer (ora sono verticali, in un riquadro), giudizio critico sulla pagina. Poi la galleria su `/galleria` con il suo pulsante.
`tests/e2e_browser.py` è aggiornato alla pagina nuova ma non è stato eseguito in questa sessione (manca Playwright per Python): gli stessi passaggi pubblici sono stati provati con uno script Node.
