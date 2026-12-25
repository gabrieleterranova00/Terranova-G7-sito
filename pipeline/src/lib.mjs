// Percorsi, lettura/scrittura JSON e coda.
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const PIPE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT = path.resolve(PIPE, "..");
export const QUEUE = path.resolve(process.env.PIPELINE_QUEUE || path.join(PIPE, "queue", "week_current"));
export const DATA = path.resolve(process.env.PIPELINE_DATA || path.join(PIPE, "data"));
export const STATI = ["pending_approval", "approved", "scheduled", "published", "rejected"];

export async function readJSON(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT" && fallback !== undefined) return fallback;
    throw e;
  }
}
export async function writeJSON(file, v) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file + ".tmp", JSON.stringify(v, null, 2) + "\n");
  await fs.rename(file + ".tmp", file);
}
export const config = () => readJSON(path.join(PIPE, "config", "niche.json"));
export const manifestFile = () => path.join(QUEUE, "manifest.json");
export const manifest = () => readJSON(manifestFile(), { video: [] });
export const sha = async (file) => crypto.createHash("sha256").update(await fs.readFile(file)).digest("hex");
