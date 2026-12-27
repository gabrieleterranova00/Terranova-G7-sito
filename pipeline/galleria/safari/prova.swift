// Prova la galleria nel motore di Safari (stesso dell'iPhone), con dita finte e misure vere.
// swift prova.swift <indirizzo> <largo> <alto> <scala schermo> <cornice: si|no> <uscita>
import Cocoa
import WebKit
let A = CommandLine.arguments, indirizzo = A[1], W = Double(A[2])!, H = Double(A[3])!, cornice = A[5] == "si", uscita = A[6]
let strumenti = """
(() => { if (window.__m) return; const m = window.__m = { rAF: [], err: [], suono: null, eventi: 0 }; Object.defineProperty(window, 'devicePixelRatio', { get: () => \(A[4]) });
 addEventListener('error', (e) => m.err.push('errore ' + e.message)); addEventListener('unhandledrejection', (e) => m.err.push('promessa ' + (e.reason && e.reason.message || e.reason)));
 for (const k of ['error', 'warn']) { const v = console[k]; console[k] = (...a) => { m.err.push(k + ' ' + a.map((x) => x && x.message || String(x)).join(' ').slice(0, 200)); v.apply(console, a); }; }
 m.tocchi = []; for (const k of ['pointerdown', 'pointerup', 'click', 'touchend']) addEventListener(k, (e) => m.tocchi.push(k + ':' + e.target.tagName + '.' + e.target.className + (e.isTrusted ? '' : ' finto')), true);
 let x = 0; const b = (t) => { if (x) m.rAF.push([t, t - x, window.scrollY]); x = t; requestAnimationFrame(b); }; requestAnimationFrame(b);
 const C = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (d === this.context.destination && !m.suono) { const a = this.context.createAnalyser(); a.fftSize = 8192; C.call(this, a); m.suono = a; m.ctx = this.context; } return C.call(this, d, ...r); };
 const S = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { m.eventi++; return S.apply(this, a); };
 m.livello = () => { if (!m.suono) return 'nessun audio'; const f = new Float32Array(8192); m.suono.getFloatTimeDomainData(f); let s = 0; for (const v of f) s += v * v; return m.ctx.state + ' ' + (10 * Math.log10(s / 8192 + 1e-12)).toFixed(0) + ' dB, suoni ' + m.eventi; };
 m.ritmo = (da) => { const q = m.rAF.filter((r) => r[0] >= da).map((r) => r[1]).sort((a, b) => a - b); if (!q.length) return 'niente'; const p = (k) => q[Math.min(q.length - 1, Math.floor(q.length * k))].toFixed(1); return q.length + ' fotogrammi, mediano ' + p(.5) + ' ms, 95% ' + p(.95) + ', 99% ' + p(.99) + ', peggiore ' + q[q.length - 1].toFixed(0) + ', oltre 25 ms: ' + q.filter((v) => v > 25).length; };
 m.scorri = (a, b, secondi) => new Promise((ok) => { const M = document.documentElement.scrollHeight - innerHeight, t0 = performance.now(), n0 = t0; const giro = (t) => { const u = Math.min(1, (t - t0) / 1000 / secondi); scrollTo(0, M * (a + (b - a) * u)); u < 1 ? requestAnimationFrame(giro) : ok(m.ritmo(n0)); }; requestAnimationFrame(giro); });
})();
"""
class Prova: NSObject, WKNavigationDelegate { var pronta = false; func webView(_ w: WKWebView, didFinish n: WKNavigation!) { pronta = true }; func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("fallita", e); exit(1) }; func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("fallita", e); exit(1) } }
setvbuf(stdout, nil, _IONBF, 0)
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let conf = WKWebViewConfiguration(); conf.websiteDataStore = .nonPersistent(); conf.mediaTypesRequiringUserActionForPlayback = CommandLine.arguments.count > 7 ? .all : []
conf.userContentController.addUserScript(WKUserScript(source: strumenti, injectionTime: .atDocumentStart, forMainFrameOnly: false))
let fin = NSWindow(contentRect: NSRect(x: 60, y: 60, width: W, height: H), styleMask: [.titled], backing: .buffered, defer: false); fin.title = "Prova SEVENFROST"; fin.level = .floating
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: conf), prova = Prova(); web.navigationDelegate = prova; web.setValue(false, forKey: "windowOcclusionDetectionEnabled"); fin.contentView = web; fin.orderFrontRegardless()
func attendi(_ s: Double) { RunLoop.main.run(until: Date(timeIntervalSinceNow: s)) }
// la pagina può stare dentro un'altra (come nel link di Claude): si parla con la cornice giusta
var quadro: WKFrameInfo? = nil
class Orecchio: NSObject, WKScriptMessageHandler { func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { if m.frameInfo.isMainFrame != cornice { quadro = m.frameInfo } } }
let orecchio = Orecchio(); conf.userContentController.add(orecchio, name: "eccomi"); conf.userContentController.addUserScript(WKUserScript(source: "webkit.messageHandlers.eccomi.postMessage(1)", injectionTime: .atDocumentEnd, forMainFrameOnly: false))
@discardableResult func js(_ s: String, _ max: Double = 14) -> String { var r: String? = nil; web.callAsyncJavaScript(s, arguments: [:], in: quadro, in: .page) { x in switch x { case .success(let v): r = "\(v)"; case .failure(let e): r = "ERRORE \(e.localizedDescription) \((e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? "")" } }; let f = Date(timeIntervalSinceNow: max); while r == nil && Date() < f { attendi(0.02) }; return r ?? "nessuna risposta" }
func tocca(_ x: Double, _ y: Double) { let p = NSPoint(x: x, y: H - y); for (t, c) in [(NSEvent.EventType.leftMouseDown, 1.0), (.leftMouseUp, 0.0)] { let e = NSEvent.mouseEvent(with: t, location: p, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: fin.windowNumber, context: nil, eventNumber: 0, clickCount: 1, pressure: Float(c))!; fin.sendEvent(e); attendi(0.06) } }
func foto(_ n: String) { var ok = false; web.takeSnapshot(with: nil) { i, _ in if let i, let t = i.tiffRepresentation, let b = NSBitmapImageRep(data: t), let d = b.representation(using: .png, properties: [:]) { try? d.write(to: URL(fileURLWithPath: uscita + "-" + n + ".png")) }; ok = true }; let f = Date(timeIntervalSinceNow: 5); while !ok && Date() < f { attendi(0.02) } }
web.load(URLRequest(url: URL(string: indirizzo)!)); let limite = Date(timeIntervalSinceNow: 20); while (!prova.pronta || quadro == nil) && Date() < limite { attendi(0.05) }
print("caricata, cornice:", cornice, "visibile:", js("return document.visibilityState")); let t0 = Date(); while js("return !!document.querySelector('#attesa.via')") != "1" && Date().timeIntervalSince(t0) < 25 { attendi(0.1) }
attendi(3); if (Int(js("return __m.rAF.length")) ?? 0) < 5 { print("la finestra non disegna"); exit(2) }
// il comando da fuori vale come un tocco vero
js("document.querySelector('.accendi').click()"); attendi(2.2); print("dopo il tocco:", js("return __m.livello() + ' · pulsante: ' + document.querySelector('.accendi').textContent"))
attendi(14); print("entra da sola:", js("return __m.ritmo(performance.now()-14000) + ' · a ' + Math.round(scrollY) + ' di ' + (document.documentElement.scrollHeight-innerHeight) + ' · ' + __m.livello() + ' · invito ' + document.querySelector('.continua').className")); foto("1")
for (a, b, s) in [(0.11, 0.42, 9.0), (0.42, 0.78, 9.0), (0.78, 0.835, 3.0)] { print("scorre \(a)-\(b):", js("return await __m.scorri(\(a),\(b),\(s))"), "·", js("return __m.livello()")) }
attendi(1.6); foto("2"); attendi(3.2); print("G7 sulla parete:", js("return __m.ritmo(performance.now()-4500)")); foto("3")
print("scorre fino in fondo:", js("return await __m.scorri(.835,1,9)"), "·", js("return __m.livello()")); attendi(1.5); foto("4"); print("fermo in fondo:", js("return __m.ritmo(performance.now()-1400)"))
print("tela:", js("const c=document.querySelector('#scena'); return c.width+'x'+c.height"), "errori:", js("return JSON.stringify(__m.err.slice(0,8))")); exit(0)
