# Audit privacy pre-pubblicazione · sevenfrost.it

Controllo del 25 dicembre 2026. Non è un parere legale e non certifica la conformità del sito.

## Metodo
- Ricerca dei domini esterni nei file di `public/`, `netlify/`, `scripts/` e in `netlify.toml`.
- Browser senza interfaccia (Playwright, 390×844) su sevenfrost.it e sul codice locale: home con scorrimento e scheda di un capo, privacy, pagine di accesso del pannello, pagina 404. Nessun modulo inviato, nessun accesso al pannello.

## Risultato a runtime
- sevenfrost.it: 96 richieste, tutte a sevenfrost.it. Codice locale: 91, tutte al server locale.
- Cookie: nessuno. localStorage: vuoto. sessionStorage: solo `tn-intro`.

## Domini terzi

| Dominio | Tipo | Attivo prima del consenso? | Azione consigliata |
|---|---|---|---|
| fonts.googleapis.com, fonts.gstatic.com | font | No, assente | Nessuna: i font sono in `public/assets/fonts/` |
| googletagmanager.com, google-analytics.com, pixel | analytics | No, assenti | Nessuna |
| youtube.com e altri embed | embed | No, assenti | Nessuna |
| CDN di terze parti | altro | No, assenti | Nessuna |
| wa.me, instagram.com, tiktok.com, google.com/maps | link | No: la richiesta parte solo se la persona tocca il link | Nessuna |
| api.resend.com | email, dal server | Parte dopo l'invio di un modulo | Citare in informativa (già citato), verificare il DPA |

La Content-Security-Policy in `netlify.toml` consente solo risorse del sito stesso.

## Font e consenso
- Font: già ospitati sul sito, con licenze OFL. Nessuna modifica.
- Consenso: non ci sono strumenti non tecnici da bloccare, quindi non serve un banner. Se si aggiungono statistiche o embed, il consenso va predisposto **prima** (con rifiuto e chiusura che non attivano nulla) e va aggiornata la CSP.

## Dati identificativi
- Piè di pagina: «© SEVENFROST · di Gabriele Terranova». Partita IVA non presente: non esiste ancora. Vedi `DA-FARE-PARTITA-IVA.md`.

## Problemi trovati e stato

| # | Problema | Stato |
|---|---|---|
| 1 | Informativa con «[Da completare…]» | Conservazione compilata (12 mesi). Titolare: da inserire nel pannello |
| 2 | Cancellazione dopo l'avviso solo manuale | Corretto: automatica all'invio |
| 3 | Uso dell'IP non dichiarato | Corretto nell'informativa |
| 4 | Impronte IP e sessioni scadute mai cancellate | Corretto: pulizia giornaliera (`netlify/functions/pulizia.mjs`) |
| 5 | `TN_HASH_SALT` forse non impostata | Da verificare su Netlify |
| 6 | Richieste senza scadenza | Corretto: cancellate dopo 12 mesi |

Le correzioni valgono dalla prossima pubblicazione.

## Test da completare prima del deploy
- Dopo il deploy: in Netlify, Functions, controllare che `pulizia` risulti programmata.
- Invio reale dei due moduli, email ricevute e link «Non avvisarmi più».
- Pannello dopo l'accesso: Network senza domini terzi.
- Resend: tracciamento di aperture e clic disattivato.
- Netlify: `TN_HASH_SALT` impostata; nessuna analytics o script aggiunti dal pannello.
- Dopo il deploy: ripetere il controllo di rete su sevenfrost.it.
