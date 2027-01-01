# Note per chi lavora su questo progetto

- Si risponde in italiano.
- **Ogni volta che si progetta, si monta o si corregge un video** (SEVENFROST o cliente), prima si leggono le skill `inquadrature-sevenfrost` e `stile-video-sevenfrost`. Lo stile si basa soprattutto su quelle inquadrature e sul tracking della telecamera: non vanno richieste di nuovo.
- **Regola numero uno dei video: un solo racconto, senza stacchi** (F0 di `inquadrature-sevenfrost`). Un solo mondo, un filo che lega i concetti, la telecamera che si allontana, si avvicina o gira a destra. Mai cambi rapidi di immagini. Si controlla con `codice/continuita.py` prima di consegnare, anche se il video lo ha fatto un'altra IA.
- **In ogni video ci sono sempre F3 e F4** di `inquadrature-sevenfrost`: carrellata laterale con freccia a pennello e frase che si compone nel vuoto, e mappa dall'alto con zone tratteggiate. La telecamera gira in un solo verso. Fisse anche F5 (soggetto frontale, poi telecamera ferma che gira a destra), F6 (allontanamento per vedere il concetto), F7 (una forma diventa la successiva), F8 (animazioni 3D dei video migliori), F9 (animazione trasformista: un oggetto cambia forma e diventa la scena dopo).
- **Ogni video breve (TikTok, Reel, Short) finisce esattamente come comincia (F10), per creare un loop senza giunzione** in immagine, movimento, voce e musica. Nei video lunghi per YouTube non è obbligatorio. Vale per tutte le IA: va scritto in ogni incarico dato a Grok o ChatGPT. Si controlla con `codice/loop.py`.
- Mai inventare prezzi, misure o materiali; mai nomi o loghi di marchi altrui nei video.
- Prima di consegnare un video si guardano i fotogrammi veri e si controlla la pronuncia dei nomi (`codice/pronuncia.py` nella skill delle inquadrature).
- Il ramo `main` va online da solo: non si unisce nulla senza una richiesta esplicita.

**All'inizio di ogni chat leggere `PASSAGGIO.md`** (come si lavora, altre IA, lavori in sospeso) e aggiornarlo quando cambia qualcosa.
