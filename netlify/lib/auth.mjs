// Administrators: password hashing (scrypt), sessions in the store, roles, login throttling.
import crypto from "node:crypto";
import { promisify } from "node:util";
import { store } from "./store.mjs";
import { HttpError, cookies } from "./http.mjs";

const scrypt = promisify(crypto.scrypt);
export const COOKIE = "__Host-tn_sess";
export const SESSION_HOURS = 12;
export const ROLES = ["proprietario", "collaboratore"];

export const normEmail = (e) => String(e || "").trim().toLowerCase();
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const userKey = (email) => `users/${sha(normEmail(email))}`;

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password, stored) {
  try {
    const [alg, N, r, p, saltB64, keyB64] = String(stored).split("$");
    if (alg !== "scrypt") return false;
    const expected = Buffer.from(keyB64, "base64");
    const key = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(N), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024,
    });
    return crypto.timingSafeEqual(key, expected);
  } catch {
    return false;
  }
}

export function checkPasswordStrength(pw) {
  if (typeof pw !== "string" || pw.length < 10) throw new HttpError(400, "La password deve avere almeno 10 caratteri.");
  if (pw.length > 200) throw new HttpError(400, "La password è troppo lunga.");
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) throw new HttpError(400, "La password deve contenere lettere e numeri.");
}

export async function getUser(email) {
  return (await store("terranova")).getJSON(userKey(email));
}

export async function saveUser(user) {
  await (await store("terranova")).setJSON(userKey(user.email), user);
}

export async function deleteUser(email) {
  await (await store("terranova")).del(userKey(email));
}

export async function listUsers() {
  const s = await store("terranova");
  const keys = await s.list("users/");
  const users = await Promise.all(keys.map((k) => s.getJSON(k)));
  return users.filter(Boolean);
}

export async function createSession(user) {
  const s = await store("terranova");
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  await s.setJSON(`sessions/${sha(token)}`, { email: user.email, created: now, exp: now + SESSION_HOURS * 3600_000 });
  return token;
}

export function sessionCookie(token, maxAge = SESSION_HOURS * 3600) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export async function destroySession(req) {
  const token = cookies(req)[COOKIE];
  if (token) await (await store("terranova")).del(`sessions/${sha(token)}`);
}

export async function destroyAllSessions(email) {
  const s = await store("terranova");
  for (const k of await s.list("sessions/")) {
    const sess = await s.getJSON(k);
    if (!sess || normEmail(sess.email) === normEmail(email) || sess.exp < Date.now()) await s.del(k);
  }
}

// The signed-in user, or an HttpError: 401 if not signed in, 403 if the role is not allowed.
export async function requireUser(req, roles = ROLES) {
  const token = cookies(req)[COOKIE];
  if (!token || token.length > 100) throw new HttpError(401, "Accesso richiesto.");
  const s = await store("terranova");
  const key = `sessions/${sha(token)}`;
  const sess = await s.getJSON(key);
  if (!sess || sess.exp < Date.now()) {
    if (sess) await s.del(key);
    throw new HttpError(401, "Sessione scaduta: accedi di nuovo.");
  }
  const user = await getUser(sess.email);
  if (!user || user.disabled) {
    await s.del(key);
    throw new HttpError(401, "Accesso richiesto.");
  }
  if (!roles.includes(user.role)) throw new HttpError(403, "Non hai i permessi per questa operazione.");
  return user;
}

export const publicUser = (u) => ({ email: u.email, nome: u.nome || "", role: u.role, createdAt: u.createdAt });

export function tokenMatches(given, expected) {
  if (!expected || expected.length < 20 || typeof given !== "string") return false;
  const a = Buffer.from(sha(given)), b = Buffer.from(sha(expected));
  return crypto.timingSafeEqual(a, b);
}

// Throttling: a counter per key in the store; too many hits inside the window gives 429.
export async function rateLimit(bucket, id, max, windowMs, { count = true } = {}) {
  const s = await store("terranova");
  const salt = process.env.TN_HASH_SALT || "terranova";
  const key = `rl/${bucket}/${sha(salt + "|" + id)}`;
  const now = Date.now();
  let r = await s.getJSON(key);
  if (!r || r.reset < now) r = { n: 0, reset: now + windowMs };
  if (r.n >= max) {
    const minutes = Math.ceil((r.reset - now) / 60000);
    throw new HttpError(429, `Troppi tentativi. Riprova tra ${minutes} minut${minutes === 1 ? "o" : "i"}.`);
  }
  if (count) {
    r.n += 1;
    await s.setJSON(key, r);
  }
  return { key, record: r };
}

export async function clearRateLimit(bucket, id) {
  const s = await store("terranova");
  const salt = process.env.TN_HASH_SALT || "terranova";
  await s.del(`rl/${bucket}/${sha(salt + "|" + id)}`);
}
