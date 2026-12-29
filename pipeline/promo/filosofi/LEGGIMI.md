# Video «quattro filosofi» (TikTok, 1080x1920, 60 fps, 69,4 s)

Quattro intelligenze artificiali scelgono ciascuna un filosofo antico; le quattro qualità diventano il lupo di SEVENFROST e resta un posto libero per chi guarda.
Stile: ricetta «ragazzi». Dei quattro nomi e marchi delle IA si usa la forma originale, piccola, solo per dire chi parla: il video non è una collaborazione.

## Come si rifà
Cartella di lavoro `W` (fuori dal repository) con `voce3.wav`, `busti/`, `loghi/`, e accanto la cartella di lavoro di «ragazzi» (caratteri e `chiude.mp4` da 696 fotogrammi, quella con la corsa nel corridoio).

1. `python materiali.py W/busti <midas-small.onnx> W/comp/assets`: ritratti con la stessa luce, rilievo dei busti, medaglioni.
2. `python galleria.py <ragazzi>/chiude.mp4 W/comp/assets/galleria.mp4`: la ripresa dei capi con i tempi di questo racconto.
3. Voce in `W/voce/voce.wav` (44100 Hz, mono), poi `python tempi.py W/tempi.json` e `python ../musica.py W/musica.wav W/voce W/tempi.json`.
4. `node filosofi.mjs W`: scrive `W/comp/index.html`.
5. Prove: da `W`, `node prova.cjs nome 1.5,3.2` e `../ragazzi/strumenti/foglio.py`.
6. Fotogrammi: da `W`, più `node cattura.cjs <da> <a> parte.mp4` in parallelo, poi `unisci.py` e `salti.py` (cerca gli stacchi secchi). Circa nove volte più veloce del rendering standard.

**Cambio di voce:** si aggiornano solo i secondi in `frasi.json`; scene, ripresa, musica ed effetti si spostano da soli.

- `scena.js`: sala con piedistalli, busti in rilievo, parole in cerchio (usa `../ragazzi/lettere.js` con il gancio `extra`).
- `filosofi.mjs`: tutto il resto.

## Fonti (Wikimedia Commons, segnate come di pubblico dominio)
- Epitteto: incisione, frontespizio dell'Enchiridion, Oxford 1715. Ritratto immaginario. `Epicteti_Enchiridion_Latinis_versibus_adumbratum_(Oxford_1715)_frontispiece.jpg`
- Eraclito: dipinto di Moreelse. `Utrecht_Moreelse_Heraclite.JPG`
- Aristotele: busto in marmo. `Aristotle_transparent.png`
- Socrate: busto in marmo, Pio-Clementino. `Socrates_Pio-Clementino_Inv314.jpg`
- Marchi delle IA: `@lobehub/icons-static-svg` (MIT). Sfondi della galleria: «Created with Grok», scritta leggibile nel video.
- Su TikTok va attivata l'etichetta dei contenuti creati con IA.

## Voce registrata poco espressiva

`piano.py` descrive, frase per frase, tono, accenti, rallentamenti, forza e pause; `espr.py piano.json uscita.wav` li applica alla registrazione con lo stesso timbro. Prima togliere la distorsione (`adeclip`). Migliora l'enfasi, non sostituisce una lettura recitata meglio.

## Versione 2

- Voce registrata dal telefono, ripulita e resa più espressiva con `piano.py` + `espr.py`; `muse_tempi.py` ricava `frasi.json` dai tempi delle frasi. «Scrivilo nei commenti!» manca nella registrazione: l'invito è solo scritto.
- Tre ambienti: sala di vetro e ardesia (`scena.js`), carta in rilievo (`#foglio`, `carta.webp`), neon sul blu (`#neon`).
- Tre trasformazioni a forma continua: `#k1`, `#regge`, `#fondo` (schede T13 e T14 della skill di stile).
- Per rifare solo un tratto: `cattura.cjs` sui fotogrammi cambiati, poi elenco delle parti in ordine e unione con ffmpeg; `salti.py` alla fine.
