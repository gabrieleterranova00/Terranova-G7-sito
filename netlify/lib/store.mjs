// Persistent storage.
// On Netlify: Netlify Blobs (a key-value store that comes with the site, no external database needed).
// Locally and in the tests: plain files in the folder named by TN_LOCAL_STORE.
import { promises as fs } from "node:fs";
import path from "node:path";

const stores = new Map();

export async function store(name) {
  const local = process.env.TN_LOCAL_STORE;
  const key = `${local || "blobs"}::${name}`;
  if (stores.has(key)) return stores.get(key);
  const s = local ? fileStore(path.join(local, name)) : await blobStore(name);
  stores.set(key, s);
  return s;
}

async function blobStore(name) {
  const { getStore } = await import("@netlify/blobs");
  const b = getStore({ name, consistency: "strong" });
  return {
    async getJSON(k) {
      return (await b.get(k, { type: "json" })) ?? null;
    },
    async setJSON(k, v) {
      await b.setJSON(k, v);
    },
    async getBinary(k) {
      const r = await b.getWithMetadata(k, { type: "arrayBuffer" });
      return r ? { data: new Uint8Array(r.data), metadata: r.metadata || {} } : null;
    },
    async setBinary(k, data, metadata) {
      await b.set(k, data, { metadata });
    },
    async del(k) {
      await b.delete(k);
    },
    async list(prefix = "") {
      const { blobs } = await b.list({ prefix });
      return blobs.map((x) => x.key);
    },
  };
}

function fileStore(dir) {
  const file = (k) => path.join(dir, encodeURIComponent(k));
  const ensure = () => fs.mkdir(dir, { recursive: true });
  const read = async (p) => {
    try {
      return await fs.readFile(p);
    } catch (e) {
      if (e.code === "ENOENT") return null;
      throw e;
    }
  };
  return {
    async getJSON(k) {
      const b = await read(file(k));
      return b ? JSON.parse(b.toString("utf8")) : null;
    },
    async setJSON(k, v) {
      await ensure();
      const tmp = file(k) + ".tmp";
      await fs.writeFile(tmp, JSON.stringify(v));
      await fs.rename(tmp, file(k));
    },
    async getBinary(k) {
      const b = await read(file(k));
      if (!b) return null;
      const m = await read(file(k) + ".meta");
      return { data: new Uint8Array(b), metadata: m ? JSON.parse(m.toString("utf8")) : {} };
    },
    async setBinary(k, data, metadata) {
      await ensure();
      await fs.writeFile(file(k), Buffer.from(data));
      await fs.writeFile(file(k) + ".meta", JSON.stringify(metadata || {}));
    },
    async del(k) {
      await fs.rm(file(k), { force: true });
      await fs.rm(file(k) + ".meta", { force: true });
    },
    async list(prefix = "") {
      let names = [];
      try {
        names = await fs.readdir(dir);
      } catch (e) {
        if (e.code === "ENOENT") return [];
        throw e;
      }
      return names
        .filter((n) => !n.endsWith(".meta") && !n.endsWith(".tmp"))
        .map((n) => decodeURIComponent(n))
        .filter((k) => k.startsWith(prefix))
        .sort();
    },
  };
}
