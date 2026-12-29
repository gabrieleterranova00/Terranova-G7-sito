# «Che animale sei?»: quattro IA, quattro animali, e il lupo

Video TikTok verticale, 53,4 s, 1080x1920, 60 fotogrammi al secondo.

- `parole.json`: istante di ogni parola della voce. È l'unico posto dei tempi.
- `film.js`: regia (telecamera, animali, parole d'argento). `mondo.js`: foto a strati con parallasse, luce, neve, inchiostro, schegge, branco. `motore.js`: argento, bagliore, grana (da `filosofi4`).
- `film.mjs`: costruisce la pagina con testi e loghi. `suoni.py`: musica e suoni, tutti sintetizzati.
- `mats.py`, `branco.py`, `lettere.py`, `parole.cjs`: ritagli, fondali senza animale, volume, parole d'argento.
- Le sei foto di partenza sono create con Grok e non stanno nel repository: «Created with Grok» va nella descrizione del post, per scelta di chi gestisce il marchio.

La voce si passa prima da `voce-inizio.py`, che mette in apertura «Che animale sei?».

Ordine: `mats.py tardi polpo corvo giard lupo`, `branco.py`, `parole.cjs`, `lettere.py`, `film.mjs <cartella>`, `prova.cjs` per i fotogrammi di prova, `cattura.cjs` a pezzi in parallelo, `suoni.py`, `unisci.sh`.

Le risposte citate sono quelle vere delle quattro IA (una sola domanda ciascuna, dicembre 2026).
