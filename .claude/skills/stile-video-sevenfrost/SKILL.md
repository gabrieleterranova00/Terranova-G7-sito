---
name: stile-video-sevenfrost
description: Inquadrature, effetti e regole di stile approvati per i video SEVENFROST (TikTok, promo, storie, prodotto, sito 3D). Leggila prima di progettare o modificare qualunque video, animazione o galleria.
---

# Stile video SEVENFROST

Questo è il gusto già scelto da chi gestisce il marchio, ricavato dai video di riferimento che ha mandato e dai suoi giudizi. **Non chiedere di rimandare i riferimenti**: sono descritti qui. Se arriva un riferimento nuovo, guardalo fotogramma per fotogramma e aggiungi una scheda a questo file.

**Regola numero uno: un solo racconto, senza stacchi** (F0 in `inquadrature-sevenfrost`). Ogni concetto è unito al successivo dalla telecamera e da un filo continuo, come nel video «ragazzi».

**Prima di tutto leggi la skill `inquadrature-sevenfrost`**: i quattro movimenti firma (allontanamento che rivela, giro attorno alla miniatura, carrellata laterale in prospettiva, mappa a zone) sono la base di ogni video, anche per i clienti. Ogni video ne usa almeno tre.

**Per ogni video breve leggi anche `sistema-shorts.md`**: come far superare agli Short le soglie di visualizzazioni, e quali numeri guardare dopo 48 ore.

Come si usa: scegli 5-8 schede adatte alla storia, assegna a ogni frase un'inquadratura, non ripetere la stessa mossa come effetto principale due volte di fila. Il codice indicato sta in `pipeline/promo/` del repository (o in `codice/`, se la skill è stata installata dal pacchetto). Per altre idee: skill `video-shotcraft`; per grafici e testi già pronti `componenti-ui`; come ultimo controllo contro l'aspetto «fatto dall'IA» l'elenco `references/signs.md` della skill `unslop`.

## 0. Ricetta di riferimento: video «ragazzi» v5, approvato («bellissimo, va bene così»)

**È lo stile da ripetere nei prossimi video**, salvo richiesta diversa. Si cambia la storia, non il linguaggio. Fotogrammi ogni 1,6 s in `riferimento-ragazzi-v5.jpg`: guardarli prima di cominciare. 62,7 s, 1080x1920, 60 fotogrammi al secondo.

| Secondi | Blocco | Inquadrature e trasformazioni |
|---|---|---|
| 0-4 | **Aggancio nella galleria**: capo nello schermo, frase che spiazza | si avanza, macro sul ricamo (I8), dal ricamo esce la doppia linea |
| 4-7,5 | **Mondo bianco**: domanda con evidenziatore, pillola «Ascolta questa!» | I1, T1 |
| 7,5-14 | **Primo personaggio**: numero di luce, due riquadri, garage in miniatura con parole in cerchio | I1, I10 in piccolo, I2, T4 |
| 14-22 | **Svolta**: magliette sulla linea, «DA SOLO!», grafico con l'ultima colonna d'oro, numero lungo che si srotola | I1, I4 |
| 22-24 | **Ritorno al luogo** da cui è partito | I2, giro breve |
| 24-32 | **Seconda storia, più corta**: numero di luce, magliette che si schierano, allontanamento fino a migliaia | I5 |
| 32-40 | **Riassunto con la mappa a riquadri**, ultimo riquadro tratteggiato «non ancora scritta» | I10, T3, I6 |
| 40-46 | **«La mia!»**: tuffo nel blu, musica che si abbassa prima; poi il quaderno e il segno disegnato a matita | I4, T7 |
| 46-51 | **I capi**: linea elegante, corsa nel corridoio, linea sportiva | I3 |
| 51-57 | **Tutta la collezione**, lupo e SEVENFROST, barra dei commenti in cui si scrive FROST | galleria |
| 57-62,7 | **Chiusura**: la barra diventa luce, la luce diventa il G7 | T2 |

Perché funziona, e quindi che cosa va tenuto:

- Tre mondi soltanto, sempre nello stesso ordine: galleria scura, mondo bianco, galleria scura. Un passaggio in blu pieno segna il momento più importante.
- La doppia linea lega tutto: ogni scena comincia da dove la linea è arrivata.
- Un solo elemento forte per inquadratura, tanto spazio vuoto attorno, mai due mosse uguali di fila.
- Storie di altri, brevi, che portano alla propria; la richiesta (FROST nei commenti) arriva una volta sola, alla fine.
- Voce stretta sulle pause, frasi corte, qualche punto esclamativo. Nessun nome di persona o di marchio altrui.

Metodo che ha evitato di rifare tutto: testo → voce → `stringi.py` → `frasi.json` (unico posto dei tempi) → scene legate alle frasi → fotogrammi di prova con `strumenti/rapido.cjs` e `strumenti/foglio.py` → parti rese separatamente → controllo delle giunte → giudizio di Gemini su immagine e audio → consegna. I suggerimenti di Gemini o Grok si riferiscono prima di applicarli.

## 1. Inquadrature

| # | Nome | Che cosa si vede | Tempi e valori | Codice |
|---|---|---|---|---|
| I1 | **Carrellata laterale in prospettiva** | Un solo mondo 3D bianco. La telecamera corre verso destra, ciò che resta indietro si gira di taglio e esce a sinistra | parte fortissima, frenata lunghissima, non si ferma mai: `1-(1-p)^2.4` in 1,3-2,6 s; rotazione da 34-38° a 5° | `carro()` in `ragazzi/ragazzi.mjs` |
| I2 | **Giro attorno alla miniatura** | Un luogo in piccolo, come una casa di bambola senza tetto. Giro di 300-360°, parole o numeri in piedi in cerchio che si alzano quando arrivano davanti; quelli passati si vedono al contrario, dietro | 2-2,5 s; rallenta su ogni parola (`giro:[[tempo,gradi],…]`); inclinazione 21-28° | `ragazzi/miniatura.js` |
| I3 | **Corsa nel corridoio della galleria** | Dal capo di prima la telecamera scivola di lato e corre lungo il corridoio; in fondo si accende lo schermo del capo dopo; ci si ferma di fronte come nella prima inquadratura, titolo in alto a sinistra, poi si avanza piano e ci si tuffa nel ricamo. Mai uno stacco | corsa 1,6 s con scia di movimento, arrivo, avanzata lenta, tuffo 0,9 s | `LATO.B2` e `SCIA` in `ragazzi/riprese.cjs` |
| I4 | **Telecamera che insegue la doppia linea** | La linea del marchio (spessa azzurra, sottile blu o bianca) corre, la telecamera la segue a molla e la linea porta al soggetto dopo | molla, prontezza 5-9 | `scia()`, `gira()`, `via()` in `regia.js` |
| I5 | **Allontanamento che rivela** | Dal dettaglio enorme all'insieme: una maglietta diventa migliaia, un prodotto diventa piccolo e accanto entra un oggetto grande | zoom da 1 a 0,18 in circa 1 s | `fermo()` in `ragazzi.mjs` |
| I6 | **Tuffo** | Zoom dentro un elemento piccolo fino a riempire lo schermo del suo colore: lì comincia la scena dopo | 0,6 s, scala 70 | `TAGLIO` in `ragazzi.mjs` |
| I7 | **Attraversare il marchio** | Il segno di luce si apre come una fessura e la telecamera ci passa dentro per entrare nella galleria | fessura che si allarga, poi si accelera | `buco` in `pipeline/galleria/sito/mostra.js` |
| I8 | **Macro sul ricamo, poi il capo intero** | Filo e trama vicinissimi, luce radente, poi il capo di tre quarti e infine di fronte | alternare macro 1 s e intero 1,5 s | `corto.mjs`, `immersivo.mjs` |
| I9 | **Ripresa lenta in una stanza vera** | Carrello lento verso destra, oggetti sfocati in primo piano, lampade calde dietro | 2-4 s, da alternare con le altre, mai da sola | `immersivo.mjs` |
| I10 | **Mappa a riquadri** (molto amata) | Un foglio di stoffa con il bordo cucito; i riquadri nascono uno dall'altro, collegati da frecce con un puntino che scorre. La telecamera **si allontana quando nasce un riquadro**, così si capisce l'insieme, poi **si avvicina piano al riquadro che conta**, si riallontana e ne inquadra un altro. Alla fine si vede tutto il foglio, bordi compresi, e ci si tuffa nell'ultimo riquadro | allontanamento 0,6-0,8 s; avvicinamento 1-1,5 s senza mai fermarsi; `passa([[t,x,y,zoom,incl,giro],…])` | `ragazzi/mappa.mjs`, `#mappa` in `ragazzi.mjs` |
| I11 | **Conversazione inclinata nello spazio** | Messaggi e immagini di una chat sospesi sul nero, visti in prospettiva come un foglio inclinato; ogni nuovo messaggio spinge su i precedenti mentre la telecamera arretra e si raddrizza. Finisce in un'unica ondata di luce chiara che si spegne subito nel nero (una sola volta, mai ripetuta) | un messaggio ogni 0,3-0,4 s; arretramento continuo di 1,5 s; ondata 0,2 s | da costruire, mai usata |

## 2. Trasformazioni (una cosa diventa l'altra, senza stacchi)

| # | Nome | Come | Codice |
|---|---|---|---|
| T1 | **Linea → pillola → linea** | La linea disegna il contorno di un pulsante, il pulsante si riempie, si scrive il testo, passa una luce, si schiaccia e torna linea | `#pillola2` in `ragazzi.mjs` |
| T2 | **Barra → luce → marchio** | La barra dei commenti si chiude in una linea di luce e dalla linea nasce il G7 in 3D. È la chiusura preferita | `ragazzi/marchio.js`, parte 6 di `ragazzi.mjs` |
| T3 | **Nascita di un riquadro** | Freccia che si disegna, vetro grigio sfocato, bordo azzurro che corre dai due lati, riempimento; poi immagine da sfocata a nitida su cerchi azzurri, infine il testo lettera per lettera. Alone colorato dietro al riquadro importante | freccia 0,25 s, vetro 0,2, bordo 0,42, contenuto scaglionato di 0,1; `nasce()`, `tira()`, `alone()` in `mappa.mjs` |
| T4 | **Tetto che si solleva** | L'edificio si apre e mostra l'interno mentre la telecamera gira | `tetto` in `miniatura.js` |
| T5 | **Animale vero → marchio** | I punti del muso vengono seguiti nel filmato e portati sui punti del logo | `lago/lupo.py` |
| T6 | **Taglio nascosto** | Su bianco vuoto, con la stessa linea nello stesso punto prima e dopo | quarto valore in `gira()` |
| T7 | **Marchio in marchio** | Il G7 ricamato d'oro diventa il G7 di luce: stessa posizione e grandezza al pixel, dissolvenza di 11 fotogrammi | `ragazzi/fondi.py` |
| T8 | **Barra → tessera → marchio** (richiesta e salvata) | Tutto il resto svanisce e resta solo la barra di scrittura sul nero. La barra si restringe ai lati e cresce in altezza fino a diventare una tessera quadrata con gli angoli tondi, mentre il colore la riempie e i testi si dissolvono; attorno nasce un alone. Dal centro sboccia il marchio, da un puntino alla misura piena, con un piccolo rimbalzo e una lieve rotazione | svanire 0,15 s; attesa sulla sola barra 0,35; da barra a tessera 0,3 (parte piano, frena); pausa 0,1; marchio da 0 a 1,06 a 1 in 0,3; poi respira appena | da costruire; forma di partenza `#barra` in `filosofi/filosofi.mjs`, tessera di vetro in `filosofi/scena.js` |
| T9 | **Arco di luce → contorno della barra** (richiesta e salvata) | Nel nero un trattino di luce sale e disegna un arco con testa brillante e coda che sfuma; ricade sull'angolo destro della barra e lì si divide in due: un filo corre sul bordo sopra, uno su quello sotto, si incontrano a sinistra. Il vetro si riempie, compare il cursore, le parole arrivano una alla volta da sfocate a nitide | arco 0,5 s; contorno 0,35; prima parola 0,1 dopo; una parola ogni 0,08 | da costruire con `tira()` e la scia di `luce` in `ragazzi/lettere.js` |
| T10 | **Linea → marchio che si dispiega** (seguito di T9, variante di T2) | Si preme invio: un velo chiaro attraversa la barra da sinistra a destra, il testo svanisce, la barra si schiaccia in una linea di luce, la linea si accorcia al centro e da lì il marchio si apre un pezzo dopo l'altro, come un nastro piegato, con il bordo bianco che prende colore. Il nome sotto compare dal centro verso i lati | velo 0,2 s; schiacciata 0,2; linea che si accorcia 0,15; dispiegamento 0,35; nome 0,3 dopo una pausa di 0,25 | base in T2; per il G7 e il lupo usare solo i tracciati veri, divisi in pezzi |
| T11 | **Icona → riquadro** (richiesta e salvata: da usare sempre, quando serve) | In una fila di icone una sola si apre: il suo sfondo cresce dall'angolo e copre le vicine, il segno scivola fuori dall'alto, il titolo sopra svanisce sfocandosi; al centro compare, da sfocato a nitido, il contenuto nuovo. Lo sfondo resta fermo | crescita 0,5 s che parte svelta e frena a lungo; contenuto da 0,25 s | da costruire con larghezza, altezza e raggio, come `#k1` |
| T12 | **Riquadro → pannello** (richiesta e salvata) | Lo stesso riquadro cambia proporzioni, da quadrato a verticale come un telefono: il titolo entra in alto, le righe di testo si scrivono, il segno centrale si trasforma in quello nuovo. Mai una dissolvenza fra due oggetti: è sempre lo stesso contorno | 0,45 s; testo a scaglioni di 0,1 | come T11 |
| T13 | **Pannello → barra inclinata → fumetto** (richiesta, salvata e usata) | Il pannello si schiaccia e si allarga, cambia colore mentre anche lo sfondo cambia, diventa una barra sottile inclinata di 7-10 gradi; le parole si scrivono da sinistra mentre è storta; poi si raddrizza oltre il punto (-3 gradi), torna alta e si assesta con un piccolo rimbalzo | schiacciata 0,34 s; scritta 0,022 a lettera; apertura 0,34; assestamento 0,42 `back.out(2.2)` | `#regge` (scheda bianca che diventa «ciò che regge!») e `#k1` (pillola che diventa citazione) in `filosofi/filosofi.mjs` |
| T14 | **Tessera di vetro → barra dei commenti** (T8 al contrario, usata) | La tessera 3D viene sostituita da un vetro uguale, stessa posizione e misura, che si allarga in una barra sottile, diventa bianca e si gonfia fino alla misura giusta; pulsante e cursore entrano per ultimi | scambio 0,08 s; allargamento 0,4; assestamento 0,34 | `#fondo` in `filosofi/filosofi.mjs` |

**Regola che unisce T8-T14 (una sola forma continua):** l'oggetto non sparisce mai, diventa la cosa dopo. Si animano larghezza, altezza, raggio, colore e rotazione dello stesso contorno; il contenuto vecchio svanisce nei primi 0,12 s, il nuovo entra quando la forma è già quasi arrivata. Al massimo tre volte per video, lontane fra loro, e mai mentre la telecamera corre.

## 3. Numeri e scritte

- **Numeri di luce** (al posto dell'ago): due scie azzurre corrono lungo il bordo e si incontrano, dentro c'è un vetro che si alza dal foglio, poi un'onda blu lo riempie in diagonale e ci passa sopra una luce. `luce:[inizio,durata]`, circa 1 s.
- **Numero lungo che si srotola**: gli zeri si aprono uno dietro l'altro come una striscia mentre la telecamera li percorre; poi ci si allontana e si legge intero per almeno mezzo secondo. `apri:(i)=>ritardo`.
- **Numero gigante dietro l'oggetto**: spunta da dietro mentre la telecamera si allontana.
- **Lettere che si compongono**: arrivano piccole e distanziate, crescono e si stringono. `modo:"scorri"`, 0,03 s fra una lettera e l'altra.
- **Evidenziatore**: una striscia azzurra passa sotto la parola chiave da sinistra a destra in 0,4 s. `#evidenzia`.
- **Scritta tagliata**: riga che cancella la parola vecchia, poi compare la nuova.
- **3D vero**: Montserrat 900, blu notte `#0a1c3e` con fianchi azzurri `#4aa9e6`, ombra sul foglio; corsivo per la parola forte. Crimson Text solo nella galleria. Testi grandi, leggibili da telefono.
- **Grafico**: linea e colonne insieme, l'ultima d'oro.

## 3-bis. Scritte approvate del video «quattro IA» v4 (salvate su richiesta: «molto belle»)

Di quel video si tengono **solo le scritte**, non il ritmo né il resto. Codice: `pipeline/promo/filosofi4/film.mjs` (stili) e `film.js` (comparsa). Misure su 1080x1920.

| Uso | Stile |
|---|---|
| **Pensiero citato** (le preferite) | Crimson Text 600, bianco, 100-230 px, interlinea 0,9-1,0, centrato, tra «caporali»; ombra blu notte `0 6px 34px rgba(2,8,26,.9)`. La parola decisiva molto più grande («Io no.»). Ogni parola entra quando viene detta, salendo di 34 px in 0,2 s |
| **Risposta vera in pagina** | frase scelta a 142 px bianca, parole che si accendono con un alone azzurro a tempo di voce; il resto della risposta a 70 px, azzurro smorzato e leggermente sfocato; pagina un po' inclinata in prospettiva; in alto logo, nome e «Risposta originale» |
| **Frase forte** | Montserrat 900 maiuscolo, 110-180 px, spaziatura -0,04em; una sola parola in azzurro `#7cc4ff` |
| **Parola chiave** | argento a rilievo, larga quasi tutto lo schermo (EPITTETO, DA ZERO, VOLONTÀ), la luce la attraversa |

Testi importanti sopra y 1560 (sotto ci sono i comandi di TikTok).

**Ritmo: bocciato.** «Troppo rapido», per esempio «La seconda scelta di Grok e ChatGPT» non si capiva. Ogni scritta nuova resta ferma e leggibile almeno 0,3 s per parola, mai meno di 1,8 s; se la voce corre, si allunga la voce o si taglia il testo. Meglio 55-60 s chiari che 46 s affannati.

## 3-ter. Video che spiega con schemi: regole fisse (non farle ripetere)

Richiesta: «clean e pulito e fluido come abbiamo sempre fatto con il tracking di telecamera, inquadrature».

- **Un solo mondo, la telecamera non stacca mai.** Tutti gli schemi stanno sulla stessa superficie, in zone diverse. Un unico percorso di telecamera (punto, distanza, inclinazione, giro) ammorbidito per intero.
- **Qualcosa guida lo sguardo da uno schema all'altro**: un oggetto o una linea parte da una zona e arriva in quella dopo; la telecamera lo segue. Il passaggio dura circa 1-1,6 s, mai meno di 0,8.
- **Le foto stanno nello stesso mondo**, come quadri appoggiati: la telecamera ci arriva sopra finché riempiono lo schermo.
- **Un oggetto che rotola deve rotolare davvero**: giro proporzionato allo spazio percorso, asse perpendicolare al moto, partenza al tocco, frenata, ombra di contatto. Il suono cade sul tocco.
- **Un confronto si fa con lo stesso disegno due volte** (per esempio due anelli uguali, uno quasi vuoto e uno pieno), non con tanti oggetti.
- **Fra una scritta e il disegno resta sempre spazio vuoto.**
- Bocciati: zoom dentro la palla come passaggio, tanti palloni in volo, logo che si compone da schegge, persone vere animate, passaggi rapidi fra schemi scollegati, righe di testo sbiadite sopra e sotto la frase. Il logo disegnato da un punto di luce piace.

## 4. Luce e ambienti

- Mondo bianco `#fcfcfa` con ombre morbide per raccontare; galleria di neve e vetro per i capi; marmo nero e linee d'oro per lo sport.
- Un capo spento che si accende: prima il bordo, poi il segno, poi lo schermo dietro. Mai tremolii.
- **Sala di ghiaccio** (stile scelto da chi gestisce il marchio con un'immagine di riferimento): tessere di vetro satinato spesso con il bordo che prende luce, marchi in rilievo con ombra corta, piedistalli di ardesia scura con lastra in alto e striscia di luce bianca incassata sotto, raggi dall'alto, orizzonte azzurro, ghiaccio incrinato. Titoli 3D bianchi con grana fine di pietra e fianchi azzurro acciaio (tinte `pietra` e `pietrac`). Codice: `filosofi/scena.js`.
- **Carta in rilievo** (mondo bianco, da immagine di riferimento): parete con grana di carta che scorre con la telecamera, luce da in alto a sinistra; schede e pillole spesse, bordo chiaro sopra e costa grigia sotto, righe incise azzurrate, che non toccano mai il bordo della scheda; lettere blu notte e azzurre con grana fine e fianchi acciaio (tinte `notte` e `mare`), ombra leggera. Codice: ombre a strati in `.cc`, `.carta`, `.risp`, poi `#foglio` e `carta.webp` in `filosofi/`.
- **Neon sul blu** (da immagine di riferimento): medaglioni tondi con anello quasi bianco, fili doppi con alone, lupo a tratti luminosi in tre passate (alone largo, alone stretto, anima bianca). Quando il lupo si riempie il bagliore si spegne: il marchio pieno resta nitido. Sempre il tracciato vero, mai quello ridisegnato dalle IA nelle immagini di riferimento. Codice: `#neon` in `filosofi/filosofi.mjs`.
- Controluce caldo sfocato per l'oro, freddo per il lupo.
- Raggi disegnati e capo scontornato: stile «promo» veloce (`monta.mjs`), un colore di fondo per ogni prodotto.
- Etichette legate al modello 3D: puntino, linea sottile, pillola; seguono l'oggetto e spariscono se è girato.

## 5. Ritmo e suono

- La voce comanda: ogni movimento parte 0,1-0,3 s prima della parola. `stringi.py` toglie le pause lunghe; nessun momento morto.
- Ogni 1,5-3 s qualcosa cambia. Dopo una corsa, un momento quasi fermo per leggere.
- Suoni sui gesti visibili (scia di luce, clic, soffio, colpo), musica che si abbassa prima della frase più importante. `tempi.py`, `musica.py`.
- 1080x1920, 60 fotogrammi al secondo, circa -15 LUFS.
- Chiusura: «scrivi FROST nei commenti», poi il G7.

## 6. Cose bocciate: non rifarle

- Numeri che girano come un contatore o un rullo; **ago che cuce le scritte** («sembra buggato»).
- Zoom dritto e piatto sul prodotto; stacco secco fra due capi: il capo nuovo non deve «sbucare», ci si arriva.
- Telecamera troppo lenta, troppo buio, oppure a scatti.
- Omini 3D e foto «realistiche» animate.
- Sottotitoli in stile video sopra la galleria (lì le scritte stanno sul pavimento).
- Disegni piatti o infantili: gli oggetti devono sembrare veri, con materiali e ombre.
- Scritta «anteprima realizzata dalla IA» in vista; pause lunghe ripetute nella voce; storie con poca sostanza.
- Loghi deformati, storti o inventati: usare solo i tracciati del marchio.

## 7. Regole fisse

- **Loop obbligatorio nei video brevi** (TikTok, Reel, Short; non nei video lunghi per YouTube): il video finisce esattamente come comincia, in immagine, movimento e suono (F10 di `inquadrature-sevenfrost`, controllo con `codice/loop.py`). Vince su ogni indicazione che faccia chiudere il video sul logo fermo o con una sfumatura.

- Mai nomi o loghi di marchi altrui; mai prezzi, misure o materiali non confermati; mai il nome di chi parla.
- Niente lampeggi ripetuti a tutto schermo.
- Se si vede la galleria, la scritta «Created with Grok» resta leggibile. Su TikTok va attivata l'etichetta dei contenuti IA.
- Prima di consegnare: guardare i fotogrammi veri, soprattutto nei passaggi veloci.
- Per una modifica piccola non rifare tutto: `hyperframes render --start A --end B` sui soli secondi cambiati, poi unire.
- I riferimenti servono per la tecnica: non copiare un filmato altrui inquadratura per inquadratura.

## 8. Voce fissa dei video

Confermata il 29 dicembre 2026 da chi gestisce il marchio, per tutti i video: voce Gemini «Puck», vivace, da ragazzo sui 22 anni. Ricetta in `pipeline/promo/voce-fissa.py`: indicazioni solo fra parentesi quadre dentro il testo, mai una riga di istruzioni prima, due riprese e poi controllo della trascrizione.
