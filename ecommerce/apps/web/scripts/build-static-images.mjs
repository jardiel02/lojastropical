// Fotos da loja pronta: cada foto de public/img em WebP, nas larguras que o site usa.
// Guarda o resultado em public/fotos; só refaz a foto que mudou.
import { availableParallelism } from "node:os";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { STATIC_IMAGE_WIDTHS } from "../src/lib/static-images.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../public");
const from = join(root, "img");
const to = join(root, "fotos");
const manifestFile = join(root, "../.fotos/origem.json");
await mkdir(to, { recursive: true });
await mkdir(dirname(manifestFile), { recursive: true });

const manifest = existsSync(manifestFile) ? JSON.parse(await readFile(manifestFile, "utf8")) : {};
const names = (await readdir(from)).filter((n) => /\.(jpe?g|png|webp)$/i.test(n));
const outName = (name, w) => `${name.replace(/\.[^.]+$/, "")}.${name.split(".").pop().toLowerCase()}-${w}.webp`;
const wanted = new Set(names.flatMap((n) => STATIC_IMAGE_WIDTHS.map((w) => outName(n, w))));
const next = {};
let made = 0;

async function one(name) {
  const data = await readFile(join(from, name));
  const hash = createHash("sha1").update(data).digest("hex");
  next[name] = hash;
  for (const w of STATIC_IMAGE_WIDTHS) {
    const target = join(to, outName(name, w));
    if (manifest[name] === hash && existsSync(target)) continue;
    await sharp(data).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(target);
    made++;
  }
}
const queue = [...names];
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  for (let n = queue.shift(); n; n = queue.shift()) await one(n);
}));
for (const f of await readdir(to)) if (f.endsWith(".webp") && !wanted.has(f)) await rm(join(to, f)); // foto que saiu do site
await writeFile(manifestFile, JSON.stringify(next));
console.log(`[fotos] ${names.length} fotos, ${made} arquivo(s) gerado(s)`);
