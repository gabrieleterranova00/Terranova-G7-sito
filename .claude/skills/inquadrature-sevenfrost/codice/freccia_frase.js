// F3: freccia a pennello che respira e frase che si compone, ancorate a un punto del mondo.
// HTML: <svg><path/><path/></svg> per la freccia; <div id="frase"> con un <p data-q="secondo"> per riga e un <i> per lettera
//   #frase{position:absolute;left:0;top:0;width:0;height:0;text-align:center} #frase p{position:absolute;left:-520px;width:1040px;white-space:nowrap} #frase i{display:inline-block;white-space:pre}
// proietta(t) deve dare [x, y, pixel per unità] del punto del mondo scelto nel vuoto, con la stessa telecamera della scena.
const clamp = (x) => Math.min(1, Math.max(0, x)), fra = (t, a, b) => clamp((t - a) / (b - a)), esce = (p, n = 3) => 1 - (1 - clamp(p)) ** n;
export function frase(t, { proietta, riferimento, inizio, fine, div, righe, pennello }) {
  const on = t > inizio - .02 && t < fine + .32, [asta, punta] = pennello;
  div.style.display = on ? "block" : "none"; pennello.forEach((e) => e.style.display = on ? "block" : "none"); if (!on) return;
  const [x, y, s] = proietta(t), k = s / proietta(riferimento)[2], op = 1 - fra(t, fine, fine + .3);
  div.style.transform = `translate(${x}px,${y}px) scale(${k})`; div.style.opacity = op;
  // lettere: dal 34% alla misura piena, distanziate che si stringono
  for (const { da, lettere } of righe) { const m = (lettere.length - 1) / 2; lettere.forEach((c, i) => { const p = esce(fra(t, da - .08 + i * .010, da + .42 + i * .010)); c.style.opacity = clamp(p * 2.2); c.style.transform = `translateX(${(1 - p) * (i - m) * 16}px) scale(${.34 + .66 * p})`; }); }
  // asta: spessore variabile; g cambia ogni 0,35 s e la ridisegna un poco diversa
  const p = esce(fra(t, inizio, inizio + .38), 2), g = Math.floor(t / .35), H = (u) => [x + k * (-360 + 700 * u), y + k * (-70 - 54 * Math.sin(Math.PI * u * .92) + 16 * u + 3.5 * Math.sin(u * 7 + g * 2.1))], n = 34, A = [], C = [];
  for (let j = 0; j <= n; j++) { const u = j / n * p, [a, b] = H(u), [a2, b2] = H(u + .01), l = Math.hypot(a2 - a, b2 - b) || 1, w = k * (3 + 11 * Math.sin(Math.PI * Math.min(1, .10 + u * .80)) ** .7 + 1.8 * Math.sin(u * 21 + g * 1.7)); A.push([a - (b2 - b) / l * w, b + (a2 - a) / l * w]); C.unshift([a + (b2 - b) / l * w, b - (a2 - a) / l * w]); }
  asta.setAttribute("d", "M" + [...A, ...C].map((c) => c.map((v) => v.toFixed(1)).join(",")).join("L") + "Z");
  const h = esce(fra(t, inizio + .28, inizio + .46), 2), [ax, ay] = H(p), [bx, by] = H(p - .05), an = Math.atan2(ay - by, ax - bx), L = 84 * h * k, br = (q) => [ax + L * Math.cos(an + Math.PI + q), ay + L * Math.sin(an + Math.PI + q)], m1 = br(.58 + .03 * Math.sin(g * 1.3)), m2 = br(-.56 + .03 * Math.sin(g * 2.2)), cx = 13 * k * Math.cos(an), cy = 13 * k * Math.sin(an);
  punta.setAttribute("d", `M${m1}L${ax + cx * 1.6},${ay + cy * 1.6}L${m2}L${m2[0] - cx * .9},${m2[1] - cy * .9 + 8 * k}L${ax - cx * 1.1},${ay - cy * 1.1}L${m1[0] - cx * .9},${m1[1] - cy * .9 - 8 * k}Z`);
  pennello.forEach((e) => e.style.opacity = op);
}
