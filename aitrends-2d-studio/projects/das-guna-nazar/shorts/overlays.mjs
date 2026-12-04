// Renders transparent 1080x1920 overlay PNGs (part pills + end cards) with the studio's Nunito font.
import { createRequire } from 'module';
import { fileURLToPath } from 'url'; import path from 'path';
const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(path.join(STUDIO, 'package.json'));
const { chromium } = require('playwright');
const OUT = process.argv[2], FONT = path.join(STUDIO, 'node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2');
const B64 = (await import('fs')).readFileSync(FONT).toString('base64');
const css = `@font-face{font-family:N;src:url(data:font/woff2;base64,${B64}) format('woff2');font-weight:900}
html,body{margin:0;width:1080px;height:1920px;background:transparent;font-family:N;font-weight:900;overflow:hidden}
.pill{position:absolute;left:50%;top:120px;transform:translateX(-50%);padding:10px 34px;border-radius:40px;background:#d64a33;color:#fff6e6;font-size:40px;letter-spacing:2px;box-shadow:0 6px 18px rgba(0,0,0,.5)}
.dim{position:absolute;left:0;top:0;width:1080px;height:1920px;background:rgba(5,5,12,.6)}
.card{position:absolute;left:90px;top:700px;width:900px;height:520px;border-radius:36px;background:rgba(10,10,22,.88);border:4px solid rgba(255,212,126,.75);box-shadow:0 20px 60px rgba(0,0,0,.6);text-align:center}
.l1{margin-top:70px;color:#fff6e6;font-size:64px}.l2{margin-top:18px;color:#ffd47e;font-size:96px;text-shadow:0 0 30px rgba(255,190,90,.55)}
.btn{display:inline-block;margin-top:40px;padding:16px 46px;border-radius:50px;background:#3a8ad6;color:#fff;font-size:52px}`;
const shots = [
  ['pill1', `<div class="pill">PART 1/3</div>`], ['pill2', `<div class="pill">PART 2/3</div>`], ['pill3', `<div class="pill">PART 3/3</div>`],
  ['end1', `<div class="dim"></div><div class="card"><div class="l1">AAGE KYA HUA?</div><div class="l2">PART 2/3 DEKHO</div><div class="btn">+ FOLLOW KARO</div></div>`],
  ['endc', `<div class="dim"></div><div class="card"><div class="l1">POORI KAHANI DEKHO</div><div class="l2">PART 1 SE</div><div class="btn">+ FOLLOW KARO</div></div>`],
  ['end2', `<div class="dim"></div><div class="card"><div class="l1">AAGE KYA HUA?</div><div class="l2">PART 3/3 DEKHO</div><div class="btn">+ FOLLOW KARO</div></div>`],
];
const b = await chromium.launch({ ...(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [name, html] of shots) { await p.setContent(`<!doctype html><style>${css}</style>${html}`); await p.evaluate(async () => { await document.fonts.load('900 40px N'); await document.fonts.ready; }); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/${name}.png`, omitBackground: true }); }
await b.close(); console.log('overlays ok');
