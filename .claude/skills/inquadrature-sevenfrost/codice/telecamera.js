// Movimenti firma, senza dipendenze. Ogni funzione è pura: tempo in secondi -> valori.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p;
// S asimmetrica: scatto breve, frenata lunga. k = quota del tempo passata ad accelerare. Continua anche nella velocità.
export const scatto = (p, k = .26, n = 3.2) => { p = clamp(p); const v = 1 / (k / 2 + (1 - k) / n); return p < k ? v * p * p / (2 * k) : v * k / 2 + v * (1 - k) / n * (1 - Math.pow(1 - (p - k) / (1 - k), n)); };
export const morbido = (p) => { p = clamp(p); return p * p * p * (p * (p * 6 - 15) + 10); };
// F1: scala (in logaritmo, come l'occhio) da a a b
export const allontana = (t, t0, a = 1, b = .24, d = 2.3) => Math.exp(mix(Math.log(a), Math.log(b), scatto((t - t0) / d)));
// F2: gradi del giro da chiavi [[t, gradi], ...] (Hermite monotona: rallenta su ogni parola senza fermarsi)
export function giro(t, K) {
  if (t <= K[0][0]) return K[0][1]; const n = K.length; if (t >= K[n - 1][0]) return K[n - 1][1];
  const s = (i) => (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]), m = (i) => { if (i === 0 || i === n - 1) return 0; const a = s(i - 1), b = s(i); return a * b <= 0 ? 0 : 2 * a * b / (a + b) * .55; };
  let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * m(i + 1);
}
// F2: parole in cerchio. angolo = giro della telecamera; ritorna alzata (0-1) e luce (0 scura, 1 accesa) della parola i
export const paroleInCerchio = (t, tempi, i) => { const a = clamp((t - tempi[i] + .28) / .38), poi = i + 1 < tempi.length ? clamp((t - tempi[i + 1] + .1) / .3) : 0; return { alzata: 1 - Math.pow(1 - a, 3), luce: clamp((t - tempi[i] + .12) / .2) * (1 - .8 * poi) }; };
// F3: avanzamento della carrellata, quasi costante al centro
export const carrello = (t, t0, d = 2.6) => mix(clamp((t - t0) / d), morbido((t - t0) / d), .72);
// percorso unico: chiavi [t, ...valori]; interpola e poi ammorbidisce tutto con una campana larga sigma secondi
export function pista(K, fine, sigma = .16, passo = 1 / 120) {
  const N = Math.ceil(fine / passo) + 1, D = K[0].length - 1, G = [], w = Math.ceil(3 * sigma / passo), pesi = []; let S = 0;
  for (let j = -w; j <= w; j++) { const g = Math.exp(-.5 * (j * passo / sigma) ** 2); pesi.push(g); S += g; }
  for (let i = 0; i < N; i++) { const t = i * passo; let k = 0; while (k < K.length - 2 && t > K[k + 1][0]) k++; const p = morbido((t - K[k][0]) / (K[k + 1][0] - K[k][0])); G.push(Array.from({ length: D }, (_, d) => mix(K[k][d + 1], K[k + 1][d + 1], p))); }
  const L = G.map((_, i) => Array.from({ length: D }, (_, d) => { let s = 0; for (let j = -w; j <= w; j++) s += pesi[j + w] * G[clamp(i + j, 0, N - 1)][d]; return s / S; }));
  return (t) => { const x = clamp(t / passo, 0, N - 1.001), i = Math.floor(x); return L[i].map((v, d) => mix(v, L[i + 1][d], x - i)); };
}
