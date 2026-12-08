// Renderiza cuadros de un corto con Chromium (WebGL por CPU con SwiftShader).
// Uso: node render.mjs <slug> <salida> <rango "0-99" | lista "5,40,80"> [--scale 0.5]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(require("child_process").execSync("npm root -g").toString().trim() + "/playwright")); }

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const [slug, out, spec] = process.argv.slice(2);
const scale = process.argv.includes("--scale") ? process.argv[process.argv.indexOf("--scale") + 1] : "1";
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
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
if (sp.startsWith("chunk")) { const [i, n] = sp.slice(5).split("/").map(Number); const per = Math.ceil(total / n); sp = `${i * per}-${Math.min(total, (i + 1) * per) - 1}`; }
for (const part of sp.split(",")) {
  const [a, b] = part.split("-").map(Number);
  if (b === undefined || Number.isNaN(b)) frames.push(a); else for (let f = a; f <= b; f++) frames.push(f);
}
frames = frames.filter((f) => f >= 0 && f < total);
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, "0")}.jpg`);
  if (process.env.RESUME && fs.existsSync(file)) continue;
  const data = await page.evaluate((f) => { window.renderFrame(f); return document.querySelector("canvas").toDataURL("image/jpeg", 0.95); }, f);
  fs.writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
  n++;
  if (n % 25 === 0 || n === frames.length) console.log(`cuadro ${f} (${n}/${frames.length}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/cuadro`);
}
await browser.close(); srv.close();
