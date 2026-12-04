// sets/world.js — every location of "Das Guna Nazar". Each set(g, t, cam, o) draws sky -> far -> mid -> floor with parallax
// and returns { GY, M, CX } so shots can stage figures at depth 1. Stage is 1380 x 1080.
import { E, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, rng, noise, text, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawFigure, POSES } from '/engine/rig2d.js';

const W = () => E.W, H = () => E.H;
const wide = (g, fill, y0, y1) => { g.fillStyle = fill; g.fillRect(-E.W * 1.5, y0, E.W * 4, y1 - y0); };

// ---------------- props ----------------
export function temple(g, x, y, s, M, o = {}) {           // north-Indian shikhara silhouette with flag + bell canopy
  const c = o.color || shade(M.dark, -0.15), hi = o.hi || alpha(M.rim, 0.55);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = c; g.fillRect(-120, -30, 240, 30); g.fillRect(-100, -60, 200, 32);                         // plinth
  g.beginPath(); g.moveTo(-70, -60); g.lineTo(-70, -120); g.quadraticCurveTo(-60, -170, 0, -175); g.quadraticCurveTo(60, -170, 70, -120); g.lineTo(70, -60); g.fill();   // mandapa
  g.beginPath(); g.moveTo(10, -60); g.lineTo(10, -150); g.bezierCurveTo(20, -260, 60, -300, 70, -330); g.lineTo(110, -330); g.bezierCurveTo(120, -300, 160, -260, 170, -150); g.lineTo(170, -60); g.fill(); // shikhara
  g.fillRect(70, -350, 40, 20); circle(g, 90, -356, 26, c); g.fillRect(84, -400, 12, 30);                     // amalaka + kalash
  seg(g, [[90, -398], [90, -470]], 3, c); g.fillStyle = o.flag || '#ff8a2a'; g.beginPath(); g.moveTo(90, -470); g.lineTo(150, -455 + Math.sin((o.t || 0) * 3) * 4); g.lineTo(90, -440); g.fill();
  for (let i = 0; i < 6; i++) seg(g, [[22 + i * 2, -150 - i * 30], [158 - i * 2, -150 - i * 30]], 2, hi);   // shikhara bands catch light
  seg(g, [[-60, -125], [-10, -168]], 2.5, hi);
  g.restore();
}
export function waterTank(g, x, y, s = 1, col = '#14121a') {   // black rooftop tank on a stand
  g.save(); g.translate(x, y); g.scale(s, s);
  seg(g, [[-60, 0], [-60, -70]], 8, col); seg(g, [[60, 0], [60, -70]], 8, col); seg(g, [[-60, -40], [60, -40]], 6, col);
  rr(g, -80, -230, 160, 165, 22); g.fillStyle = col; g.fill(); rr(g, -40, -252, 80, 26, 8); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(-80, -205 + i * 38, 160, 6); }
  g.restore();
}
export function clothesLine(g, x0, x1, y, t, M, seed = 3) {
  const r = rng(seed); seg(g, [[x0, y], [x0, y + 260]], 5, '#16131c'); seg(g, [[x1, y], [x1, y + 260]], 5, '#16131c');
  g.strokeStyle = '#2a2430'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + 30, x1, y); g.stroke();
  const cols = ['#c24a3a', '#e8b84a', '#3a7ab0', '#e8e2d4', '#8a5ad6', '#3fa06a'];
  for (let i = 0; i < 6; i++) { const u = 0.12 + i * 0.14, cx = x0 + (x1 - x0) * u, cy = y + 30 * 4 * u * (1 - u) + 2, w = 40 + r() * 30, h = 60 + r() * 50, sw = Math.sin(t * 1.6 + i) * 4;
    g.fillStyle = shade(cols[i % cols.length], -0.35); g.beginPath(); g.moveTo(cx - w / 2, cy); g.lineTo(cx + w / 2, cy); g.lineTo(cx + w / 2 + sw, cy + h); g.lineTo(cx - w / 2 + sw, cy + h); g.fill();
    g.fillStyle = alpha(M.rim, 0.25); g.fillRect(cx - w / 2, cy, 4, h); }
}
export function dish(g, x, y, s = 1, col = '#15121a') { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[0, 0], [0, -60]], 5, col); g.fillStyle = col; g.beginPath(); g.ellipse(-6, -86, 22, 34, -0.5, 0, Math.PI * 2); g.fill(); seg(g, [[-6, -86], [26, -96]], 3, col); g.restore(); }
export function bell(g, x, y, s, M, o = {}) {                // hanging brass temple bell
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin((o.t || 0) * 0.8) * 0.02);
  seg(g, [[0, -260], [0, -120]], 10, '#2a2018');
  const brass = o.brass || '#c9953a'; g.fillStyle = linGrad(g, -110, 0, 110, 0, [shade(brass, -0.45), shade(brass, 0.15), brass, shade(brass, -0.5)]);
  g.beginPath(); g.moveTo(-40, -125); g.quadraticCurveTo(-50, -40, -110, 60); g.lineTo(110, 60); g.quadraticCurveTo(50, -40, 40, -125); g.closePath(); g.fill();
  circle(g, 0, -130, 40, shade(brass, -0.2)); g.fillStyle = shade(brass, -0.5); g.fillRect(-116, 52, 232, 18);
  g.fillStyle = alpha('#fff3d0', 0.35); g.beginPath(); g.moveTo(-18, -110); g.quadraticCurveTo(-30, -30, -70, 50); g.lineTo(-50, 50); g.quadraticCurveTo(-10, -30, -8, -110); g.fill();
  circle(g, 0, 92, 18, shade(brass, -0.35)); seg(g, [[0, 60], [0, 80]], 6, shade(brass, -0.5));
  g.restore();
}
export function spider(g, x, y, s, t, o = {}) {              // 8 legs (numbered via o.legs callback)
  g.save(); g.translate(x, y); g.scale(s, s); const ink = o.color || '#0c0a10';
  for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, k = i % 4, ang = (-0.9 + k * 0.55) * side + (side < 0 ? Math.PI : 0), wig = Math.sin(t * 6 + i) * 0.05 * (o.wiggle ?? 1);
    const kx = Math.cos(ang + wig) * 34, ky = Math.sin(ang + wig) * 28 - 16, fx = Math.cos(ang + wig) * 60, fy = Math.sin(ang + wig) * 40 + 18;
    seg(g, [[0, 0], [kx, ky], [fx, fy]], 4, ink); if (o.legs) o.legs(i, fx, fy); }
  g.fillStyle = ink; g.beginPath(); g.ellipse(0, -2, 15, 13, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(-26 * (o.face || 1), 4, 22, 18, 0, 0, Math.PI * 2); g.fill();
  circle(g, 9 * (o.face || 1), -4, 2.2, '#ffd47e'); circle(g, 13 * (o.face || 1), -1, 1.6, '#ffd47e');
  g.restore();
}
export function cupProp(g, x, y, s = 1, o = {}) {             // steel/glass chai cup with steam
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(230,236,245,.92)'; g.beginPath(); g.moveTo(-26, -60); g.lineTo(26, -60); g.lineTo(20, 0); g.lineTo(-20, 0); g.closePath(); g.fill();
  g.fillStyle = '#b8743a'; g.beginPath(); g.moveTo(-24, -46); g.lineTo(24, -46); g.lineTo(20, -4); g.lineTo(-20, -4); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-20, -56, 6, 52);
  if (o.steam !== false) for (let i = 0; i < 3; i++) { const ph = ((o.t || 0) * 0.6 + i / 3) % 1; g.strokeStyle = alpha('#ffffff', 0.25 * (1 - ph)); g.lineWidth = 4; g.beginPath(); g.moveTo(-10 + i * 10, -66 - ph * 60); g.bezierCurveTo(-20 + i * 10, -90 - ph * 60, 0 + i * 10, -100 - ph * 60, -10 + i * 10, -120 - ph * 60); g.stroke(); }
  g.restore();
}
export function newspaper(g, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = o.paper || '#e9e2cf'; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-2, -h / 2, 4, h);
  if (o.text !== false) { g.fillStyle = '#3a342c'; for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) g.fillRect(-w / 2 + 14 + c * (w / 2), -h / 2 + 46 + r * (h - 60) / 9, w / 2 - 28, 4);
    g.fillRect(-w / 2 + 14, -h / 2 + 16, w - 28, 16); }
  g.restore();
}
export function snellen(g, x, y, w, h, o = {}) {              // lit eye chart; o.hi = row index to highlight, o.tiny = show footer
  g.save(); g.translate(x, y);
  g.shadowColor = alpha('#dfefff', 0.7); g.shadowBlur = 40; g.fillStyle = '#f4f6f2'; g.fillRect(0, 0, w, h); g.shadowBlur = 0;
  const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D', 'D E F P O T E C', 'L E F O D P C T'];
  let yy = h * 0.09; rows.forEach((s, i) => { const sz = h * 0.17 * Math.pow(0.72, i); g.font = `900 ${sz}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.hi === i ? '#d64a33' : '#16131a'; g.fillText(s, w / 2, yy + sz * 0.5); if (i === 6) { g.fillStyle = '#d63a3a'; g.fillRect(w * 0.08, yy + sz * 1.15, w * 0.84, 2); } yy += sz * 1.35 + 4; });
  g.fillStyle = '#8a8a86'; g.font = `800 ${h * 0.012}px "${FONTS.ui}"`; g.fillText('SHARMA PRINTERS, MEERUT', w / 2, h * 0.97);
  g.restore();
}
export function bowStick(g, x, y, s, draw = 0, col = '#2a1c14') {   // recurve bow held vertically at (x, y), string pulled by `draw` (0..1)
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-6, -120); g.quadraticCurveTo(30, -60, 6, 0); g.quadraticCurveTo(30, 60, -6, 120); g.stroke();
  g.strokeStyle = 'rgba(240,236,228,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, -120); g.lineTo(-6 - draw * 70, 0); g.lineTo(-6, 120); g.stroke(); g.restore();
}
export function target(g, x, y, r, o = {}) {                 // archery target face (front)
  const cols = ['#f2f0ea', '#f2f0ea', '#1a1820', '#1a1820', '#3a8ad6', '#3a8ad6', '#e04a3a', '#e04a3a', '#f2c21a', '#f2c21a'];
  g.save(); g.translate(x, y); circle(g, 0, 0, r * 1.06, o.boss || '#c9b48a');
  for (let i = 0; i < 10; i++) { circle(g, 0, 0, r * (1 - i / 10), cols[i]); ring(g, 0, 0, r * (1 - i / 10), Math.max(1, r * 0.006), i === 2 || i === 3 ? '#555' : 'rgba(0,0,0,.35)'); }
  seg(g, [[-r * 0.03, 0], [r * 0.03, 0]], 2, '#000'); seg(g, [[0, -r * 0.03], [0, r * 0.03]], 2, '#000');
  g.restore();
}
export function targetStand(g, x, y, s, M) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[-50, 0], [-20, -150]], 6, '#3a2a1c'); seg(g, [[50, 0], [20, -150]], 6, '#3a2a1c'); seg(g, [[0, -10], [0, -140]], 5, '#2a1c14'); g.fillStyle = '#d8cfb8'; g.fillRect(-70, -230, 140, 140); g.save(); g.translate(0, -160); target(g, 0, 0, 56); g.restore(); g.restore(); }
export function arrow(g, x, y, ang, L = 140, s = 1, o = {}) {   // arrow pointing along ang, tip at (x, y)
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  seg(g, [[0, 0], [-L, 0]], 4, o.shaft || '#d8cfb8'); poly(g, [[6, 0], [-14, -7], [-14, 7]], '#3a3a44');
  poly(g, [[-L + 26, 0], [-L - 4, -12], [-L + 6, 0], [-L - 4, 12]], o.fletch || '#e04a3a'); g.restore();
}
export function ravan(g, x, y, s, t, M, o = {}) {            // ten-headed paper effigy on a bamboo frame
  const burn = o.burn || 0; g.save(); g.translate(x, y); g.scale(s, s);
  seg(g, [[-60, 0], [-50, -300]], 10, '#3a2a1a'); seg(g, [[60, 0], [50, -300]], 10, '#3a2a1a');
  const cloth = mix('#b8302a', '#1a1010', burn * 0.6), gold = mix('#e8b83a', '#2a1a10', burn * 0.6), grn = mix('#2f7a4a', '#101a10', burn * 0.6);
  poly(g, [[-120, -300], [120, -300], [160, -20], [-160, -20]], cloth);                     // skirt
  for (let i = 0; i < 7; i++) seg(g, [[-140 + i * 46, -270], [-150 + i * 50, -30]], 6, alpha(gold, 0.8));
  poly(g, [[-90, -540], [90, -540], [120, -300], [-120, -300]], grn); rr(g, -100, -330, 200, 34, 8); g.fillStyle = gold; g.fill();   // torso + belt
  seg(g, [[-90, -520], [-190, -400], [-220, -300]], 34, cloth); seg(g, [[90, -520], [190, -400], [220, -300]], 34, cloth);           // arms
  for (let i = -4; i <= 5; i++) { const hx = i * 62 - 31, hy = -610 - Math.abs(i - 0.5) * 6, big = i === 0 || i === 1;      // 10 heads
    const r = big ? 50 : 40; circle(g, hx, hy, r, mix('#d8a070', '#2a1a10', burn * 0.7));
    poly(g, [[hx - r * 0.9, hy - r * 0.6], [hx - r * 0.6, hy - r * 1.6], [hx, hy - r * 1.1], [hx + r * 0.6, hy - r * 1.6], [hx + r * 0.9, hy - r * 0.6]], gold);
    seg(g, [[hx - r * 0.5, hy - r * 0.15], [hx - r * 0.15, hy - r * 0.05]], 5, '#1a1010'); seg(g, [[hx + r * 0.5, hy - r * 0.15], [hx + r * 0.15, hy - r * 0.05]], 5, '#1a1010');
    circle(g, hx - r * 0.32, hy + r * 0.02, r * 0.12, '#fff6e0'); circle(g, hx + r * 0.32, hy + r * 0.02, r * 0.12, '#fff6e0');
    g.strokeStyle = '#1a1010'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - r * 0.5, hy + r * 0.4); g.quadraticCurveTo(hx, hy + r * 0.2, hx + r * 0.5, hy + r * 0.4); g.stroke(); }
  g.restore();
  if (burn > 0) flames(g, x, y - 300 * s, s, t, burn);
}
export function flames(g, x, y, s, t, k = 1) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const ph = (t * 1.6 + i * 0.137) % 1, fx = x + Math.sin(i * 12.9) * 220 * s * k + Math.sin(t * 3 + i) * 12, fy = y + 260 * s - ph * 900 * s * k, r = (90 - ph * 70) * s * (0.6 + k * 0.6);
    g.fillStyle = radGrad(g, fx, fy, 0, r, [alpha(ph < 0.4 ? '#fff0b0' : '#ffb040', 0.55 * (1 - ph)), alpha('#ff5a1a', 0.3 * (1 - ph)), alpha('#ff3a10', 0)]); g.beginPath(); g.arc(fx, fy, r, 0, 7); g.fill(); }
  glow(g, x, y, 600 * s * k, '#ff7a2a', 0.35 * k); g.restore();
}
export function ferris(g, x, y, R, t, M, o = {}) {            // jhoola with bulbs and cabins
  const rot = t * 0.12, col = o.col || '#1a1420';
  seg(g, [[x - R * 0.7, y + R * 1.25], [x, y]], 10, col); seg(g, [[x + R * 0.7, y + R * 1.25], [x, y]], 10, col);
  ring(g, x, y, R, 7, col); ring(g, x, y, R * 0.62, 4, col);
  for (let i = 0; i < 16; i++) { const a = rot + (i / 16) * Math.PI * 2; seg(g, [[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], 3, col); }
  const bulbs = ['#ffd27a', '#ff7aa8', '#7ad6ff', '#ffe9b0'];
  for (let i = 0; i < 48; i++) { const a = rot + (i / 48) * Math.PI * 2, on = ((i + Math.floor(t * 6)) % 4) !== 0; const bx = x + Math.cos(a) * R, by = y + Math.sin(a) * R; circle(g, bx, by, 4, on ? bulbs[i % 4] : '#3a3040'); if (on && i % 3 === 0) glow(g, bx, by, 22, bulbs[i % 4], 0.35); }
  for (let i = 0; i < 8; i++) { const a = rot + (i / 8) * Math.PI * 2, cx = x + Math.cos(a) * R, cy = y + Math.sin(a) * R; seg(g, [[cx, cy], [cx, cy + 18]], 3, col); rr(g, cx - 20, cy + 16, 40, 30, 6); g.fillStyle = ['#c24a3a', '#3a7ab0', '#e8b84a', '#3fa06a'][i % 4]; g.fill(); }
  circle(g, x, y, 16, col); glow(g, x, y, R * 1.4, '#ffb070', 0.08);
}
export function stall(g, x, y, w, M, t, o = {}) {           // mela stall with a striped awning and a bulb string
  const c = o.color || '#c24a3a', h = o.h || 240;
  g.fillStyle = shade(M.dark, -0.2); g.fillRect(x, y - h, w, h); g.fillStyle = alpha(M.practical, 0.55); g.fillRect(x + 12, y - h + 70, w - 24, h - 130);
  for (let i = 0; i < w / 40; i++) { g.fillStyle = i % 2 ? '#f2e6cc' : c; g.beginPath(); g.moveTo(x + i * 40, y - h); g.lineTo(x + i * 40 + 40, y - h); g.lineTo(x + i * 40 + 40, y - h + 46); g.arc(x + i * 40 + 20, y - h + 46, 20, 0, Math.PI); g.closePath(); g.fill(); }
  for (let i = 0; i < 8; i++) circle(g, x + 24 + i * (w - 48) / 7, y - h + 100 + (i % 2) * 14, 9, ['#e8b84a', '#e04a3a', '#3a7ab0', '#3fa06a'][i % 4]);
  bulbString(g, x - 10, y - h - 6, x + w + 10, y - h - 6, t, 30, 12);
  glow(g, x + w / 2, y - h / 2, w * 0.8, M.practical, 0.12);
}
export function bulbString(g, x0, y0, x1, y1, t, sag = 40, n = 14) {
  g.strokeStyle = 'rgba(20,16,24,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); g.stroke();
  const cols = ['#ffd27a', '#ff8aa8', '#8ad6ff', '#ffe9b0'];
  for (let i = 0; i <= n; i++) { const u = i / n, bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) + 6, on = ((i + Math.floor(t * 4)) % 5) !== 0; circle(g, bx, by, 5, on ? cols[i % 4] : '#3a3040'); if (on) glow(g, bx, by, 26, cols[i % 4], 0.3); }
}
export function balloons(g, x, y, t, s = 1, n = 9) {          // a bunch of balloons on strings rising from (x, y)
  const cols = ['#e04a3a', '#f2c21a', '#3a8ad6', '#f29ac0', '#3fb950', '#ff8a2a', '#8a5ad6'];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.16, L = (170 + (i % 3) * 40) * s, bx = x + Math.cos(a) * L + Math.sin(t * 1.3 + i) * 6 * s, by = y + Math.sin(a) * L;
    g.strokeStyle = 'rgba(230,230,230,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + bx) / 2 + 8, (y + by) / 2, bx, by + 30 * s); g.stroke();
    g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(bx, by, 26 * s, 32 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(bx - 9 * s, by - 10 * s, 6 * s, 10 * s, -0.4, 0, 7); g.fill(); }
}
export function stadiumGlow(g, x, y, s, M, t, on = 1) {      // far stadium: bowl + 4 floodlight towers
  g.save(); g.translate(x, y); g.scale(s, s); const c = shade(M.dark, -0.1);
  g.fillStyle = c; g.beginPath(); g.moveTo(-260, 0); g.lineTo(-230, -90); g.quadraticCurveTo(0, -130, 230, -90); g.lineTo(260, 0); g.fill();
  for (const fx of [-220, -80, 80, 220]) { seg(g, [[fx, -80], [fx, -230]], 6, c); rr(g, fx - 26, -256, 52, 26, 4); g.fillStyle = c; g.fill(); if (on > 0) { for (let i = 0; i < 4; i++) circle(g, fx - 18 + i * 12, -243, 4, alpha('#f4f8ff', on)); glow(g, fx, -243, 160, '#e8f0ff', 0.45 * on); } }
  if (on > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, 0, -100, 0, 380, [alpha('#dfe8ff', 0.25 * on), alpha('#dfe8ff', 0)]); g.fillRect(-400, -500, 800, 500); g.restore(); }
  g.restore();
}
export function eyeChartRoom() {}

// ---------------- sets ----------------
// rooftop: Indian city roofs at dawn (golden) or night; o.view = 'temple' pans to the far temple
export function rooftop(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = E.H * (o.gy ?? 0.8), CX = E.W / 2, night = (o.mood || 'golden') === 'night';
  layer(g, cam, 0.08, (g) => {
    backdrop(g, night ? M.sky : ['#4a3a6e', '#a8607a', '#ee9a6a', '#fbd59a']);
    if (night) { FX.stars(g, t, { count: 160, area: [-E.W, 0, E.W * 3, E.H * 0.7] }); FX.moon(g, CX + (o.moonX ?? 330), E.H * (o.moonY ?? 0.22), o.moonR ?? 70); }
    else { FX.sun(g, CX + 420, GY - 300, 58, '#fff6e0', '#ffcf8f', 5); FX.godRays(g, CX + 420, GY - 300, { angle: Math.PI * 0.82, spread: 1.4, len: 1500, a: 0.06, t }); FX.clouds(g, { y: E.H * 0.12, h: 120, color: '#ffe0c0', a: 0.14, seed: 4 }); }
  });
  layer(g, cam, 0.22, (g) => {                         // far city + the temple 2 km away
    FX.skyline(g, { x: -E.W, y: GY - 120, w: E.W * 3, minH: 40, maxH: 170, color: night ? '#1a1f3e' : mix('#a8607a', '#2a1c34', 0.55), windowColor: alpha(M.practical, night ? 0.8 : 0.35), lit: night ? 0.3 : 0.08, seed: 21 });
    temple(g, CX + (o.templeX ?? 300), GY - 112, 0.55, M, { color: night ? '#141832' : mix('#a8607a', '#241830', 0.62), hi: alpha(night ? '#9fb0ff' : '#ffc890', 0.5), t });
    FX.fog(g, GY - 180, 140, night ? '#3a4270' : '#f0b090', 0.25);
  });
  layer(g, cam, 0.45, (g) => {                         // neighbouring rooftops + opposite building
    const c = night ? '#151830' : shade(M.wall, -0.25);
    FX.facade(g, { x: CX - 980, y: GY - 40, w: 420, h: 300, color: c, win: M.practical, dark: shade(c, -0.4), cols: 5, rows: 3, lit: night ? 0.45 : 0.15, seed: 4 });
    FX.facade(g, { x: CX + 520, y: GY - 60, w: 520, h: 250, color: shade(c, 0.05), win: M.practical, dark: shade(c, -0.4), cols: 6, rows: 2, lit: night ? 0.4 : 0.12, seed: 9 });
    waterTank(g, CX + 640, GY - 310, 0.55, shade(c, -0.5)); dish(g, CX - 820, GY - 340, 1, shade(c, -0.5)); waterTank(g, CX - 640, GY - 340, 0.5, shade(c, -0.5));
  });
  layer(g, cam, 0.9, (g) => {                          // our roof: parapet + floor
    wide(g, linGrad(g, 0, GY - 130, 0, GY, [shade(M.wall, -0.05), shade(M.wall, -0.35)]), GY - 120, GY);
    wide(g, shade(M.wall, 0.12), GY - 132, GY - 118);
    g.fillStyle = alpha(M.rim, 0.35); g.fillRect(-E.W, GY - 132, E.W * 4, 3);
    wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.floor, -0.1), shade(M.dark, -0.3)]), GY, E.H * 2);
    FX.floorLines(g, GY, E.H + 200, 'rgba(0,0,0,.22)', 0.1);
    if (!o.bare) { waterTank(g, CX - 560, GY + 6, 0.9, '#121018'); clothesLine(g, CX - 440, CX - 120, GY - 330, t, M); }
    if (!night) FX.pool(g, CX + 200, GY + 30, 520, 50, M.key, 0.14); else FX.pool(g, CX + 200, GY + 30, 420, 40, '#9fb0ff', 0.08);
  });
  return { GY, M, CX };
}
// courtyard below (Maa calling up) — warm doorway, tulsi pot, morning light
export function courtyard(g, t, cam, o = {}) {
  const M = mood('golden'), GY = E.H * 0.82, CX = E.W / 2;
  layer(g, cam, 0.5, (g) => {
    wide(g, linGrad(g, 0, -E.H, 0, GY, [shade(M.wall, -0.55), shade(M.wall, -0.15)]), -E.H, GY);
    g.fillStyle = shade(M.wall, -0.6); g.fillRect(CX + 120, GY - 380, 220, 380);
    g.fillStyle = linGrad(g, 0, GY - 360, 0, GY, [M.practical, shade(M.practical, -0.35)]); g.fillRect(CX + 140, GY - 360, 180, 360);
    glow(g, CX + 230, GY - 180, 340, M.practical, 0.22); FX.godRays(g, CX - 500, -200, { angle: Math.PI * 0.32, spread: 0.4, len: 1600, a: 0.08, t });
    FX.windowFrame(g, { x: CX - 470, y: GY - 420, w: 200, h: 220, cols: 2, rows: 2, frame: shade(M.wall, -0.7), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#f6c690', '#c97a5a']); g.fillRect(x, y, w, h); });
    seg(g, [[-E.W, GY - 520], [E.W * 2, GY - 520]], 12, shade(M.wall, -0.7));
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.floor, 0.1), shade(M.dark, -0.2)]), GY, E.H * 2);
    for (let i = -10; i < 20; i++) seg(g, [[CX + i * 120, GY], [CX + i * 220 - 600, E.H + 100]], 2, 'rgba(0,0,0,.18)');
    rr(g, CX - 330, GY - 120, 110, 120, 14); g.fillStyle = '#7a3a2a'; g.fill(); g.fillStyle = '#2f6a3a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(CX - 275 + Math.sin(i * 2.1) * 34, GY - 140 - i * 16, 22, 12, i, 0, 7); g.fill(); }
    FX.pool(g, CX + 230, GY + 30, 300, 40, M.practical, 0.25);
  });
  return { GY, M, CX };
}
// eye clinic: cool room, lit Snellen chart on the right wall, desk + window left
export function clinic(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = E.H * 0.84, CX = E.W / 2;
  layer(g, cam, 0.6, (g) => {
    wide(g, linGrad(g, 0, -E.H, 0, GY, [shade(M.wall, -0.45), shade(M.wall, 0.02)]), -E.H, GY);
    FX.windowFrame(g, { x: CX - 620, y: GY - 640, w: 300, h: 380, cols: 2, rows: 1, frame: shade(M.wall, -0.6), bar: 10, blinds: 40 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#cfe6ff', '#8fb0d8']); g.fillRect(x, y, w, h); });
    FX.godRays(g, CX - 470, GY - 640, { angle: Math.PI * 0.4, spread: 0.5, len: 1100, a: 0.06, color: '#cfe0ff', t });
    const cx = CX + (o.chartX ?? 330), cy = GY - 650; snellen(g, cx, cy, 250, 360, { hi: o.hi });
    glow(g, cx + 125, cy + 180, 420, '#e8f4ff', 0.2);
    for (let i = 0; i < 3; i++) { rr(g, CX - 150 + i * 70, GY - 600, 50, 66, 6); g.fillStyle = alpha('#e8f0ff', 0.1 + i * 0.03); g.fill(); }
    g.fillStyle = shade(M.wall, -0.5); g.fillRect(-E.W, GY - 40, E.W * 4, 40);
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.floor, 0.05), shade(M.dark, -0.2)]), GY, E.H * 2);
    for (let i = -12; i < 24; i++) seg(g, [[CX + i * 90, GY], [CX + i * 170 - 500, E.H + 60]], 2, 'rgba(0,0,0,.2)');
    FX.pool(g, CX + (o.chartX ?? 330) + 125, GY + 30, 360, 50, '#e8f4ff', 0.2);
    if (!o.noDesk) { rr(g, CX - 560, GY - 160, 260, 20, 6); g.fillStyle = '#1c2034'; g.fill(); seg(g, [[CX - 540, GY - 140], [CX - 540, GY]], 8, '#1c2034'); seg(g, [[CX - 320, GY - 140], [CX - 320, GY]], 8, '#1c2034');
      FX.screen(g, { x: CX - 520, y: GY - 270, w: 120, h: 80, bg: '#13304a', glowC: '#7fd0f6' }); }
  });
  return { GY, M, CX };
}
// classroom: warm morning, blackboard left, benches receding to the right, sunny windows
export function classroom(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = E.H * 0.84, CX = E.W / 2;
  layer(g, cam, 0.6, (g) => {
    wide(g, linGrad(g, 0, -E.H, 0, GY, [shade(M.wall, -0.4), shade(M.wall, 0.05)]), -E.H, GY);
    for (let i = 0; i < 3; i++) { const wx = CX + 80 + i * 330; FX.windowFrame(g, { x: wx, y: GY - 640, w: 220, h: 300, cols: 2, rows: 2, frame: shade(M.wall, -0.6), bar: 9 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#ffe2a8', '#f2a870']); g.fillRect(x, y, w, h); }); FX.godRays(g, wx + 110, GY - 640, { angle: Math.PI * 0.62, spread: 0.35, len: 900, a: 0.07, t }); }
    const bx = CX - 690 + (o.boardX ?? 0); rr(g, bx - 20, GY - 640, 700, 400, 10); g.fillStyle = '#4a3020'; g.fill(); g.fillStyle = '#223a2e'; g.fillRect(bx, GY - 620, 660, 360);
    if (o.board !== false) { g.fillStyle = 'rgba(240,240,230,.75)'; g.font = `400 34px "${FONTS.hand}"`; g.textAlign = 'left'; g.textBaseline = 'top'; ['Photosynthesis', '6CO2 + 6H2O → C6H12O6', 'Chapter 7 — Light'].forEach((s, i) => g.fillText(s, bx + 40, GY - 590 + i * 60)); }
    g.fillStyle = shade(M.wall, -0.5); g.fillRect(-E.W, GY - 40, E.W * 4, 40);
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.floor, 0.05), shade(M.dark, -0.2)]), GY, E.H * 2);
    FX.floorLines(g, GY, E.H + 100, 'rgba(0,0,0,.22)', 0.09);
    for (let i = 0; i < 3; i++) FX.pool(g, CX + 190 + i * 330, GY + 40, 220, 30, M.key, 0.2);
  });
  return { GY, M, CX };
}
export function desk(g, x, GY, s = 1, col = '#3a2620') { g.save(); g.translate(x, GY); g.scale(s, s); rr(g, -90, -128, 180, 18, 5); g.fillStyle = col; g.fill(); seg(g, [[-76, -110], [-76, 0]], 7, col); seg(g, [[76, -110], [76, 0]], 7, col); rr(g, -86, -66, 120, 12, 4); g.fill(); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(-88, -128, 176, 3); g.restore(); }
// cricket ground: golden evening, stands + trees far, pitch strip
export function cricket(g, t, cam, o = {}) {
  const M = mood('golden'), GY = E.H * (o.gy ?? 0.72), CX = E.W / 2;
  layer(g, cam, 0.1, (g) => { backdrop(g, ['#5a4a7e', '#c4708a', '#f2a06a', '#fbd59a']); FX.sun(g, CX - 380, GY - 160, 50, '#fff6e0', '#ffcf8f', 5); FX.clouds(g, { y: E.H * 0.14, h: 110, color: '#ffe0c0', a: 0.16, seed: 7 }); });
  layer(g, cam, 0.3, (g) => { FX.hills(g, { y: GY - 40, amp: 70, color: mix('#c4708a', '#2a1c34', 0.6), seed: 3 }); for (let i = -8; i < 16; i++) FX.tree(g, CX + i * 130 + (i % 3) * 30, GY - 10, 0.7 + (i % 2) * 0.2, mix('#c4708a', '#1c1426', 0.75)); });
  layer(g, cam, 0.55, (g) => { FX.crowd(g, t, { x: -E.W, y: GY - 60, w: E.W * 3, rows: 3, rowH: 16, size: 0.8, color: mix('#c4708a', '#2a1c34', 0.7), seed: 5 }); g.fillStyle = shade(M.dark, -0.1); g.fillRect(-E.W, GY - 14, E.W * 3, 14); for (let i = -20; i < 40; i++) seg(g, [[i * 70, GY - 14], [i * 70, GY - 40]], 3, shade(M.dark, -0.1)); seg(g, [[-E.W, GY - 40], [E.W * 2, GY - 40]], 2, shade(M.dark, 0.1)); });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [mix(M.grass, '#f2a06a', 0.25), shade(M.grass, -0.45)]), GY, E.H * 2);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.03)'; g.fillRect(-E.W, GY + i * 40 * (1 + i * 0.3), E.W * 3, 40 * (1 + i * 0.3)); }
    g.fillStyle = '#c9a87a'; g.beginPath(); g.moveTo(CX - 520, GY + 70); g.lineTo(CX + 520, GY + 70); g.lineTo(CX + 640, GY + 170); g.lineTo(CX - 640, GY + 170); g.fill();
    FX.pool(g, CX - 200, GY + 120, 600, 60, M.key, 0.15);
  });
  return { GY, M, CX };
}
export function stumps(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); for (const dx of [-14, 0, 14]) seg(g, [[dx, 0], [dx, -110]], 6, '#e8dcc0'); seg(g, [[-16, -112], [16, -112]], 4, '#c9a87a'); g.restore(); }
// archery range: golden, row of targets, tree line, distance flags
export function archery(g, t, cam, o = {}) {
  const M = mood('golden'), GY = E.H * (o.gy ?? 0.76), CX = E.W / 2;
  layer(g, cam, 0.1, (g) => { backdrop(g, ['#4e4a7e', '#b8708a', '#f0a46a', '#fbd8a0']); FX.sun(g, CX + 300, GY - 220, 54, '#fff6e0', '#ffcf8f', 5); FX.godRays(g, CX + 300, GY - 220, { angle: Math.PI * 0.7, spread: 1.3, len: 1400, a: 0.05, t }); });
  layer(g, cam, 0.3, (g) => { FX.hills(g, { y: GY - 30, amp: 90, color: mix('#b8708a', '#2a1c34', 0.55), seed: 11 }); for (let i = -10; i < 20; i++) FX.tree(g, CX + i * 110, GY - 4, 0.8 + (i % 3) * 0.15, mix('#b8708a', '#1c1426', 0.72)); });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [mix(M.grass, '#f0a46a', 0.3), shade(M.grass, -0.5)]), GY, E.H * 2);
    for (let i = 0; i < 10; i++) seg(g, [[-E.W, GY + 8 + i * i * 6], [E.W * 2, GY + 8 + i * i * 6]], 1.5, 'rgba(255,255,255,.06)');
    if (!o.noTargets) for (let i = 0; i < 4; i++) targetStand(g, CX + (o.tx ?? 420) + i * 150, GY + 6, 0.55, M);
    for (let i = 0; i < 5; i++) { const fx = CX - 600 + i * 230; seg(g, [[fx, GY + 20], [fx, GY - 60]], 3, '#e8dcc0'); g.fillStyle = ['#e04a3a', '#f2c21a'][i % 2]; g.fillRect(fx, GY - 60, 30, 18); }
    FX.pool(g, CX, GY + 80, 700, 60, M.key, 0.12);
  });
  return { GY, M, CX };
}
// railway station: night platform, a train on the far track, hanging lights + signboard, crowd
export function station(g, t, cam, o = {}) {
  const M = mood('night'), GY = E.H * 0.82, CX = E.W / 2, sod = '#ffb860';
  layer(g, cam, 0.3, (g) => { backdrop(g, ['#0d1028', '#1a1f44', '#2a2858']); FX.skyline(g, { x: -E.W, y: GY - 380, w: E.W * 3, minH: 30, maxH: 140, color: '#151a36', windowColor: alpha(sod, 0.7), lit: 0.25, seed: 31 }); });
  layer(g, cam, 0.55, (g) => {                         // train
    const tx = -E.W + ((o.trainMove || 0) * t * 300) % 400;
    for (let i = 0; i < 8; i++) { const x = tx + i * 470; rr(g, x, GY - 400, 450, 250, 18); g.fillStyle = '#23345a'; g.fill(); g.fillStyle = '#c2462e'; g.fillRect(x, GY - 220, 450, 16);
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 3 === 1 ? '#3a2a1a' : alpha('#ffd9a0', 0.8); g.fillRect(x + 24 + k * 70, GY - 370, 50, 70); for (let b = 0; b < 4; b++) g.fillRect(x + 24 + k * 70, GY - 350 + b * 14, 50, 2); } }
    g.fillStyle = '#0c0e1c'; g.fillRect(-E.W, GY - 150, E.W * 4, 150);
  });
  layer(g, cam, 0.8, (g) => {                          // canopy + lights + sign
    g.fillStyle = '#10121f'; g.fillRect(-E.W, -E.H, E.W * 4, E.H * 0.9 + 140); for (let i = -10; i < 20; i++) seg(g, [[i * 260, -200], [i * 260, GY]], 14, '#0c0e18');
    for (let i = -6; i < 12; i++) { const lx = i * 260 + 130; seg(g, [[lx, 40], [lx, 120]], 2, '#0c0e18'); rr(g, lx - 40, 118, 80, 12, 4); g.fillStyle = '#f4f0e0'; g.fill(); FX.lightCone(g, lx, 130, { angle: Math.PI / 2, spread: 0.9, len: 760, color: '#fff1d0', a: 0.08 }); }
    rr(g, CX - 200, 170, 400, 70, 8); g.fillStyle = '#f2c21a'; g.fill(); text(g, 'PLATFORM 1', CX, 206, { size: 40, color: '#14101a', font: FONTS.ui, weight: 900 });
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY - 20, 0, E.H, ['#3a3a4a', '#16161f']), GY - 20, E.H * 2);
    wide(g, '#f2c21a', GY - 20, GY - 8); FX.floorLines(g, GY, E.H + 100, 'rgba(0,0,0,.25)', 0.1);
    for (let i = -6; i < 12; i++) FX.pool(g, i * 260 + 130, GY + 40, 200, 30, '#fff1d0', 0.12);
  });
  return { GY, M, CX };
}
// bedroom / home: warm lamp-lit room at evening, window with dusk or night sky
export function home(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = E.H * 0.84, CX = E.W / 2, night = !!o.night;
  layer(g, cam, 0.6, (g) => {
    wide(g, linGrad(g, 0, -E.H, 0, GY, [shade(M.wall, -0.55), shade(M.wall, night ? -0.2 : 0)]), -E.H, GY);
    FX.windowFrame(g, { x: CX - 560, y: GY - 600, w: 280, h: 320, cols: 2, rows: 2, frame: shade(M.wall, -0.65), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, night ? ['#141a3a', '#2a2a5a'] : ['#6a5a90', '#e08a6a', '#f6c690']); g.fillRect(x, y, w, h); if (night) FX.moon(g, x + w * 0.7, y + h * 0.3, 22); });
    for (let i = 0; i < 3; i++) { rr(g, CX + 40 + i * 120, GY - 560 + (i % 2) * 30, 90, 110, 4); g.fillStyle = ['#f2e6cc', '#f9d8e8', '#d8ecf9'][i]; g.fill(); g.strokeStyle = ['#d64a33', '#4fb0ff', '#3fb950'][i]; g.lineWidth = 4; g.beginPath(); g.arc(CX + 85 + i * 120, GY - 505 + (i % 2) * 30, 24, 0.3, Math.PI - 0.3); g.stroke(); }
    const lx = CX + (o.lampX ?? 420); seg(g, [[lx, GY - 170], [lx, GY - 330]], 5, '#2a1c18'); poly(g, [[lx - 50, GY - 330], [lx + 50, GY - 330], [lx + 32, GY - 400], [lx - 32, GY - 400]], '#f2d6a0');
    glow(g, lx, GY - 340, 520, M.practical, night ? 0.4 : 0.28); FX.lightCone(g, lx, GY - 330, { angle: Math.PI / 2, spread: 1.4, len: 600, a: 0.12 });
    g.fillStyle = shade(M.wall, -0.5); g.fillRect(-E.W, GY - 30, E.W * 4, 30);
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.floor, 0.05), shade(M.dark, -0.2)]), GY, E.H * 2);
    rr(g, CX - 380, GY + 20, 760, 110, 55); g.fillStyle = alpha('#9c2f55', 0.35); g.fill();
    if (o.bed !== false) FX.bed(g, { x: CX - 120, y: GY, w: 460, color: '#5a4a8a', frame: '#2a1c24', pillow: '#efe6f6' });
    rr(g, CX + (o.lampX ?? 420) - 60, GY - 170, 120, 170, 6); g.fillStyle = '#2a1c18'; g.fill();
    FX.pool(g, CX + (o.lampX ?? 420), GY + 30, 420, 50, M.practical, 0.25);
  });
  return { GY, M, CX };
}
// street: dusk lane with houses, shop shutters, lamp posts
export function street(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = E.H * 0.82, CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.sun(g, CX + 200, GY - 330, 46, '#fff3dc', M.key, 4); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W, y: GY - 200, w: E.W * 3, minH: 60, maxH: 260, color: mix(M.sky[1], '#1a1424', 0.7), windowColor: alpha(M.practical, 0.6), lit: 0.18, seed: 41 }));
  layer(g, cam, 0.6, (g) => {
    const cols = ['#5a3a46', '#4a3a56', '#5a4436', '#3e3a52'];
    for (let i = -4; i < 8; i++) { const x = CX + i * 300 - 150, h = 420 + (i % 3) * 70, c = shade(cols[(i + 8) % 4], -0.35);
      FX.facade(g, { x, y: GY, w: 290, h, color: c, win: M.practical, dark: shade(c, -0.4), cols: 3, rows: 2, lit: 0.45, seed: 50 + i });
      g.fillStyle = shade(c, -0.5); g.fillRect(x + 30, GY - 140, 230, 140); for (let k = 0; k < 10; k++) g.fillRect(x + 30, GY - 136 + k * 13, 230, 3); }
    for (let i = -2; i < 5; i++) FX.lampPost(g, CX + i * 600 + 80, GY, 340, { light: M.practical, a: 0.14 });
  });
  layer(g, cam, 0.9, (g) => { wide(g, linGrad(g, 0, GY, 0, E.H, [shade(M.road, 0.05), shade(M.dark, -0.3)]), GY, E.H * 2); FX.floorLines(g, GY, E.H + 100, 'rgba(0,0,0,.25)', 0.1); FX.pool(g, CX, GY + 40, 500, 50, M.key, 0.14); });
  return { GY, M, CX };
}
// Dussehra mela: dusk sky, ferris wheel, stalls, Ravan effigy, far stadium, crowd rows
export function mela(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = E.H * (o.gy ?? 0.8), CX = E.W / 2, burn = o.burn || 0;
  layer(g, cam, 0.08, (g) => { backdrop(g, ['#1e1a44', '#4a2e66', '#a8506a', '#e8845a']); FX.stars(g, t, { count: 60, area: [-E.W, 0, E.W * 3, E.H * 0.35] }); glow(g, CX, GY, 900, '#ff9a5a', 0.12 + burn * 0.2); });
  layer(g, cam, 0.25, (g) => {
    FX.skyline(g, { x: -E.W, y: GY - 150, w: E.W * 3, minH: 30, maxH: 150, color: '#22183a', windowColor: alpha('#ffc080', 0.7), lit: 0.2, seed: 61 });
    stadiumGlow(g, CX + (o.stadiumX ?? 560), GY - 140, 0.6, M, t, o.stadiumOn ?? 1);
  });
  layer(g, cam, 0.45, (g) => {
    ferris(g, CX + (o.wheelX ?? -420), GY - 420, 240, t, M);
    if (o.ravan !== false) ravan(g, CX + (o.ravanX ?? 230), GY - 60, 0.62, t, M, { burn });
  });
  layer(g, cam, 0.7, (g) => {
    for (let i = -3; i < 6; i++) stall(g, CX + i * 330 - 160, GY - 30, 260, M, t, { color: ['#c24a3a', '#3a7ab0', '#e8a83a', '#3fa06a'][(i + 8) % 4], h: 220 });
    bulbString(g, -E.W, GY - 330, E.W * 2, GY - 330, t, 50, 60);
  });
  layer(g, cam, 0.9, (g) => {
    wide(g, linGrad(g, 0, GY, 0, E.H, ['#3a2a3a', '#150f18']), GY, E.H * 2);
    FX.pool(g, CX + (o.ravanX ?? 230), GY + 40, 700, 60, burn > 0 ? '#ff8a3a' : M.practical, 0.18 + burn * 0.3);
  });
  return { GY, M, CX };
}
// a crowd band of ink silhouettes at depth `d` (heads + shoulders), for mela / station foregrounds
export function crowdBand(g, t, cam, d, y, o = {}) {
  const { seed = 5, s = 1, color = '#120e16', rim = null, sway = 1, gap = 60, surge = 0 } = o; const r = rng(seed);
  layer(g, cam, d, (g) => { for (let x = -E.W - r() * gap; x < E.W * 2; x += gap * s * (0.7 + r() * 0.6)) { const hh = (r() - 0.5) * 40 * s, bob = Math.sin(t * 2.2 + x * 0.01) * 4 * sway + surge * Math.max(0, Math.sin(t * 5 + x * 0.02)) * 10, hx = x + Math.sin(t * 0.9 + x) * 6 * sway + surge * t * 40;
    if (rim) { circle(g, hx - 3, y - 120 * s + hh + bob - 3, 30 * s, rim); }
    circle(g, hx, y - 120 * s + hh + bob, 30 * s, color); g.fillStyle = color; g.beginPath(); g.ellipse(hx, y + hh * 0.5 + bob, 52 * s, 80 * s, 0, Math.PI, Math.PI * 2); g.fill(); g.fillRect(hx - 52 * s, y + hh * 0.5 + bob - 1, 104 * s, 300); } });
}
// moon close-up with craters
export function moonBig(g, x, y, r, t, o = {}) {
  glow(g, x, y, r * 2.2, '#cfd8ff', 0.18); circle(g, x, y, r, '#e6e8f2');
  const rr2 = rng(7); for (let i = 0; i < (o.count ?? 34); i++) { const a = rr2() * Math.PI * 2, d = Math.sqrt(rr2()) * r * 0.85, cr = r * (0.03 + rr2() ** 2 * 0.14), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
    circle(g, cx, cy, cr, '#c4c8d6'); circle(g, cx + cr * 0.18, cy + cr * 0.18, cr * 0.8, '#b0b4c6'); if (o.onCrater) o.onCrater(i, cx, cy, cr); }
  g.fillStyle = radGrad(g, x - r * 0.3, y - r * 0.3, r * 0.2, r * 1.1, ['rgba(0,0,0,0)', 'rgba(20,24,60,.35)']); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
// navy blueprint backdrop with grid
export function blueprintBg(g, t, cam) {
  layer(g, cam, 1, (g) => { g.fillStyle = '#0b1324'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.strokeStyle = 'rgba(143,184,232,.08)'; g.lineWidth = 1.5; for (let x = -E.W; x < E.W * 2; x += 60) { g.beginPath(); g.moveTo(x, -E.H); g.lineTo(x, E.H * 2); g.stroke(); } for (let y = -E.H; y < E.H * 2; y += 60) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); } });
  glow(g, E.W / 2, E.H / 2, 700, '#3a6aa8', 0.12);
}
// dark void with one spotlight
export function voidBg(g, t, cam, o = {}) {
  const M = mood('void'), GY = E.H * 0.8, CX = E.W / 2;
  layer(g, cam, 0.5, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a0c16', '#141a2e']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); });
  layer(g, cam, 0.9, (g) => { FX.lightCone(g, CX + (o.x ?? 0), -100, { angle: Math.PI / 2, spread: 0.45, len: 1200, color: o.color || '#dfe6ff', a: 0.14 }); FX.pool(g, CX + (o.x ?? 0), GY + 10, 300, 40, o.color || '#dfe6ff', 0.25); });
  return { GY, M, CX };
}
