# Video «ragazzi» (44 s, 1080x1920, 60 fps)

Galleria vera, poi un mondo disegnato in cui la telecamera segue la doppia linea, poi di nuovo la galleria con la barra dei commenti.

- `frasi.json`: testo, inizio e durata di ogni frase. È l'unico posto dei tempi: arrivata la voce, si aggiornano questi numeri e tutto si sposta.
- `riprese.cjs`: le tre riprese nella galleria, fotogramma per fotogramma. Vuole una copia di `pipeline/galleria/sito` con tre modifiche in `mostra.js`: `F.G.visible = false` in `alzate` (niente frasi a terra), `kProi.value = 0 *` (niente frase sul maglione), `cam` aggiunto a `window.mostra`.
- `ragazzi.mjs`: la composizione HyperFrames. Vuole in cartella `apre.mp4` (ripresa A), `chiude.mp4` (B1 106 + B2 95 + C fotogrammi), `musica.wav`, `loghi/`, `fonts/`.
- `lettere.js`: scritte 3D (three.js) sulla stessa telecamera della pagina; `disegni.js`: gli oggetti 3D (papillon, penna, palla, garage, pizza, colonne, magliette, matita); `marchio.js` + `marchio.json`: il G7 che nasce dalla linea di luce, tracciato da `g7-elegante.svg`. `ragazzi.mjs` li unisce in `assets/lettere.js` con esbuild.
- `foto/`: papillon, garage, interno, pizza, palla, foglio, firma e penna ritagliati dalle immagini fatte da chi gestisce il marchio con Gemini (`ritaglia.py`, `palla.py` e `contratto.py` li rifanno dagli originali ingranditi x4); vanno copiati in `<cartella>/foto`. `forme.json`: caratteri senza contorni sovrapposti, fatti da `unisci.py`.
- `stringi.py` + `battute.json`: dalla voce registrata toglie parte delle pause e scrive `frasi.json` (inizio e durata di ogni frase). Tutto il video segue quei tempi. La voce va in `<cartella>/voce/voce.wav`.
- `apre.mp4` parte 0,5 s dopo l'inizio della ripresa A originale; B1, B2 e C durano sempre 1,77 + 1,58 + 7,25 s e restano valide finché cambia solo la voce.
- `colori.py`: gli altri due papillon.
- `tempi.py` e `../musica.py`: musica ed effetti sui tempi delle frasi; le voci sono `<id frase>.wav`.

Testo della voce (versione ampia, solo punteggiatura):

> Non stai comprando un maglione. Stai comprando come ti fa sentire. Sembra una frase da pubblicità? Un bambino di nove anni l'ha presa sul serio!
> Gli piace vestirsi bene. Cerca un papillon, ma nei negozi non ne trova uno che gli piaccia. Un altro avrebbe lasciato perdere. Lui va dalla nonna, che faceva la sarta, e si fa insegnare a cucire. Un papillon. Poi un altro. Poi un altro ancora. A quindici anni, firma un accordo con l'NBA!
> Dici: è stato fortunato. Allora ascolta questa!
> Un ragazzo, diciannove anni. Di giorno studia. La sera consegna pizze. E nel garage dei genitori ha una macchina da cucire. Vuole vestiti da palestra migliori di quelli che trova in giro, e allora se li fa da solo! Otto anni dopo, il suo marchio vale più di un miliardo!! Partito da lì. Da un garage!
> E poi ci sono due fratelli. Centocinquanta sterline, venticinque magliette. Tutto qui! Oggi fatturano decine di milioni!
> Storie diverse, con una cosa in comune. Nessuno di loro ha aspettato di essere grande!
> E adesso arriva la storia che non è ancora scritta. La mia! Ho diciotto anni. Avevo un quaderno di scuola, e ci ho disegnato una G, e un sette. Quel segno, oggi, è su una linea elegante. E su una linea sportiva.
> Come va a finire? Non lo so. Siamo al primo capitolo. Ma se vuoi esserci dall'inizio, scrivi FROST nei commenti! E un giorno potrai dire: io c'ero!

Fatti raccontati, senza nomi né loghi nel video. Fonti: Wharton e NPR 2017 (cucito dalla nonna a 9 anni, accordo NBA a 15); BBC e CNBC (garage e pizze a 19 anni, valutazione oltre 1 miliardo di dollari otto anni dopo, 2012-agosto 2020); Shopify e Gentleman's Journal (due fratelli, 150 sterline, 25 magliette, circa 80 milioni l'anno).

Gli sfondi della galleria sono fatti con Grok: la scritta «Created with Grok» deve restare visibile.
