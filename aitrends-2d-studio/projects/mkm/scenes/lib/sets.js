// scenes/lib/sets.js — hand-drawn sets: bedroom (day/night/dawn/rain), desk front view, terrace, call panel, mirror, door, phone UI.
import { E, layer, blurLayer, veil, clamp, lerp, ease, prog, rng, noise, alpha, shade, mix, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, tube, stroke, hand, sticky, person, head, ARMS, doubt, boil } from './toon.js';
import { HERO, FRIEND, PAL } from '../cast.js';
import { texture, darkness, lightPool, toScreen, windowLight } from './cine.js';

export const GY = 880;
export const TIMES = {
  night: { wall: '#5b4e8c', wall2: '#4a3f77', floor: '#3a2f55', trim: '#2e2548', sky: ['#141a40', '#2c3370'], lamp: true, fairy: true, light: 0.2 },
  day: { wall: '#e3b183', wall2: '#d29e70', floor: '#a7724e', trim: '#8a5a3c', sky: ['#9fd0e8', '#ffe8c0'], lamp: false, fairy: false, light: 1 },
  dawn: { wall: '#4d5a8c', wall2: '#414c7a', floor: '#2f3860', trim: '#263055', sky: ['#1b2756', '#7088c0'], lamp: false, fairy: false, light: 0.35 },
  rain: { wall: '#8c88a4', wall2: '#7a7694', floor: '#5a5572', trim: '#4a4660', sky: ['#5c6680', '#97a0b4'], lamp: false, fairy: false, light: 0.6 },
  golden: { wall: '#eaa86a', wall2: '#d9955a', floor: '#9f6a45', trim: '#7d5034', sky: ['#ffb070', '#ffe2a8'], lamp: false, fairy: false, light: 1 },
};
const wallTexture = (g, x0, x1, y0, y1, col, seed = 3) => { const r = rng(seed); g.strokeStyle = alpha(shade(col, -0.25), 0.25); g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 20 + r() * 40); g.stroke(); } };

export function sky(g, x, y, w, h, T, t, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = linGrad(g, 0, y, 0, y + h, T.sky); g.fillRect(x, y, w, h);
  if (T === TIMES.night || T === TIMES.dawn) { FX.stars(g, 0, { area: [x, y, w, h * 0.6], count: 30, color: '#e8ecff' }); if (T === TIMES.night) { g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(x + w * 0.72, y + h * 0.25, 26, 0, 7); g.fill(); glow(g, x + w * 0.72, y + h * 0.25, 90, '#f4f0d8', 0.3); } }
  // rooftops silhouette
  const r = rng(9); g.fillStyle = T === TIMES.day || T === TIMES.golden ? '#c9a58a' : shade(T.sky[0], -0.35); let xx = x - 20;
  while (xx < x + w) { const bw = 60 + r() * 90, bh = 40 + r() * 120; g.fillRect(xx, y + h - bh, bw, bh); if (T !== TIMES.day && T !== TIMES.golden) for (let i = 0; i < 3; i++) if (r() < 0.5) { g.fillStyle = '#ffd27a'; g.fillRect(xx + 10 + r() * (bw - 24), y + h - bh + 12 + r() * (bh - 30), 9, 12); g.fillStyle = shade(T.sky[0], -0.35); } xx += bw + 4; }
  if (o.rain) FX.rain(g, t, { count: 90, color: '#dfe8ff', a: 0.5 });
  g.restore();
}
export function windowAt(g, x, y, w, h, T, t, o = {}) {
  box(g, x - 16, y - 16, w + 32, h + 32, shade(T.trim, 0.25), { r: 6, t, seed: 31 });
  sky(g, x, y, w, h, T, t, o);
  g.strokeStyle = LINE; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  box(g, x + w / 2 - 7, y, 14, h, shade(T.trim, 0.25), { r: 2, t, seed: 32, lw: 3 }); box(g, x, y + h * 0.45 - 7, w, 14, shade(T.trim, 0.25), { r: 2, t, seed: 33, lw: 3 });
  if (o.rain) { const r = rng(boil(t) % 3 + 4); g.strokeStyle = 'rgba(220,235,255,.55)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const dx = x + r() * w, dy = y + ((r() * h + t * 90 * (0.5 + r())) % h); g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + 2, dy + 18); g.stroke(); } }
  box(g, x - 26, y + h + 10, w + 52, 18, shade(T.trim, 0.2), { r: 4, t, seed: 34 });   // sill
}
export function fairyLights(g, t, x0, x1, y, on = 1) {
  g.strokeStyle = alpha(LINE, 0.7); g.lineWidth = 2.5; g.beginPath(); const n = 26;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), yy = y + Math.sin((i / n) * Math.PI * 6) * 16 + 16; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5) / n), yy = y + Math.sin(((i + 0.5) / n) * Math.PI * 6) * 16 + 26; const tw = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
    if (on) glow(g, x, yy, 30, '#ffd58a', 0.45 * tw * on); g.fillStyle = on ? '#fff0c8' : '#7a7066'; g.beginPath(); g.ellipse(x, yy, 6, 8, 0, 0, 7); g.fill(); }
}
export function poster(g, x, y, w, h, t, col = '#e0703a') { box(g, x, y, w, h, '#f1e3c8', { r: 3, t, seed: 41 }); const cx = x + w / 2, cy = y + h / 2, R = w * 0.32; const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } shape(g, pts, { fill: col, t, seed: 42, lw: 3 }); }
export function calendar(g, x, y, w, h, t, o = {}) {
  const { ticks = 0, total = 28, crosses = 0, gold = 0, empty = false, highlight = -1, popT = null } = o;
  box(g, x, y, w, h, '#fbf6ec', { r: 6, t, seed: 51 }); box(g, x, y, w, h * 0.2, '#d9534f', { r: 6, t, seed: 52 });
  hand(g, o.title || 'DECEMBER', x + w / 2, y + h * 0.1, { size: h * 0.11, color: '#fff' });
  for (let s = 0; s < 2; s++) { ell(g, x + w * (0.25 + s * 0.5), y - 4, 6, 10, '#9a9090', { lw: 2.5, t }); }
  const cols = 7, rows = Math.ceil(total / cols), cw = (w - 20) / cols, ch = (h * 0.78 - 14) / rows;
  for (let i = 0; i < total; i++) { const cx = x + 10 + (i % cols) * cw, cy = y + h * 0.22 + 4 + Math.floor(i / cols) * ch;
    g.strokeStyle = alpha(LINE, 0.35); g.lineWidth = 1.5; g.strokeRect(cx, cy, cw, ch);
    if (i === highlight) { g.strokeStyle = '#d9534f'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + cw / 2, cy + ch / 2, cw * 0.55, ch * 0.5, 0, 0, 7); g.stroke(); }
    if (i < ticks) { const k = popT == null ? 1 : clamp((popT - i * 0.06) / 0.15); if (k > 0) stroke(g, [[cx + cw * 0.2, cy + ch * 0.55], [cx + cw * 0.42, cy + ch * 0.8], [cx + cw * 0.85, cy + ch * 0.2]].map(([a, b]) => [cx + cw / 2 + (a - cx - cw / 2) * k, cy + ch / 2 + (b - cy - ch / 2) * k]), '#d64a33', Math.max(2, cw * 0.12), { t, seed: i }); }
    else if (i < ticks + crosses) { g.save(); g.globalAlpha *= 0.35; hand(g, '·', cx + cw / 2, cy + ch / 2, { size: ch * 0.8, color: LINE }); g.restore(); }
  }
  if (gold > 0) { const k = ease.outBack(gold); g.save(); g.translate(x + w * 0.62, y + h * 0.6); g.rotate(-0.15); g.scale(k, k); ell(g, 0, 0, w * 0.32, w * 0.32, '#f2b33d', { t, lw: 5, seed: 53 }); ell(g, 0, 0, w * 0.26, w * 0.26, '#ffd77a', { t, lw: 2, seed: 54 }); hand(g, 'DAY', 0, -w * 0.08, { size: w * 0.1, color: '#7a4a10' }); hand(g, '100', 0, w * 0.08, { size: w * 0.17, color: '#7a4a10' }); g.restore(); }
}
export function sneakers(g, x, y, s, t, o = {}) { const { dust = 0, cobweb = 0 } = o; g.save(); g.translate(x, y); g.scale(s, s);
  for (const dx of [-38, 38]) { shape(g, [[dx - 52, 0], [dx - 50, -30], [dx - 16, -44], [dx + 14, -36], [dx + 50, -18], [dx + 54, 0]], { fill: mix(HERO.shoes, '#9b8f80', dust * 0.6), t, seed: 70 + dx, lw: 4 }); stroke(g, [[dx - 52, -6], [dx + 54, -6]], HERO.shoeAccent, 5, { t }); stroke(g, [[dx - 20, -38], [dx - 4, -30], [dx + 10, -36]], LINE, 2.5, { t }); }
  if (dust > 0) { const r = rng(5); g.fillStyle = alpha('#8a7f72', 0.55 * dust); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((r() - 0.5) * 180, -r() * 40, 1.5 + r() * 2.5, 0, 7); g.fill(); } }
  if (cobweb > 0) { g.save(); g.globalAlpha *= cobweb; g.strokeStyle = 'rgba(240,240,255,.7)'; g.lineWidth = 1.5; const cx = 0, cy = -46; for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 50); g.stroke(); } for (let k = 1; k < 4; k++) { g.beginPath(); for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; const px = cx + Math.cos(a) * 22 * k, py = cy + Math.sin(a) * 16 * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } g.restore(); }
  g.restore(); }
export function phoneObj(g, x, y, w, t, o = {}) { const h = w * 1.9; g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  box(g, -w / 2, -h / 2, w, h, '#2a2430', { r: w * 0.14, t, seed: 81, lw: 4 }); const on = o.on ?? 1;
  g.save(); g.beginPath(); g.rect(-w / 2 + 8, -h / 2 + 14, w - 16, h - 28); g.clip(); g.fillStyle = on ? (o.bg || '#1c2a44') : '#111'; g.fillRect(-w / 2, -h / 2, w, h); if (on && o.content) o.content(g, w - 16, h - 28); g.restore();
  if (on && o.glowC !== null) glow(g, 0, 0, w * 1.6, o.glowC || '#9fc8ff', 0.18 * on);
  if (o.ring) { const a = Math.abs(Math.sin(t * 18)) * 0.6; for (let k = 1; k <= 3; k++) { g.strokeStyle = alpha('#ffffff', a / k); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, w * (0.8 + k * 0.25), -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(0, 0, w * (0.8 + k * 0.25), Math.PI - 0.6, Math.PI + 0.6); g.stroke(); } }
  g.restore(); }
export function bigClock(g, str, sub, w, h) { hand(g, str, 0, -h * 0.08, { size: w * 0.3, color: '#fff' }); if (sub) hand(g, sub, 0, h * 0.12, { size: w * 0.1, color: '#cfe0ff' }); }

// ---------- the bedroom ----------
// room(g, t, cam, {time, heroAt:'bed'|'desk'|'stand'|'none', expr, doubt:{x,R,...}, lampOn, notes, calendarO, extra(g)})
export function room(g, t, cm, o = {}) {
  const T = TIMES[o.time || 'night'];
  layer(g, cm, 0.98, (g) => {
    g.fillStyle = T.wall; g.fillRect(-900, -600, 4200, GY + 600); wallTexture(g, -900, 3300, -200, GY, T.wall, 3);
    if (o.cine !== false) texture(g, -900, -600, 4200, GY + 600, 0.32);
    g.fillStyle = T.wall2; g.fillRect(-900, GY - 40, 4200, 40);
    windowAt(g, 140, 190, 380, 360, T, t, { rain: o.time === 'rain' });
    poster(g, 610, 190, 150, 190, t);
    if (T.fairy) fairyLights(g, t, -300, 2600, 90, 1);
    calendar(g, 1640, 250, 190, 220, t, o.cal || {});
    // sticky notes above the desk
    (o.notes ?? [['5 AM\nGYM', 1180, 400, -0.06], ['PADHAI', 1330, 380, 0.05]]).forEach(([s, x, y, r], i) => sticky(g, x, y, 120, s, { t, rot: r, color: i % 2 ? PAL.stickyPink : PAL.sticky }));
    // door + shoe rack area (off right)
    box(g, 2020, 330, 250, GY - 330, shade(T.trim, 0.35), { r: 6, t, seed: 91 }); ell(g, 2060, 620, 10, 10, '#d6b25a', { t, lw: 3 });
    // shelf above bed
    box(g, 120, 600, 0, 0, null, { line: null });
    o.wallFx?.(g, T);
  });
  layer(g, cm, 1, (g) => {
    g.fillStyle = T.floor; g.fillRect(-900, GY, 4200, 800); g.strokeStyle = alpha(shade(T.floor, -0.3), 0.6); g.lineWidth = 2; for (let i = -10; i < 40; i++) { g.beginPath(); g.moveTo(i * 110, GY); g.lineTo(i * 110 - 160, GY + 300); g.stroke(); }
    if (o.cine !== false) { texture(g, -900, GY, 4200, 800, 0.3); for (const [cx, w] of [[400, 820], [855, 170], [1330, 620], [1920, 200]]) { const gr = g.createRadialGradient(cx, GY + 6, 0, cx, GY + 6, w * 0.6); gr.addColorStop(0, alpha('#0c0a18', 0.45)); gr.addColorStop(1, alpha('#0c0a18', 0)); g.save(); g.translate(cx, GY + 6); g.scale(1, 0.09); g.translate(-cx, -GY - 6); g.fillStyle = gr; g.beginPath(); g.arc(cx, GY + 6, w * 0.6, 0, 7); g.fill(); g.restore(); } }   // crayon floor + contact shadows
    o.behind?.(g, T);
    // bed
    box(g, 40, 690, 720, 120, '#7c5a43', { r: 10, t, seed: 101 }); box(g, 20, 560, 50, 290, '#6a4a36', { r: 8, t, seed: 102 });
    box(g, 60, 650, 690, 70, '#efe6da', { r: 18, t, seed: 103 });
    box(g, 80, 610, 190, 70, '#fbf7f0', { r: 30, t, seed: 104 });   // pillow
    // nightstand
    box(g, 790, 720, 130, GY - 720, '#8a6248', { r: 6, t, seed: 105 }); stroke(g, [[805, 790], [905, 790]], LINE, 3, { t });
    // desk + chair + laptop + lamp + books
    box(g, 1060, 650, 540, 26, '#9a6b4b', { r: 6, t, seed: 106 }); box(g, 1080, 676, 22, GY - 676, '#7d5438', { r: 4, t, seed: 107 }); box(g, 1558, 676, 22, GY - 676, '#7d5438', { r: 4, t, seed: 108 });
    box(g, 1480, 676, 100, 120, '#8a5d40', { r: 4, t, seed: 109 });
    box(g, 1110, 560, 60, 90, '#d9534f', { r: 3, t, seed: 110 }); box(g, 1120, 600, 80, 50, '#3a6ea5', { r: 3, t, seed: 111 });
    // lamp
    stroke(g, [[1520, 650], [1520, 560], [1470, 520]], '#3a3346', 7, { t }); shape(g, [[1430, 500], [1500, 470], [1530, 530], [1460, 560]], { fill: '#f2c25a', t, seed: 112 });
    if (o.lampOn ?? T.lamp) { FX.lightCone(g, 1480, 540, { angle: Math.PI / 2 + 0.25, spread: 0.6, len: 330, color: '#ffe2a8', a: 0.16 }); glow(g, 1470, 540, 260, '#ffd58a', 0.35); }
    // nightstand phone
    if (o.phone) o.phone(g, 855, 712);
    // shoes by the door
    sneakers(g, 1920, GY, 0.8, t, o.shoes || {});
    // hero
    const H = o.heroAt || 'none';
    if (H === 'desk') { box(g, 1240, 545, 190, 110, '#4a4a5a', { r: 8, t, seed: 113 }); glow(g, 1335, 600, 160, '#a8c8ff', 0.18);
      const wr = Math.sin(t * 9) * 0.08 * (o.deskWrite ?? 1); person(g, { x: 1330, y: GY - 60, s: 0.82, back: true, legs: 'none', arms: o.deskArms || { l: [0.5, 1.2 + wr], r: [0.5, 1.2 - wr] }, tilt: o.deskTilt || 0, lean: o.deskLean || 0, t, who: HERO });
      box(g, 1250, 700, 170, 120, '#5a3e2c', { r: 10, t, seed: 114 }); box(g, 1262, 810, 18, GY - 810, '#4a3222', { r: 3, t }); box(g, 1392, 810, 18, GY - 810, '#4a3222', { r: 3, t }); }
    if (H === 'stand') person(g, { x: o.heroX ?? 960, y: GY + 20, s: o.heroS ?? 1.05, t, expr: o.expr || 'neutral', arms: o.arms || ARMS.down, look: o.look, talk: o.talk || 0, blink: o.blink, thumb: o.thumb });
    if (H === 'bed') burrito(g, 170, 640, 1, t, { expr: o.expr || 'sleepy', blink: o.blink, phone: o.bedPhone, tuck: o.tuck, tilt: o.headTilt, talk: o.talk });
    if (o.doubt) { const d = o.doubt; doubt(g, d.x ?? -60, d.y ?? GY, d.R ?? 140, t, d); }
    o.extra?.(g, T);
  });
  if (o.autoLight === false) return T;
  roomLight(g, t, cm, o.time || 'night', o);
  return T;
}
// automatic light for the bedroom: night falloff with holes where light falls (lamp, window, fairy lights, phone), sunlight patches by day
export function roomLight(g, t, cm, tm, o = {}) {
  const S = (x, y, d = 1) => toScreen(cm, x, y, d), z = cm.z || 1, lampOn = o.lampOn ?? TIMES[tm].lamp;
  const [wx, wy] = S(330, 370, 0.98), [lx, ly] = S(1470, 560), [fx, fy] = S(960, 100, 0.98), [px, py] = S(855, 712);
  const holes = [], P = { night: ['#140f2e', 0.62], dawn: ['#121a3c', 0.58], rain: ['#151a3c', 0.5], day: ['#4a2a1e', 0.2], golden: ['#5a2a14', 0.2] }[tm] || ['#140f2e', 0.5];
  if (tm === 'night') { holes.push({ x: wx, y: wy, r: 340 * z, k: 0.45 }, { x: fx, y: fy, r: 1500 * z, sy: 0.12, k: 0.35 }); }
  else if (tm === 'dawn' || tm === 'rain') holes.push({ x: wx, y: wy + 80 * z, r: 560 * z, sy: 0.85, k: 0.6 });
  else holes.push({ x: wx, y: wy + 200 * z, r: 1000 * z, sy: 0.8, k: 1 });
  if (lampOn) holes.push({ x: lx, y: ly, r: 640 * z, sy: 0.85, k: 0.95 });
  if (o.phone) holes.push({ x: px, y: py, r: 240 * z, k: 0.6 });
  for (const [hx, hy, r, k] of o.holes || []) { const [sx, sy] = S(hx, hy); holes.push({ x: sx, y: sy, r: r * z, k }); }
  if (o.heroAt && o.heroAt !== 'none') { const [hx, hy] = o.heroAt === 'bed' ? S(200, 620) : o.heroAt === 'desk' ? S(1330, 600) : S(o.heroX ?? 960, 560); holes.push({ x: hx, y: hy, r: 420 * z, k: 0.4 }); }
  if (tm === 'day' || tm === 'golden') layer(g, cm, 1, (g) => windowLight(g, [300, 890], [760, 890], [60, 1160], t, { rain: false, a: 0.5, color: tm === 'golden' ? '#ffcf8a' : '#fff1c8', id: 'sun' }));
  darkness(g, P[0], P[1], holes);
  if (lampOn) lightPool(g, lx, ly, 420 * z, '#ffcf7a', 0.2);
}
// hero in a blanket burrito (on the bed): head on the pillow, blanket covering
export function burrito(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  head(g, 20, -12 + Math.sin(t * 1.6 - 0.6) * 1.5, 62, { t, expr: o.expr || 'sleepy', blink: o.blink, tilt: o.tilt ?? -0.35, talk: o.talk || 0, who: HERO });
  const br = Math.sin(t * 1.6) * 4, tk = o.tuck || 0;   // breathing lifts the blanket; tuck pulls its edge up over the shoulder to the chin
  shape(g, [[lerp(60, 66, tk), lerp(-70, -40, tk) + br], [lerp(120, 130, tk), lerp(-76, -92, tk) + br], [280, lerp(-80, -88, tk) + br * 1.2], [520, -60 + br * 0.5], [580, 20], [560, 70], [40, 70], [lerp(30, 40, tk), lerp(0, 40, tk)]], { fill: '#6f7bc9', t, seed: 120, lw: 5 });
  if (tk > 0) { stroke(g, [[70, -36 + br], [140, -84 + br]], alpha('#ffffff', 0.28 * tk), 5, { t }); stroke(g, [[150, -70 + br], [200, 10]], alpha(LINE, 0.35 * tk), 3, { t }); }
  stroke(g, [[150, -40 + br], [200, 40]], alpha(LINE, 0.4), 3, { t }); stroke(g, [[340, -40 + br], [380, 50]], alpha(LINE, 0.4), 3, { t });
  if (o.phone) { o.phone(g); }
  g.restore();
}
// front desk view (medium): hero behind the desk facing camera, laptop/book in front
export function deskFront(g, t, cm, o = {}) {
  const T = TIMES[o.time || 'night'];
  const bgb = o.bgBlur ?? 2.5; (bgb ? (fn) => blurLayer(g, bgb, fn, cm, 0.6) : (fn) => layer(g, cm, 0.6, fn))((g) => {
    g.fillStyle = T.wall; g.fillRect(-600, -400, 3200, 1900); wallTexture(g, -600, 2600, -100, 1100, T.wall, 5); if (o.cine !== false) texture(g, -600, -400, 3200, 1900, 0.3);
    if (T.fairy) fairyLights(g, t, -300, 2300, 70, 1);
    if (o.window !== false) windowAt(g, 1360, 160, 340, 330, T, t, { rain: o.time === 'rain' });
    poster(g, 230, 170, 160, 200, t, '#e0703a');
    (o.notes ?? [['5 AM\nGYM', 560, 300, -0.07], ['PADHAI', 720, 280, 0.05]]).forEach(([s, x, y, r], i) => sticky(g, x, y, 130, s, { t, rot: r, color: i % 2 ? PAL.stickyPink : PAL.sticky }));
  });
  const L = layer(g, cm, 1, (g) => {
    const info = person(g, { x: o.heroX ?? 960, y: 1180, s: o.heroS ?? 1.25, t, expr: o.expr || 'neutral', arms: o.arms || ARMS.write, look: o.look, talk: o.talk || 0, blink: o.blink, sweat: o.sweat, prop: o.prop, turn: o.turn, legs: 'none' });
    g.fillStyle = shade('#9a6b4b', 0); box(g, -100, 900, 2200, 300, '#9a6b4b', { r: 0, t, seed: 130 }); stroke(g, [[-100, 905], [2100, 905]], alpha(LINE, 0.5), 4, { t });
    if (o.lamp ?? true) { stroke(g, [[1500, 900], [1500, 760], [1440, 700]], '#3a3346', 9, { t }); shape(g, [[1390, 680], [1470, 640], [1510, 710], [1430, 745]], { fill: '#f2c25a', t, seed: 131 }); if (T.lamp || o.lampOn) glow(g, 1440, 730, 420, '#ffd58a', 0.32); }
    if (o.front) o.front(g);
    return info;
  });
  if (o.autoLight !== false) { const tm = o.time || 'night', z = cm.z || 1, [fx, fy] = toScreen(cm, o.heroX ?? 960, 640), [lx, ly] = toScreen(cm, 1440, 730), lampOn = o.lampOn ?? T.lamp;
    const P = { night: ['#140f2e', 0.55], dawn: ['#121a3c', 0.5], rain: ['#151a3c', 0.48], day: ['#4a2a1e', 0.18], golden: ['#5a2a14', 0.18] }[tm] || ['#140f2e', 0.5];
    const holes = [{ x: fx, y: fy, r: 640 * z * (o.heroS ?? 1.25) / 1.25, sy: 0.9, k: 0.75 }]; if (lampOn) holes.push({ x: lx, y: ly, r: 520 * z, k: 0.95 }); if (tm === 'day' || tm === 'golden') holes.push({ x: toScreen(cm, 1530, 330, 0.6)[0], y: toScreen(cm, 1530, 330, 0.6)[1], r: 700 * z, k: 1 });
    darkness(g, P[0], P[1], holes); if (lampOn) lightPool(g, (fx + lx) / 2, fy, 360 * z, '#ffcf7a', 0.14); }
  return T;
}

// ---------- terrace (Indian rooftop) ----------
export function terrace(g, t, cm, o = {}) {
  const tm = o.time || 'sunrise';
  const sk = { sunrise: ['#f6b37a', '#ffd9a0', '#ffeccc'], fog: ['#8fa0b8', '#b3bfce', '#cdd5df'], golden: ['#ffa860', '#ffcf8a', '#fff0c8'] }[tm];
  layer(g, cm, 0.15, (g) => { g.fillStyle = linGrad(g, 0, -200, 0, 900, sk); g.fillRect(-600, -400, 3200, 1500); if (tm !== 'fog') { glow(g, 1380, 560, 380, '#fff1c0', 0.55); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(1380, 560, 70, 0, 7); g.fill(); } });
  layer(g, cm, 0.35, (g) => { const r = rng(21); let x = -500; const c = tm === 'fog' ? '#9aa6b8' : '#d69a74'; while (x < 2500) { const w = 120 + r() * 160, h = 120 + r() * 220; box(g, x, 780 - h, w, h + 200, c, { r: 4, t, seed: Math.floor(x), lw: 3, line: alpha(LINE, 0.5) }); if (r() < 0.6) ell(g, x + w * 0.7, 780 - h - 30, 26, 32, shade(c, -0.25), { t, lw: 3, line: alpha(LINE, 0.5) }); x += w + 10; } });
  if (tm === 'fog') layer(g, cm, 0.4, (g) => FX.fog(g, 520, 360, '#e8edf4', 0.6));
  layer(g, cm, 0.7, (g) => { // clothesline + water tank
    stroke(g, [[-100, 420], [700, 470], [1500, 430]], alpha(LINE, 0.8), 3, { t }); [['#d9534f', 160], ['#3a6ea5', 330], ['#f2b33d', 520], ['#6fb36a', 900]].forEach(([c, x], i) => shape(g, [[x, 438 + i * 4], [x + 90, 442 + i * 4], [x + 80, 560 + i * 4], [x + 8, 556 + i * 4]], { fill: c, t, seed: 140 + i, lw: 3 }));
    const tx = o.tankX ?? 1620; box(g, tx - 20, 520, 280, 40, '#7d7d85', { r: 4, t, seed: 150 }); shape(g, [[tx, 520], [tx + 10, 300], [tx + 230, 300], [tx + 240, 520]], { fill: '#2b2b33', t, seed: 151, lw: 5 }); ell(g, tx + 120, 300, 112, 22, '#3a3a44', { t, seed: 152, lw: 4 });
    if (o.doubt) { const d = o.doubt; doubt(g, tx + 120 + (d.dx || 0), d.y ?? 290, d.R ?? 110, t, d); }
  });
  layer(g, cm, 1, (g) => { g.fillStyle = tm === 'fog' ? '#8f8e9a' : '#b98a6c'; g.fillRect(-600, 880, 3200, 400); wallTexture(g, -600, 2600, 880, 1100, tm === 'fog' ? '#8f8e9a' : '#b98a6c', 8);
    box(g, -600, 760, 3200, 130, tm === 'fog' ? '#a5a3ad' : '#d9a984', { r: 0, t, seed: 160 }); for (let i = -5; i < 30; i++) stroke(g, [[i * 120, 770], [i * 120, 880]], alpha(LINE, 0.25), 2, { t });
    texture(g, -600, 760, 3200, 520, 0.32);
    box(g, o.matX ?? 560, 920, 700, 40, '#d9534f', { r: 10, t, seed: 161 });
    o.extra?.(g);
  });
  if (o.autoLight !== false) { const [sx, sy] = toScreen(cm, 1380, 560, 0.15), z = cm.z || 1;
    if (tm !== 'fog') { FX.godRays(g, sx, sy, { angle: Math.PI * 0.72, spread: 1.2, len: 1700, color: '#fff0c8', a: 0.07, t }); darkness(g, '#6a3a2a', 0.2, [{ x: sx, y: sy, r: 1300 * z, sy: 0.8, k: 1 }]); }
    else darkness(g, '#2a3450', 0.22, [{ x: 960, y: 420, r: 1100, sy: 0.7, k: 0.8 }]); }
  if (tm === 'fog') FX.fog(g, 700, 500, '#eef2f7', 0.35);
  FX.dust(g, t, { count: 30, color: '#fff3d0', a: 0.25 });
}

// ---------- video-call panel room ----------
export function callRoom(g, x, y, w, h, t, who, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const wall = who === HERO ? '#5b4e8c' : '#6fa59a'; g.fillStyle = wall; g.fillRect(x, y, w, h); wallTexture(g, x, x + w, y, y + h, wall, who === HERO ? 3 : 7);
  if (who === HERO) fairyLights(g, t, x - 40, x + w + 40, y + 10, 1); else poster(g, x + w * 0.65, y + 60, 130, 160, t, '#2f9e8f');
  const k = h / 1000; person(g, { x: x + w / 2, y: y + h + 260 * k, s: 1.45 * k, who, t, expr: o.expr || 'neutral', arms: o.arms || ARMS.down, talk: o.talk || 0, blink: o.blink, look: o.look, thumb: o.thumb, legs: 'none' });
  if (who === HERO) veil(g, '#14102a', 0.1);
  g.restore();
  box(g, x, y, w, h, null, { r: 4, t, lw: 6, seed: 170 });
}

// ---------- notebook paper (end cards) ----------
export function notebook(g, t, o = {}) { g.fillStyle = o.bg || PAL.paper; g.fillRect(-200, -200, E.W + 400, E.H + 400); g.strokeStyle = alpha(PAL.paperLine, 0.7); g.lineWidth = 2; for (let y = 120; y < E.H + 100; y += 56) { g.beginPath(); g.moveTo(-100, y); g.lineTo(E.W + 100, y); g.stroke(); } g.strokeStyle = alpha('#e07a7a', 0.7); g.beginPath(); g.moveTo(220, -100); g.lineTo(220, E.H + 100); g.stroke(); }
