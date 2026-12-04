// engine/player.js — loads a project, maps global time -> shot, renders frames deterministically.
// window.renderFrame(frameIndex) draws one frame onto #main. Used by render.mjs (headless).
import { E, V, setStyle, getShot, clamp, ease, prog, alpha, text, FONTS } from './core.js';
import { STYLES } from './styles.js';
import { captions } from './ui2d.js';

const q = new URLSearchParams(location.search);
const PROJ = '/project';
const RES = { '720p': 720, '1080p': 1080, '1440p': 1440, '2160p': 2160, '4k': 2160 };
let main, mg, bufA, bufB, glCanvas, grainTiles = [], three = null;
const errors = (window.ERRORS = []);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

async function loadFonts() {
  const F = [['Fredoka', '600', 'fredoka/files/fredoka-latin-600-normal.woff2'], ['Fredoka', '700', 'fredoka/files/fredoka-latin-700-normal.woff2'],
    ['Nunito', '800', 'nunito/files/nunito-latin-800-normal.woff2'], ['Nunito', '900', 'nunito/files/nunito-latin-900-normal.woff2'],
    ['Playfair Display', '900', 'playfair-display/files/playfair-display-latin-900-italic.woff2', 'italic'], ['Kalam', '400', 'kalam/files/kalam-latin-400-normal.woff2'], ['Kalam', '700', 'kalam/files/kalam-latin-700-normal.woff2']];
  for (const [fam, w, file, style] of F) { try { const ff = new FontFace(fam, `url(/node_modules/@fontsource/${file})`, { weight: w, style: style || 'normal' }); await ff.load(); document.fonts.add(ff); } catch (e) { console.log('font missing', fam, w); } }
}
async function boot() {
  const cfg = await (await fetch(`${PROJ}/config.json`)).json();
  const story = await (await fetch(`${PROJ}/story/shots.json`)).json();
  let words = []; try { const r = await fetch(`${PROJ}/timeline/words.json`); if (r.ok) words = await r.json(); } catch {}
  const vertical = (cfg.aspect || '16:9') === '9:16';
  const short = RES[cfg.resolution || '1080p'] || 1080, long = Math.round((short * 16) / 9 / 2) * 2;
  const scale = +(q.get('scale') || 1);
  const outW = Math.round(((vertical ? short : long) * scale) / 2) * 2, outH = Math.round(((vertical ? long : short) * scale) / 2) * 2;
  Object.assign(E, { vertical, W: vertical ? 1080 : 1920, H: vertical ? 1920 : 1080, fps: cfg.fps || 24, cfg, words: words.words || words, shots: story.shots, outW, outH });
  E.PX = outW / E.W;
  setStyle(q.get('style') || cfg.style || 'dusk');
  await loadFonts();
  main = document.getElementById('main'); main.width = outW; main.height = outH; mg = main.getContext('2d', { willReadFrequently: true });
  buildLUT();
  bufA = mk(outW, outH); bufB = mk(outW, outH);
  const gw = Math.ceil(outW / 2), gh = Math.ceil(outH / 2);
  for (let k = 0; k < 4; k++) { const c = mk(gw, gh), x = c.getContext('2d'), id = x.createImageData(gw, gh); let s = 1234 + k * 999; for (let i = 0; i < id.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = s >>> 24; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); grainTiles.push(c); }
  const list = await (await fetch(`/__manifest`)).json();
  for (const f of list) { try { await import(f); } catch (e) { errors.push(`import ${f}: ${e.message}`); console.log('IMPORT ERROR', f, e.message); } }
  if (E.shots.some(s => getShot(s.id)?.kind === '3d')) { three = await import('./three-kit.js'); glCanvas = mk(outW, outH); three.getRenderer(glCanvas); }
  const dur = story.duration || E.shots[E.shots.length - 1].end;
  window.DURATION = dur; window.TOTAL_FRAMES = Math.ceil(dur * E.fps); window.OUT = [outW, outH];
  window.SHOT_LIST = E.shots.map(s => ({ id: s.id, start: s.start, end: s.end, ok: !!getShot(s.id) }));
  window.READY = true;
}

// colour grade: per-channel lift/gamma/gain + contrast as LUTs, saturation per pixel
let LUT = null, SAT = 1;
function buildLUT() {
  const gr = E.style.grade || {}; const lift = gr.lift || [0, 0, 0], gam = gr.gamma || [1, 1, 1], gain = gr.gain || [1, 1, 1], con = gr.contrast ?? 1; SAT = gr.sat ?? 1;
  const ident = con === 1 && lift.every(v => v === 0) && gam.every(v => v === 1) && gain.every(v => v === 1);
  if (ident && SAT === 1) { LUT = null; return; }
  LUT = [0, 1, 2].map(c => { const a = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) { let x = i / 255; x = clamp((x - 0.5) * con + 0.5); x = clamp(gain[c] * (x + lift[c] * (1 - x))); x = Math.pow(x, 1 / gam[c]); a[i] = Math.round(x * 255); } return a; });
}
function applyGrade(W, H, R0) {
  if (!LUT) return; const rc = R0 || [0, 0, W, H]; const img = mg.getImageData(...rc), d = img.data, [R, G, B] = LUT, s = SAT;
  for (let i = 0; i < d.length; i += 4) {
    let r = R[d[i]], g = G[d[i + 1]], b = B[d[i + 2]];
    if (s !== 1) { const l = 0.2126 * r + 0.7152 * g + 0.0722 * b; r = l + (r - l) * s; g = l + (g - l) * s; b = l + (b - l) * s; }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  mg.putImageData(img, rc[0], rc[1]);
}
function shotIndexAt(t) { const S = E.shots; for (let i = 0; i < S.length; i++) if (t < S[i].end) return i; return S.length - 1; }
const cache3D = new Map();
function state3D(shot, def, info) {
  if (cache3D.has(shot.id)) return cache3D.get(shot.id);
  for (const [k, v] of cache3D) if (cache3D.size >= 2) { v.dispose?.(); v.stage?.dispose?.(); cache3D.delete(k); }
  const st = def.init(three, info); cache3D.set(shot.id, st); return st;
}
// full-frame mode: where a shot painted nothing (above/below its set), continue its edge colours instead of showing black
let efC = null;
function edgeFill(buf) {
  const w = 36, h = 64; if (!efC) efC = mk(w, h); const x = efC.getContext('2d', { willReadFrequently: true });
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = true; x.drawImage(buf, 0, 0, w, h); x.globalCompositeOperation = 'source-over';
  const im = x.getImageData(0, 0, w, h), d = im.data; let holes = 0;
  for (let c = 0; c < w; c++) { let first = -1, last = -1; for (let r = 0; r < h; r++) if (d[(r * w + c) * 4 + 3] > 250) { if (first < 0) first = r; last = r; }
    if (first < 0) { holes++; continue; }
    for (let r = 0; r < h; r++) { const src = r < first ? first : r > last ? last : -1; if (src < 0 && d[(r * w + c) * 4 + 3] > 250) continue; const k = (r * w + c) * 4, j = ((src < 0 ? r : src) * w + c) * 4; if (src < 0) continue; holes++;
      const f = Math.max(0.18, 1 - (Math.abs(r - src) / h) * 2.6); d[k] = d[j] * f; d[k + 1] = d[j + 1] * f; d[k + 2] = d[j + 2] * f; d[k + 3] = 255; } }   // fade towards dark away from the painted edge
  if (!holes) return; x.putImageData(im, 0, 0);
  const g = buf.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.filter = 'blur(6px)'; g.drawImage(efC, 0, 0, buf.width, buf.height); g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, buf.width, buf.height); g.restore();
}
function drawShot(buf, shot, lt) {
  const g = buf.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  if (E.cfg.full) g.clearRect(0, 0, buf.width, buf.height); else { g.fillStyle = '#000'; g.fillRect(0, 0, buf.width, buf.height); } g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  const def = getShot(shot.id); const dur = shot.end - shot.start;
  const info = { ...(shot.params || {}), shot, dur, globalT: shot.start + lt, p: clamp(lt / dur), line: shot.line };
  // stage mode (cfg.stage = {w, h}): shots drawn on a wide stage, framed by a per-shot virtual camera shot.stage = {cx | [cx0, cx1], cy, z}
  const ST = E.cfg.stage, PN = E.cfg.panel; let unstage = () => {};
  // panel mode (cfg.panel = {y, h}): the stage is framed into a horizontal band of the vertical frame (title above, captions below)
  if (PN) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, Math.round(PN.y * E.PX), buf.width, Math.round(PN.h * E.PX)); g.clip(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); }
  const unclip = () => { if (PN) g.restore(); };
  // full-frame mode (cfg.full = {zoom}): the stage fills the whole vertical frame, scaled to zoom x the width fit; shot.stage reframes per shot
  const FU = E.cfg.full;
  if (ST) { const sg = shot.stage || {}, fh = PN ? PN.h : E.H, fcy = PN ? PN.y + PN.h / 2 : E.H / 2, pp = ease.inOut(clamp(lt / dur));
    const kk = FU ? (E.W / ST.w) * (FU.zoom || 1.5) * (Array.isArray(sg.z) ? sg.z[0] + (sg.z[1] - sg.z[0]) * pp : (sg.z || 1)) : (fh / ST.h) * (sg.z || 1);
    const cx = Array.isArray(sg.cx) ? sg.cx[0] + (sg.cx[1] - sg.cx[0]) * pp : (sg.cx ?? ST.w / 2), cy = Array.isArray(sg.cy) ? sg.cy[0] + (sg.cy[1] - sg.cy[0]) * pp : (sg.cy ?? ST.h / 2);
    g.setTransform(E.PX * kk, 0, 0, E.PX * kk, E.PX * (E.W / 2 - cx * kk), E.PX * (fcy - cy * kk));
    const saved = [E.W, E.H, E.PX]; E.W = ST.w; E.H = ST.h; E.PX = saved[2] * kk; unstage = () => { [E.W, E.H, E.PX] = saved; }; }
  E.BASE = g.getTransform();
  if (!def) { g.fillStyle = '#20141c'; g.fillRect(0, 0, E.W, E.H); text(g, `MISSING SHOT ${shot.id}`, E.W / 2, E.H / 2 - 30, { size: 60, color: '#ff6f61' }); text(g, (shot.line || '').slice(0, 80), E.W / 2, E.H / 2 + 50, { size: 30, color: '#fff', font: FONTS.ui, weight: 800 }); unstage(); unclip(); return; }
  try {
    if (def.kind === '3d') {
      const st = state3D(shot, def, info); def.draw(st, lt, info, three); (st.stage || st).render();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(glCanvas, 0, 0, buf.width, buf.height); g.restore();
      if (def.overlay) { g.save(); def.overlay(g, lt, info, st); g.restore(); }
    } else { g.save(); try { def.draw(g, lt, info); } finally { unstage(); } g.restore(); }
    unclip(); if (E.cfg.full) edgeFill(buf);
  } catch (e) { unstage(); unclip(); const msg = `${shot.id}@${lt.toFixed(2)}: ${e.message}`; if (!errors.includes(msg) && errors.length < 200) errors.push(msg); console.log('SHOT ERROR', msg, e.stack?.split('\n')[1]);
    g.setTransform(E.PX, 0, 0, E.PX, 0, 0); text(g, 'ERROR ' + msg.slice(0, 90), E.W / 2, E.H / 2, { size: 34, color: '#ff4040', font: FONTS.ui, weight: 900 }); }
}
const BARS = () => ({ none: 0, wide: V(60, 0), scope: V(138, 170), thin: V(30, 60) });
const barVal = (s) => (typeof (s?.bars ?? E.cfg.bars) === 'number' ? (s.bars ?? E.cfg.bars) : BARS()[s?.bars ?? E.cfg.bars ?? V('wide', 'none')] ?? 0);

// panel chrome: a soft blurred bleed of the picture into the black bands, then the title (cfg.panel.title = [[[text, colour], ...], ...])
let bleedC = null;
function panelChrome(W, H, PR, t) {
  const PN = E.cfg.panel, [, y0, , h0] = PR;
  if ((PN.bleed ?? 0.4) > 0) {
    if (!bleedC) bleedC = mk(48, Math.max(8, Math.round(48 * h0 / W)));
    const bx = bleedC.getContext('2d'); bx.drawImage(main, 0, y0, W, h0, 0, 0, bleedC.width, bleedC.height);
    mg.save(); mg.beginPath(); mg.rect(0, 0, W, y0); mg.rect(0, y0 + h0, W, H - y0 - h0); mg.clip();
    mg.fillStyle = '#000'; mg.fillRect(0, 0, W, H); mg.globalAlpha = PN.bleed ?? 0.4; mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
    mg.drawImage(bleedC, 0, 0, bleedC.width, bleedC.height * 0.5, 0, 0, W, y0); mg.drawImage(bleedC, 0, bleedC.height * 0.5, bleedC.width, bleedC.height * 0.5, 0, y0 + h0, W, H - y0 - h0);
    mg.globalAlpha = 1; const gt = mg.createLinearGradient(0, 0, 0, y0); gt.addColorStop(0, 'rgba(0,0,0,.92)'); gt.addColorStop(0.75, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,.25)'); mg.fillStyle = gt; mg.fillRect(0, 0, W, y0);
    const gb = mg.createLinearGradient(0, y0 + h0, 0, H); gb.addColorStop(0, 'rgba(0,0,0,.25)'); gb.addColorStop(0.3, 'rgba(0,0,0,.6)'); gb.addColorStop(1, 'rgba(0,0,0,.94)'); mg.fillStyle = gb; mg.fillRect(0, y0 + h0, W, H - y0 - h0);
    mg.restore();
  }
  if (PN.title && !(E.shots.find(s => t >= s.start && t < s.end)?.title === false)) {
    mg.save(); mg.setTransform(E.PX, 0, 0, E.PX, 0, 0); const sz = PN.titleSize || 60, lh = sz * 1.2, y1 = (PN.titleY ?? PN.y * 0.42) - ((PN.title.length - 1) * lh) / 2;
    mg.font = `900 ${sz}px "${FONTS.ui}"`; mg.textBaseline = 'middle'; mg.textAlign = 'left'; if ('letterSpacing' in mg) mg.letterSpacing = '1px';
    PN.title.forEach((row, i) => { const ws = row.map(([s]) => mg.measureText(s).width), tot = ws.reduce((a, b) => a + b, 0); let x = E.W / 2 - tot / 2;
      row.forEach(([s, col], k) => { mg.shadowColor = 'rgba(0,0,0,.9)'; mg.shadowBlur = 10; mg.shadowOffsetY = 4; mg.fillStyle = col; mg.fillText(s, x, y1 + i * lh); x += ws[k]; }); });
    mg.restore();
  }
}
// full-frame chrome: soft shades at the top (title) and bottom (captions) over the picture, then the title
function fullChrome(W, H, t) {
  const FU = E.cfg.full, shot = E.shots.find(s => t >= s.start && t < s.end), showT = FU.title && shot?.title !== false;
  mg.save(); mg.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  if (showT) { const h = FU.shadeTop ?? 560, gt = mg.createLinearGradient(0, 0, 0, h); gt.addColorStop(0, 'rgba(0,0,0,.72)'); gt.addColorStop(0.55, 'rgba(0,0,0,.38)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = gt; mg.fillRect(0, 0, E.W, h); }
  const hb = FU.shadeBottom ?? 760, gb = mg.createLinearGradient(0, E.H - hb, 0, E.H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(0.5, 'rgba(0,0,0,.32)'); gb.addColorStop(1, 'rgba(0,0,0,.7)'); mg.fillStyle = gb; mg.fillRect(0, E.H - hb, E.W, hb);
  if (showT) { const sz = FU.titleSize || 58, lh = sz * 1.18, y1 = (FU.titleY ?? 300) - ((FU.title.length - 1) * lh) / 2;
    mg.font = `900 ${sz}px "${FONTS.ui}"`; mg.textBaseline = 'middle'; mg.textAlign = 'left'; if ('letterSpacing' in mg) mg.letterSpacing = '1px';
    FU.title.forEach((row, i) => { const ws = row.map(([s]) => mg.measureText(s).width), tot = ws.reduce((a, b) => a + b, 0); let x = E.W / 2 - tot / 2;
      row.forEach(([s, col], k) => { mg.lineJoin = 'round'; mg.lineWidth = sz * 0.14; mg.strokeStyle = 'rgba(0,0,0,.75)'; mg.shadowColor = 'rgba(0,0,0,.9)'; mg.shadowBlur = 12; mg.shadowOffsetY = 4; mg.strokeText(s, x, y1 + i * lh); mg.shadowColor = 'transparent'; mg.fillStyle = col; mg.fillText(s, x, y1 + i * lh); x += ws[k]; }); }); }
  mg.restore();
}
window.renderFrame = function (f) {
  const t = f / E.fps, i = shotIndexAt(t), shot = E.shots[i], lt = t - shot.start;
  drawShot(bufA, shot, lt);
  const tr = shot.in || { type: 'cut' }, tdur = tr.dur ?? (tr.type === 'whip' ? 0.35 : 0.5);
  const W = main.width, H = main.height, PN = E.cfg.panel, PR = PN ? [0, Math.round(PN.y * E.PX), W, Math.round(PN.h * E.PX)] : [0, 0, W, H]; mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalAlpha = 1; mg.globalCompositeOperation = 'source-over';
  const grade = E.style.grade; mg.filter = grade.filter && grade.filter !== 'none' ? grade.filter : 'none';
  if (tr.type !== 'cut' && i > 0 && lt < tdur) {
    const prev = E.shots[i - 1], k = ease.inOut(lt / tdur); drawShot(bufB, prev, t - prev.start);
    if (tr.type === 'fade') { mg.drawImage(bufB, 0, 0); mg.globalAlpha = k; mg.drawImage(bufA, 0, 0); }
    else if (tr.type === 'dip' || tr.type === 'dipWhite') { const c = tr.type === 'dip' ? '#000' : '#fff'; mg.drawImage(k < 0.5 ? bufB : bufA, 0, 0); mg.filter = 'none'; mg.globalAlpha = k < 0.5 ? k * 2 : (1 - k) * 2; mg.fillStyle = c; mg.fillRect(...PR); }
    else if (tr.type === 'flash') { mg.drawImage(bufA, 0, 0); mg.filter = 'none'; mg.globalAlpha = (1 - lt / tdur) ** 2; mg.fillStyle = '#fff'; mg.fillRect(...PR); }
    else if (tr.type === 'whip') { const dir = tr.dir || 1; for (let s = 0; s < 4; s++) { mg.globalAlpha = 0.3; mg.drawImage(bufB, -dir * k * W * 1.1 - dir * s * W * 0.02, 0); mg.drawImage(bufA, dir * (1 - k) * W * 1.1 + dir * s * W * 0.02, 0); } }
    else if (tr.type === 'zoom') { mg.drawImage(bufB, 0, 0); const s = 1.15 - 0.15 * k; mg.globalAlpha = k; mg.translate(W / 2, H / 2); mg.scale(s, s); mg.drawImage(bufA, -W / 2, -H / 2); mg.setTransform(1, 0, 0, 1, 0, 0); }
    else mg.drawImage(bufA, 0, 0);
  } else mg.drawImage(bufA, 0, 0);
  mg.globalAlpha = 1; mg.filter = 'none'; mg.setTransform(1, 0, 0, 1, 0, 0);
  applyGrade(W, H, PN ? PR : null);
  if (grade.tint) { mg.globalCompositeOperation = grade.tint[1]; mg.fillStyle = alpha(grade.tint[0], grade.tint[2]); mg.fillRect(0, 0, W, H); mg.globalCompositeOperation = 'source-over'; }
  if (shot.vignette !== false && grade.vignette > 0) { const [vx, vy, vw, vh] = PR, v = mg.createRadialGradient(vx + vw / 2, vy + vh / 2, Math.min(vw, vh) * 0.35, vx + vw / 2, vy + vh / 2, Math.max(vw, vh) * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${grade.vignette})`); mg.fillStyle = v; mg.fillRect(...PR); }
  if (PN) panelChrome(W, H, PR, t); else if (E.cfg.full) fullChrome(W, H, t);
  if (grade.grain > 0) { mg.save(); mg.globalAlpha = grade.grain; mg.globalCompositeOperation = 'overlay'; mg.drawImage(grainTiles[f % 4], 0, 0, W, H); mg.restore(); }
  mg.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  const cur = barVal(shot), prevB = i > 0 ? barVal(E.shots[i - 1]) : cur, bar = prevB + (cur - prevB) * ease.inOut(prog(lt, 0, 0.6));
  if (bar > 0) { mg.fillStyle = '#000'; mg.fillRect(0, 0, E.W, bar); mg.fillRect(0, E.H - bar, E.W, bar); }
  // captions go on top of the bars; with cinema bars they sit inside the bottom bar (classic letterbox subtitles)
  if (E.cfg.captions && shot.captions !== false) { const cs = E.cfg.captionStyle || {}, yb = E.H - bar * 0.5; captions(mg, t, bar > (cs.size || 46) * 1.3 && yb > (cs.y ?? 0) ? { ...cs, y: yb } : cs); }
  const fi = E.cfg.fadeIn ?? 0.5, fo = E.cfg.fadeOut ?? 0.8, dur = window.DURATION, fade = Math.max(fi > 0 ? 1 - t / fi : 0, fo > 0 ? 1 - (dur - t) / fo : 0);
  if (fade > 0) { mg.fillStyle = `rgba(0,0,0,${clamp(fade)})`; mg.fillRect(0, 0, E.W, E.H); }
  if (q.has('debug')) { mg.fillStyle = 'rgba(0,0,0,.6)'; mg.fillRect(0, E.H - 54, E.W, 54); text(mg, `${shot.id}  ${t.toFixed(2)}s  (${lt.toFixed(2)}/${(shot.end - shot.start).toFixed(2)})  ${(shot.line || '').slice(0, 70)}`, 20, E.H - 27, { size: 26, color: '#fff', font: FONTS.ui, weight: 800, align: 'left' }); }
  mg.setTransform(1, 0, 0, 1, 0, 0);
};
boot().catch(e => { window.BOOT_ERROR = e.message + '\n' + e.stack; console.log('BOOT ERROR', e.message); });
