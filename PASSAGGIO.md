# Passaggio di consegne (aggiornato il 2 gennaio 2027)

Da leggere all'inizio di ogni chat nuova, insieme a `CLAUDE.md`. L'archivio è pubblico: qui non vanno nomi di persone, clienti, contatti, chiavi o percorsi del computer.

## Come si lavora
- Italiano, risposte brevi. Chi gestisce il marchio è perfezionista: controllare a vista prima di dire che è fatto.
- Prima di un lavoro grosso dire quali skill servono. Per i video leggere `inquadrature-sevenfrost` e `stile-video-sevenfrost`.
- Spese e generazioni: dire il costo, aspettare il sì, una alla volta. Vale per ogni servizio.
- Niente si pubblica e `main` non si unisce senza richiesta esplicita. TikTok solo in bozza.
- Mai il nome di chi gestisce il marchio, mai marchi altrui nei video (eccezione: le IA), mai prezzi, misure o materiali inventati.
- I pareri di altre IA si riportano in chat e si applicano solo dopo il consenso.
- «Created with Grok» va nella descrizione, la mette il proprietario; ricordarlo, con l'etichetta IA di TikTok.

## Le altre IA
| IA | Come si raggiunge | Per che cosa |
|---|---|---|
| Gemini | API gratuita dal cloud | secondo parere su audio e movimento; solo materiale del marchio |
| ChatGPT (GPT-6.3 Astra) | Codex sul Mac, `codex exec`, sandbox `workspace-write`, in una cartella dentro quella del sito | costruire grafiche e video; ha già le due skill video in `~/.codex/skills` |
| Grok | dal Mac | immagini e ambientazioni (chiedere ogni volta) |

Regola: uno costruisce, l'altro controlla. Claude fa regia, tempi e controllo finale.

## Consumo del piano Claude
Il proprietario dice la percentuale settimanale. Fino al 70% lavoro normale; 70-90% Grok immagini, ChatGPT costruisce, Claude solo richieste brevi e controllo finale; oltre il 90% nessun lavoro nuovo, preparare solo le istruzioni da dare direttamente a ChatGPT o Grok.

## Che cosa piace
- Stile di riferimento: video «ragazzi» v5. Il video lungo dei filosofi ha reso più di quello corto.
- Camera fluida in un solo verso, carrellata con freccia e frase, mappa dall'alto tratteggiata, panoramica da un soggetto frontale, allontanamento sul concetto, forme che si trasformano, 3D.
- Nei primi 3 secondi una domanda o un dato, soggetto grande; invito finale preciso.

## Sito rifatto (ramo `claude/schermata-nuova`, non ancora online)
- La home si apre con l'entrata del G7, poi la galleria 3D (`#galleria`), poi la collezione. Senza 3D, con «riduci movimento» o risparmio dati restano le vecchie scene.
- Galleria: sorgente in `pipeline/galleria/sito`, si prepara con `ESBUILD=... node scripts/galleria.mjs` (esce in `public/assets/galleria`). L'unione con la pagina è in `public/assets/js/galleria.js`.
- «Avvisami» nella galleria ferma la camera sul capo, lo solleva e apre il modulo. Il volo è in `mostra.js`, il limite di attesa in `site.js`. Se cambia l'ingombro di `.scheda-sotto` in `site.css`, aggiornare anche `misureVolo()`.
- Il volo non ha pose fissate: sono molle senza rimbalzo (`MASSE`, `TEMPO` in `mostra.js`). Giro e pieghe nascono dalla velocità. Dietro al capo la sala viene ridisegnata in piccolo e sfocata (`sala2`), così resta animata.
- Schermi della galleria: niente cornici. Ogni schermo ha la sua striscia led (`led` in `PEZZI`). I movimenti degli sfondi sono in `anima()` e `corrente()`, uno per luogo.
- Nella scelta finale la luce segue la sagoma del capo (`contorni`), non un riquadro.
- Schede dei capi: modello in `site.js`, stile in `collezione.css`. Dopo ogni modifica al modello o al catalogo: `node scripts/collezione.mjs`.
- Capi ritagliati `pipeline/capi/ritaglia.py`, stampe `stampa.py`, G7 ricamato `ricamo_g7.cjs` + `ricamo_g7.py`. La Linea dietro è tutta nera.
- T-shirt Doppia Linea: `pipeline/capi/doppia_linea.py` su due foto di maglia vuota fatte da ChatGPT (vestibilità asciutta, righe sull'orlo della manica).
- Catalogo salvato: migrazione alla versione 7.
- Sfondi delle schede in `public/assets/img/ambienti` (fatti da ChatGPT); quale capo usa quale sfondo lo decide `ambiente()` in `site.js`.
- Il volo del capo va giudicato con la grafica vera: nel contenitore il browser senza scheda grafica copre di nero un pezzo della tela sul formato telefono.

## In sospeso
- Sito rifatto, da fare: filmato di anteprima, prova su Safari e su un telefono vero, giudizio esterno da riferire prima di applicarlo. Da chiedere: le altre T-shirt eleganti vanno rese asciutte come la Doppia Linea?
- Sul Mac restano cartelle di lavoro da cancellare quando non servono più: `prova-sito/`, `prova-chatgpt/`, `confronto-filosofi/`.
- Confronto fra il video di presentazione sportiva v6 e la versione rifatta da ChatGPT: manca il giudizio del proprietario.
- Prova alla cieca Grok contro ChatGPT su una sola immagine: proposta, manca il sì.
- Promemoria quotidiano delle idee: spento su richiesta.
- Sito: pubblicazioni ferme fino al 5 gennaio 2027, poi una sola richiesta di unione, solo se chiesta.
