# sh motore.sh <script js> : sul Mac
cd "$(dirname "$0")" && swiftc -O motore.swift -o prova 2>&1 | grep error; node -e 'require("../servi.cjs")(__dirname+"/../sito",{},8811); require("child_process").spawn("./prova",["http://127.0.0.1:8811/",process.argv[1]],{stdio:"inherit"}).on("exit",()=>process.exit())' "$1"
