"""End-to-end test in a real browser (Chrome via Playwright) against the local server.
Uso:  npm run dev   (in un altro terminale)  poi  python3 tests/e2e_browser.py
Richiede: pip install playwright && playwright install chromium   (oppure Chrome già installato).
Crea un proprietario di prova con il codice locale; usa una cartella dati pulita se vuoi ripetere da zero."""
import asyncio, os, re, sys, tempfile, time
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:8888")
TOKEN = os.environ.get("ADMIN_SETUP_TOKEN", "attivazione-locale-terranova")
OWNER = ("titolare@example.com", "Prova-lupo-2026")
SHOTS = os.environ.get("SHOTS", "")
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
results = []


def ok(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + (f" — {detail}" if detail and not cond else ""))


async def shot(page, name):
    if SHOTS:
        await page.screenshot(path=os.path.join(SHOTS, name))


async def main():
    async with async_playwright() as p:
        kw = {"executable_path": CHROME} if os.path.exists(CHROME) else {}
        browser = await p.chromium.launch(args=["--no-sandbox"], **kw)
        errors = []

        def watch(page):
            # a 401 from the deliberately wrong password is expected; anything else is an error
            page.on("console", lambda m: errors.append(f"{page.url} {m.type}: {m.text}") if m.type == "error" and "status of 401" not in m.text else None)
            page.on("pageerror", lambda e: errors.append(f"{page.url} pageerror: {e}"))

        # ---------------------------------------------------------- sito pubblico, computer
        ctx = await browser.new_context(viewport={"width": 1366, "height": 900})
        page = await ctx.new_page()
        watch(page)
        resp = await page.goto(BASE + "/", wait_until="networkidle")
        h = resp.headers
        ok("intestazioni di sicurezza sulla pagina", "content-security-policy" in h and h.get("x-frame-options") == "DENY")
        top_el = await page.locator("#elegante").evaluate("e => e.getBoundingClientRect().top + scrollY")
        top_sp = await page.locator("#sportiva").evaluate("e => e.getBoundingClientRect().top + scrollY")
        ok("la linea elegante viene prima, la sportiva più in basso", top_el < top_sp, f"{top_el} {top_sp}")
        await page.wait_for_function("document.querySelectorAll('#griglia-elegante .card').length >= 9")
        n_el = await page.locator("#griglia-elegante .card").count()
        n_sp = await page.locator("#griglia-sportiva .card").count()
        ok("catalogo dal database: 9 capi eleganti e 6 sportivi", n_el == 9 and n_sp == 6, f"{n_el} {n_sp}")
        await page.click('.filtri button[data-filtro="polo"]')
        ok("filtro polo", await page.locator("#griglia-elegante .card").count() == 2)
        await page.click('.filtri button[data-filtro="tutti"]')
        await shot(page, "01-home-computer.png")

        await page.click('#griglia-elegante [data-apri="maglione-lupo"]')
        await expect(page.locator("#scheda")).to_be_visible()
        ok("scheda prodotto aperta", await page.locator("#scheda-nome").text_content() == "Maglione Lupo")
        await page.click("#scheda-miniature button >> nth=1")
        await shot(page, "02-scheda-prodotto.png")
        await page.click("#scheda .chiudi")

        # «Avvisami» dalla barra: si sceglie il capo e si arriva al suo modulo
        await page.click(".topbar__avvisami")
        await page.click('#scelta [data-avvisami="maglione-lupo"]')
        ok("«Avvisami» apre il modulo del capo scelto", await page.locator("#avv-nome-capo").text_content() == "Maglione Lupo")
        await page.click("#avv-taglie .scelta >> nth=2")
        await page.fill("#avv-email", "giulia@example.com")
        await page.check('#avvisami input[name="consenso"]')
        await page.click('#avvisami button[type="submit"]')
        await expect(page.locator("#avv-esito")).to_contain_text("Fatto", timeout=8000)
        ok("avviso registrato", True)
        await page.click("#scheda .chiudi")

        await page.select_option("#f-prodotto", "maglione-lupo")
        await page.select_option("#f-colore", index=1)
        await page.select_option("#f-taglia", "L")
        await page.fill("#f-nome", "Giulia Bianchi")
        await page.fill("#f-email", "giulia@example.com")
        await page.fill("#f-messaggio", "Vorrei sapere i tempi di consegna.")
        await page.click('#modulo button[type="submit"]')
        await expect(page.locator("#esito")).to_contain_text("Serve il consenso")
        ok("senza consenso il modulo non parte", True)
        await page.check('#modulo input[name="consenso"]')
        await page.click('#modulo button[type="submit"]')
        await expect(page.locator("#esito")).to_contain_text("Grazie", timeout=8000)
        ok("richiesta inviata dal modulo", True)
        await shot(page, "03-modulo-inviato.png")

        # ---------------------------------------------------------- telefono
        m = await browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        mp = await m.new_page()
        watch(mp)
        await mp.goto(BASE + "/", wait_until="networkidle")
        await shot(mp, "04-home-telefono.png")
        overflow = await mp.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        ok("niente scorrimento orizzontale sul telefono", not overflow)
        await mp.click(".menu-toggle")
        await expect(mp.locator("#menu")).to_be_visible()
        await shot(mp, "05-menu-telefono.png")
        await mp.click('#menu a[data-sezione="sportiva"]')
        await mp.wait_for_timeout(1200)
        ok("il menu porta alla linea sportiva e si chiude", await mp.locator(".menu-toggle").get_attribute("aria-expanded") == "false")
        await shot(mp, "06-sportiva-telefono.png")
        await m.close()

        # ---------------------------------------------------------- pannello: attivazione e accesso
        await page.goto(BASE + "/admin/", wait_until="networkidle")
        ok("il pannello chiede l'accesso", await page.locator("#vista-accesso").is_visible())
        await page.goto(BASE + "/admin/attivazione.html")
        await page.fill('input[name="token"]', TOKEN)
        await page.fill('input[name="nome"]', "Titolare")
        await page.fill('input[name="email"]', OWNER[0])
        await page.fill('input[name="password"]', OWNER[1])
        await page.fill('input[name="ripeti"]', OWNER[1])
        await page.click('#form-attivazione button')
        await expect(page.locator("#form-attivazione .messaggio")).to_contain_text(re.compile("creato|reimpostata"))
        ok("attivazione del proprietario", True)

        await page.goto(BASE + "/admin/")
        await page.fill('#form-accesso input[name="email"]', OWNER[0])
        await page.fill('#form-accesso input[name="password"]', "sbagliata-1234")
        await page.click("#form-accesso button")
        await expect(page.locator("#form-accesso .messaggio")).to_contain_text("non corretti")
        ok("password sbagliata rifiutata", True)
        await page.fill('#form-accesso input[name="password"]', OWNER[1])
        await page.click("#form-accesso button")
        await expect(page.locator("#vista-pannello")).to_be_visible()
        cookies = await ctx.cookies()
        sess = [c for c in cookies if c["name"] == "__Host-tn_sess"]
        ok("cookie di sessione HttpOnly e SameSite=Strict", sess and sess[0]["httpOnly"] and sess[0]["sameSite"] == "Strict")

        # richieste
        await expect(page.locator(".richiesta").first).to_be_visible()
        ok("la richiesta del cliente è nel pannello", "Giulia Bianchi" in await page.locator("#elenco-richieste").inner_text())
        await page.locator(".richiesta").first.locator("select").select_option("in-lavorazione")
        await expect(page.locator("#avviso")).to_contain_text("aggiornata")
        await shot(page, "07-pannello-richieste.png")

        # prodotti: nuovo con foto caricata
        await page.click('.schede button[data-scheda="prodotti"]')
        await expect(page.locator(".prodotto").first).to_be_visible()
        await page.click("#nuovo-prodotto")
        await page.fill('#form-prodotto input[name="name"]', "Felpa Asse")
        await page.fill('#form-prodotto input[name="price"]', "69,90")
        await page.select_option('#form-prodotto select[name="line"]', "sportiva")
        await page.select_option('#form-prodotto select[name="category"]', "felpa")
        await page.fill('#form-prodotto textarea[name="description"]', "Felpa di prova creata dal test.")
        await page.fill('#form-prodotto input[name="colors"]', "Nero, Grigio")
        img = os.path.join(tempfile.gettempdir(), "tn-prova.png")
        from PIL import Image
        Image.new("RGB", (900, 900), (30, 30, 34)).save(img)
        await page.set_input_files("#carica-foto", img)
        await expect(page.locator("#foto-prodotto .foto-voce")).to_have_count(1, timeout=10000)
        await page.locator("#foto-prodotto .foto-voce input").fill("Felpa nera di prova")
        await page.click('#form-prodotto button[type="submit"]')
        await expect(page.locator("#avviso")).to_contain_text("salvato")
        ok("nuovo prodotto con foto caricata", True)
        await shot(page, "08-pannello-prodotti.png")

        # testi e contatti
        await page.click('.schede button[data-scheda="contenuti"]')
        await page.wait_for_timeout(500)
        await page.fill('#form-contenuti input[name="contatti.email"]', "info@terranova.example")
        await page.fill('#form-contenuti input[name="avviso"]', "Avviso di prova dal test")
        await page.click("#form-contenuti button")
        await expect(page.locator("#form-contenuti .messaggio")).to_contain_text("Salvato")
        ok("testi e contatti salvati", True)

        # collaboratore
        await page.click('.schede button[data-scheda="account"]')
        await page.fill('#form-utente input[name="email"]', "collaboratore@example.com")
        await page.fill('#form-utente input[name="password"]', "Collabora-2026")
        await page.click("#form-utente button")
        await expect(page.locator("#form-utente .messaggio")).to_contain_text("creato")
        ok("collaboratore aggiunto", True)

        # il sito mostra le modifiche
        pub = await ctx.new_page()
        watch(pub)
        await pub.goto(BASE + "/", wait_until="networkidle")
        await pub.wait_for_function("document.querySelectorAll('#griglia-sportiva .card').length >= 7")
        ok("il nuovo prodotto compare sul sito", "Felpa Asse" in await pub.locator("#griglia-sportiva").inner_text())
        ok("il prezzo è mostrato in euro", "69,90" in await pub.locator("#griglia-sportiva").inner_text())
        ok("l'avviso compare sul sito", await pub.locator("#avviso").inner_text() == "Avviso di prova dal test")
        ok("l'email compare nei contatti", "info@terranova.example" in await pub.locator("#recapiti").inner_text())
        await pub.close()

        # uscita
        await page.click("#esci")
        await expect(page.locator("#vista-accesso")).to_be_visible()
        r = await page.request.get(BASE + "/api/admin/richieste")
        ok("dopo l'uscita l'API del pannello è chiusa", r.status == 401)

        # collaboratore: niente backup
        await page.fill('#form-accesso input[name="email"]', "collaboratore@example.com")
        await page.fill('#form-accesso input[name="password"]', "Collabora-2026")
        await page.click("#form-accesso button")
        await expect(page.locator("#vista-pannello")).to_be_visible()
        ok("il collaboratore non vede il backup", not await page.locator('.schede button[data-scheda="backup"]').is_visible())
        r = await page.request.get(BASE + "/api/admin/backup")
        ok("e l'API glielo nega", r.status == 403)
        await page.click("#esci")

        ok("nessun errore nella console del browser", not errors, "; ".join(errors[:5]))
        await browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)} superati, {len(failed)} non superati")
    sys.exit(1 if failed else 0)


asyncio.run(main())
