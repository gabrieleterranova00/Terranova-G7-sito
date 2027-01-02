---
name: inquadrature-sevenfrost
description: Inquadrature e movimenti di telecamera obbligatori per QUALUNQUE video (SEVENFROST, clienti, presentazioni, TikTok, spiegazioni). Leggila sempre prima di progettare, montare o correggere un video, insieme a stile-video-sevenfrost. Carrellata laterale con freccia e frase nel vuoto (F3) e mappa dall'alto con zone tratteggiate (F4) vanno in ogni video, e nei video brevi il finale torna all'inizio per creare un loop (F10). Contiene i quattro movimenti firma con i tempi misurati, le regole di tracking e il codice pronto (three.js e Blender).
---

# Inquadrature firma

Chi gestisce il marchio lo ha detto più volte: **lo stile si basa soprattutto su queste inquadrature e sul tracking della telecamera.** Non vanno richieste di nuovo e non serve rivedere i riferimenti: i movimenti sono stati misurati fotogramma per fotogramma e sono descritti qui.

**Regola fissa: F3 e F4 ci sono in ogni video, senza eccezioni e senza chiederlo.** È la coppia preferita: carrellata laterale con freccia e frase nel vuoto, mappa dall'alto con zone tratteggiate. Vanno usate per intero: la sola carrellata senza freccia e frase, o la sola freccia, non contano. **Fisse anche F5, F6, F7, F8 e, nei video brevi, F10, il finale che torna all'inizio** (più sotto). A queste si aggiunge almeno una fra F1 e F2.

Ogni cambio di argomento passa da uno di questi movimenti. Se una scena entra con una dissolvenza o uno stacco qualsiasi, è da rifare.

## F0. Un solo racconto, senza stacchi (regola numero uno, obbligatoria)

Chiesta in modo esplicito e resa fissa: **è l'unione fra un concetto e l'altro che dà armonia e continuità.** Modello da imitare: il video «ragazzi» (`../stile-video-sevenfrost/riferimento-ragazzi-v5.jpg`, codice in `pipeline/promo/ragazzi/`). Vale più di ogni altra regola, anche per i clienti e per i lavori affidati ad altre IA.

- **Tutto sta in un solo mondo**, con una sola telecamera. I concetti sono stazioni messe una accanto all'altra: non esistono «scene» che si sostituiscono.
- **Un filo lega tutto**: una linea continua (o una rotta, una strada) esce da un concetto e arriva a quello dopo. La telecamera la segue e lo spettatore vede già dove sta andando.
- **Il respiro della telecamera, su ogni concetto:** si **allontana** per inquadrare il concetto intero (e che cosa ha accanto), poi si **avvicina** piano per il focus sul punto di cui parla la voce, poi si riallontana e in quel movimento scopre il concetto dopo. Il focus deve riempire davvero lo schermo: fra largo e stretto la scala cambia di almeno 1,6 volte.
- **Fra due concetti sono ammessi solo questi passaggi:** la telecamera si allontana e mostra l'insieme; si avvicina e il dettaglio diventa il concetto dopo (dal maglione al ricamo, dal ricamo alla linea); resta ferma e gira verso destra, dove compare l'elemento nuovo; scorre di lato seguendo il filo; una forma diventa la successiva.
- **Durante il passaggio il concetto vecchio e quello nuovo si vedono insieme** per almeno 0,4 s.
- **Vietati**: stacchi, dissolvenze fra scene, cambi rapidi di immagini, foto a tutto schermo una dopo l'altra. Le foto stanno su pannelli dentro il mondo.
- **Poche cose, più a lungo**: un concetto resta almeno 3 s. Il passaggio dura 0,8-1,6 s, con frenata lunga.

**Quanto 3D (giudizio esplicito: «è troppo 3D, per alcune inquadrature ci sta ma non per tutto il video»):** il 3D serve all'aggancio e alla chiusura, circa un terzo del video. In mezzo c'è il mondo bianco pulito, con riquadri, scritte e filo. Oggetti e ambienti sono **immagini fotorealistiche** (ChatGPT per gli oggetti scontornati, Grok per gli ambienti), mai modellini 3D dall'aria di cartone né pavimenti a puntini.

**Passaggio fra due mondi:** un elemento resta identico e fermo al centro (una targa, un logo) e un cerchio che si allarga cambia tutto il resto. La telecamera è la stessa nei due mondi, quindi non si vede lo stacco.

**Il filo che unisce (come farlo bene, versione approvata dopo correzione):** nastro piatto a spessore costante, con riga sottile parallela. La testa va solo avanti e sta sempre oltre il bordo destro dell'inquadratura: mai una punta tagliata a metà schermo, mai un filo che si accorcia quando la telecamera si stringe. Il colore cambia solo dietro un elemento o su un nodo, mai con una sfumatura fra due colori lontani (diventa grigia). Il filo non sparisce mai fra una scena e l'altra e non resta un pezzetto appeso nel finale.

## F9 Animazione trasformista (richiesta per i prossimi video)

Riferimento mostrato dal proprietario (31/12/2026): un solo oggetto cambia forma e diventa la scena successiva, senza che nulla sparisca e ricompaia.

Sequenza del riferimento, con i tempi misurati:
1. un'icona piccola si scurisce e si allarga in un riquadro (circa 0,8 s, angoli arrotondati per tutto il tragitto);
2. il riquadro resta fermo con un solo segno vivo al centro, per esempio una rotella (circa 1,4 s);
3. il riquadro si allunga in uno schermo verticale e il contenuto compare dentro, in dissolvenza (circa 0,4 s);
4. dopo una pausa lo schermo si schiaccia in una pillola (fumetto, etichetta) mentre il fondo cambia colore; la pillola si inclina, oscilla e si raddrizza, e il testo entra con lei (circa 0,6 s).

Regole: cambiano insieme larghezza, altezza, raggio degli angoli e colore dello stesso elemento; il contenuto vecchio svanisce prima e quello nuovo entra a forma quasi arrivata; partenza e arrivo morbidi con un piccolo rimbalzo finale. Almeno due o tre trasformazioni per video, legate al filo del racconto (F0). Nel riferimento ci sono anche due stacchi netti: quelli non vanno copiati. Mai copiare loghi, icone di app o persone del riferimento.

**Controllo prima di consegnare:** i fotogrammi sparsi non bastano, perché non mostrano gli stacchi. Eseguire `python codice/continuita.py video.mp4` (salti fra fotogrammi vicini: ogni punto segnalato si guarda, ed è ammesso solo se è un tuffo o un lampo voluto) e guardare una striscia di 8 fotogrammi per ogni passaggio. Se in una striscia non si capisce da dove si arriva, il passaggio è da rifare.

## F1. Allontanamento che rivela

Si guarda un dettaglio molto da vicino (una scheda, un prezzo, un logo). La telecamera si tira indietro di colpo: il dettaglio diventa piccolo in basso a sinistra e **da destra entra un oggetto molto più grande**, con la parola o il numero luminoso che spunta **da dietro**.

| Fase | Tempo | Che cosa succede |
|---|---|---|
| attesa | fino a 1,2 s | deriva lentissima, mai ferma; nel frattempo un evidenziatore scopre la cifra |
| scatto | 0,6 s | la scala accelera; sfocatura di movimento nel punto più veloce |
| frenata | 1,7 s | la scala finale è circa 0,2-0,28 di quella iniziale; l'oggetto grande scorre fino al centro e continua a rallentare |

Serve per: confronto piccolo/grande, prezzo e totale, singolo e insieme. Codice: `allontana()`.

## F2. Giro attorno alla miniatura

Un luogo in piccolo, senza tetto, posato nel vuoto su una griglia di puntini, con l'insegna in piedi sopra. La telecamera gira di 360° e intanto si avvicina. **Parole o numeri stanno in piedi in cerchio attorno al luogo**: ognuno si alza e si accende quando arriva davanti, poi si scurisce e resta visibile di taglio o al contrario.

| Fase | Tempo | Valori |
|---|---|---|
| deriva | 0,4 s | 5-8° |
| giro | 1,3 s per tre parole | circa 120° fra una parola e l'altra, una ogni 0,45-0,55 s, sulla voce |
| assestamento | 1 s e oltre | ultima parola di fronte, avanzata lenta, 2-4° di deriva |

Inclinazione da 15° a 25°; la miniatura passa dal 45% al 65% della larghezza. Codice: `giro()`, `paroleInCerchio()`.

## F3. Carrellata laterale con freccia e frase nel vuoto (obbligatoria)

Un solo mondo. La telecamera scivola verso destra e si gira: **il luogo di prima si vede sempre più di taglio e resta sul bordo sinistro**, a destra c'è spazio vuoto. Nel vuoto si disegna una **freccia a pennello** e sotto si compone la frase, riga per riga.

| Elemento | Posizione | Tempi |
|---|---|---|
| luogo di prima | 25-35% a sinistra, tagliato dal bordo, di taglio | arriva lì in 1,5-2 s, poi scorre piano verso sinistra |
| freccia a pennello | nel vuoto, a circa un terzo dell'altezza, punta verso ciò che arriva dopo; larga due terzi dello schermo | si disegna in 0,35 s, poi «respira»: ridisegnata con piccole differenze ogni 0,35 s |
| frase | subito sotto la freccia, centrata, 3-4 righe; parole forti più grandi e d'oro (o del colore del video) | ogni riga parte sulla voce; lettere al 34% e distanziate che crescono e si stringono in 0,4 s |
| uscita | freccia e frase restano attaccate al mondo ed escono a sinistra quando la telecamera riparte | 0,3 s |

Serve posto: fra il luogo e quello dopo lasciare un vuoto di circa una volta e mezza la larghezza del luogo, e togliere pali o torri dietro le lettere. Freccia e frase sono ancorate a un punto del mondo (`proietta()`), non allo schermo. Codice: `carrello()` per la telecamera, `codice/freccia_frase.js` per freccia e frase.

## F4. Mappa dall'alto con zone tratteggiate (obbligatoria)

Il luogo intero visto dall'alto, 55-65°. In verticale il lato lungo sta in verticale, così riempie lo schermo. Le zone si accendono **una alla volta, sulla voce**.

- Contorno **tratteggiato e arrotondato** che si disegna in 0,75 s, un colore per zona (azzurro, oro, bianco, verde), con un velo dello stesso colore dentro (opacità 0,13).
- **Nome appoggiato sul piano**, in prospettiva, grande; uno può correre in verticale lungo il fianco. Mai sopra altre righe o oggetti.
- Solo parole che la voce dice davvero.
- La telecamera arretra pianissimo per tutto il tempo. Il titolo o l'insegna sta in alto, in fondo.
- Da qui si riparte in F3 senza stacco: la mappa si inclina e scivola a sinistra.

Codice: `codice/mappa_blender.py`.

## F5. Soggetto frontale, poi la telecamera ferma gira a destra (obbligatoria)

Si guarda un soggetto **di fronte**, grande, al centro. La telecamera **non si sposta**: gira la testa verso destra, il primo soggetto esce a sinistra e il successivo entra e si ferma di fronte. Scatto di circa 0,7 s con frenata lunga, poi deriva di 1° al secondo. Sempre nello stesso verso. Codice: `codice/panoramica.js`.

## F6. Allontanamento per vedere il concetto (obbligatoria)

Il ragionamento si costruisce un pezzo alla volta: riquadro, freccia che si disegna, riquadro sotto. A ogni pezzo nuovo la telecamera **arretra quanto basta** per tenere tutto, e alla fine si vede lo schema intero. Alone colorato per il giudizio (rosso il problema, verde la soluzione). Il soggetto resta grande: niente schema piccolo in mezzo al vuoto. È diversa da F1, che rivela un oggetto enorme con uno scatto solo.

## F7. Una forma diventa la successiva (obbligatoria, almeno una)

La finestra si svuota fino a restare una sola barra, la barra diventa un quadrato, il quadrato diventa lo schermo di un telefono, poi un fumetto di messaggio. Stessa posizione al centro, forma continua, 0,3-0,5 s a passaggio, senza dissolvenze del tutto.

## F8. Animazioni 3D dei video migliori (obbligatoria, almeno una)

Il video lungo dei filosofi è quello che ha funzionato di più su TikTok fra i due. Si riprendono: sala con piedistalli e oggetti 3D in luce (dall'aggancio), busti o prodotti a tutto rilievo che ruotano davanti a parole in piedi, medaglioni uniti da linee di luce che disegnano il marchio, parole in cerchio attorno a una miniatura (F2). Un soggetto grande per scena, che cambia ogni pochi secondi.

## F10. Il finale torna all'inizio: loop perfetto (obbligatoria nei video brevi)

Richiesta di chi gestisce il marchio, vale per tutte le IA: **ogni video breve (TikTok, Reel, Short) finisce esattamente come comincia**, così quando riparte da solo non si vede il punto di giunzione e chi guarda resta per un altro giro.

- **Video lunghi per YouTube: il loop non è obbligatorio.** Possono chiudere con pausa, schermo nero e invito a iscriversi.
- **Si progetta per primo.** Prima di creare le scene si sceglie il fotogramma di apertura e si scrive come il racconto ci ritorna. Non è un effetto aggiunto alla fine.
- **Immagine:** ultimo fotogramma uguale al primo: stessa inquadratura, luce, colori, posizione dei soggetti. Con Grok il fotogramma di apertura è il `last_frame_path` dell'ultima clip, se il momento è lento. Ci si arriva con un movimento (F6, F7 o F9), mai con uno stacco o una dissolvenza.
- **Movimento:** la telecamera arriva con la stessa direzione e velocità con cui riparte. Nessuna pausa ferma sul finale.
- **Voce:** l'ultima frase si aggancia alla prima, come se il discorso continuasse. Niente saluti o chiusure tipo «fine».
- **Musica e ambiente:** nessuna sfumatura a zero; l'ultimo accordo porta al primo e il volume resta simile.
- **Logo e invito:** stanno prima del ritorno. Il logo si trasforma (F9) nella scena di apertura, non è mai l'ultima immagine ferma. Deve però restare leggibile il tempo che serve.
- **Il racconto non si rompe:** se alla fine qualcosa è cambiato (auto dipinta, oggetto finito), il ritorno va motivato: un dettaglio comune ai due momenti, un ricordo, un nuovo inizio uguale al primo.

Controllo prima di consegnare: `python codice/loop.py video.mp4`, poi guardare il video ripetuto due volte di fila: `ffmpeg -stream_loop 1 -i video.mp4 -c copy due-giri.mp4`. Se si nota la giunzione, si corregge.

## F11. La telecamera crea la tensione (storie, thriller, momenti forti)

Richiesta di chi gestisce il marchio: «il tracking della telecamera è tutto, fallo perfetto per accentuare i momenti di tensione». Resta un solo percorso che gira solo a destra (F0); cambia il modo in cui si muove.

| Momento | Movimento | Valori provati |
|---|---|---|
| minaccia lontana | **vertigine**: si avanza e insieme si allarga l'obiettivo, il punto d'arrivo resta grande uguale e le pareti si allungano | distanza da 5,5 a 2,9 m, focale da 1560 a 735 in 1 s |
| oggetto che si muove da solo | avvicinamento lentissimo, orizzonte che si inclina | 0,3 m in 0,9 s, inclinazione da -4 a -7 gradi |
| un attimo prima del colpo | **immobile**, sparisce anche il tremolio della mano | 0,3-0,35 s |
| colpo | rinculo secco, l'inclinazione si ribalta, tremolio che si spegne | 0,1 s, da -7 a +6 gradi |
| entrare in un buco, uno schermo | partenza lenta, accelerazione finale | 0,8 s |
| qualcuno ci guarda | prima obiettivo che si allarga piano, poi **zoom violento** sugli occhi | 0,2 s, focale da 690 a 1750 |
| personaggio solo | telecamera bassa che scivola verso di lui nel buio, come qualcuno che si avvicina | da 0,9 a 1,3 m di altezza in 4-5 s |

Il percorso si ammorbidisce tutto insieme (0,2 s) tranne che nei colpi (0,035 s). Il tremolio della mano cresce con la paura. Scia di movimento solo dove la telecamera corre, con almeno 6-9 immagini sommate, altrimenti si vedono i doppioni. Codice: `camera()`, `tens()` e `veloce()` in `pipeline/promo/messaggi/film.py`.

## Regole di tracking

1. **Un solo percorso di telecamera** per tutto il mondo: punto guardato, distanza, giro, inclinazione. Si scrivono poche chiavi e si ammorbidisce tutto insieme (`pista()`).
2. **Un solo verso.** Se la telecamera comincia a girare in una direzione, continua in quella per tutta la scena: i gradi crescono sempre, mai avanti e indietro. Se dopo il giro serve un'altra vista, si sceglie quella che si incontra proseguendo, oppure si ruota l'oggetto d'arrivo. Controllo: la differenza dei gradi fra un fotogramma e il successivo non cambia mai segno.
3. **Mai ferma**: quando si legge, deriva lenta (1-3° o 2-4% di scala al secondo).
4. Partenza veloce, frenata lunga. Rapporto fra scatto e frenata circa 1 a 3.
5. Sfocatura di movimento solo nei tratti veloci.
6. Un movimento principale per volta; mai lo stesso due volte di fila.
7. La parola si accende quando la telecamera arriva, 0,05-0,15 s prima della voce.
8. Foto e filmati stanno nello stesso mondo come pannelli: la telecamera ci arriva davanti finché riempiono lo schermo.
9. Il colore del mondo segue il video (bianco per raccontare, blu notte e oro per lo sport); il movimento resta lo stesso.
10. Ambienti e oggetti in 3D vero: Blender (vedi sotto) o three.js, non disegni piatti.

## Parole pronunciate male

Il giudizio di un'altra IA sull'audio non basta. `codice/pronuncia.py` misura il suono: una «c» dolce ha un soffio lungo oltre i 2,5 kHz prima della vocale, una «c» dura no. Esempio: «soccier» deve dare **tre** soffi nel nome «soccier school» (s, c, s); se ne dà due, è stato detto «soccher».

## Blender

Prove in piccolo nell'ambiente cloud con il modulo `bpy` (Cycles, metà grandezza), rendering finale sul Mac con EEVEE a 1080x1920. La telecamera si esporta in JSON, così testi e foto si aggiungono in three.js con la stessa prospettiva. Codice: `codice/telecamera_blender.py`.

Che cosa ha funzionato:

- **Un solo mondo**: campo, oggetti, orologi e pannelli con le foto stanno in fila sullo stesso piano, uniti da strade di prato su cui il pallone rotola davvero. La telecamera non stacca mai.
- **Scena → pannello**: l'ultimo fotogramma di una scena piatta diventa la foto di un pannello in Blender; la telecamera si allontana e accanto entra il mondo 3D. All'arrivo si fa il contrario: ci si ferma di fronte al pannello e la foto torna viva.
- **Fotogrammi come fondo**: Blender rende senza scritte; titoli, parole d'argento, frecce a pennello, bagliore e grana si aggiungono sopra, con la stessa telecamera esportata.
- **Luci**: escludere il pavimento lucido dalle lampade (light linking), altrimenti compaiono macchie chiare; luci d'oro con forza 1,5-2,5, oltre diventano bianche.
- **Oggetti dalle foto**: un ritaglio con trasparenza si gonfia in rilievo dalla distanza dal bordo; il bordo resta un poco sollevato, così non si vedono denti.
- **Esempio completo**: campo → giro con le parole → mappa → carrellata con freccia → oggetto dopo, tutto con un unico giro di 360° distribuito in 17 secondi. Le targhe o medaglie sul piano si girano con la telecamera, così si leggono sempre.
- Ciò che passa davanti alla telecamera durante il giro (torri, insegne) si abbassa o rientra a terra in tempo.

I riferimenti servono per la tecnica: mai copiare marchi, testi o disegni altrui.
