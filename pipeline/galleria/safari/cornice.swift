// La pagina si misura da sola, dentro e fuori da una cornice, senza che nessuno la tocchi (i comandi da fuori valgono come un tocco e falsano la misura).
// ./prova <indirizzo> <largo> <alto>
import Cocoa
import WebKit
setvbuf(stdout, nil, _IONBF, 0); let A = CommandLine.arguments, W = Double(A[2])!, H = Double(A[3])!
let misura = """
(() => { const di = (t) => webkit.messageHandlers.di.postMessage(t); if (!document.documentElement || window.top === window && document.querySelector('iframe') || location.port === '8812') return;
 let q = [], x = 0; const b = (t) => { if (x) q.push(t - x); x = t; requestAnimationFrame(b); }; requestAnimationFrame(b); let s = 0; addEventListener('scroll', () => s++, { passive: true });
 const conto = (n) => { const k = q.sort((a, b) => a - b); di(n + ': ' + k.length + ' fotogrammi, mediano ' + (k[k.length >> 1] || 0).toFixed(1) + ' ms, 99% ' + (k[Math.floor(k.length * .99)] || 0).toFixed(1) + ', eventi di scorrimento ' + s + ', attivata ' + navigator.userActivation?.hasBeenActive); q = []; s = 0; };
 setTimeout(() => { conto('caricamento'); setTimeout(() => { conto('ferma 3 s'); const M = document.documentElement.scrollHeight - innerHeight, t0 = performance.now(), g = setInterval(() => { const u = (performance.now() - t0) / 5000; scrollTo(0, M * .14 * u); if (u >= 1) { clearInterval(g); conto('scorre 5 s'); let c = 0; const f0 = performance.now(), o = () => { c++; if (performance.now() - f0 < 2000) setTimeout(o, 8); else { di('timer: ' + c / 2 + ' al secondo'); di('fine'); } }; o(); } }, 8); }, 3000); }, 4000); })();
"""
class Bocca: NSObject, WKScriptMessageHandler { func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { print(m.frameInfo.isMainFrame ? "[sola]" : "[cornice]", m.body); if "\(m.body)" == "fine" { exit(0) } } }
let app = NSApplication.shared; app.setActivationPolicy(.accessory); let conf = WKWebViewConfiguration(); conf.websiteDataStore = .nonPersistent(); let bocca = Bocca(); conf.userContentController.add(bocca, name: "di")
conf.userContentController.addUserScript(WKUserScript(source: misura, injectionTime: .atDocumentEnd, forMainFrameOnly: false))
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: conf), fin = NSWindow(contentRect: NSRect(x: 60, y: 60, width: W, height: H), styleMask: [.titled], backing: .buffered, defer: false); web.setValue(false, forKey: "windowOcclusionDetectionEnabled"); fin.contentView = web; fin.orderFrontRegardless()
web.load(URLRequest(url: URL(string: A[1])!)); RunLoop.main.run(until: Date(timeIntervalSinceNow: 25)); print("tempo scaduto")
