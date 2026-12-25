# Pipeline video SEVENFROST

Niente viene pubblicato o inviato da solo. Comandi, dalla cartella del repo:

1. `node pipeline/src/cli.mjs batch` crea 7 video in `queue/week_current/` e il file `APPROVAL.md`.
2. `node pipeline/src/cli.mjs approve 1 3` oppure `reject 2 "motivo"`.
3. `node pipeline/src/cli.mjs schedule --start 2027-01-06` assegna 1 video al giorno ai soli approvati e prepara `outbox/` (video e didascalie).
4. `due` mostra cosa pubblicare oggi. Dopo la pubblicazione: `published 1 tiktok <link>`.
5. Copia i numeri in `data/metrics.csv` (colonne in `metrics.example.csv`), poi `analyze`. Il `batch` successivo usa le varianti dei migliori.

Manca: collegamento Instagram e YouTube, voce (TTS), musica. `data/trends.example.csv` è solo un modello: i trend non sono ancora usati nella scelta.
Render: prima `npm install` dentro `pipeline/`, poi serve FFmpeg. Il motore è HyperFrames con GSAP; `batch --semplice` usa il vecchio render (Playwright).
Installati ma non ancora usati: Remotion, Motion Canvas, Blender (`apt-get install blender`, da rifare in ogni nuova sessione).
