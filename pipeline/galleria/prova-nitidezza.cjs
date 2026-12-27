// simula telefoni diversi e controlla che la nitidezza si comporti bene
const src = require("fs").readFileSync(__dirname + "/sito/mostra.js", "utf8"), i = src.indexOf("  // nitidezza: si abbassa mentre"), j = src.indexOf("  r.setAnimationLoop((ora)", i), corpo = src.slice(i, j).replace("ascolta = false; ", "");
function telefono(nome, base, frame, fermate) {
  const F = new Function("battiti", "piena0", "frame", "fermate", `let ris=piena0; const piena=piena0, segui={mira:0,p:0,v:0,nato:0}; let cambi=0; const scala=()=>{cambi++;}; ${corpo}
    const storia=[]; let t=0; for(let n=0;n<3000;n++){ const ms=frame(ris,t); t+=ms; segui.nato+=ms/1000; const mosso=!fermate||(t%6000)<4200; segui.mira=mosso?t/500:segui.p; segui.p=mosso?segui.mira-.5:segui.p; segui.v=mosso?2:0; qualita(ms,ms/1000); if(n%300===0) storia.push(ris.toFixed(2)); } return [storia.join(" "),"finale "+ris.toFixed(2),"cambi "+cambi, "ultimo ms "+frame(ris,t).toFixed(0)]; `);
  console.log(nome.padEnd(48), ...F(Array(40).fill(base), 2.5, frame, fermate));
}
const vs = (g) => Math.max(1, Math.ceil(g / 16.67 - .02)) * 16.67;
telefono("veloce, 60 al secondo", 16.7, () => 16.7);
telefono("veloce ma frenato a 30 (il tuo caso)", 33.3, () => 33.3);
telefono("frenato a 30, ma a vuoto sembrava 60", 16.7, () => 33.3);
telefono("frenato a 30 per 10 s, poi 60", 33.3, (r, t) => t < 10000 ? 33.3 : 16.7);
telefono("medio: 20 ms a piena nitidezza", 16.7, (r) => vs(20 * r * r / 6.25));
telefono("medio con soste", 16.7, (r) => vs(20 * r * r / 6.25), true);
telefono("lento: 45 ms a piena nitidezza", 16.7, (r) => vs(45 * r * r / 6.25));
telefono("lento per il processore, non per la grafica", 16.7, () => 50);
