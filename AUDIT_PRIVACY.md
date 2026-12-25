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

## Problemi trovati

| # | Problema | Priorità |
|---|---|---|
| 1 | Informativa online con «[Da completare…]» su titolare e conservazione | Alta |
| 2 | L'informativa dice che dopo l'avviso i dati vengono cancellati, ma la cancellazione è manuale (pulsante «Pulizia») | Alta |
| 3 | L'indirizzo IP è usato per limitare i tentativi (salvato come impronta) e l'informativa non lo dice | Media |
| 4 | Quelle impronte non vengono mai cancellate | Media |
| 5 | Se `TN_HASH_SALT` non è impostata su Netlify, il sale è un valore scritto nel codice e l'IP è ricostruibile | Media |
| 6 | Le richieste del modulo non hanno cancellazione automatica | Media |

## Test da completare prima del deploy
- Invio reale dei due moduli, email ricevute e link «Non avvisarmi più».
- Pannello dopo l'accesso: Network senza domini terzi.
- Resend: tracciamento di aperture e clic disattivato.
- Netlify: `TN_HASH_SALT` impostata; nessuna analytics o script aggiunti dal pannello.
- Dopo il deploy: ripetere il controllo di rete su sevenfrost.it.
