# Galleria 3D SEVENFROST (prova)

Pagina separata dal sito: non sta in `public/`, quindi non va online con Netlify.

Ambientazione: padiglione di vetro nella neve, scelto tra le tre immagini di `riferimenti/` (la numero 2, create con Grok). Le immagini 1, 2 e 3 servono solo da riferimento: la sala è tutta ricostruita in 3D. È un'unica sala: tre capi eleganti (polo, T-shirt, maglione), poi tre capi sport (G7 oro, Spalle, Verticale), e in fondo una parete luminosa con tutti e sei.

Le immagini 4, 5 e 6 (sempre Grok) sono i luoghi dentro gli schermi dietro ai capi: lago per la polo, dune di neve per la T-shirt, bosco per il maglione. Nella pagina sono `sito/a/scena-*.webp`, con profondità, foschia e neve che si muovono. I luoghi della linea sport: per la G7 oro un corridoio di marmo nero con linee d'oro (`sport/marmo.py`, dall'immagine di Grok `marmo-0.jpg`) e per la Verticale una navata di ghiaccio con luce dorata (`sport/ghiaccio.py`, da `ghiaccio-0.jpg`): le due immagini avevano la maglia dentro, gli script la tolgono e ricostruiscono lo sfondo. Per la Spalle la pista di ghiaccio, costruita in Blender: `sport/scene.py`, `sport/converti.py`, `sport/finisci.py`. Attenzione: `sport/tutte.sh` rifà anche i vecchi luoghi in Blender (alba, discesa) e sovrascrive i due nuovi; dopo averlo lanciato vanno rilanciati `marmo.py` e `ghiaccio.py`.

Le frasi sono lettere 3D che si alzano dal pavimento (`frase`, `posa`, `alzate` in `sito/mostra.js`). La frase del primo piano è luce proiettata sulla maglia. I titoli HTML restano per i lettori di schermo e per la versione ferma.

- `sito/`: la pagina (three.js 0.188, licenza MIT in `sito/lib/LICENZA-three.txt`).
- `mostra.json`: misure del padiglione e posizioni dei capi usate per calcolare la luce.
- `fessura.py`: ricava dal logo i materiali dell'ingresso: distanze dal bordo (`fessura.webp`, `fessura-larga.json`), luce sulla parete (`chiarore.webp`) e cemento (`muro.webp`).
- `prepara.py`: ricava dalle foto dei capi i rilievi, i loghi, il lupo di punti e le texture. `prepara.py testo` converte i `.bin` in `.json`. `prepara.py capi sport` fa i tre capi sport. `sport/verticale.py` e `sport/verticale2.py` preparano la Verticale: foto del sito, stampe rifatte con i loghi vettoriali ed etichetta FROST7 leggibile.
- `luce/padiglione.py` e `luce/unisci.py`: costruiscono il padiglione, calcolano la luce con Blender e la uniscono in `sito/a/luci.webp` (capi 1-3), `sito/a/luci-sport.webp` (capi 4-6) e `sito/a/luci-led.webp` (linee sul soffitto e parete in fondo).
- `bosco/abeti.py`: i quattro abeti innevati (Blender); `bosco/unisci.py` li unisce in `sito/a/abeti.webp`.
- `piume.py`: la brina sui vetri (`sito/a/piume.webp`).
- `scatta.cjs`: immagini di controllo. `tempo.cjs`: immagini ai secondi del video, con gli orologi delle luci al punto giusto. `vivo.cjs`: prova con scorrimento vero e versione ferma. `registra.cjs`: fotogrammi per il video verticale (con un quinto argomento, per esempio `520-530`, rifà solo quelli).

La versione precedente, con la sala in cemento, è nel commit 61505d7. Quella con lo sport nella stanza bianca è nel commit 6f87632.

Ingresso: una parete di cemento con spessore, tagliata a forma di lupo (`buco` in `sito/mostra.js`). La luce si accende da sola quando il lupo è formato; scorrendo si ritirano prima i peli, poi muso e naso, per ultimi gli occhi, poi la fessura si allarga e la telecamera passa. All'uscita succede il contrario.

Telecamera: `binario` in `sito/mostra.js` liscia il percorso, così velocità, rotazione e campo visivo cambiano sempre piano; `peso` dà inerzia allo scorrimento. `camera.cjs` estrae il percorso e `misura.py` ne calcola velocità, rotazione e strappi.

Nitidezza: `qualita` la abbassa solo mentre si scorre e solo se il telefono fatica, mai sotto 1,5. Da fermi è sempre piena. Se il browser concede 30 fotogrammi al secondo non lo scambia per lentezza. `prova-nitidezza.cjs` simula otto casi.

Il pulsante Avvisami apre https://sevenfrost.it/.

Luci: ogni capo dopo la polo parte spento (sagoma nera su schermo nero). Si accende da solo, in circa 3 secondi, quando la telecamera va verso di lui e il suo schermo entra nell'inquadratura (`acceso` calcolato in `prepara()` per ogni formato, tempi in `lSchermo`, `lContro`, `lFronte`, `lAlone`, `lNome`). La prima luce nasce dall'orizzonte del paesaggio. Niente tremolii né lampi. Tornando indietro la sequenza si riavvolge.

Tocchi: sulla parete finale ogni capo è un link (`.tocca`) che segue la posizione del capo sullo schermo. `CORSA` in `mostra.js` dà più scorrimento ai punti con bottoni o testo.
