---
name: inquadrature-sevenfrost
description: Inquadrature e movimenti di telecamera obbligatori per QUALUNQUE video (SEVENFROST, clienti, presentazioni, TikTok, spiegazioni). Leggila sempre prima di progettare, montare o correggere un video, insieme a stile-video-sevenfrost. Contiene i quattro movimenti firma con i tempi misurati, le regole di tracking e il codice pronto (three.js e Blender).
---

# Inquadrature firma

Chi gestisce il marchio lo ha detto più volte: **lo stile si basa soprattutto su queste inquadrature e sul tracking della telecamera.** Non vanno richieste di nuovo e non serve rivedere i riferimenti: i movimenti sono stati misurati fotogramma per fotogramma e sono descritti qui.

**Regola:** ogni video ne usa almeno tre su quattro. Ogni cambio di argomento passa da uno di questi movimenti. Se una scena entra con una dissolvenza o uno stacco qualsiasi, è da rifare.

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

## F3. Carrellata laterale in prospettiva

Un solo mondo. La telecamera scivola verso destra e si gira: **ciò che resta indietro si vede sempre più di taglio ed esce a sinistra**, a destra c'è spazio vuoto dove arriva la cosa dopo. Una **freccia a pennello** si disegna in 0,35 s nel vuoto e «respira» (ridisegnata con piccole differenze ogni 0,35 s). Accanto si compone la frase, riga per riga: lettere piccole e distanziate che crescono e si stringono, 0,17 s fra una riga e l'altra.

Durata 2,6 s, partenza e arrivo morbidi, velocità quasi costante al centro; nessuno stacco. Codice: `carrello()`.

## F4. Mappa con zone tratteggiate

Si torna a vedere il luogo intero dall'alto (circa 55-65°), con l'insegna in fondo. Le zone si accendono una alla volta: contorno tratteggiato colorato che si disegna, nome in prospettiva **appoggiato sul piano**. La telecamera arretra piano per tutto il tempo.

## Regole di tracking

1. **Un solo percorso di telecamera** per tutto il mondo: punto guardato, distanza, giro, inclinazione. Si scrivono poche chiavi e si ammorbidisce tutto insieme (`pista()`).
2. **Mai ferma**: quando si legge, deriva lenta (1-3° o 2-4% di scala al secondo).
3. Partenza veloce, frenata lunga. Rapporto fra scatto e frenata circa 1 a 3.
4. Sfocatura di movimento solo nei tratti veloci.
5. Un movimento principale per volta; mai lo stesso due volte di fila.
6. La parola si accende quando la telecamera arriva, 0,05-0,15 s prima della voce.
7. Foto e filmati stanno nello stesso mondo come pannelli: la telecamera ci arriva davanti finché riempiono lo schermo.
8. Il colore del mondo segue il video (bianco per raccontare, blu notte e oro per lo sport); il movimento resta lo stesso.
9. Ambienti e oggetti in 3D vero: Blender (vedi sotto) o three.js, non disegni piatti.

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
- Ciò che passa davanti alla telecamera durante il giro (torri, insegne) si abbassa o rientra a terra in tempo.

I riferimenti servono per la tecnica: mai copiare marchi, testi o disegni altrui.
