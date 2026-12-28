# Video «ragazzi» (62 s, 1080x1920, 60 fps)

Galleria vera, poi un mondo disegnato in cui la telecamera scorre di lato in prospettiva e segue la doppia linea, poi di nuovo la galleria con la barra dei commenti.

- `frasi.json`: testo, inizio e durata di ogni frase. È l'unico posto dei tempi: arrivata la voce, si aggiornano questi numeri e tutto si sposta.
- `riprese.cjs`: le tre riprese nella galleria, fotogramma per fotogramma. Vuole una copia di `pipeline/galleria/sito` con tre modifiche in `mostra.js`: `F.G.visible = false` in `alzate` (niente frasi a terra), `kProi.value = 0 *` (niente frase sul maglione), `cam` aggiunto a `window.mostra`, e in `disegna` la posizione della telecamera letta da `window.__lato(strada(p))` quando esiste. Un quinto valore rifà solo alcune riprese: `node riprese.cjs <sito> <uscita> 0 1 B2`. B2 (linea sportiva) è una carrellata laterale attorno alla maglia: posizioni in `GIRO`.
- `ragazzi.mjs`: la composizione HyperFrames. Vuole in cartella `apre.mp4` (ripresa A), `chiude.mp4` (B1 90 + B2 171 + C 435 fotogrammi, montati da `fondi.py`), `musica.wav`, `loghi/`, `fonts/`.
- `lettere.js`: scritte 3D (three.js) sulla stessa telecamera della pagina; `disegni.js`: gli oggetti 3D (colonne, magliette, matita); `marchio.js` + `marchio.json`: il G7 che nasce dalla linea di luce, tracciato da `g7-elegante.svg`. `ragazzi.mjs` li unisce in `assets/lettere.js` con esbuild.
- Numeri in cuoio: `luce:[inizio,durata]` li fa nascere da una scia di luce lungo il bordo, poi vetro, poi l'onda blu che li riempie (materiali in `accendi` e `taglia`); `apri:(i)=>ritardo` li srotola come una striscia. `modo:"scorri"` (quello normale nel mondo bianco) fa arrivare le lettere piccole e larghe e poi le stringe.
- `mappa.mjs`: i riquadri collegati da frecce. `riquadro()`, `freccia()`, `testo()`, `figura()`, `cerchio()` scrivono l'HTML; `nasce()`, `tira()`, `alone()` e la telecamera `passa()` finiscono nella pagina. Usati per «di giorno / di sera» e per «una cosa in comune», che ha un livello suo (`#mappa`) sopra le scritte 3D. `foto/mini-*.png` sono ritagli del garage e delle magliette 3D.
- `miniatura.js`: il garage in miniatura (tetto che si solleva, macchina da cucire, parole in cerchio). Si regola da `racconto.mini` in `ragazzi.mjs`: `giro` = [tempo, gradi], `incl`, `zoom`, `parole`. Le foto del garage di Gemini non si usano più nel video, restano in `foto/`.
- Lo stile completo (inquadrature, effetti, cose bocciate) è nella skill `.claude/skills/stile-video-sevenfrost`.
- La prima parte del mondo bianco è una fila orizzontale (coordinate in cima a `ragazzi.mjs`); da «due fratelli» in poi è una colonna. Il salto fra le due è un taglio nascosto sul bianco, con la linea verticale nello stesso punto.
- `foto/`: papillon, garage, interno, pizza, palla, foglio, firma e penna ritagliati dalle immagini fatte da chi gestisce il marchio con Gemini (`ritaglia.py`, `palla.py` e `contratto.py` li rifanno dagli originali ingranditi x4); vanno copiati in `<cartella>/foto`. `forme.json`: caratteri senza contorni sovrapposti, fatti da `unisci.py`.
- `stringi.py` + `battute.json`: dalla voce registrata toglie parte delle pause e scrive `frasi.json` (inizio e durata di ogni frase). Tutto il video segue quei tempi. La voce va in `<cartella>/voce/voce.wav`.
- Ripresa B2: una sola corsa dalla maglia elegante a quella sportiva. I fotogrammi veloci sono divisi in parti (`0012-0.jpg`…); `python fondi.py` nella cartella di lavoro ne fa la media (scia), porta il G7 d'oro sul G7 di luce e scrive `chiude.mp4`. In `battute.json` dopo «linea sportiva» c'è una pausa di 1,3 s, che `stringi.py` allunga con silenzio.
- `apre.mp4` parte 0,5 s dopo l'inizio della ripresa A originale; B1, B2 e C durano sempre 1,5 + 2,85 + 7,25 s e restano valide finché cambia solo la voce.
- La storia del papillon è stata tolta: in `battute.json` le sue frasi hanno `"via"`. Per rimetterla serve anche la versione precedente di `ragazzi.mjs` (nella storia di git); le sue foto e `colori.py` sono rimasti.
- `tempi.py` e `../musica.py`: musica ed effetti sui tempi delle frasi; le voci sono `<id frase>.wav`.

Testo della voce (versione ampia, solo punteggiatura):

> Non stai comprando un maglione. Stai comprando come ti fa sentire. Sembra una frase da pubblicità? Allora ascolta questa!
> Un ragazzo, diciannove anni. Di giorno studia. La sera consegna pizze. E nel garage dei genitori ha una macchina da cucire. Vuole vestiti da palestra migliori di quelli che trova in giro, e allora se li fa da solo! Otto anni dopo, il suo marchio vale più di un miliardo!! Partito da lì. Da un garage!
> E poi ci sono due fratelli. Centocinquanta sterline, venticinque magliette. Tutto qui! Oggi fatturano decine di milioni!
> Storie diverse, con una cosa in comune. Nessuno di loro ha aspettato di essere grande!
> E adesso arriva la storia che non è ancora scritta. La mia! Ho diciotto anni. Avevo un quaderno di scuola, e ci ho disegnato una G, e un sette. Quel segno, oggi, è su una linea elegante. E su una linea sportiva.
> Come va a finire? Non lo so. Siamo al primo capitolo. Ma se vuoi esserci dall'inizio, scrivi FROST nei commenti! E un giorno potrai dire: io c'ero!

Fatti raccontati, senza nomi né loghi nel video. Fonti: BBC e CNBC (garage e pizze a 19 anni, valutazione oltre 1 miliardo di dollari otto anni dopo, 2012-agosto 2020); Shopify e Gentleman's Journal (due fratelli, 150 sterline, 25 magliette, circa 80 milioni l'anno).

Gli sfondi della galleria sono fatti con Grok: la scritta «Created with Grok» deve restare visibile.

`strumenti/`: `rapido.cjs` (fotogrammi di prova senza rendere il video), `foglio.py` (li mette in un foglio unico), `gemini.py` (giudizio di Gemini su un file video o audio). Si lanciano dalla cartella di lavoro che contiene `comp/`.
