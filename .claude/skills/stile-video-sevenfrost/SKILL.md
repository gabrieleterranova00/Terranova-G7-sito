---
name: stile-video-sevenfrost
description: Inquadrature, effetti e regole di stile approvati per i video SEVENFROST (TikTok, promo, storie, prodotto, sito 3D). Leggila prima di progettare o modificare qualunque video, animazione o galleria.
---

# Stile video SEVENFROST

Questo è il gusto già scelto da chi gestisce il marchio, ricavato dai video di riferimento che ha mandato e dai suoi giudizi. **Non chiedere di rimandare i riferimenti**: sono descritti qui. Se arriva un riferimento nuovo, guardalo fotogramma per fotogramma e aggiungi una scheda a questo file.

Come si usa: scegli 5-8 schede adatte alla storia, assegna a ogni frase un'inquadratura, non ripetere la stessa mossa come effetto principale due volte di fila. Il codice indicato sta in `pipeline/promo/` del repository (o in `codice/`, se la skill è stata installata dal pacchetto). Per altre idee: skill `video-shotcraft`.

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

## 3. Numeri e scritte

- **Numeri di luce** (al posto dell'ago): due scie azzurre corrono lungo il bordo e si incontrano, dentro c'è un vetro che si alza dal foglio, poi un'onda blu lo riempie in diagonale e ci passa sopra una luce. `luce:[inizio,durata]`, circa 1 s.
- **Numero lungo che si srotola**: gli zeri si aprono uno dietro l'altro come una striscia mentre la telecamera li percorre; poi ci si allontana e si legge intero per almeno mezzo secondo. `apri:(i)=>ritardo`.
- **Numero gigante dietro l'oggetto**: spunta da dietro mentre la telecamera si allontana.
- **Lettere che si compongono**: arrivano piccole e distanziate, crescono e si stringono. `modo:"scorri"`, 0,03 s fra una lettera e l'altra.
- **Evidenziatore**: una striscia azzurra passa sotto la parola chiave da sinistra a destra in 0,4 s. `#evidenzia`.
- **Scritta tagliata**: riga che cancella la parola vecchia, poi compare la nuova.
- **3D vero**: Montserrat 900, blu notte `#0a1c3e` con fianchi azzurri `#4aa9e6`, ombra sul foglio; corsivo per la parola forte. Crimson Text solo nella galleria. Testi grandi, leggibili da telefono.
- **Grafico**: linea e colonne insieme, l'ultima d'oro.

## 4. Luce e ambienti

- Mondo bianco `#fcfcfa` con ombre morbide per raccontare; galleria di neve e vetro per i capi; marmo nero e linee d'oro per lo sport.
- Un capo spento che si accende: prima il bordo, poi il segno, poi lo schermo dietro. Mai tremolii.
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

- Mai nomi o loghi di marchi altrui; mai prezzi, misure o materiali non confermati; mai il nome di chi parla.
- Niente lampeggi ripetuti a tutto schermo.
- Se si vede la galleria, la scritta «Created with Grok» resta leggibile. Su TikTok va attivata l'etichetta dei contenuti IA.
- Prima di consegnare: guardare i fotogrammi veri, soprattutto nei passaggi veloci.
- Per una modifica piccola non rifare tutto: `hyperframes render --start A --end B` sui soli secondi cambiati, poi unire.
- I riferimenti servono per la tecnica: non copiare un filmato altrui inquadratura per inquadratura.
