// scenes/lib/parchhai.js — "Arjun ki parchhaiyan": every villain is Arjun's OWN shadow, the same silhouette as him
// (hood, quiff, hoodie, joggers), rendered as a hand-drawn charcoal scribble: dense core, pencil hatching inside,
// streaky hair on the edge, smoke aura, glowing eyes. Each problem changes the pose, the eye glow and the one object it holds.
import { E, rng, clamp, lerp, alpha, glow, FONTS } from '/engine/core.js';
import { LINE, shape, ell, box, stroke, hand, boil, person, bust } from './toon.js';
import { clockObj, heart } from './monsters.js';
import { glowEye } from './shadows.js';
import { HERO, SHADOW } from '../cast.js';

const BUF = {};
function buf(name, W, H) {
  let c = BUF[name]; if (!c || c.width !== W || c.height !== H) { c = BUF[name] = document.createElement('canvas'); c.width = W; c.height = H; c._x = c.getContext('2d', { willReadFrequently: name === 'm' }); }
  const x = c._x; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, W, H); return x;
}

// draw(m) draws the figure (any toon drawing) into the mask in the same logical coordinates as g; its return value is passed back.
// o: seed, coreA, fur, aura, hatch, flow (streak direction), density, fade (0..1: the lower part dissolves), clip(ctx) (keep only this path), a
export function shadowFigure(g, draw, t, o = {}) {
  const { seed = 1, coreA = 0.9, fur = 1, aura = 0.3, hatch = -Math.PI / 2, spread = 0.4, flow = Math.PI / 2, density = 1, fade = 0, core = '#1d1922' } = o;
  const W = g.canvas.width, H = g.canvas.height, T = g.getTransform();
  const m = buf('m', W, H); m.setTransform(T); const info = draw(m) || {};
  m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'source-over';
  if (o.clip) { m.setTransform(T); m.globalCompositeOperation = 'destination-in'; m.beginPath(); o.clip(m); m.fillStyle = '#000'; m.fill(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; }
  const id = m.getImageData(0, 0, W, H).data, st = Math.max(3, Math.round(W / 480)), A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : id[(y * W + x) * 4 + 3];
  const edges = []; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { if (A(x, y) < 128) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    let nx = 0, ny = 0; if (A(x + st, y) < 128) nx++; if (A(x - st, y) < 128) nx--; if (A(x, y + st) < 128) ny++; if (A(x, y - st) < 128) ny--; if (nx || ny) edges.push([x, y, Math.atan2(ny, nx)]); }
  if (!edges.length) return info;
  const R = Math.max(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, fy = y1 - (y1 - y0) * fade;
  const fadeK = (y) => fade ? clamp(1 - (y - fy) / ((y1 - fy) || 1)) : 1;
  // textured body: core + inner shading + pencil hatching, cut to the silhouette
  const b = buf('b', W, H); b.fillStyle = alpha(core, coreA); b.fillRect(x0 - st, y0 - st, x1 - x0 + 2 * st, y1 - y0 + 2 * st);
  const gr = b.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, alpha(SHADOW.ink, 0.35)); gr.addColorStop(1, alpha(SHADOW.ink, 0)); b.fillStyle = gr; b.fillRect(x0, y0, x1 - x0, y1 - y0);
  const r = rng(seed * 7 + boil(t) * 31), N = Math.round((260 + (x1 - x0) * (y1 - y0) / 160) * density); b.lineCap = 'round';
  for (let i = 0; i < N; i++) { const lite = r() < 0.3, px = x0 + r() * (x1 - x0), py = y0 + r() * (y1 - y0), an = hatch + (r() - 0.5) * spread, L = R * (0.04 + r() * 0.18) * (lite ? 0.5 : 1);
    b.strokeStyle = lite ? '#6a6078' : SHADOW.ink; b.globalAlpha = lite ? 0.32 : 0.25 + r() * 0.4; b.lineWidth = Math.max(1, R * (0.004 + r() * 0.007));
    b.beginPath(); b.moveTo(px - Math.cos(an) * L / 2, py - Math.sin(an) * L / 2); b.lineTo(px + Math.cos(an) * L / 2 + (r() - 0.5) * R * 0.015, py + Math.sin(an) * L / 2); b.stroke(); }
  b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(m.canvas, 0, 0);
  if (fade) { b.globalCompositeOperation = 'destination-out'; const fg = b.createLinearGradient(0, fy, 0, y1); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); b.fillStyle = fg; b.fillRect(x0 - 50, fy, x1 - x0 + 100, y1 - fy + 10); }
  // composite: smoke aura, body, then the furry streaks on the outline
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= (o.a ?? 1); const ga = g.globalAlpha;
  const ac = o.auraCol || core;
  if (aura) { const ar = rng(seed * 13); for (let i = 0; i < 14; i++) { const e = edges[Math.floor(ar() * edges.length)], rr = R * (0.16 + ar() * 0.2) * (1 + 0.08 * Math.sin(t * 1.7 + i)); const ag = g.createRadialGradient(e[0], e[1], 0, e[0], e[1], rr); ag.addColorStop(0, alpha(ac, 0.2 * aura / 0.3 * fadeK(e[1]))); ag.addColorStop(1, alpha(ac, 0)); g.fillStyle = ag; g.beginPath(); g.arc(e[0], e[1], rr, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { const ph = (t * 0.35 + i / 6) % 1, px = lerp(x0 + (x1 - x0) * 0.25, x1 - (x1 - x0) * 0.25, ar()) + Math.sin(t * 1.3 + i * 2) * R * 0.05 * ph, py = lerp(y0 + R * 0.1, y0 - R * 0.5, ph), rr = R * (0.04 + 0.08 * ph); const wg = g.createRadialGradient(px, py, 0, px, py, rr); wg.addColorStop(0, alpha(ac, 0.28 * (1 - ph))); wg.addColorStop(1, alpha(ac, 0)); g.fillStyle = wg; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); } }
  // rim glow for dark scenes: the silhouette lit from behind in the form's colour (o.rim), strength o.rimK
  if (o.rim && (o.rimK ?? 1) > 0) { g.save(); g.shadowColor = o.rim; g.shadowOffsetX = g.shadowOffsetY = 0;
    for (const [bl, al] of [[R * 0.22, 0.7], [R * 0.06, 1]]) { g.shadowBlur = bl; g.globalAlpha = ga * al * (o.rimK ?? 1); g.drawImage(m.canvas, 0, 0); } g.restore(); }
  g.drawImage(b.canvas, 0, 0);
  if (fur) { const rf = rng(seed * 3 + boil(t) * 17); g.lineCap = 'round';
    for (const [px, py, nrm0] of edges) for (let j = 0; j < 2; j++) { const fk = fadeK(py); if (fk <= 0.02 || rf() > 0.8) continue;
      const streak = rf() < 0.45, an = streak ? flow + (rf() - 0.5) * 0.5 : nrm0 + (rf() - 0.5) * 1.2, L = R * (streak ? 0.04 + rf() * 0.1 : 0.02 + rf() * 0.06) * fur, back = L * 0.5;
      g.strokeStyle = rf() < 0.2 ? '#4a4252' : SHADOW.ink; g.globalAlpha = ga * (0.35 + rf() * 0.5) * fk; g.lineWidth = Math.max(1.2, R * (0.004 + rf() * 0.006));
      g.beginPath(); g.moveTo(px - Math.cos(an) * back, py - Math.sin(an) * back); g.quadraticCurveTo(px + Math.cos(an + 0.15) * L * 0.5, py + Math.sin(an + 0.15) * L * 0.5, px + Math.cos(an) * L, py + Math.sin(an) * L); g.stroke(); } }
  g.restore();
  return info;
}

// night scenes: pass { night: true } (or rim: colour, rimK: 0..1) to any form to light it from behind in its eye colour
const lit = (o, col) => (o.night || o.rim) ? { rim: o.rim || col, rimK: o.rimK ?? 1, auraCol: o.rim || col, aura: 0.1 } : {};
// head centre of a person() with lean (rotation about the feet) applied
export function headOf(info, P) { const [hx, hy, hr] = info.head, c = Math.cos(P.lean || 0), s = Math.sin(P.lean || 0), dx = hx - P.x, dy = hy - P.y; return [P.x + dx * c - dy * s, P.y + dx * s + dy * c, hr]; }
export const figure = (x, y, s, t, extra) => ({ x, y, s, t, who: HERO, expr: 'neutral', still: true, legs: 'stand', ...extra });
export function eyes(g, h, col, o = {}) { const [hx, hy, hr] = h, dx = (o.dx || 0) * hr, er = hr * (o.k || 0.2); glowEye(g, hx - hr * 0.4 + dx, hy + hr * 0.06, er, col, { ...o, pupil: o.pupils?.[0] }); glowEye(g, hx + hr * 0.4 + dx, hy + hr * 0.06, er, col, { ...o, shape: o.shape2 || o.shape, pupil: o.pupils?.[1] }); }

// ---- KAL: his shadow slumps, half melted into a puddle on the floor; sleepy lavender eyes; the alarm clock squeezed in its hand ----
export function pKal(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [0.05, 0.05], r: [0.42, 1.95], lh: 'relax', rh: 'grip' }, tilt: 0.2, lean: -0.03 });
  const info = shadowFigure(g, (m) => { const r = person(m, P); if (o.puddle !== false) { ell(m, x - 40 * s, y - 4 * s, 200 * s, 34 * s, '#000', { line: null }); ell(m, x + 150 * s, y - 2 * s, 90 * s, 20 * s, '#000', { line: null }); } return r; }, t, { ...lit(o, SHADOW.kal), seed: 11, flow: o.flow ?? Math.PI - 0.25 });
  const [hx, hy] = info.handsW[1]; if (o.clock !== false) clockObj(g, hx + 6 * s, hy - 26 * s, 40 * s, t, { rot: 0.25, ring: o.ring || 0 });
  const h = headOf(info, P); eyes(g, h, SHADOW.kal, { shape: 'sleepy', t, blink: (t % 3.8) > 3.68 });
  if (o.z !== false) for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.85; hand(g, 'z', h[0] + (90 + ph * 70 + i * 8) * s, h[1] - (60 + ph * 120) * s, { size: (40 + i * 14) * s, color: SHADOW.kal, stroke: 6 * s, strokeColor: alpha('#15111a', 0.35) }); g.restore(); }
  return info;
}
// ---- SCROLLU: his shadow hunched over a phone held at the chest, the screen lights the face; cyan spiral eyes ----
export function pScrollu(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [0.12, 3.9], r: [0.12, 3.9], lh: 'grip', rh: 'grip' }, tilt: 0.22 });
  const info = shadowFigure(g, (m) => person(m, P), t, { ...lit(o, SHADOW.scrollu), seed: 21, flow: Math.PI / 2 + 0.2, spread: 0.15 });
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], px = (ax + bx) / 2, py = (ay + by) / 2 - 18 * s;
  g.save(); g.translate(px, py); g.rotate(-0.08); box(g, -34 * s, -56 * s, 68 * s, 112 * s, '#1a1a24', { r: 12 * s, t, lw: 4 }); const sg = g.createLinearGradient(0, -48 * s, 0, 48 * s); sg.addColorStop(0, '#d6fcff'); sg.addColorStop(1, SHADOW.scrollu); box(g, -27 * s, -47 * s, 54 * s, 94 * s, sg, { r: 8 * s, t, line: null });
  g.globalAlpha *= 0.55; for (let i = 0; i < 3; i++) box(g, -20 * s, (-38 + i * 30 - (t * 40) % 30) * s, 40 * s, 20 * s, '#fff', { r: 4 * s, line: null, t }); g.restore();
  const h = headOf(info, P); glow(g, h[0], h[1] + h[2] * 0.4, h[2] * 1.4, SHADOW.scrollu, 0.22); eyes(g, h, SHADOW.scrollu, { shape: 'spiral', t, k: 0.22 });
  for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.7; heart(g, px + (40 + i * 30) * s, py - (80 + ph * 150 + i * 20) * s, (11 + i * 3) * s, t, alpha(SHADOW.scrollu, 0.95)); g.restore(); }
  return info;
}
// ---- ADHOORA: only half of his shadow is finished; the other half is still a light pencil sketch of Arjun. One eye glows, one is empty ----
export function pAdhoora(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [0.2, 0.2], r: [2.2, 0.55], lh: 'relax', rh: 'grip' }, expr: 'big' });
  g.save(); g.beginPath(); g.rect(x - 2000, y - 2000, 2000, 4000); g.clip(); g.filter = 'grayscale(1) contrast(0.55) brightness(1.25)'; g.globalAlpha *= 0.45; person(g, P); g.restore();
  const info = shadowFigure(g, (m) => person(m, P), t, { ...lit(o, SHADOW.adhoora), seed: 31, clip: (m) => m.rect(x, y - 2000, 2000, 4000), flow: -Math.PI / 2 + 0.3 });
  { const pts = []; for (let i = 0; i <= 22; i++) pts.push([x + (i % 2 ? 7 : -7) * s, y - 580 * s + i * 26 * s]); stroke(g, pts, alpha(SHADOW.ink, 0.6), 3, { t, amp: 1 }); }
  const [hx2, hy2] = info.handsW[1]; g.save(); g.translate(hx2 + 8 * s, hy2 - 62 * s); g.rotate(0.06); g.scale(s * 1.15, s * 1.15); stroke(g, [[-8, 40], [-8, 70]], '#8a5a3c', 8, { t });
  box(g, -60, -40, 120, 80, '#fffaf0', { r: 6, t, lw: 3.5 }); box(g, -48, 6, 96, 18, alpha(LINE, 0.12), { r: 5, t, lw: 2.5 }); box(g, -48, 6, 96 * 0.12, 18, '#6cc070', { r: 5, line: null, t }); hand(g, '12%', 0, -16, { size: 34, color: '#e2574c' }); g.restore();
  const h = headOf(info, P); glowEye(g, h[0] + h[2] * 0.4, h[1] + h[2] * 0.06, h[2] * 0.2, SHADOW.adhoora, { t }); glowEye(g, h[0] - h[2] * 0.4, h[1] + h[2] * 0.06, h[2] * 0.2, SHADOW.adhoora, { shape: 'ring', t });
  g.save(); g.translate(x - 130 * s, y - 10 * s); g.rotate(-0.12); g.scale(s * 1.3, s * 1.3); box(g, -46, -7, 80, 14, '#f2c14b', { r: 3, t, lw: 3 }); shape(g, [[34, -7], [52, 0], [34, 7]], { fill: '#f1d9b5', t, lw: 3 }); ell(g, 50, 0, 3, 3, LINE, { line: null }); box(g, -54, -7, 10, 14, '#f08aa0', { r: 2, t, lw: 3 }); g.restore();
  return info;
}
// ---- DHUNDH: his shadow holds its head, dissolving into fog from the waist down; pale eyes look two ways; arrows point everywhere ----
export function pDhundh(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [2.35, 2.2], r: [2.35, 2.2], lh: 'relax', rh: 'relax' } });
  const info = shadowFigure(g, (m) => person(m, P), t, { ...lit(o, SHADOW.dhundh), seed: 41, fade: 0.5, aura: 0.6, core: '#262a38', coreA: 0.85, flow: 0.1 });
  const h = headOf(info, P), labels = o.labels || ['UPSC?', 'MBA?', 'CODING?', 'JOB?'], ang = [-2.75, -2.05, -1.1, -0.4];
  labels.forEach((lb, i) => { const a = ang[i] + Math.sin(t * 0.8 + i) * 0.04, r0 = h[2] * 1.5, r1 = h[2] * 2.6, sx = h[0] + Math.cos(a) * r0, sy = h[1] + Math.sin(a) * r0, ex = h[0] + Math.cos(a) * r1, ey = h[1] + Math.sin(a) * r1;
    stroke(g, [[sx, sy], [ex, ey]], alpha(SHADOW.ink, 0.8), 4 * s * 1.6, { t, seed: 50 + i }); stroke(g, [[ex - Math.cos(a - 0.5) * 22 * s, ey - Math.sin(a - 0.5) * 22 * s], [ex, ey], [ex - Math.cos(a + 0.5) * 22 * s, ey - Math.sin(a + 0.5) * 22 * s]], alpha(SHADOW.ink, 0.8), 4 * s * 1.6, { t, seed: 60 + i });
    const tx = ex + Math.cos(a) * 56 * s, ty = ey + Math.sin(a) * 36 * s, fs = 40 * s; g.save(); g.font = `700 ${fs}px "${FONTS.hand}"`; const tw = g.measureText(lb).width + 30 * s; g.restore(); box(g, tx - tw / 2, ty - fs * 0.75, tw, fs * 1.5, '#fffaf0', { r: 8 * s, t, lw: 3, seed: 80 + i }); hand(g, lb, tx, ty + 1, { size: fs, color: '#2c3040' }); });
  eyes(g, h, SHADOW.dhundh, { t, pupils: [[-0.9, -0.1], [0.9, 0.3]], k: 0.22 });
  return info;
}
// ---- CHATORA: his shadow with a swollen belly, chips in one hand and a samosa in the other; greedy eyes and a glowing grin ----
export function pChatora(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [0.3, 2.6], r: [0.3, 2.6], lh: 'grip', rh: 'grip' } });
  const info = shadowFigure(g, (m) => { const r = person(m, P); ell(m, x, y - 300 * s, 128 * s, 118 * s, '#000', { line: null }); return r; }, t, { ...lit(o, SHADOW.chatora), seed: 51, flow: Math.PI / 2 - 0.3 });
  const [lx, ly] = info.handsW[0], [rx, ry] = info.handsW[1];
  g.save(); g.translate(lx - 10 * s, ly - 40 * s); g.rotate(-0.2); g.scale(s * 1.5, s * 1.5); shape(g, [[-30, -40], [30, -40], [26, 34], [-26, 34]], { fill: '#e2574c', t, lw: 3.5 }); box(g, -32, -46, 64, 12, '#c43d33', { r: 3, t, lw: 3 }); hand(g, 'CHIPS', 0, -6, { size: 18, color: '#fff3c2', rot: -0.05 }); g.restore();
  g.save(); g.translate(rx + 10 * s, ry - 36 * s); g.rotate(-0.3); g.scale(s * 1.5, s * 1.5); shape(g, [[0, -40], [36, 28], [-36, 28]], { fill: '#e0a74f', t, lw: 3.5 }); for (let i = 0; i < 5; i++) stroke(g, [[-30 + i * 15, 28], [-27 + i * 15, 21]], '#9a6420', 3, { t }); g.restore();
  const h = headOf(info, P); eyes(g, h, SHADOW.chatora, { shape: 'greedy', t });
  const mx = h[0], my = h[1] + h[2] * 0.62, mw = h[2] * 0.6; g.save(); g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(mx, my, 0, mx, my, mw * 1.8); gg.addColorStop(0, alpha(SHADOW.chatora, 0.35)); gg.addColorStop(1, alpha(SHADOW.chatora, 0)); g.fillStyle = gg; g.beginPath(); g.arc(mx, my, mw * 1.8, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.moveTo(mx - mw, my - mw * 0.25); for (let i = 0; i <= 8; i++) g.lineTo(mx - mw + i * mw / 4, my - mw * 0.25 + (i % 2 ? mw * 0.18 : 0)); g.quadraticCurveTo(mx + mw * 0.6, my + mw * 0.7, mx, my + mw * 0.72); g.quadraticCurveTo(mx - mw * 0.6, my + mw * 0.7, mx - mw, my - mw * 0.25); g.closePath(); g.fillStyle = '#fff3dc'; g.fill(); g.fillStyle = alpha(SHADOW.chatora, 0.55); g.fill();
  return info;
}
// ---- LKK (Log Kya Kahenge): his shadow pointing at you, with a crowd of smaller Arjun-shaped shadows ("log") pressing in behind; pink slit eyes everywhere ----
export function pLkk(g, x, y, s, t, o = {}) {
  const P = figure(x, y, s, t, { arms: { l: [0.1, 0.1], r: [1.45, 0.08], lh: 'relax', rh: 'point' } });
  const crowd = [[-150, -360, 0.62], [150, -390, 0.6], [-60, -470, 0.5], [90, -490, 0.52], [-230, -250, 0.55]];
  const heads = [];
  const info = shadowFigure(g, (m) => { for (const [dx, dy, k] of crowd) { bust(m, x + dx * s, y + dy * s, 58 * s * k, { who: HERO, t, still: true, arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); heads.push([x + dx * s, y + dy * s, 58 * s * k]); } return person(m, P); }, t, { ...lit(o, SHADOW.lkk), seed: 61, flow: -Math.PI / 2 + 0.25 });
  for (const hh of heads) eyes(g, hh, SHADOW.lkk, { shape: 'slit', t, k: 0.24, rot: 0.12 });
  eyes(g, headOf(info, P), SHADOW.lkk, { shape: 'slit', t, k: 0.22 });
  (o.whispers || ['log kya kahenge...', 'abhi tak job nahi?']).forEach((w, i) => hand(g, w, x + [-150, 40, 0][i % 3] * s, y - [600, 660, 720][i % 3] * s, { size: 44 * s, color: '#8e2a5a', jitter: 5 * s, t }));
  return info;
}
