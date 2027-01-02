# Compito: potenziare la galleria 3D nei punti deboli

La galleria è in `pipeline/galleria/sito/` (three.js, shader scritti a mano in `mostra.js`; spiegazioni in `pipeline/galleria/LEGGIMI.md`). Com'è adesso: `prima.jpg`, 16 punti a p = 0, 6, 14, 22, 31, 47, 59, 68 / 78, 85, 93, 108, 123, 140, 151, 163. Deve sembrare un'installazione di lusso, non un corridoio vuoto.

## Da fare, in ordine di importanza
1. **Schermi dietro alle maglie: profondi e vivi.** Oggi sono una foto che si sposta poco. Ci sono ora le mappe di profondità `a/fondo-<capo>.webp` (bianco = vicino, 432x576, allineate a `a/scena-<capo>.webp`). Nella funzione `pannello` fai una parallasse vera con marcia del raggio dentro alla profondità (pochi passi più un affinamento, senza strappi ai bordi), così camminando si guarda dentro una finestra. Poi anima ogni luogo:
   - polo, lago: luce che corre nelle crepe del ghiaccio, foschia fra i monti, aurora leggera e stelle;
   - T-shirt, dune: neve che striscia sulle creste, sole velato che pulsa piano;
   - maglione, bosco: nebbia a strati fra gli alberi, neve a più distanze;
   - oro, marmo: impulsi di luce che corrono lungo le linee verso chi guarda, polvere d'oro;
   - Spalle, pista: fari che respirano, riflessi che scorrono sul ghiaccio, velo di ghiaccio sollevato;
   - Verticale, navata: fasci che oscillano piano, scintille che salgono, acqua che ondeggia.
   Movimenti lenti ed eleganti, mai lampi.
2. **Tratti quasi neri (p 14-30, 72-90, 97-106, 112-121).** Servono luce e cose da vedere: rilievo sulle pareti, neve e bosco più leggibili oltre i vetri, luce bassa lungo il pavimento che guida, riflessi più ricchi, aria con profondità. Le maglie spente devono restare intuibili in controluce. Resta un luogo notturno.
3. **Ingresso (p 10-18).** Il bordo ghiacciato del lupo deve sembrare ghiaccio vero con spessore e luce interna.
4. **Resa dei capi:** bordo di luce più fine, ombra di contatto e luce dello schermo che avvolge il tessuto.

5. **Scelta del capo alla fine (sezione `.scegli`, p 147-157, i sei capi in fila).** Un capo alla volta è selezionato (all'inizio il primo):
   - attorno al capo scelto una **cornice luminosa**: linea sottile di luce ghiaccio (calda per i capi sport) con angoli morbidi, alone leggero e un riflesso che la percorre piano. Il capo scelto viene avanti e si illumina, gli altri si abbassano un poco. Cambiando capo la cornice scivola fino a quello nuovo con una molla, non salta;
   - sotto il capo scelto il suo nome e il pulsante **«Seleziona»**;
   - **due frecce** ai lati, grandi almeno 48x48 px, per passare al capo prima o dopo (in cerchio). Anche frecce della tastiera, strisciata orizzontale del dito (senza bloccare lo scorrimento verticale) e tocco diretto su un capo. Sul telefono frecce, nome e pulsante non si devono sovrapporre ai capi né a «Scopri la collezione completa»;
   - «Seleziona» lancia `dispatchEvent(new CustomEvent("sf-scegli", { detail: { capo: "<n>" }, cancelable: true }))` su `window`, dove `<n>` è il campo `n` di `PEZZI`; se nessuno annulla l'evento apre l'indirizzo già scritto nel link `.tocca` di quel capo;
   - accessibile: `button` veri, `aria-label`, nome annunciato con `aria-live="polite"`, fuoco visibile.
   Solo per questo punto puoi cambiare `index.html` e `stile.css`.

## Vincoli
- Non cambiare: percorso della telecamera, valori di p, `FINE`, scorrimento, testi, suoni, funzioni esposte in `window.mostra`, `index.html` e `stile.css` (tranne per il punto 5). Niente librerie nuove, niente immagini nuove, niente `innerHTML` o codice valutato (sul sito c'è una CSP severa).
- Fluido a 60 fotogrammi su un telefono medio: costi solo sullo schermo visibile e acceso, pochi campioni di texture, rumore economico, niente passaggi a tutto schermo in più. Su `piccolo` usa meno passi.
- Loghi e maglie mai deformati. WebGL2, GLSL valido anche su Safari e Android: attento alle precisioni e agli array.
- Codice nello stile del file, commenti brevi in italiano.

## Verifica e consegna
Prova se puoi con `pipeline/galleria/safari/motore.sh` (motore di Safari fuori schermo). Se non parte, controlla comunque la sintassi con `node --check` e rileggi gli shader riga per riga. Non installare nulla. Modifica `mostra.js` sul posto e scrivi in `pipeline/galleria/potenzia/RISPOSTA.md` che cosa hai cambiato, i costi previsti e i dubbi. Niente commit.
