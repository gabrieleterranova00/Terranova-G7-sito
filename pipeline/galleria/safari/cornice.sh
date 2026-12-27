# sh cornice.sh : sul Mac. Ritmo della pagina da sola e dentro la cornice di un altro sito, senza tocchi
cd "$(dirname "$0")" && swiftc -O cornice.swift -o prova 2>&1 | grep error; node -e '
require("../servi.cjs")(__dirname+"/../sito",{},8811); require("http").createServer((q,r)=>{r.setHeader("content-type","text/html");r.end("<style>*{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe src=http://127.0.0.1:8811/></iframe>")}).listen(8812,"127.0.0.1");
const f=(u)=>new Promise(o=>require("child_process").spawn("./prova",[u,"390","700"],{stdio:"inherit"}).on("exit",o)); f("http://127.0.0.1:8811/").then(()=>f("http://localhost:8812/")).then(()=>process.exit());'
