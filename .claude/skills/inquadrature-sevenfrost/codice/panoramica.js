// F5: la telecamera resta ferma e gira la testa. Il primo soggetto è di fronte, gli altri stanno su un arco alla stessa distanza.
// three.js: camera già posata; K = [[secondo, gradi], ...] con gradi sempre crescenti (verso destra).
const morbido = (p) => { p = Math.min(1, Math.max(0, p)); return 1 - (1 - p) ** 3; };
export function gradiA(t, K, durata = .7) { let g = K[0][1]; for (let i = 1; i < K.length; i++) g += (K[i][1] - K[i - 1][1]) * morbido((t - K[i][0]) / durata); return g + 1.2 * (t - K[0][0]); }
export function posaSoggetto(o, camera, gradi, distanza) { const a = gradi * Math.PI / 180; o.position.set(camera.position.x + distanza * Math.sin(a), o.position.y, camera.position.z - distanza * Math.cos(a)); o.rotation.y = -a; }
export function panoramica(camera, t, K) { camera.rotation.set(0, -gradiA(t, K) * Math.PI / 180, 0); }
