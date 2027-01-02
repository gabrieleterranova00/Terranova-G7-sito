# Passaggio di consegne (aggiornato il 31 dicembre 2026)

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
| ChatGPT (GPT-6.3 Astra) | Codex sul Mac, `codex exec`, sandbox `workspace-write`, in una cartella dentro quella del sito | costruire grafiche e video; ha tutte le 40 skill del progetto in `~/.codex/skills` (copiate il 30/12/2026: se cambiano qui vanno ricopiate); nel compito dire quali usare |
| Grok | dal Mac | immagini e ambientazioni (chiedere ogni volta) |

Regola: uno costruisce, l'altro controlla. Claude fa regia, tempi e controllo finale.

## Prossimo video: chi fa cosa (deciso il 31/12/2026)
1. **ChatGPT costruisce tutto il video**, immagini comprese. Modello di stile: il video «ragazzi» dell'attività (`pipeline/promo/ragazzi`), per come unisce i passaggi, più F9 (animazione trasformista). Skill da leggere: `stile-video-sevenfrost` e `inquadrature-sevenfrost`; controllo con `codice/continuita.py` prima di consegnare.
2. **Grok fa le ambientazioni e le immagini realistiche** (il proprietario le giudica le più credibili; esempio gradito: il video «che animale sei» con gli animali fotorealistici). ChatGPT le monta.
3. **Claude fa solo i ritocchi finali e il doppiaggio** (`pipeline/promo/voce-fissa.py`), con correzioni brevi, senza rifare il montaggio.

- **Provato il 31/12/2026:** ChatGPT (Codex sul Mac) riceve davvero l'audio dei video e lo può giudicare; genera anche voce ed effetti con «OpenAI Sound», incluso nell'abbonamento con limiti d'uso. Il suo giudizio va confrontato con le misure.
- **Video «A che tentativo sei?»:** sul Mac in `idee-video/montaggio/`, ultima versione `a-che-tentativo-sei-v6.mp4` (55,5 s, sorgenti in `sorgenti-v6/`; v5 giudicata «perfetta», la v6 aggiunge i contorni LED ai riquadri e alla sagoma delle case). Voce e istruzioni in `pipeline/promo/tentativi/`. In attesa del parere del proprietario, non pubblicato.
- **Video lunghi per YouTube: skill `cinematic-film`** (Moh4696/cinematic-skill, licenza MIT, letta prima di installarla). Documentari narrati fatti di codice, una sola telecamera su un unico mondo di foto, documenti, mappe e numeri. Serve `skia-python` (su Linux anche `libgl1 libegl1`). Le nostre regole (F0-F9) valgono comunque; per la voce usare Gemini.
- **Cartone SEVENFROST «Finiscila»:** lavori sul Mac in `cartone-lupo/`, voci e istruzioni in `pipeline/promo/cartone-lupo/`. Metodo che funziona: Grok fa le schede dei personaggi, poi i fotogrammi chiave, poi `GenerateVideo` con primo e ultimo fotogramma (ogni scena finisce dove comincia la seguente, niente stacchi); voci Gemini, una per personaggio; montaggio e trasformazione nel logo vero a ChatGPT.
  - Versione da giudicare: `montaggio/finiscila-v4.mp4` (52,8 s), sorgenti in `sorgenti-v4`, fotogrammi in `chiave3/e*.jpg`, clip in `scene3/` (w1-w5, w6b, w7). Richieste del proprietario: auto a grandezza vera (esce dal bordo, cofano alla vita del bambino), incidente chiaramente accidentale, padre e proprietario sempre in scena. Lezione: fissare prima UNA immagine base con le proporzioni giuste e derivare da quella tutte le altre; niente fasce scure per far posto ai titoli.
- **Portare un video dal Mac alla chat:** sul Mac copia leggera con ffmpeg (1080x1920, circa 17 MB, `-crf 26 -maxrate 2600k`), poi Higgsfield `media_upload` solo come trasporto (nessun credito): `curl -X PUT` dal Mac con le intestazioni `Content-Type: video/mp4` e `If-None-Match: *`, deve rispondere 200. Dal cloud si scarica dal campo `url`, si confronta lo sha256 e si manda con SendUserFile. Il link resta raggiungibile da chi lo ha: mai per materiale riservato. iCloud del Mac non arriva al telefono del proprietario.
- Il proprietario vende t-shirt, non felpe. Vuole una voce da racconto, senza pause lunghe, e transizioni che trasformano la scena: mai pannelli che scorrono come diapositive.

## Consumo del piano Claude
Il proprietario dice la percentuale settimanale. Fino al 70% lavoro normale; 70-90% Grok immagini, ChatGPT costruisce, Claude solo richieste brevi e controllo finale; oltre il 90% nessun lavoro nuovo, preparare solo le istruzioni da dare direttamente a ChatGPT o Grok.

## Che cosa piace

- **Sistema per gli Short (2 gennaio 2027):** seguire `.claude/skills/stile-video-sevenfrost/sistema-shorts.md` e annotare qui i risultati. Partenza: serie «12 messaggi» ep. 1 a 1.500 visualizzazioni, ep. 2 a 626; video sul ghiaccio 38.
- Stile di riferimento: video «ragazzi» v5. Il video lungo dei filosofi ha reso più di quello corto.
- Camera fluida in un solo verso, carrellata con freccia e frase, mappa dall'alto tratteggiata, panoramica da un soggetto frontale, allontanamento sul concetto, forme che si trasformano, 3D.
- **Racconto unito, senza stacchi**: un filo lega i concetti, la telecamera si allarga per l'insieme e si stringe per il focus (F0). Poco 3D: solo aggancio e chiusura; in mezzo mondo bianco con foto realistiche.
- Nei primi 3 secondi una domanda o un dato, soggetto grande; invito finale preciso.

## In sospeso
- Prossimo video: usare l'animazione trasformista (F9 di `inquadrature-sevenfrost`), anche se lo costruisce ChatGPT.
- Video di presentazione per un cliente (dicembre 2026): terza versione giudicata «perfetta» salvo ritocchi; quarta con i ritocchi consegnata, manca l'ultimo sì. La regola sul filo aggiunta a `inquadrature-sevenfrost` va ancora ricopiata in `~/.codex/skills` sul Mac. Il materiale del cliente non va nel repository, che è pubblico.
- Confronto fra il video di presentazione sportiva v6 e la versione rifatta da ChatGPT: manca il giudizio del proprietario.
- Prova alla cieca Grok contro ChatGPT su una sola immagine: proposta, manca il sì.
- Promemoria quotidiano delle idee: spento su richiesta.
- Sito: pubblicazioni ferme fino al 5 gennaio 2027, poi una sola richiesta di unione, solo se chiesta.

### Finiscila, prova "stile film" (1 gennaio 2027)
- Gabriele: v4 "troppo IA", anche nelle animazioni e nella successione degli eventi. Prova di 15 s sul Mac: `cartone-lupo/film/prova-film.mp4` (xA fino al fotogramma 80, poi yA, poi t3). In attesa del suo giudizio prima di rifare il resto.
- Cosa ha funzionato con Grok: movimento libero SENZA ultimo fotogramma per le azioni; la clip dopo parte dall'ultimo fotogramma vero di quella prima; ultimo fotogramma imposto solo per i momenti lenti; una reazione alla volta; sfondo sfocato. Con l'ultimo fotogramma imposto nelle azioni l'auto si sdoppia o la vernice torna indietro.
- L'auto va descritta in positivo ("one uninterrupted plain glossy white surface"): altrimenti Grok ci mette uno stemma simile a marchi veri.
- Skill installate in Grok sul Mac (`~/.grok/skills`), lette e controllate prima: `video` (smixs/visual-skills, commit df65a20, CC BY 4.0) e `animation-principles` (dylantarre/animation-principles, commit 4f0f15b, MIT). Copiati solo i testi e un esempio HTML, nessuno script.
- **v5 completa in stile film** (stile approvato da Gabriele, video da giudicare): sul Mac `cartone-lupo/montaggio/finiscila-v5.mp4`, 70,4 s, 24 fps, 0 stacchi. Sorgenti in `montaggio/sorgenti-v5`: `piano.py` (clip, velocità, voci), `video.py`, `logo.py si`, `suono.py`, `esporta.sh`. Clip in `cartone-lupo/film`: xA, yA, t3, m1-m4, m5b, n1-n5. Il contatore dell'asta e il titolo iniziale sono stati tolti: le cifre le dicono i personaggi.
- `cinematic-film` (documentari) è installata sia qui sia in Codex sul Mac.
- **Skill `watch`** (1 gennaio 2027; bradautomates/claude-video, commit 03ceb42, MIT, controllata prima di installarla): guarda un video con fotogrammi e tempi. Copiata solo la skill, senza plugin né hook. Per i file nostri usare `--engine local --no-whisper`: resta tutto sulla macchina. Per i link serve `pip install "yt-dlp[default]"`. Mai usare i cookie del browser.
- **Strumenti in `.mcp.json`** (1 gennaio 2027): Playwright (Microsoft), Chrome DevTools (Google, statistiche spente) e Firecrawl (risponde, ma il limite giornaliero senza account risulta esaurito: serve una chiave). Versioni bloccate, percorsi adatti alle sessioni cloud e non al Mac, dove Chrome non c'è. Si attivano nelle sessioni nuove. Perplexity non è collegato: serve una chiave API. **Mai scrivere chiavi in `.mcp.json`: il repository è pubblico.**
- **Finiscila v6** (bocche e ritmo corretti su richiesta di Gabriele): sul Mac `cartone-lupo/montaggio/finiscila-v6.mp4`, 63,7 s. Sorgenti in `montaggio/sorgenti-v6`, scene parlate `film/p1-p7.mp4`, regole in `regole-p.txt`.
- **Regola per i personaggi che parlano con Grok:** mettere nel prompt la battuta italiana esatta e "precise lip sync", primo e ultimo fotogramma a bocca chiusa (mai un ultimo fotogramma che urla: la bocca resta bloccata aperta). L'accento di Grok è straniero: si tengono le nostre voci e `labiale.py` adatta le labbra alla voce.
- **OmniRoute non installato** (1 gennaio 2027): falla critica nota fino alla 3.8.50, usa cookie degli account e imita un browser; rischio di blocco degli abbonamenti.
- Blender 5.2.6 è sul Mac, usabile anche da Codex.
- **Regola fissa F10, loop** (1 gennaio 2027, richiesta di Gabriele per tutte le IA): ogni video breve finisce esattamente come comincia; nei video lunghi per YouTube non è obbligatorio. Scritta in `CLAUDE.md`, nelle due skill dei video, in `~/.codex/AGENTS.md` e nelle skill di Codex e Grok sul Mac, in `cartone-lupo/AGENTS.md`. Controllo: `codice/loop.py`. «Finiscila» v6 è precedente alla regola e non la rispetta: finisce sul logo.
- **Documentario YouTube sull'isola Ferdinandea, tutto in inglese** (avviato il 1 gennaio 2027): sul Mac in `ferdinandea/`. Lo costruisce ChatGPT (`gpt-6.3-astra`) con la skill `cinematic-film`; copione in `SCRIPT-EN.md`, incarico in `BRIEF-1.md`, avanzamento in `PROGRESS.md`, resoconto in `REPORT.md`. Primo giro con voce provvisoria e bozza del capitolo 1; poi voce definitiva con Gemini in inglese, controllo e montaggio intero. Formato 16:9, niente logo SEVENFROST, finale con pausa e schermo nero (niente loop).
- Ferdinandea, primo giro finito (1 gennaio 2027, ore 4:10): copione e scene di tutti i 7 capitoli (7:59, voce provvisoria), bozza del capitolo 1, finale di prova e miniatura in `ferdinandea/film/out` sul Mac. Da decidere con Gabriele: più movimento dentro le immagini, scene più varie, isola disegnata meglio. Poi voce Gemini in inglese, musica, video intero. Procedura per cambiare voce in fondo a `REPORT.md`.
- **Ferdinandea, secondo giro avviato** (1 gennaio 2027, ore 4:45 circa): Gabriele vuole il film intero (almeno 6 minuti), stile coinvolgente, sottotitoli impressi, voce migliore. 19 scene animate da Grok in `film/clips`, voce definitiva in `final-voice` (Gemini, voce Charon), incarico `BRIEF-2.md`, registro `codex-3.log`, resoconto atteso `REPORT-2.md`, consegna `film/out/preview.mp4` e `ferdinandea-full.mp4`.
- **Voce Gemini gratuita:** 10 registrazioni al giorno per ogni modello vocale. `gemini-3.1-flash-tts-preview` capisce le indicazioni fra parentesi quadre ma a volte rifiuta un testo per un filtro; `gemini-3.8-flash-lite-tts` le legge ad alta voce, quindi va usato senza indicazioni. Trascrivere sempre ogni ripresa prima di montarla.
- **Ferdinandea, film intero consegnato** (1 gennaio 2027): 8:57, sul Mac `ferdinandea/film/out/ferdinandea-full.mp4` (1080p con sottotitoli), `ferdinandea-clean.mp4` (senza), `captions.srt`, `thumbnail.png`. In attesa del giudizio di Gabriele. Difetti noti: alcune scene tornano più volte.
- **Ferdinandea, terzo giro avviato** (1 gennaio 2027, ore 12 circa): meno scene ripetute, 12 scene nuove di Grok (`m01`–`m12`), lapide in 12 pezzi esatti. `work/chain3.sh` sul Mac aspetta Grok e poi avvia ChatGPT con `BRIEF-3.md`; registri `chain3.log` e `codex-4.log`, consegna `film/out/preview-v2.mp4` e `ferdinandea-v2-full.mp4`, resoconto `REPORT-3.md`.
- **Ferdinandea, versione 2 consegnata** (1 gennaio 2027): `film/out/ferdinandea-v2-full.mp4` (1080p con sottotitoli), `ferdinandea-v2-clean.mp4`, `preview-v2.mp4`, `captions.srt`. Scene ripetute dimezzate, lapide in 12 pezzi. In attesa del giudizio di Gabriele.
- Gabriele ha attivato **Gemini Plus** (abbonamento dell'app); la chiave API usata qui per le voci è un servizio separato, quote da verificare.

## "La scatola" (corto animato verticale, 45 s, in loop) – 1 gennaio 2027

- Versione 1 consegnata in chat. Scene fatte da Grok, montaggio, voci e suoni fatti da Claude.
- Metodo che ha funzionato: prima le immagini chiave approvate (stesso personaggio in tutte), poi ogni scena va **dall'immagine N all'immagine N+1** (`image_path` + `last_frame_path`, 720p). L'ultima scena finisce sulla prima immagine: giunzioni e loop vengono da soli.
- Nel montaggio: via il fotogramma doppio, colore raccordato in 16 fotogrammi, velocità 1,25, uscita a 30 fotogrammi al secondo.
- Sul Mac: cartella `scatola/` (incarichi, immagini in `key/`, scene in `clips/`), non nel repository.
- Possibile aggiunta: logo SEVENFROST vero sulla t-shirt, da mettere dopo e non con l'IA.

## "La nave nel ghiaccio" (Shackleton, video breve da 45 s, in loop) – avviato il 1 gennaio 2027

- Sul Mac in `nave-ghiaccio/` (non nel repository): incarico in `BRIEF-1.md`, voce della v1 `voce.wav` (Gemini, voce Charon, 44,6 s), immagini di Grok in `grok/key` e livelli in `grok/img`. `work/chain.sh` aspetta Grok e poi avvia ChatGPT; registri `chain.log` e `codex-1.log`, risposta `risposta-1.md`, video atteso `out/nave-v1.mp4`.
- **Ruoli ribaditi dal proprietario:** Grok solo ambientazioni e immagini realistiche, ChatGPT anima e monta tutto il video con le skill. Non far animare le scene a Grok senza chiedere.
- Fatti controllati sulle fonti: 28 uomini della nave tutti salvi, barca di circa 7 m, circa 1.300 km, 17 giorni, 36 ore a piedi in tre, quarto tentativo riuscito. "Nessuno" vale solo per i 28 della nave.
- **Storia rifatta da capo su richiesta del proprietario** (`BRIEF-3.md`): telecronaca in diretta (voce Gemini Puck, testo definitivo con 22 che aspettano e 6 che cercano aiuto), ritorno in Cile, finale in sospeso "Commenta FROST per la parte 2". Legame con il marchio: branco = SEVENFROST (28 punti d'oro che incidono il lupo vero).
- **Versione finale: `out/nave-v3.mp4`** (55,8 s, in loop, 0 stacchi, -14,1 LUFS), senza voce in `out/nave-v3-senza-voce.mp4`. ChatGPT ha finito il limite a metà, il montaggio lo ha chiuso Claude. Per rifarla: `work/py work/sound4.py` e `work/py work/render4.py 0 1674 work/picture-v3.mp4` (45 secondi), scene e testi in `work/film4.py`.
- Le transizioni di ghiaccio che si spacca, inventate da ChatGPT, piacciono al proprietario **per questa storia**. Per i video brevi non si usa `cinematic-film`. Il doppiaggio lo fa Claude.
- Licenza narrativa: che la guerra non fosse finita Shackleton lo seppe alla stazione baleniera, prima del salvataggio; nel video si scopre alla fine. Sulla nave del ritorno erano in 25, gli altri 3 già in salvo. Non scrivere "28 sulla stessa nave".
- Possibile parte 2: il ritorno in Europa in guerra. Nomi e fatti ancora da verificare.

## "Il Re del Ghiaccio" (Frederic Tudor, video breve da 59 s, in loop) – consegnato il 1 gennaio 2027

- Montato da Claude al posto di ChatGPT, su richiesta. Immagini realistiche di Grok, voce Gemini «Puck». Consegnato in chat; sul Mac `re-del-ghiaccio/out/re-v3.mp4` e `re-v3-senza-voce.mp4` (cartella non nel repository).
- Idea che regge tutto: il blocco di ghiaccio resta fermo al centro e il mondo gli cresce intorno; la lastra con il lupo ritorna il blocco della prima scena (loop).
- Codice riutilizzabile in `re-del-ghiaccio/work/`: `su.py` (ingrandisce le immagini di Grok da 720 a 2160 punti), `depth.py` (profondità, per dare movimento vero alle foto), `scena.py` (telecamera in profondità, neve, gocce, passaggio di ghiaccio), `film.py` (scene, mappa con coste vere, scritte), `tempi.py` (unico posto dei tempi), `render.py` (circa 1 minuto), `suono.py`.
- Musica: loop di GarageBand «Rise Up», già sul Mac; 5 giri portati a 59 s esatti. L'inizio battuta è spostato di 1,6 s, così la giunzione non si sente.
- Fatti storici controllati solo su riassunti di ricerca; cifre di perdite e tonnellate lasciate fuori perché le fonti non concordano.

## Serie "12 messaggi dal futuro" (cartone thriller con stickman, 12 episodi per Shorts e TikTok) – avviata il 1 gennaio 2027

- Scelta dal proprietario come progetto principale, insieme ai contenuti promozionali SEVENFROST. Si pubblicano i primi episodi e si guarda come vanno.
- **Il finale e gli indizi NON si scrivono qui**: l'archivio è pubblico. Sono nella chat di Claude; se servono, si chiedono al proprietario.
- Personaggi fissi: Luca (28 anni, maglietta azzurra, narratore), Giulia (sorella, giallo), Otto (cane anziano, collare rosso), Aldo (vicino sui 50 anni, barba e occhiali, sempre con il telefono in mano).
- Episodio 1, la porta, seconda versione (66,9 s in loop): si apre con il messaggio che ARRIVA da un contatto con lo stesso nome e numero, così non sembra un promemoria. Fatto tutto in codice Python nel contenitore cloud, senza Mac né Grok. Codice in `pipeline/promo/messaggi/`: `mondo.py` (casa 3D con luci calcolate, da eseguire per primo), `persone.py` (personaggi), `film.py` (telecamera e scene), `sopra.py` (telefono, freccia, mappa, sottotitoli), `suono.py`, `rendi.py i n` (una parte su n). Servono Montserrat 900 e 700 come `m900.ttf` e `m700.ttf` e le riprese vocali, che non sono nell'archivio.
- Voce, effetti e musica di Claude sono provvisori: il proprietario vuole farli con il suo Gemini Plus dal telefono (`testo-per-gemini.txt`); poi si montano sul video.
- **Chiusura fissa degli episodi (idea del proprietario):** il personaggio chiede a chi guarda che cosa fare, due riquadri solo scritti e mai doppiati (mi piace per una scelta, commento per l'altra), poi arriva un altro messaggio, colpo di scena e «PARTE 2 nel mio profilo». La domanda va prima dello spavento. L'episodio dopo va pubblicato subito e deve rispondere nei primi secondi.
- **Episodio 2, il pianerottolo (51,8 s in loop, 2 gennaio 2027)**, trama scelta dal proprietario: Luca esce con Otto, la porta sbatte, dentro Giulia grida aiuto e lui la prende a pugni. Finale richiesto: scritta «METTI MI PIACE per la PARTE 3», solo scritta, poi lo spioncino riporta al primo fotogramma. Codice in `pipeline/promo/messaggi/ep2/` (prima `mondo.py`, poi `tempi.py`, `suono.py`, `rendi.py`, `unisci.sh`; `q.py` fa un foglio di fotogrammi di prova). Novità: porta d'ingresso che si apre davvero, pianerottolo dai due lati, balcone di Aldo visto attraverso il vetro con parallasse.
- Musica dell'episodio 2: brano fatto dal proprietario con «Crea musica» dell'app Gemini, tagliato da `suono.py` sui momenti (`pezzo(inizio nel brano, inizio nel video, durata, attacco, coda, volume)`), poi `finale.sh`. La chat di Gemini fa la musica ma non voci né effetti: quelli restano a noi.
- **Episodio 3, la foto (v4, 59,3 s in loop, 2 gennaio 2027)**: riparte dal finale dell'episodio 2 (Luca batte i pugni e urla, scritta «Mia sorella è chiusa in casa con qualcuno»), così capisce anche chi arriva adesso. La casa è vuota, nell'angolo del salone c'è una foto di Aldo sul divano di Luca con Otto in braccio. **Chi l'ha scattata non si anticipa mai**, né nel video né in titolo, descrizione, commenti o appunti (richiesta del proprietario): si vedono solo un'ombra negli occhiali, due piedi sotto la tenda e un occhio nel buio; si scopre nell'episodio 4, che parte dalla tenda che si apre. Finale a scelta, solo scritto: «Scopro chi è: mi piace» / «Scappo: commenta»; poi l'occhio diventa lo spioncino e il video ricomincia. Codice in `pipeline/promo/messaggi/ep3/`: `tempi.py` (ZA = durata dell'apertura), `film.py`, `suono.py`, `rendi.py`, `finale.sh`, `unisci.sh`. Stesse voci (Puck e Leda) e stessa musica del proprietario. Audio: la compressione AAC normale creava picchi a +1,4 dB, le opzioni in `finale.sh` li evitano.
- **Versione inglese della serie (2 gennaio 2027, richiesta dal proprietario)**: episodi 1, 2 e 3 rifatti con le stesse immagini, stesse voci Gemini (Puck e Leda) in inglese americano, e messaggi, sottotitoli, mappa, calendario, orari (10:14 PM) e riquadri tutti in inglese. Consigliato un canale separato. Codice in `pipeline/promo/messaggi/en/`: `traduci.py` ricava le tre versioni dagli originali, `tempiN.py` aggancia ogni frase inglese al momento italiano, `monta.py` mette la voce e fa i sottotitoli, `tutto.sh` rende e monta. Attenzione: a volte la voce legge ad alta voce l'indicazione fra parentesi, quella parte va tagliata. In inglese non usare «he/she» per chi sta nascosto in casa: «They're still in the house».
- Voci sussurrate: Gemini a volte le impasta. Si trascrive ogni battuta da sola; se non torna si rifà con l'indicazione «hushed but clearly articulated» e la si adatta allo stesso tempo, così non si rifanno le immagini.
- Trama completa della serie: non si scrive qui, perché l'archivio è pubblico.
- **Le voci devono restare le stesse in tutti gli episodi** (richiesta del proprietario): Luca = Gemini «Puck», Giulia = Gemini «Leda». Un altro modello o un'indicazione diversa cambia il timbro: confrontare il tono prima di usare una ripresa. Il limite gratuito è di 10 riprese al giorno per modello.
- Attenzione alle parole sussurrate: «bussa» si sentiva «puzza». Ogni battuta si riascolta da sola, non solo dentro il testo intero.
- Regola ribadita: **il tracking della telecamera è tutto** e deve accentuare la tensione (F11 nelle inquadrature).

## «12 messaggi» in inglese e prova in Blender (2 gennaio 2027)
- Versioni valide: `12-messages-episode-1-EN-v2` (comincia con i pugni alla porta), `12-messages-episode-2-EN-v3` (40,4 s, mappa e guinzaglio più veloci), `12-messages-episode-3-EN`. Codice in `pipeline/promo/messaggi/en/`: `apertura.py`, poi `apertura1.py` per l'1 e `ritmo2.py` per il 2.
- Prova in Blender in `pipeline/promo/messaggi/blender/` (modulo `bpy` 5.3.1, Python 3.13, Cycles su processore): pianerottolo, corridoio, Luca con jeans e scarpe rosse, Otto. Scelta ancora da fare: serie inglese in Blender oppure no. Un episodio intero conviene renderizzarlo sul Mac.

**Strada scelta la sera del 2 gennaio 2027: figurine 3D nel programma dei cartoni.** Il calcolo completo in Blender è sospeso (il Mac non è disponibile, qui servirebbero 5 ore). Blender calcola una volta sola ogni posa dei personaggi su fondo trasparente (`figurine.py`, circa 10 secondi l'una), `figure.py` le disegna nel mondo al posto dei disegni piatti e `motore.py` invecchia muri e soffitti. Codice in `pipeline/promo/messaggi/figurine/`. Mandate 3 immagini di confronto, in attesa del via libera per i tre episodi inglesi.

**Episodio 1 inglese tutto in Blender (sospeso, 2 gennaio 2027).** Codice in `pipeline/promo/messaggi/blender/ep1/`. Stile scelto: personaggi in 3D tipo film d'animazione (riferimento mandato dall'utente), ambiente scuro e vecchio. Luca ridisegnato su richiesta (capelli a ciocche, t-shirt con taschino, jeans, orologio).
- Si calcola sul Mac, cartella `cartone-blender/` (non in git): `prova.sh tempi` fa un foglio di prova in piccolo, `tutto.sh` rende i 1931 fotogrammi in `tutto/` con EEVEE (circa 1,4 s l'uno, riprende da dove si ferma).
- `componi.py parte quante` mette sopra telefono, scritte, spioncino e grana e scrive `parti/pNN.mp4`; l'audio pronto è `audio.m4a`.
- Python con numpy, skia e ffmpeg: `cartone-blender/ambiente/`. Controlli: `continuita.py` e `loop.py`.
- Trucco da ricordare: in Blender il pelo si allunga di 4 volte se i fattori di velocità non sono scalati con la lunghezza.
