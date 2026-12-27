// Quanto costa un fotogramma sulla scheda grafica, e se i suoni si decodificano, senza bisogno dello schermo acceso.
// swift motore.swift <indirizzo> <file js da eseguire> : esegue lo script nella pagina e stampa quello che torna
import Cocoa
import WebKit
setvbuf(stdout, nil, _IONBF, 0); let A = CommandLine.arguments; let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let conf = WKWebViewConfiguration(); conf.websiteDataStore = .nonPersistent(); conf.mediaTypesRequiringUserActionForPlayback = []
conf.userContentController.addUserScript(WKUserScript(source: "window.__prova={ris:2.5,scalda:1};window.__err=[];addEventListener('error',e=>__err.push(e.message));for(const k of ['error','warn']){const v=console[k];console[k]=(...a)=>{__err.push(a.map(String).join(' ').slice(0,200));v.apply(console,a)}}", injectionTime: .atDocumentStart, forMainFrameOnly: false))
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: 390, height: 750), configuration: conf), fin = NSWindow(contentRect: NSRect(x: 60, y: 60, width: 390, height: 750), styleMask: [.titled], backing: .buffered, defer: false); web.setValue(false, forKey: "windowOcclusionDetectionEnabled"); fin.contentView = web; fin.orderFrontRegardless()
func attendi(_ s: Double) { RunLoop.main.run(until: Date(timeIntervalSinceNow: s)) }
web.load(URLRequest(url: URL(string: A[1])!)); let script = try! String(contentsOfFile: A[2], encoding: .utf8); attendi(1.5); var fatto = false
web.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { x in switch x { case .success(let v): print(v); case .failure(let e): print("ERRORE", (e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? e) }; fatto = true }
let f = Date(timeIntervalSinceNow: 70); while !fatto && Date() < f { attendi(0.02) }; if !fatto { print("nessuna risposta") }; exit(0)
