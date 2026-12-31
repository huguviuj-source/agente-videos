// Renderiza cuadros de un corto con Chromium (WebGL por CPU con SwiftShader).
// Uso: node render.mjs <slug> <salida> <rango "0-99" | lista "5,40,80" | "chunk0/16" | "paso6"> [--scale 0.5] [--procs 3]
//   chunkI/N: la parte I de N, repartida en bloques de 4 cuadros intercalados (así un plano lento se reparte entre todas las máquinas)
//   pasoN: un cuadro cada N (borrador para la prueba del espectador, ver tools/espectador.py)
//   --procs P: P navegadores a la vez en esta máquina (3 usa bien 4 núcleos). RESUME=1 salta los cuadros que ya existen.
// Además de los cuadros escribe cues.json y caras_*.json (dónde están las caras en cada cuadro: lo usan tools/subs.py y tools/espectador.py)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(require("child_process").execSync("npm root -g").toString().trim() + "/playwright")); }

const NP = process.argv.includes("--procs") ? +process.argv[process.argv.indexOf("--procs") + 1] : 1;
if (NP > 1) { // reparte el mismo pedido entre NP procesos hijos
  const { spawn } = await import("node:child_process"), i = process.argv.indexOf("--procs"), args = process.argv.slice(1); args.splice(i - 1, 2);
  const cod = await Promise.all(Array.from({ length: NP }, (_, k) => new Promise((r) => spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, PARTE: `${k}/${NP}` } }).on("exit", (c) => r(c ?? 1)))));
  process.exit(cod.some((c) => c) ? 1 : 0);
}
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const [slug, out, spec] = process.argv.slice(2);
const scale = process.argv.includes("--scale") ? process.argv[process.argv.indexOf("--scale") + 1] : "1";
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, r));
const port = srv.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle"],
});
const page = await browser.newPage({ viewport: { width: 600, height: 1000 } });
page.on("console", (m) => { if (m.type() === "error") console.error("[page]", m.text()); });
page.on("pageerror", (e) => console.error("[pageerror]", e.message));
await page.goto(`http://localhost:${port}/motor/web/index.html?story=${slug}&scale=${scale}&view=${process.env.VIEW || 0}`);
await page.waitForFunction(() => window.ready || window.loadError, null, { timeout: 120000 });
const err = await page.evaluate(() => window.loadError);
if (err) { console.error(err); process.exit(1); }
const total = await page.evaluate(() => window.TOTAL);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "cues.json"), JSON.stringify(await page.evaluate(() => ({ total: window.TOTAL, cues: window.CUES, music: window.MUSIC })), null, 1));
let frames = [];
let sp = spec || `0-${total - 1}`;
const BLOQUE = 4;
if (sp.startsWith("chunk")) { const [i, n] = sp.slice(5).split("/").map(Number); for (let f = 0; f < total; f++) if (Math.floor(f / BLOQUE) % n === i) frames.push(f); }
else if (sp.startsWith("paso")) { const n = Number(sp.slice(4)) || 6; for (let f = 0; f < total; f += n) frames.push(f); }
else for (const part of sp.split(",")) {
  const [a, b] = part.split("-").map(Number);
  if (b === undefined || Number.isNaN(b)) frames.push(a); else for (let f = a; f <= b; f++) frames.push(f);
}
frames = frames.filter((f) => f >= 0 && f < total);
if (process.env.PARTE) { const [k, n] = process.env.PARTE.split("/").map(Number); frames = frames.filter((f, j) => Math.floor(j / (sp.startsWith("chunk") ? BLOQUE : 1)) % n === k); }
const caras = {}, archivoCaras = path.join(out, `caras_${String(frames[0] ?? 0).padStart(4, "0")}_${frames.length}.json`);
if (process.env.RESUME && fs.existsSync(archivoCaras)) Object.assign(caras, JSON.parse(fs.readFileSync(archivoCaras, "utf8")));
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, "0")}.jpg`);
  if (process.env.RESUME && fs.existsSync(file)) continue;
  const [data, cs] = await page.evaluate((f) => { window.renderFrame(f); return [document.querySelector("canvas").toDataURL("image/jpeg", 0.95), window.caras?.() ?? []]; }, f);
  fs.writeFileSync(file, Buffer.from(data.split(",")[1], "base64")); caras[f] = cs;
  n++;
  if (n % 25 === 0 || n === frames.length) console.log(`cuadro ${f} (${n}/${frames.length}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/cuadro`);
}
fs.writeFileSync(archivoCaras, JSON.stringify(caras));
await browser.close(); srv.close();
