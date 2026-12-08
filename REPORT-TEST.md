# TERRANOVA · report dei test

Ambiente: Linux, Node.js 22, Google Chrome (headless) con Playwright, server locale `scripts/server-locale.mjs`. Archivio dati su file al posto di Netlify Blobs, con le stesse operazioni.

## 1. Test automatici dell'API — `npm test` — **17 superati su 17**

| # | Cosa verifica | Esito |
|---|---|---|
| 1 | Il catalogo pubblico parte dai 14 prodotti iniziali (8 eleganti, 6 sportivi) e non espone dati riservati | ✓ |
| 2 | Indirizzi sconosciuti (404) e metodi non ammessi (405) | ✓ |
| 3 | Richiesta valida del cliente salvata. Rifiutate: senza consenso, email errata, campo anti-bot compilato, messaggio vuoto per «informazioni», prodotto inesistente, nome troppo lungo, invio da altro sito | ✓ |
| 4 | Limite di 6 richieste all'ora per indirizzo, poi 429. Un altro indirizzo non è bloccato | ✓ |
| 5 | Attivazione del proprietario. Rifiutate: codice sbagliato, password debole, secondo proprietario, richiesta senza Origin | ✓ |
| 6 | Senza `ADMIN_SETUP_TOKEN` l'attivazione è disattivata | ✓ |
| 7 | Accesso: password errata rifiutata; email con maiuscole e spazi accettata; cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`; nessun hash di password nelle risposte | ✓ |
| 8 | Dopo 8 tentativi sbagliati l'accesso si blocca (429), anche con la password giusta. Un altro indirizzo resta libero | ✓ |
| 9 | Tutte le funzioni del pannello rispondono 401 senza accesso o con un cookie falso | ✓ |
| 10 | Le modifiche dal pannello senza Origin o da un altro sito sono rifiutate (403) | ✓ |
| 11 | Prodotti: validazione (nome corto, indirizzo foto `javascript:` rifiutato); creazione con prezzo «59,90»; prodotto nascosto non visibile sul sito; eliminazione | ✓ |
| 12 | Richieste nel pannello: elenco, cambio di stato, note salvate, stato non valido rifiutato, eliminazione | ✓ |
| 13 | Testi e contatti: email non valida rifiutata; i dati salvati compaiono nel catalogo pubblico | ✓ |
| 14 | Foto: file falsi e SVG rifiutati; PNG vero accettato e servito con il tipo corretto e `nosniff`; una foto usata da un prodotto non si può eliminare | ✓ |
| 15 | Collaboratore: può lavorare su prodotti e richieste, ma non su account, backup e pulizia (403). Rimosso, la sua sessione non vale più. Il proprietario non può eliminare se stesso | ✓ |
| 16 | Backup senza password né hash. Ripristino di un backup ridotto e poi di quello completo. File non valido rifiutato | ✓ |
| 17 | Cambio password e uscita chiudono le sessioni; recupero della password con il codice di attivazione | ✓ |

## 2. Test nel browser — `tests/e2e_browser.py` — **26 superati su 26**

Sito pubblico, computer (1366×900):
- intestazioni di sicurezza presenti;
- la linea elegante è sopra la sportiva;
- catalogo caricato dall'API (8 e 6 capi) e filtro «Polo»;
- la scheda prodotto si apre e cambia foto;
- «Richiedi questo capo» compila il modulo;
- senza consenso il modulo non parte; con il consenso arriva il messaggio di conferma.

Smartphone (390×844, touch):
- nessuno scorrimento orizzontale;
- il menu si apre, porta alla linea sportiva e si chiude.

Pannello:
- chiede l'accesso;
- l'attivazione del proprietario funziona;
- la password sbagliata è rifiutata;
- il cookie di sessione è HttpOnly e Strict;
- la richiesta inviata dal sito compare e il suo stato si aggiorna;
- il nuovo prodotto con foto caricata dal disco viene salvato;
- testi e contatti vengono salvati;
- il collaboratore viene aggiunto.

Effetto sul sito pubblico (persistenza):
- compaiono il nuovo prodotto con il prezzo «69,90 €», l'avviso e l'email.

Sicurezza nel browser:
- dopo l'uscita l'API del pannello risponde 401;
- il collaboratore non vede il Backup e l'API glielo nega (403);
- nessun errore JavaScript o di Content-Security-Policy nella console.

## 3. Altri controlli eseguiti
- **Persistenza**: dopo il riavvio del server, prodotti, richieste, testi, account e foto caricate sono ancora presenti.
- **Accessibilità di base** su `/`, `/privacy.html`, `/admin/`, `/admin/attivazione.html` e 404:
  - tutte le immagini hanno il testo alternativo;
  - tutti i campi hanno un'etichetta;
  - tutti i pulsanti hanno un nome;
  - un solo titolo principale per pagina (nel pannello uno per sezione, una sola visibile alla volta).
- **Segreti**: nessuna chiave o password nel codice del sito (`public/`).
- **Script del dominio**: `npm run dominio` aggiorna canonical, Open Graph, dati strutturati, sitemap e robots, e torna indietro senza differenze.
- **Esame visivo** delle schermate su computer e smartphone: apertura, collezioni, scheda prodotto, menu, modulo, pannello.

## 4. Non verificato in questo ambiente
Questi punti vanno controllati dopo la prima pubblicazione:

| Cosa | Perché non è stato possibile | Come verificarlo |
|---|---|---|
| Funzionamento su **Netlify reale** (Functions + **Netlify Blobs**) | l'ambiente non ha accesso alla rete, quindi niente pubblicazione né installazione di `@netlify/blobs`. Il codice usa l'API documentata di Blobs (`getStore`, `get`, `setJSON`, `set`, `list`, `delete`) | dopo la pubblicazione: attivazione, accesso, un prodotto di prova, una richiesta dal modulo, un backup |
| **Email di avviso** (Resend) | servono una chiave e la rete | impostare le variabili e inviare una richiesta di prova |
| **`npm audit`** sulle dipendenze | niente rete | `npm install && npm audit`. L'unica dipendenza è `@netlify/blobs` |
| **Safari** e **Firefox**, dispositivi fisici | disponibile solo Chrome | aprire il sito pubblicato su iPhone, Android e un computer con Safari e Firefox |
| Misura di prestazioni (Lighthouse) | strumento non disponibile | PageSpeed Insights sul sito pubblicato. Già fatto: immagini WebP con dimensioni dichiarate e caricamento differito, caratteri locali precaricati, nessuna libreria esterna |

## 5. Problemi aperti
Nessun errore noto nel codice. Prima della vendita restano solo le configurazioni del README, punto 11:
- foto reali;
- prezzi;
- contatti;
- testo privacy verificato;
- dominio;
- variabili di ambiente;
- attivazione del proprietario.
