# SEVENFROST · manuale del pannello

Il pannello si apre all'indirizzo **`https://<tuo-sito>/admin/`**. Funziona anche dallo smartphone.

Prima di vendere, leggi anche **`DA-FARE-PARTITA-IVA.md`**: cosa fare prima e dopo l'apertura della partita IVA, e cosa cambiare sul sito.

## Primo accesso
1. Su Netlify deve essere impostato il **codice di attivazione** (`ADMIN_SETUP_TOKEN`). Lo sceglie e lo custodisce il proprietario.
2. Apri `https://<tuo-sito>/admin/attivazione.html`.
3. Inserisci il codice, il tuo nome, la tua email e una password: almeno 10 caratteri, con lettere e numeri.
4. Vai su `/admin/` ed entra.

**Password dimenticata?** Apri la stessa pagina di attivazione, inserisci il codice e l'email del tuo account, poi scegli una nuova password.

Dopo 8 tentativi sbagliati l'accesso si blocca per 15 minuti. La sessione dura 12 ore. Il pulsante **Esci** in alto chiude subito la sessione.

## Lista d'attesa («Avvisami»)
Finché un capo non è segnato come **Disponibile**, sul sito compare «In arrivo» e, nella scheda, il modulo **Avvisami**. Chi lo compila sceglie la taglia (e il colore, se ce n'è più d'uno) e lascia l'email; nome e profilo TikTok/Instagram sono facoltativi. Riceve subito un'email di conferma (quando l'invio è attivo). La stessa email può essere in lista per al massimo 8 capi o taglie, e dallo stesso collegamento si possono fare al massimo 12 iscrizioni l'ora: così nessuno può gonfiare i numeri da solo.

Nel pannello, alla voce **Lista d'attesa**:
- in alto i totali: richieste in attesa, persone diverse, capi richiesti e la somma per taglia;
- per ogni capo: quante persone aspettano, divise per **taglia** e per **colore**. Ti dice quanti pezzi ordinare;
- **Scarica per Excel**: un file con tutte le iscrizioni (data, capo, taglia, colore, email, nome, profilo). Si apre con Excel, Numbers o Google Fogli, anche dal telefono;
- **Tutte le iscrizioni**: l'elenco completo, con la ricerca e il pulsante per eliminarne una.

Quando arriva la merce:
1. In **Prodotti** → **Modifica**, scrivi il prezzo e salva.
2. Torna in **Lista d'attesa**. Se vuoi, scrivi una riga in più per l'email (es. «Solo 30 pezzi numerati»).
3. **Email di prova a me** ti manda l'email com'è, per controllarla.
4. **È arrivato: avvisa tutti** manda un'email a ciascuno (nessuno vede gli indirizzi degli altri), con foto, prezzo e il pulsante che apre direttamente la scheda del capo. Il capo diventa «Disponibile» sul sito. Chi è già stato avvisato non riceve l'email due volte.

Ogni email ha il link «Non avvisarmi più». Dopo l'invio, chi è stato avvisato viene cancellato dalla lista in automatico: se ti servono i nomi, scarica prima il file per Excel.

### Attivare l'invio delle email
L'invio usa **Resend** (gratuito fino a 100 email al giorno e 3.000 al mese). Serve un **dominio tuo** (es. `sevenfrost.it`): Resend non manda email ad altri da indirizzi Gmail o da `netlify.app`.
1. Crea un account su resend.com, aggiungi il dominio e copia i record DNS che indica.
2. Crea una chiave API.
3. Su Netlify → *Site configuration* → *Environment variables* aggiungi:
   - `RESEND_API_KEY`: la chiave;
   - `NOTIFY_EMAIL_FROM`: il mittente, es. `SEVENFROST <avvisi@sevenfrost.it>`;
   - `NOTIFY_EMAIL_TO` (facoltativo): la tua email. Ti arriva una notifica per ogni nuovo «Avvisami» (capo, taglia, chi e quanti sono in attesa) e per ogni richiesta dal modulo; è anche l'indirizzo a cui rispondono i clienti.
4. Rifai la pubblicazione (*Deploys* → *Trigger deploy*). Nel pannello sparisce l'avviso rosso «invio non attivo».

Finché l'invio non è attivo le iscrizioni si raccolgono lo stesso: non si perde nessuno.

## Richieste
Sono i messaggi arrivati dal modulo del sito. Le nuove hanno il bordo dorato e sono contate accanto alla voce «Richieste».
- **Ordine** o **informazioni**: lo indica l'etichetta in alto a sinistra.
- Tocca l'email o il telefono per rispondere direttamente.
- **Stato**: *Nuova → In lavorazione → Completata* (o *Annullata*). Si salva appena lo cambi.
- **Note**: appunti interni che il cliente non vede. Premi «Salva note».
- **Elimina**: cancella la richiesta per sempre.
- Dopo 12 mesi ogni richiesta viene cancellata in automatico.
- **Elimina le richieste vecchie** (solo proprietario, in fondo alla pagina): cancella tutte le richieste ricevute prima di una data. Usala con regolarità: per la privacy i dati vanno tenuti solo per il tempo necessario.

Se è stata attivata l'email di avviso, ogni nuova richiesta arriva anche per posta.

## Prodotti
- **Nuovo prodotto** apre il modulo; **Modifica** apre quello di un capo esistente.
- **Prezzo**: scrivi per esempio `49,90`. Se lo lasci vuoto il sito mostra «Prezzo su richiesta».
- **Linea**: *Elegante* compare nella parte alta del sito, *Sportiva* più in basso.
- **Categoria**: serve ai filtri della linea elegante (T-shirt, Polo, Maglioni).
- **Colori**: separati da virgola, per esempio `Nero, Bianco, Blu notte`. Compaiono nella scheda e nel modulo d'ordine.
- **Taglie**: spunta quelle disponibili.
- **Visibile sul sito**: togli la spunta per nascondere un capo senza cancellarlo. Si può fare anche dall'elenco con «Nascondi» o «Mostra».
- **In evidenza**: mostra l'etichetta «In evidenza» sulla foto.
- **Ordine nell'elenco**: i numeri più bassi vanno prima.
- **Foto**:
  - **Carica foto** prende le foto dal telefono o dal computer e le riduce da sola (JPG, PNG o WebP);
  - **Scegli tra le foto esistenti** riusa foto già presenti;
  - la **prima foto** è quella del catalogo; per le magliette sportive la seconda compare passando sopra con il mouse;
  - usa ↑ e ↓ per cambiare l'ordine e × per togliere una foto;
  - scrivi sempre una breve **descrizione** della foto (es. «T-shirt nera con il G7 argento»): serve a chi usa lettori di schermo e a Google.
- Premi **Salva**. Il sito si aggiorna subito.

### Catalogo per Shopify
In **Prodotti** il pulsante **Scarica per Shopify** genera un file con tutti i capi nel formato che Shopify importa: una variante per ogni colore e taglia, descrizioni, codici articolo e foto (prese dal sito).
- Su Shopify: **Prodotti → Importa**, scegli il file e conferma.
- I capi arrivano **in bozza**, con **prezzo 0** e quantità 0: non va online niente finché non metti prezzi, quantità e pesi e non li pubblichi.
- Scaricalo il giorno in cui apri Shopify, dopo aver collegato il dominio: così le foto e i testi sono quelli aggiornati.

## Testi e contatti
- I testi delle due aperture del sito (elegante e sportiva), «Chi siamo» e «Come ordinare».
- **Avviso in cima al sito**: una riga facoltativa, per esempio «Spedizioni in tutta Italia». Lascialo vuoto per non mostrarlo.
- **Contatti**: email, telefono, WhatsApp (con prefisso, es. `393331234567`), Instagram (`@nome`), indirizzo e orari. I campi vuoti non compaiono sul sito.
- **Titolare per l'informativa privacy**: nome o ragione sociale, indirizzo, partita IVA ed email. Compare nella pagina Privacy.

## Account
- **Cambia la tua password**: dopo il cambio si chiudono le altre sessioni aperte.
- **Collaboratori** (solo proprietario):
  - un collaboratore può gestire richieste, prodotti e testi, ma non gli account e il backup;
  - per aggiungerlo scegli una password provvisoria e comunicagliela di persona; potrà cambiarla dalla sezione Account;
  - **Rimuovi** gli toglie l'accesso subito.

## Backup (solo proprietario)
- **Scarica il backup**: un file con prodotti, testi, contatti e richieste.
  - Contiene dati dei clienti: conservalo in un posto sicuro.
  - Le password non sono incluse.
  - Le foto caricate non sono incluse: tieni gli originali.
- **Ripristina**: rimette prodotti e testi del file e aggiunge le richieste che mancano.
- Consiglio: un backup al mese, e sempre prima di grandi modifiche.

## Buone abitudini
- Una persona, un account: non condividere la password.
- Esci dal pannello quando usi un computer non tuo.
- Rispondi alle richieste e poi segnale come «Completata».
- Elimina periodicamente le richieste vecchie.
- Il codice di attivazione e le chiavi su Netlify non vanno mai mandati per email o chat.
