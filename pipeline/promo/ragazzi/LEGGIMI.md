# Video «ragazzi» (44 s, 1080x1920, 60 fps)

Galleria vera, poi un mondo disegnato in cui la telecamera segue la doppia linea, poi di nuovo la galleria con la barra dei commenti.

- `frasi.json`: testo, inizio e durata di ogni frase. È l'unico posto dei tempi: arrivata la voce, si aggiornano questi numeri e tutto si sposta.
- `riprese.cjs`: le tre riprese nella galleria, fotogramma per fotogramma. Vuole una copia di `pipeline/galleria/sito` con tre modifiche in `mostra.js`: `F.G.visible = false` in `alzate` (niente frasi a terra), `kProi.value = 0 *` (niente frase sul maglione), `cam` aggiunto a `window.mostra`.
- `ragazzi.mjs`: la composizione HyperFrames. Vuole in cartella `apre.mp4` (ripresa A), `chiude.mp4` (B1 106 + B2 95 + C fotogrammi), `musica.wav`, `loghi/`, `fonts/`.
- `lettere.js`: scritte 3D (three.js) sulla stessa telecamera della pagina; `disegni.js`: gli oggetti 3D (papillon, penna, palla, garage, pizza, colonne, magliette, matita); `marchio.js` + `marchio.json`: il G7 che nasce dalla linea di luce, tracciato da `g7-elegante.svg`. `ragazzi.mjs` li unisce in `assets/lettere.js` con esbuild.
- `tempi.py` e `../musica.py`: musica ed effetti sui tempi delle frasi; le voci sono `<id frase>.wav`.

Testo della voce (senza secondi, solo punteggiatura):

> Non stai comprando un maglione. Stai comprando come ti fa sentire. Un bambino di nove anni lo aveva già capito.
> Voleva un papillon, ma nei negozi non ne trovava uno che gli piacesse. Così la nonna gli insegna a cucire. A quindici anni, firma un accordo con l'NBA.
> Fortuna? Allora guarda lui. Diciannove anni. Studia, consegna pizze, e cuce in garage. Otto anni dopo, il suo marchio vale un miliardo.
> E questi due fratelli? Centocinquanta sterline, venticinque magliette. Tutto qui. Oggi fatturano decine di milioni.
> Nessuno di loro ha aspettato di essere grande.
> E io? Io ho diciotto anni. Il mio segno è nato su un quaderno di scuola. Una G, e un sette. Adesso è una linea elegante, e una sportiva.
> Come va a finire? Non lo so ancora. Ma se vuoi vederlo dall'inizio, scrivi FROST nei commenti.

Fatti raccontati, senza nomi né loghi nel video. Fonti: Wharton e NPR 2017 (cucito dalla nonna a 9 anni, accordo NBA a 15); BBC e CNBC (garage e pizze a 19 anni, valutazione oltre 1 miliardo di dollari otto anni dopo, 2012-agosto 2020); Shopify e Gentleman's Journal (due fratelli, 150 sterline, 25 magliette, circa 80 milioni l'anno).

Gli sfondi della galleria sono fatti con Grok: la scritta «Created with Grok» deve restare visibile.
