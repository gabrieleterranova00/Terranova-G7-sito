# Compito: la collezione negli ambienti

Sito SEVENFROST, abbigliamento. HTML, CSS e JavaScript semplici in `public/`, nessuna libreria. Rispondi in italiano, in breve.

Prima leggi queste skill e applicale: `make-interfaces-feel-better`, `web-design-guidelines`, `componenti-ui`, `unslop` (il marchio, i fondi e le luci qui sotto sono già approvati: niente domande, procedi).

## Che cosa serve
La pagina, scorrendo, arriva da una galleria 3D e mostra tutti i capi: `#collezione-elegante` (9 capi) e `#collezione-sportiva` (6 capi). Oggi sono foto su fondo beige in una griglia piatta. Devono diventare una vetrina di qualità altissima: ogni capo sta dentro un luogo, con profondità, luce e una comparsa bella.

Immagini già pronte:
- `public/assets/img/ambienti/nicchia-{polo,tshirt,maglione,sport,pista}-{600,1000}.webp`, verticali 3:4. polo = nicchia di neve; tshirt = grotta di ghiaccio; maglione = stanza di pietra con finestra sul bosco; sport = marmo nero e oro; pista = pista di ghiaccio.
- `public/assets/img/ambienti/{elegante,sport}-ampia-{1100,1920}.webp` orizzontali e `elegante-tel-{600,1000}.webp` verticale: fondi di apertura delle due sezioni, dietro al titolo.
- `public/assets/img/capi/<nome>.webp`, 760x820 trasparenti, appoggiati in basso. `<nome>` è il nome della foto senza `-1200.webp`/`-600.webp`: `/assets/img/prodotti/polo-bianca-g7-oro-600.webp` corrisponde a `/assets/img/capi/polo-bianca-g7-oro.webp`. I `-dettaglio` e i `doppia-linea` non hanno ritaglio.

Per ogni scheda (`card()` in `public/assets/js/site.js`):
1. luogo scelto da linea e categoria; nella sport alterna marmo e pista secondo il colore del capo (contrasto: capo nero sulla pista chiara, capo bianco sul marmo nero);
2. il capo ritagliato davanti, grande, con ombra a terra o riflesso credibile; il luogo dietro si muove un poco rispetto al capo mentre si scorre e con il puntatore (profondità vera: luogo, capo, velo di luce davanti);
3. comparsa: il luogo si accende da buio, il capo sale dal basso con una piccola rotazione e si posa, una lama di luce lo attraversa una volta. Ogni categoria ha una variante sua, così non sono tutte uguali. Dura circa 1 secondo, in cascata;
4. i colori: la giostra che cambia foto da sola resta, ma cambia il CAPO dentro lo stesso luogo (quello vecchio esce di lato, quello nuovo entra), mai la foto beige sopra il luogo. Le foto senza ritaglio (`-dettaglio`, `doppia-linea`, o caricate dal pannello) si saltano nella giostra se ci sono ritagli; un capo senza nessun ritaglio resta con la foto normale a tutta scheda. Se un ritaglio non si carica si torna alla foto;
5. nome, colori e «Avvisami» sempre leggibili e toccabili (almeno 44 px), come oggi: `data-avvisami`, `data-apri`, tastiera, testo alternativo.
Il fondo delle due sezioni diventa scuro e continuo con la galleria che le precede (notte blu per l'elegante, nero caldo per la sport); i titoli stanno sopra il fondo ampio, che sfuma nel buio. I filtri per categoria restano.

Le schede già scritte in `public/index.html` dentro le due griglie sono la stessa cosa prima che parta lo script: devono avere la stessa struttura nuova (rigenerale con un piccolo script in `scripts/`), così la pagina non salta.

## Regole
- Niente prezzi, misure, materiali o testi inventati. Non toccare i loghi e le immagini.
- Sicurezza: script e stili solo da file, niente `innerHTML`, niente stili scritti nell'HTML (`style=`); da JavaScript `el.style.setProperty` va bene.
- Fluido su un telefono medio: si animano solo `transform` e `opacity`, niente `filter` o `backdrop-filter` su elementi che si muovono, un solo `requestAnimationFrame` che lavora solo per le schede visibili e si ferma da fermo, `loading="lazy"`, `srcset`, nessuno spostamento della pagina. Niente scorrimento forzato.
- «Riduci movimento» e assenza di JavaScript: tutto visibile e fermo.
- Lavora SOLO su: la parte schede e giostra di `site.js`, la parte capi di `scorri.js`, un nuovo `public/assets/css/collezione.css`, le due sezioni collezione di `public/index.html` (più il `<link>` del nuovo css dopo site.css) e il piccolo script. Tutto il resto lo sta modificando un altro: non cambiarlo. Le regole vecchie in `site.css` lasciale, sovrascrivile.
- Telefono prima di tutto (390x844), poi 1440x900. Prova davvero la pagina in Safari/WebKit o nel browser che hai (`npm run dev`, porta 8888 o `PORT=8124`), guarda le immagini, correggi. `npm test` deve passare.
- Non fare commit né push.

Alla fine scrivi in 10 righe: che cosa hai fatto, che cosa hai verificato davvero, che cosa no.
