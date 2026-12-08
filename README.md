# TERRANOVA · sito web

Sito della marca TERRANOVA, con la **linea elegante** in apertura e la **linea sportiva** più in basso. Comprende il catalogo dei capi, il modulo per le richieste dei clienti e un **pannello amministrativo** con cui il proprietario gestisce tutto da solo. Si pubblica su **Netlify**.

- Sito pubblico: `/`
- Pannello: `/admin/`
- Attivazione del proprietario e recupero della password: `/admin/attivazione.html`

---

## 1. Che cosa fa

### Area pubblica
- **Apertura (una volta per visita)**: il G7 elegante si disegna e prende un luccichio di ghiaccio, resta un istante, poi il 7 scivola a destra e apre la scritta sportiva; le lettere diventano quelle eleganti e la doppia linea del 7 scende sotto la scritta, che si posa esattamente sulla scritta della pagina. Il velo si ritira e si può già scorrere: il lupo si disegna a linee e i suoi occhi si accendono di ghiaccio. Un tocco, la rotella o un tasto saltano l'apertura; con «riduci movimento» il sito si apre già completo (`public/assets/js/intro.js`).
- **Suoni discreti** (spenti finché il visitatore non li attiva dal pulsante con l'altoparlante, poi ricordati su quel dispositivo): un rintocco cristallino quando il G7 dell'apertura si accende e due tocchi di vetro quando gli occhi del lupo si illuminano. Sono due piccoli file audio del sito (`public/assets/audio/`, volume già basso nei file) riprodotti da `public/assets/js/suono.js`, senza servizi esterni: così si sentono anche su iPhone.
- **Scorrendo**: le scritte delle sezioni compaiono gradualmente (i titoli parola per parola), i capi entrano in sequenza con la foto che si apre e una doppia linea che la attraversa (ghiaccio nella linea elegante, oro nella sportiva). La linea sportiva si accende quando arriva: linee d'oro, scritta e simbolo G7 dorato che si disegnano e brillano (`public/assets/js/scorri.js`). La schermata del lupo ha due angoli di ghiaccio a doppia linea; le doppie linee della parte elegante sono color ghiaccio.
- **Collezione elegante** con quattro tessere fotografiche (Tutti, T-shirt, Polo, Maglioni) che filtrano i capi; la scelta è sottolineata dalla doppia linea.
- **Banda «La firma»** con il G7 elegante che si disegna quando entra nello schermo, con un luccichio di ghiaccio sull'angolo del 7 (una sola volta, statico con «riduci movimento»).
- **Linea sportiva**: scritta con la T che diventa 7, simbolo Asse e le sei magliette. Passando sopra una maglietta si vede il retro.
- **Scheda prodotto** con foto, descrizione, colori, taglie e prezzo. Senza prezzo compare «Prezzo su richiesta». Il pulsante «Richiedi questo capo» compila già il modulo.
- **Galleria dei dettagli**, presa in automatico dalle foto dei prodotti.
- **Chi siamo**, con testo modificabile.
- **Contatti e modulo**: tipo di richiesta (ordine o informazioni), nome, email, telefono, capo, colore, taglia, quantità, messaggio e consenso privacy. Email, telefono, WhatsApp, Instagram, indirizzo (con il link alle indicazioni stradali) e orari compaiono solo se compilati.
- **Pagina privacy** (modello da completare) e **pagina 404**.
- Pensato per smartphone, tablet e computer. Caratteri e immagini sono serviti dal sito stesso: nessuna richiesta a servizi esterni.
- **SEO**: titolo e descrizione, Open Graph per i social, dati strutturati, `sitemap.xml`, `robots.txt`. Il catalogo iniziale è già scritto nella pagina, quindi i motori di ricerca lo leggono anche senza JavaScript.

### Anteprima, fuori dai motori di ricerca
Finché la pubblicazione ufficiale non è autorizzata, `index.html` e `privacy.html` hanno `<meta name="robots" content="noindex, nofollow">` e in fondo alla pagina c'è la riga «Anteprima del sito, non ancora pubblicata ufficialmente». Per la pubblicazione ufficiale basta togliere quelle due righe.

### Pannello amministrativo (accesso con email e password)
- **Richieste**:
  - elenco con filtri per stato e ricerca;
  - stato (nuova, in lavorazione, completata, annullata), note interne ed eliminazione;
  - eliminazione in blocco delle richieste più vecchie di una data, solo per il proprietario.
- **Prodotti**:
  - creare, modificare, nascondere ed eliminare;
  - nome, linea, categoria, prezzo, descrizione, colori, taglie, ordine, «in evidenza»;
  - foto: caricate dal telefono o dal computer (ridotte in automatico), scelte da quelle esistenti, riordinate, con la descrizione per l'accessibilità.
- **Testi e contatti**: testi delle due aperture, «Chi siamo», «Come ordinare», avviso in cima al sito, contatti, orari e dati del titolare per la privacy.
- **Account**: cambio della propria password. Il proprietario aggiunge e rimuove i collaboratori.
- **Backup**, solo per il proprietario: scarica un file con prodotti, testi e richieste, e permette di ripristinarlo.

### Ruoli
| | Proprietario | Collaboratore |
|---|---|---|
| Richieste, prodotti, foto, testi | ✓ | ✓ |
| Account dei collaboratori | ✓ | — |
| Backup e ripristino | ✓ | — |
| Eliminazione in blocco delle richieste | ✓ | — |

I controlli sui ruoli sono fatti **dal server**: nascondere un pulsante nel pannello non basterebbe.

---

## 2. Struttura dei file

```
netlify.toml                  configurazione Netlify (pubblicazione, funzioni, intestazioni di sicurezza)
package.json                  dipendenza @netlify/blobs, comandi npm
public/                       tutto ciò che vede il visitatore
  index.html                  pagina principale (elegante in alto, sportiva sotto)
  privacy.html  404.html
  admin/index.html            pannello
  admin/attivazione.html      attivazione del proprietario / recupero password
  assets/css/  assets/js/     stile e script del sito e del pannello
  assets/fonts/               Crimson Text e DM Sans (licenza OFL, inclusa)
  assets/img/logo/            loghi in SVG
  assets/img/prodotti/        foto dei capi in WebP (600 e 1200 px)
  data/catalogo-iniziale.json catalogo e testi di partenza
netlify/functions/api.mjs     l'API: tutte le richieste /api/*
netlify/lib/                  archivio dati, accesso, validazione, contenuti iniziali
scripts/server-locale.mjs     server per provare il sito sul computer
scripts/imposta-dominio.mjs   imposta il dominio definitivo nei file per SEO e social
tests/api.test.mjs            test automatici dell'API (17)
tests/e2e_browser.py          test nel browser (26 controlli)
README.md  MANUALE-PROPRIETARIO.md  REPORT-TEST.md
```

---

## 3. Provare in locale

Requisiti: **Node.js 20 o più recente**.

```bash
npm run dev        # avvia http://localhost:8888 (dati nella cartella .dati-locali)
npm test           # test dell'API
```

In locale il codice di attivazione è `attivazione-locale-terranova`: apri `http://localhost:8888/admin/attivazione.html` e crea un proprietario di prova.
`npm install` non serve per provare in locale. Netlify lo esegue da solo durante la pubblicazione, per installare `@netlify/blobs`.

Test nel browser, facoltativi: richiedono Python e Playwright (`pip install playwright && playwright install chromium`).
```bash
npm run dev                       # in un terminale
python3 tests/e2e_browser.py      # in un altro, con la cartella .dati-locali vuota
```

---

## 4. Pubblicazione su Netlify

È meglio che **gli account siano del proprietario** (vedi il punto 9). Lo sviluppatore può essere invitato come membro e poi rimosso.

1. **Codice su GitHub**: crea un repository privato nell'account del proprietario e carica questa cartella.
   ```bash
   git init && git add . && git commit -m "Sito TERRANOVA"
   git branch -M main
   git remote add origin https://github.com/<account>/terranova-sito.git
   git push -u origin main
   ```
2. **Nuovo sito su Netlify**: *Add new site* (nelle versioni recenti *Add new project*) → *Import an existing project* → *GitHub* e scegli il repository. Le impostazioni si leggono da `netlify.toml`:
   - cartella pubblicata: `public`;
   - funzioni: `netlify/functions`;
   - comando di build: `npm test` (la pubblicazione si ferma se un test fallisce).
3. **Variabili di ambiente**: nelle impostazioni del sito, sezione *Environment variables*. Vedi `.env.example`.
   - `ADMIN_SETUP_TOKEN`, **obbligatoria**: una frase lunga e casuale, almeno 20 caratteri. Serve per attivare il proprietario e per recuperare una password.
   - `TN_HASH_SALT`, consigliata: una stringa casuale qualsiasi.
   - `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM`, facoltative: email di avviso a ogni nuova richiesta (vedi il punto 6).
4. **Pubblica**: *Deploys → Trigger deploy*. Dopo una modifica alle variabili serve sempre una nuova pubblicazione.
5. **Attiva il proprietario**: segui il punto 8.

Ogni `git push` sul ramo `main` pubblica di nuovo il sito. I dati inseriti dal pannello **non** si perdono, perché stanno in Netlify Blobs e non nei file.

In alternativa a GitHub c'è la Netlify CLI: `npx netlify-cli deploy --prod`, dalla cartella del progetto, dopo `netlify login` e `netlify link`.

---

## 5. Dominio personalizzato

1. Su Netlify: *Domain management → Add a domain* e inserisci il dominio, per esempio `www.tuodominio.it`.
2. Scegli tra due strade:
   - **usare Netlify DNS**: Netlify ti dà i nameserver da inserire presso chi ti ha venduto il dominio (Aruba, Register, GoDaddy…);
   - **tenere il DNS dove si trova**: crea i record che Netlify mostra nella schermata del dominio. Di solito sono un record `CNAME` per `www` verso `<nome-sito>.netlify.app` e un record `A` per il dominio senza `www` verso l'indirizzo del bilanciatore di Netlify. Usa i valori indicati lì.
3. Il certificato HTTPS si attiva da solo, a volte dopo qualche ora dal cambio dei DNS.
4. Aggiorna gli indirizzi usati da Google e dai social, poi pubblica di nuovo:
   ```bash
   npm run dominio -- https://www.tuodominio.it
   git commit -am "Dominio" && git push
   ```

---

## 6. Servizi esterni

| Servizio | A cosa serve | Obbligatorio | Costo indicativo |
|---|---|---|---|
| **Netlify** | hosting, HTTPS, funzioni dell'API, archivio dati (Netlify Blobs) | sì | il piano gratuito basta per iniziare; verifica i limiti attuali sul sito di Netlify |
| **GitHub** | conserva il codice e pubblica automaticamente | consigliato | gratuito |
| **Registrar del dominio** | il nome del sito | sì, per un dominio proprio | annuale |
| **Resend** | email di avviso per ogni nuova richiesta | no | piano gratuito disponibile |

**Netlify non fornisce da solo un database relazionale né un sistema di accesso.** Qui non servono, perché:
- i dati stanno in **Netlify Blobs**, l'archivio chiave-valore incluso nei siti Netlify;
- l'accesso è implementato nell'API, con password cifrate (scrypt), sessioni lato server e blocco dei tentativi.

Per l'email di avviso: crea un account su resend.com, verifica il dominio mittente, poi imposta `RESEND_API_KEY` e `NOTIFY_EMAIL_FROM` (per esempio `TERRANOVA <avvisi@tuodominio.it>`) e `NOTIFY_EMAIL_TO` (anche più indirizzi separati da virgola). Senza queste variabili le richieste arrivano comunque nel pannello.

---

## 7. Database (Netlify Blobs)

Non c'è niente da creare. Al primo avvio l'API scrive da sola il catalogo e i testi di partenza, presi da `netlify/lib/seed-data.mjs`.

| Archivio | Contenuto |
|---|---|
| `terranova` | `products` (catalogo), `settings` (testi e contatti), `req/…` (richieste), `users/…` (account, password cifrate), `sessions/…` (accessi attivi), `rl/…` (contatori anti-abuso) |
| `terranova-media` | le foto caricate dal pannello |

- **Vedere i dati**: dall'interfaccia di Netlify, nella sezione dedicata a Blobs del sito, oppure con la Netlify CLI.
- **Backup**: dal pannello, *Backup → Scarica il backup*. Il file JSON contiene prodotti, testi e richieste, senza password.
  - Le **foto caricate** non sono nel file JSON. Per salvarle usa la Netlify CLI, con i comandi `netlify blobs:list` e `netlify blobs:get` sull'archivio `terranova-media` (le opzioni esatte sono nella documentazione di Netlify). Conserva comunque gli originali delle foto. Le foto iniziali sono già nel codice.
  - Consiglio: un backup al mese, e prima di ogni modifica importante.
- **Ripristino**: dal pannello, *Backup → Ripristina*. Sostituisce prodotti e testi e aggiunge le richieste che mancano. Gli account non cambiano.

---

## 8. Attivare l'account del proprietario

1. Imposta `ADMIN_SETUP_TOKEN` su Netlify e pubblica (punto 4).
2. Apri `https://<sito>/admin/attivazione.html`.
3. Inserisci il codice, il nome, l'email e una password: almeno 10 caratteri, con lettere e numeri.
4. Entra da `https://<sito>/admin/`.

**Recupero della password**: la stessa pagina, con l'email dell'account. La password viene reimpostata e le sessioni aperte si chiudono.

Il codice è controllato solo da chi gestisce il progetto Netlify, cioè il proprietario. Dopo l'attivazione si può lasciare impostato, per i recuperi futuri, oppure cambiarlo o rimuoverlo. Senza codice, attivazione e recupero sono disattivati.

---

## 9. Consegna al proprietario

Per non dipendere dagli account dello sviluppatore:

1. **Dominio** registrato a nome del proprietario, con le credenziali del registrar in mano sua.
2. **GitHub**: repository nell'account del proprietario. Lo sviluppatore, se serve, è solo collaboratore.
3. **Netlify**: progetto nel team del proprietario. Se il sito è nato nel team dello sviluppatore, trasferiscilo dalle impostazioni generali del sito (funzione *Transfer*).
4. **Variabili di ambiente** impostate dal proprietario. Il codice di attivazione non va mandato per email in chiaro.
5. **Attivazione del pannello** fatta dal proprietario (punto 8). Gli eventuali account di prova dello sviluppatore vanno rimossi dal pannello (*Account*).
6. Consegna di questo `README.md`, del `MANUALE-PROPRIETARIO.md` e del primo backup.

---

## 10. Sicurezza: cosa è stato fatto

- Password cifrate con **scrypt** e sale casuale. Non sono mai salvate né esportate in chiaro.
- **Sessioni lato server**: cookie `__Host-` con `HttpOnly`, `Secure` e `SameSite=Strict`, durata 12 ore. Si chiudono all'uscita, al cambio di password e quando si rimuove un account.
- **Blocco dei tentativi**:
  - 8 accessi errati per email e indirizzo, poi 15 minuti di attesa;
  - 40 accessi errati per indirizzo;
  - 6 richieste dal modulo all'ora per indirizzo;
  - 6 tentativi di attivazione ogni 15 minuti.
- Le modifiche devono partire dal sito stesso (controllo dell'**Origin**), contro le richieste da altri siti.
- **Validazione lato server** di ogni campo:
  - lunghezze, formati e valori ammessi;
  - indirizzi delle foto limitati alle cartelle del sito;
  - caricamenti accettati solo per immagini JPG, PNG o WebP vere, controllate dal contenuto e non dal nome, fino a 5 MB.
- Testo dei clienti mostrato sempre come testo (`textContent`), mai come HTML.
- **Intestazioni di sicurezza**:
  - Content-Security-Policy restrittiva: niente script inline né risorse esterne;
  - HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy;
  - pannello escluso dai motori di ricerca.
- **Nessuna chiave nel codice del sito**: i segreti sono solo nelle variabili di ambiente di Netlify.
- Campo nascosto anti-bot nel modulo, oltre al limite di invii.

---

## 11. Da completare prima della pubblicazione definitiva

1. **Foto reali**: le immagini attuali sono illustrazioni realistiche, non fotografie dei capi. Vanno sostituite con foto vere dal pannello (*Prodotti → Modifica → Carica foto*).
2. **Prezzi**: oggi tutti i capi mostrano «Prezzo su richiesta». Si inseriscono dal pannello.
3. **Contatti, orari e titolare**: dal pannello, *Testi e contatti*.
4. **Privacy**: completare e far verificare da un consulente il testo di `public/privacy.html` (tempi di conservazione, eventuale servizio email, dati del titolare). Il documento contiene segnaposto `[Da completare…]`.
5. **Dominio**: `npm run dominio -- https://…` (punto 5).
6. **Variabili di ambiente** su Netlify (punto 4) e **attivazione del proprietario** (punto 8).
7. **Etichetta e caratteri**: nelle immagini e nei loghi la scritta elegante usa Crimson Text e quella sportiva DM Sans, simili ai caratteri dei loghi originali. Se i file definitivi dei loghi usano caratteri diversi, vanno sostituiti in `public/assets/img/logo/` e in `index.html`.

## 12. Limiti noti
- **Non è un e-commerce**: niente carrello né pagamento online. Il cliente invia una richiesta e si risponde a mano. Se servirà la vendita online si può aggiungere, per esempio con Stripe o Shopify.
- Il catalogo è caricato anche via JavaScript. I prodotti aggiunti dal pannello compaiono subito per i visitatori; i motori di ricerca li vedono quando eseguono il JavaScript (Google lo fa).
- Netlify Blobs non ha transazioni: se due persone salvano **lo stesso prodotto nello stesso istante**, vale l'ultimo salvataggio. Con pochi gestori è un caso raro.
- Le foto caricate dal pannello non sono incluse nel backup JSON (vedi il punto 7).
