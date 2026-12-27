# Galleria 3D SEVENFROST (prova)

Pagina separata dal sito: non sta in `public/`, quindi non va online con Netlify.

Ambientazione: padiglione di vetro nella neve, scelto tra le tre immagini di `riferimenti/` (la numero 2, create con Grok). Le immagini 1, 2 e 3 servono solo da riferimento: la sala è tutta ricostruita in 3D. È un'unica sala: tre capi eleganti (polo, T-shirt, maglione), poi tre capi sport (G7 oro, Spalle, Verticale), e in fondo uno schermo largo quanto la sala con i sei capi in fila davanti.

Le immagini 4, 5 e 6 (sempre Grok) sono i luoghi dentro gli schermi dietro ai capi: lago per la polo, dune di neve per la T-shirt, bosco per il maglione. Nella pagina sono `sito/a/scena-*.webp`, con profondità, foschia e neve che si muovono. I luoghi della linea sport: per la G7 oro un corridoio di marmo nero con linee d'oro (`sport/marmo.py`, dall'immagine di Grok `marmo-0.jpg`) e per la Verticale una navata di ghiaccio con luce dorata (`sport/ghiaccio.py`, da `ghiaccio-0.jpg`): le due immagini avevano la maglia dentro, gli script la tolgono e ricostruiscono lo sfondo. Per la Spalle la pista di ghiaccio, costruita in Blender: `sport/scene.py`, `sport/converti.py`, `sport/finisci.py`. Attenzione: `sport/tutte.sh` rifà anche i vecchi luoghi in Blender (alba, discesa) e sovrascrive i due nuovi; dopo averlo lanciato vanno rilanciati `marmo.py` e `ghiaccio.py`.

Le frasi sono lettere 3D che si alzano dal pavimento (`frase`, `posa`, `alzate` in `sito/mostra.js`). La frase del primo piano è luce proiettata sulla maglia. I titoli HTML restano per i lettori di schermo e per la versione ferma.

- `sito/`: la pagina (three.js 0.188, licenza MIT in `sito/lib/LICENZA-three.txt`).
- `mostra.json`: misure del padiglione e posizioni dei capi usate per calcolare la luce.
- `fessura.py`: ricava dal logo i materiali dell'ingresso: distanze dal bordo (`fessura.webp`, `fessura-larga.json`), luce sulla parete (`chiarore.webp`) e cemento (`muro.webp`).
- `prepara.py`: ricava dalle foto dei capi i rilievi, i loghi, il lupo di punti e le texture. `prepara.py testo` converte i `.bin` in `.json`. `prepara.py capi sport` fa i tre capi sport. `sport/verticale.py` e `sport/verticale2.py` preparano la Verticale: foto del sito, stampe rifatte con i loghi vettoriali ed etichetta FROST7 leggibile.
- `luce/padiglione.py` e `luce/unisci.py`: costruiscono il padiglione, calcolano la luce con Blender e la uniscono in `sito/a/luci.webp` (capi 1-3), `sito/a/luci-sport.webp` (capi 4-6) e `sito/a/luci-led.webp` (linee sul soffitto e parete in fondo).
- `bosco/abeti.py`: i quattro abeti innevati (Blender); `bosco/unisci.py` li unisce in `sito/a/abeti.webp`.
- `piume.py`: la brina sui vetri (`sito/a/piume.webp`).
- `servi.cjs`: il piccolo server usato dai controlli. `scatta.cjs`: immagini di controllo. `sequenza.cjs`: come `scatta`, ma lascia passare il tempo in ogni punto, per vedere le animazioni. `tempo.cjs`: immagini ai secondi del video, con gli orologi delle luci al punto giusto. `vivo.cjs`: prova con scorrimento vero e versione ferma. `registra.cjs`: fotogrammi per il video verticale (con un quinto argomento, per esempio `520-530`, rifà solo quelli).

La versione precedente, con la sala in cemento, è nel commit 61505d7. Quella con lo sport nella stanza bianca è nel commit 6f87632.

Ingresso: una parete di cemento con spessore, tagliata a forma di lupo (`buco` in `sito/mostra.js`). La luce si accende da sola quando il lupo è formato; scorrendo si ritirano prima i peli, poi muso e naso, per ultimi gli occhi, poi la fessura si allarga e la telecamera passa.

Telecamera: `binario` in `sito/mostra.js` liscia il percorso, così velocità, rotazione e campo visivo cambiano sempre piano; `peso` dà inerzia allo scorrimento. `camera.cjs` estrae il percorso e `misura.py` ne calcola velocità, rotazione e strappi.

Nitidezza: `qualita` la abbassa solo mentre si scorre e solo se il telefono fatica, mai sotto 1,5. Da fermi è sempre piena. Se il browser concede 30 fotogrammi al secondo non lo scambia per lentezza. `prova-nitidezza.cjs` simula otto casi.

Il pulsante Avvisami apre https://sevenfrost.it/.

Luci: ogni capo dopo la polo parte spento. Si accende da solo quando la telecamera va verso di lui e il suo schermo entra nell'inquadratura (`acceso` calcolato in `prepara()` per ogni formato). Lo schermo si sveglia come quello di un telefono: dal nero, tutto insieme, prima un po' sfocato e poi nitido (`lSchermo`, `lFuoco`); le luci del capo arrivano subito dopo (`lContro`, `lFronte`, `lAlone`, `lNome`). Quando si passa al capo dopo si spegne in poco più di mezzo secondo (`lBuio`). Niente tremolii né lampi. Tornando indietro succede il contrario.

Arrivo sui capi: ogni capo sta qualche centimetro più in basso e appena girato, e si solleva al suo posto mentre la telecamera si avvicina (`solleva`, `SOSTE`, `VICINO`). È legato allo scorrimento, con un po' di molla.

Schermo in fondo: lo sfondo è un lago ghiacciato di notte (`parete/orizzonte-0.jpg`, Grok), preparato da `parete/orizzonte.py` in `sito/a/parete.webp`. Sopra ci va l'entrata della home, con lo stesso motore: `sito/entrata.js`, `sito/entrata-dati.js`, `sito/a/g7-metallo.mp4` e `sito/a/ricamo.webp` sono copie di `public/assets/js/entrata.js`, `public/assets/js/entrata-dati.js`, `public/assets/entrata/g7-metallo.mp4` e `public/assets/entrata/lupo-filo.webp`: se cambia la home vanno ricopiate. Qui si usa `diretto`: un lupo solo, ricamato subito. Sequenza: un impulso di luce corre sulle linee del soffitto e scende ai lati, lo schermo si sveglia, il G7 di metallo arriva e aspetta di fronte mentre si sfila lungo i capi; quando la telecamera indietreggia il 7 diventa la linea che si apre su SEVENFROST e i capi si accendono uno dopo l'altro (`orologi`, `insieme`). Se il telefono non fa partire il filmato, il G7 si disegna a linee.

Un lupo solo: quando resta la linea, i puntini si alzano da lì e formano il lupo mentre si ricama sullo schermo, poi gli restano attorno. Scorrendo, la sala si spegne, la luce sale dentro al ricamo dal mento, la pietra dell'ingresso si allarga dal lupo e copre lo schermo, e la telecamera arriva alla distanza del finale: è lo stesso lupo, senza stacco. Funziona perché la telecamera della porta (`camP`) è quella della sala nelle misure del lupo sullo schermo (`LP`). Il finale precedente, in cui si usciva dal taglio a forma di lupo, è nel commit f6f8193.

Tocchi: nella fila finale ogni capo è un link (`.tocca`) che segue la posizione del capo sullo schermo. Sotto, «Scopri la collezione completa» porta a https://sevenfrost.it/#collezione-elegante. `CORSA` in `mostra.js` dà più scorrimento ai punti con bottoni o testo.

## Suoni
- Tutti di sintesi (`suoni/sintesi.py`), nessun campione: whistler, coro dell'alba, pulsar, plasma e scafo, intonati su Re La Mi Fa#. `python3 suoni/sintesi.py <cartella>` scrive i wav e stampa i livelli (`LIV`), `suoni/livelli.py` li riporta in `sito/suoni.js`; poi si comprimono in `sito/a/suoni/*.mp3` (112k, strati continui 96k, tocco e grano 64k).
- `sito/suoni.js` riceve lo stato della visita e l'ora, e fa partire i suoni: la stessa cosa serve al sito e al video. Sul sito partono da soli al primo tocco, dovunque sia: prima nessun browser del telefono li lascia partire, e lo scorrimento non vale. I cinque suoni dell'ingresso si scaricano durante l'attesa, gli altri dopo il tocco. Chi li spegne dal tasto in alto li ritrova spenti.
- Quando la galleria andrà sul sito: aprirla dentro la stessa pagina della home, così il tocco su "Entra nella galleria" vale già per l'audio.
- Un tocco davanti al lupo lo riforma il lupo e poi accompagna la telecamera dentro la sala; appena si tocca o si scorre, comanda il dito.
- iPhone con la levetta su silenzioso: `navigator.audioSession` basta se la pagina è da sola; dentro un'altra pagina (link di anteprima) Safari lo ignora, e allora `a/suoni/muto.mp3` in riproduzione porta il telefono in modalità musica.
- Prove: `suona.cjs` (dal vivo), `dita.cjs` (dita vere, dove il browser nega l'audio fino al tocco), `suoni/peso.py` (quanto ogni suono esce dal fondo su un telefono), `suoni/guarda.py` (spettro con i nomi).

## Fluidità
- Frasi, luci e programmi grafici si caricano tutti durante l'attesa: mentre si scorre non si carica più niente.
- La parete in fondo si ridipinge al massimo 30 volte al secondo, disegno e caricamento su due fotogrammi diversi; il filmato del G7 va dritto nella scena (`filmato.cjs` controlla che sia uguale a prima). Il filmato è largo 1024 e non 1080: si dimezza senza resti, e l'alone resta morbido. La telecamera va alla velocità dello schermo. Il G7 di metallo è a 60 (`../ingresso/sessanta.py`).
- Dentro un'altra pagina Safari va a 30 finché non la si tocca (scorrere non conta); da sola va subito a 60. Non dipende da noi: si vede con `safari/cornice.sh`.
- Cartella `safari/`, da usare su un Mac: `prova.sh <uscita>` fa la visita intera nel motore di Safari, da sola e dentro una cornice, e misura fotogrammi e audio; `motore.sh <script>` misura i costi sulla scheda grafica (`costo.js`, `profilo.js`, `carico.js`, `parete.js`, `tela.js`). Attenzione: i comandi dati da fuori valgono come un tocco.
- `lentezza.cjs` misura il costo di un fotogramma in ogni punto (solo per confronti prima/dopo).

## Video
`percorso.cjs` è la camminata. `for q in 0 1 2 3; do node registra.cjs <cartella> $q 4 & done` (circa 20 minuti, 5.640 fotogrammi a 60/s), poi `registro.cjs` e `mescola.cjs` per l'audio, e ffmpeg per unirli.
