#!/usr/bin/env bun
// Gabarito do build para o GitHub Pages (molde: petroleo, electra, cantography). Copiar para scripts/build.js
// e ajustar só o bloco SITE. Foco no tempo até o primeiro quadro:
//  - JS em dois arquivos com o hash do conteúdo no nome: vendor (MapLibre, pmtiles… quase nunca muda) e app;
//    quem volta depois de um deploy só baixa o app de novo;
//  - CSS todo embutido e minificado (zero ida e volta antes da primeira pintura);
//  - dados/ copiado como está: os nomes já trazem o hash; PMTiles é lido por pedaços (Range);
//  - sw.js com o nome do cache trocado pelo commit: cada deploy instala um worker novo;
//  - no fim, o tamanho de cada peça em gzip (o número que vai para o README).
import { minify } from "html-minifier-terser";
import { minify as terser } from "terser";
import { transform } from "lightningcss";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "fs";
import { join } from "path";

// ── SITE: o que muda de projeto para projeto ──
const NOME = "meusite";                       // prefixo do cache do service worker
const DADOS = "dados";                        // pasta copiada como está (nomes com hash); null se não houver
const VENDOR = /(^|\/)vendor\//;              // scripts que vão para o vendor.<hash>.js
const JA_MIN = /maplibre|\.min\.js$/;         // vendor que já vem minificado: não passa no terser de novo
const SOLTOS = ["favicon.svg", "apple-touch-icon.png", "icon-512.png", "manifest.webmanifest", "og.jpg", "robots.txt"];
const PASTAS = ["tour"];                      // páginas extras copiadas inteiras (o /tour/ do webdoc)
const SOB_DEMANDA = [];                       // [origem, destino, módulo?]: só baixa quando o visitante liga (ex.: three.js)

const ROOT = new URL("..", import.meta.url).pathname;
const DIST = join(ROOT, "dist");
rmSync(DIST, { recursive: true, force: true });   // do zero: nada removido do site sobra em dist/
mkdirSync(join(DIST, "js"), { recursive: true });
const ler = (p) => readFileSync(join(ROOT, p), "utf-8");
const hash = (s) => new Bun.CryptoHasher("sha256").update(s).digest("hex").slice(0, 8);
const sha = (process.env.GITHUB_SHA || Bun.spawnSync(["git", "rev-parse", "HEAD"], { cwd: ROOT }).stdout.toString().trim() || "dev").slice(0, 8);
const TERSER = { compress: { passes: 2 }, mangle: true, format: { comments: false } };

let html = ler("index.html");

// ── JS: vendor e app, com hash ──
const scripts = [...html.matchAll(/<script src="([^"]+)"( defer)?><\/script>\n?/g)];
let vendor = "", app = "";
for (const [, src] of scripts) {
  const code = ler(src.split("?")[0]);
  if (VENDOR.test(src)) vendor += (JA_MIN.test(src) ? code : (await terser(code, TERSER)).code) + "\n;";
  else app += (await terser(code, TERSER)).code + "\n;";   // sem toplevel: os scripts conversam por globais
}
const vendorNome = `js/vendor.${hash(vendor)}.js`, appNome = `js/app.${hash(app)}.js`;
if (vendor) writeFileSync(join(DIST, vendorNome), vendor);
writeFileSync(join(DIST, appNome), app);
for (const s of scripts) html = html.replace(s[0], "");
html = html.replace(/<link rel="preload" href="[^"]*vendor\/[^"]+\.js"[^>]*>\n?/g, "");
const pre = (vendor ? `<link rel="preload" href="${vendorNome}" as="script">` : "") + `<link rel="preload" href="${appNome}" as="script">`;
html = html.replace("</head>", `${pre}</head>`);
html = html.replace("</body>", (vendor ? `<script src="${vendorNome}"></script>` : "") + `<script src="${appNome}"></script>\n` +
  `<script>if(location.protocol!=='file:'&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script></body>`);

// ── CSS: tudo embutido e minificado (o do vendor também: estiliza controles que pintam logo) ──
const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">\n?/g)];
const { code: css } = transform({ filename: "x.css", code: Buffer.from(links.map(([, h]) => ler(h)).join("\n")), minify: true });
for (const l of links) html = html.replace(l[0], "");
html = html.replace("</head>", `<style>${css}</style></head>`);

html = await minify(html, { collapseWhitespace: true, removeComments: true, removeRedundantAttributes: true,
  useShortDoctype: true, minifyJS: true, sortAttributes: true });
writeFileSync(join(DIST, "index.html"), html);

// ── o resto ──
if (DADOS && existsSync(join(ROOT, DADOS))) cpSync(join(ROOT, DADOS), join(DIST, DADOS), { recursive: true, filter: (f) => !f.endsWith(".md") && !f.endsWith(".DS_Store") });
const sw = ler("sw.js").replace(/^const V = '[^']*';/m, `const V = '${NOME}-${sha}';`);
if (!sw.includes(`${NOME}-${sha}`)) throw new Error("sw.js: não achei a linha const V = '…';");
writeFileSync(join(DIST, "sw.js"), (await terser(sw, { ...TERSER, toplevel: true })).code);
for (const f of SOLTOS) if (existsSync(join(ROOT, f))) copyFileSync(join(ROOT, f), join(DIST, f));
for (const p of PASTAS) if (existsSync(join(ROOT, p))) cpSync(join(ROOT, p), join(DIST, p), { recursive: true });
for (const [de, para, modulo] of SOB_DEMANDA) {
  mkdirSync(join(DIST, para, ".."), { recursive: true });
  if (/\.min\.js$/.test(de) || !de.endsWith(".js")) copyFileSync(join(ROOT, de), join(DIST, para));
  else writeFileSync(join(DIST, para), (await terser(ler(de), { ...TERSER, module: !!modulo })).code);
}
writeFileSync(join(DIST, ".nojekyll"), "");

// ── tamanhos ──
const kb = (n) => (n / 1024).toFixed(1) + " KB";
const gz = (p) => Bun.gzipSync(readFileSync(join(DIST, p))).length;
for (const f of ["index.html", ...(vendor ? [vendorNome] : []), appNome]) console.log(`${f.padEnd(24)} ${kb(statSync(join(DIST, f)).size)} (${kb(gz(f))} gzip)`);
console.log(`sw ${NOME}-${sha}`);
