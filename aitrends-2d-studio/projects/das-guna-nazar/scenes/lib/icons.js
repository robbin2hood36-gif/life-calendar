// lib/icons.js — blueprint diagrams, data cards and small graphic props (eye, brain, battery, bars, reticles, phone UI, watch, medal...).
import { E, ease, prog, clamp, lerp, alpha, shade, mix, seg, circle, ring, rr, poly, glow, radGrad, linGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES } from '/engine/rig2d.js';
import { label } from './kit.js';
import { POWER } from '../cast.js';

export const BP = '#8fb8e8', GOLD = '#ffd47e', CORAL = '#ff7a6a', CREAM = '#fff6e6';

// line-art eye (side or front). k = draw-on 0..1
export function eyeIcon(g, x, y, s = 1, o = {}) {
  const col = o.color || BP, k = o.k ?? 1, w = 4 * (o.w || 1);
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w;
  g.beginPath(); g.moveTo(-120, 0); g.quadraticCurveTo(0, -110 * k, 120, 0); g.quadraticCurveTo(0, 110 * k, -120, 0); g.stroke();
  if (k > 0.3) { ring(g, 0, 0, 46, w, col); circle(g, 0, 0, 20, o.pupil || col); if (o.glowC) glow(g, 0, 0, 110, o.glowC, 0.3); }
  g.restore();
}
// side-section eyeball with optic nerve and the fovea (diagram)
export function eyeSection(g, x, y, R, t, o = {}) {
  const col = o.color || BP, fov = o.fovea ?? 1;
  ring(g, x, y, R, 5, col);
  g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.ellipse(x - R * 0.86, y, R * 0.12, R * 0.42, 0, 0, Math.PI * 2); g.stroke();   // cornea/lens
  g.beginPath(); g.ellipse(x - R * 0.66, y, R * 0.14, R * 0.3, 0, 0, Math.PI * 2); g.stroke();
  seg(g, [[x + R * 0.95, y + R * 0.12], [x + R * 1.6, y + R * 0.3]], 16, alpha(col, 0.6));                                               // optic nerve
  for (let i = 0; i < 5; i++) seg(g, [[x - R * 1.6, y - R * 0.5 + i * R * 0.25], [x + R * 0.98, y - R * 0.06 + i * R * 0.03]], 1.5, alpha(GOLD, 0.25 * (o.rays ?? 1)));
  for (const dy of o.two ? [-0.32, 0.3] : [0]) { const fx = x + R * 0.98 * Math.cos(dy), fy = y + R * Math.sin(dy); glow(g, fx, fy, R * 0.35, GOLD, 0.55 * fov); circle(g, fx, fy, R * 0.07 * (0.6 + 0.4 * fov), GOLD); }
}
// brain icon (two lobes with folds)
export function brainIcon(g, x, y, s = 1, o = {}) {
  const col = o.color || CORAL, w = 5 * (o.w || 1);
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.fill) { g.fillStyle = o.fill; g.beginPath(); g.ellipse(0, 0, 118, 92, 0, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); for (let i = 0; i <= 24; i++) { const a = Math.PI * 2 * i / 24, rr2 = 1 + 0.07 * Math.sin(i * 3.1); g.lineTo(Math.cos(a) * 118 * rr2, Math.sin(a) * 92 * rr2); } g.closePath(); g.stroke();
  seg(g, [[0, -88], [0, 88]], w, col);
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 20, -50); g.bezierCurveTo(sd * 70, -70, sd * 50, -10, sd * 95, -20); g.stroke(); g.beginPath(); g.moveTo(sd * 18, 10); g.bezierCurveTo(sd * 60, -10, sd * 70, 40, sd * 100, 30); g.stroke(); g.beginPath(); g.moveTo(sd * 30, 60); g.quadraticCurveTo(sd * 60, 40, sd * 80, 65); g.stroke(); }
  g.restore();
}
// battery with fill level 0..1
export function battery(g, x, y, w, h, lvl, o = {}) {
  const c = lvl > 0.5 ? '#3fd07a' : lvl > 0.22 ? '#f2c21a' : '#ff4a3a';
  rr(g, x, y, w, h, h * 0.18); g.strokeStyle = o.frame || CREAM; g.lineWidth = 6; g.stroke(); rr(g, x + w, y + h * 0.3, w * 0.07, h * 0.4, 4); g.fillStyle = o.frame || CREAM; g.fill();
  const iw = (w - 20) * clamp(lvl); if (iw > 1) { rr(g, x + 10, y + 10, iw, h - 20, h * 0.1); g.fillStyle = c; g.fill(); glow(g, x + 10 + iw / 2, y + h / 2, w * 0.4, c, 0.25); }
  label(g, `${Math.round(lvl * 100)}%`, x + w / 2, y + h + 46, { size: 40, color: c });
}
// vertical bar pair / chart
export function bars(g, x, y, items, o = {}) {      // items: [[label, value 0..1, colour, valueText]]
  const bw = o.bw || 150, gap = o.gap || 90, H = o.h || 420, k = o.k ?? 1;
  items.forEach(([lab, v, col, vt], i) => { const bx = x + i * (bw + gap), h = H * v * ease.out(clamp(k * 1.2 - i * 0.2));
    rr(g, bx, y - h, bw, h, 10); g.fillStyle = col; g.fill(); glow(g, bx + bw / 2, y - h, bw, col, 0.18);
    label(g, lab, bx + bw / 2, y + 40, { size: o.ls || 34, color: CREAM }); if (vt && h > 4) label(g, vt, bx + bw / 2, y - h - 44, { size: o.vs || 52, color: col }); });
  seg(g, [[x - 30, y], [x + items.length * (bw + gap) - gap + 30, y]], 4, alpha(CREAM, 0.6));
}
// a centred title card (dark slab + accent rule)
export function card(g, t, lines, o = {}) {
  const { at = 0, x = E.W / 2, y = E.H / 2, size = 84, color = CREAM, accent = GOLD, w = 980 } = o; const k = ease.outBack(prog(t, at, at + 0.45)); if (k <= 0) return;
  const h = lines.length * size * 1.25 + size * 0.9;
  g.save(); g.translate(x, y); g.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); g.globalAlpha *= Math.min(1, k * 2);
  rr(g, -w / 2, -h / 2, w, h, 22); g.fillStyle = 'rgba(8,10,20,.78)'; g.fill(); g.strokeStyle = alpha(accent, 0.7); g.lineWidth = 3; g.stroke();
  g.fillStyle = accent; g.fillRect(-w / 2 + 40, -h / 2 + 22, 90, 8);
  lines.forEach((ln, i) => { const [s, c] = Array.isArray(ln) ? ln : [ln, color]; label(g, s, 0, -h / 2 + size * 0.95 + i * size * 1.25, { size, color: c }); });
  g.restore();
}
// targeting reticle (sharp-face markers)
export function reticle(g, x, y, r, a = 1, col = POWER, t = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(t * 0.6);
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); seg(g, [[r * 0.55, -r], [r, -r], [r, -r * 0.55]], 3, col); }
  g.restore(); circle(g, x, y, 3, alpha(col, a));
}
// a little portrait tile (head + shoulders, front) with an optional sharp detail glint
export function faceTile(g, x, y, s, seed, o = {}) {
  const r = rng(seed), skin = '#0e0b12', tops = ['#c24a3a', '#3a7ab0', '#e8a83a', '#3fa06a', '#8a5ad6', '#d8d2c4', '#f29ac0'], hair = r();
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = tops[Math.floor(r() * tops.length)]; g.beginPath(); g.ellipse(0, 70, 64, 44, 0, Math.PI, Math.PI * 2); g.fill();
  circle(g, -3, -3, 42, o.rim || '#ffc68a'); circle(g, 0, 0, 40, skin);
  if (hair > 0.6) { g.fillStyle = skin; g.beginPath(); g.ellipse(0, -30, 44, 20, 0, Math.PI, Math.PI * 2); g.fill(); }
  if (hair < 0.3) circle(g, -24, -34, 16, skin);
  const fc = '#f2e8d8'; circle(g, -13, -6, 4.5, fc); circle(g, 13, -6, 4.5, fc);
  const m = r(); g.strokeStyle = fc; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); if (m < 0.4) g.arc(0, 8, 10, 0.4, Math.PI - 0.4); else { g.moveTo(-8, 16); g.lineTo(8, 16); } g.stroke();
  if (o.detail) { for (let i = 0; i < 9; i++) circle(g, -20 + r() * 40, 0 + r() * 24, 1.2, alpha(fc, 0.6)); if (r() < 0.5) { circle(g, -40, 14, 5, GOLD); } }
  g.restore();
}
// smartphone (portrait) with an incoming / outgoing call UI
export function phoneUI(g, x, y, s, t, o = {}) {
  const { name = 'COACH MEHRA', state = 'ring', ended = 0 } = o; const W = 300, H = 600;
  g.save(); g.translate(x, y); g.scale(s, s); if (state === 'ring') g.rotate(Math.sin(t * 50) * 0.02);
  rr(g, -W / 2 - 14, -H / 2 - 14, W + 28, H + 28, 50); g.fillStyle = '#0c0d14'; g.fill(); g.strokeStyle = '#3a3c4a'; g.lineWidth = 4; g.stroke();
  rr(g, -W / 2, -H / 2, W, H, 38); g.fillStyle = linGrad(g, 0, -H / 2, 0, H / 2, ['#1a2a44', '#0e1424']); g.fill();
  circle(g, 0, -H / 2 + 150, 64, '#2c3a33'); circle(g, 0, -H / 2 + 136, 26, '#0e0b12'); g.fillStyle = '#3fb950'; g.beginPath(); g.ellipse(0, -H / 2 + 116, 30, 12, 0, Math.PI, Math.PI * 2); g.fill();
  label(g, name, 0, -H / 2 + 260, { size: 30, color: CREAM, shadow: false }); label(g, state === 'ring' ? 'calling...' : ended ? 'call ended' : '00:42', 0, -H / 2 + 300, { size: 22, color: alpha(CREAM, 0.6), shadow: false, weight: 700 });
  if (state === 'ring') for (let k = 0; k < 2; k++) { const ph = (t * 1.6 + k / 2) % 1; ring(g, 0, -H / 2 + 150, 64 + ph * 70, 3, alpha('#3fb950', 0.6 * (1 - ph))); }
  circle(g, -80, H / 2 - 100, 40, '#e04a3a'); circle(g, 80, H / 2 - 100, 40, '#3fb950');
  seg(g, [[-98, H / 2 - 96], [-62, H / 2 - 104]], 9, '#fff'); seg(g, [[62, H / 2 - 104], [98, H / 2 - 96]], 9, '#fff');
  if (ended) { g.fillStyle = alpha('#000', 0.55 * ended); rr(g, -W / 2, -H / 2, W, H, 38); g.fill(); label(g, 'CALL ENDED', 0, 0, { size: 36, color: '#ff6a5a', a: ended }); }
  g.restore();
}
// wrist watch face
export function watchFace(g, x, y, r, hh, mm, o = {}) {
  seg(g, [[x, y - r * 2.2], [x, y + r * 2.2]], r * 1.1, '#2a2430'); circle(g, x, y, r * 1.12, '#c9b48a'); circle(g, x, y, r, '#0e1018');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; seg(g, [[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94]], i % 3 ? 3 : 6, '#e8e4dc'); }
  const ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, am = mm / 60 * Math.PI * 2 - Math.PI / 2;
  seg(g, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], 9, '#f2efe8'); seg(g, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], 6, o.hand || '#ff6a5a'); circle(g, x, y, 8, '#f2efe8');
}
// gold medal on a ribbon
export function medal(g, x, y, r, t = 0) {
  poly(g, [[x - r * 0.7, y - r * 2.4], [x - r * 0.15, y - r * 2.4], [x + r * 0.2, y - r * 0.8], [x - r * 0.3, y - r * 0.8]], '#d64a33');
  poly(g, [[x + r * 0.7, y - r * 2.4], [x + r * 0.15, y - r * 2.4], [x - r * 0.2, y - r * 0.8], [x + r * 0.3, y - r * 0.8]], '#3a6ea5');
  glow(g, x, y, r * 2.4, GOLD, 0.35); circle(g, x, y, r, '#e8b43a'); ring(g, x, y, r * 0.78, r * 0.06, '#fff0b0'); text(g, '1', x, y + 4, { size: r * 0.9, color: '#8a5a10', font: FONTS.ui, weight: 900 });
  g.save(); g.globalCompositeOperation = 'lighter'; const a = (t * 0.8) % 1; g.fillStyle = alpha('#ffffff', 0.35); g.beginPath(); g.ellipse(x - r + a * r * 2, y, r * 0.12, r * 0.9, 0.4, 0, Math.PI * 2); g.fill(); g.restore();
}
// eagle silhouette (wings spread)
export function eagle(g, x, y, s, t = 0, col = BP) {
  const f = Math.sin(t * 2.2) * 0.12; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(sd * 120, -90 - f * 200, sd * 280, -40 - f * 160); for (let i = 0; i < 5; i++) g.lineTo(sd * (260 - i * 34), -10 + i * 12 - f * 100 + (i % 2) * 18); g.quadraticCurveTo(sd * 80, 20, 0, 30); g.fill(); }
  g.beginPath(); g.ellipse(0, 20, 34, 70, 0, 0, Math.PI * 2); g.fill(); circle(g, 0, -60, 30, col); poly(g, [[18, -66], [52, -54], [22, -44]], GOLD);
  poly(g, [[-30, 80], [30, 80], [44, 140], [-44, 140]], col); g.restore();
}
// gift box (lid opens with k)
export function giftBox(g, x, y, s, k = 0, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  glow(g, 0, -110, 260 * k, GOLD, 0.5 * k);
  rr(g, -120, -110, 240, 180, 10); g.fillStyle = '#d64a33'; g.fill(); g.fillStyle = GOLD; g.fillRect(-18, -110, 36, 180);
  g.save(); g.translate(-130, -110); g.rotate(-1.1 * ease.outBack(k)); rr(g, 0, -44, 260, 44, 8); g.fillStyle = shade('#d64a33', 0.12); g.fill(); g.fillStyle = GOLD; g.fillRect(112, -44, 36, 44); g.restore();
  g.restore();
}
// simple line-figure for blueprint diagrams (uses the rig in flat colour)
export function bpFigure(g, x, y, s, pose = POSES.stand, col = BP, facing = 1, o = {}) {
  drawFigure(g, { x, y, s, facing, pose, outfit: o.outfit || {}, ink: col, inkFar: shade(col, -0.35), rim: false, shadow: false, expr: o.expr || 'neutral', alpha: o.alpha });
}
// ten-ring basketball
export function basketball(g, x, y, r, rot = 0) {
  circle(g, x, y, r, '#e8823a'); g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = '#3a1c0c'; g.lineWidth = r * 0.12;
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
  g.beginPath(); g.arc(-r * 1.1, 0, r * 0.8, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(r * 1.1, 0, r * 0.8, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); g.restore();
}
// gorilla (ink silhouette with rim)
export function gorilla(g, x, y, s, t, o = {}) {
  const beat = o.beat || 0, ink = '#0e0b12', rim = o.rim || '#ffc68a'; g.save(); g.translate(x, y); g.scale(s * (o.facing || 1), s);
  const sw = Math.sin(t * 6) * 6, body = (c, d) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(0 + d, -150 + d, 70, 90, 0, 0, Math.PI * 2); g.fill(); circle(g, 20 + d, -250 + d, 40, c);
    const ah = beat ? -120 - Math.abs(Math.sin(t * 14)) * 30 : -60;
    seg(g, [[-50 + d, -200 + d], [-90 + d, -120 + d + sw], [beat ? -20 + d : -96 + d, (beat ? ah : -20) + d]], 34, c); seg(g, [[50 + d, -200 + d], [90 + d, -120 + d - sw], [beat ? 20 + d : 96 + d, (beat ? ah : -20) + d]], 34, c);
    seg(g, [[-30 + d, -80 + d], [-40 + d, -40 + d], [-30 + d + sw, 0 + d]], 30, c); seg(g, [[30 + d, -80 + d], [40 + d, -40 + d], [30 + d - sw, 0 + d]], 30, c);
  };
  body(rim, -5); body(ink, 0); circle(g, 30, -256, 5, '#f2e8d8'); circle(g, 50, -256, 5, '#f2e8d8'); g.fillStyle = '#2a2430'; g.beginPath(); g.ellipse(40, -234, 22, 14, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}
// audience icon row: n heads, `seen` fraction highlighted
export function audience(g, x, y, n, cols, seen, o = {}) {
  const sp = o.sp || 90; for (let i = 0; i < n; i++) { const cx = x + (i % cols) * sp, cy = y + Math.floor(i / cols) * sp * 1.15, on = i % 2 === 0 ? true : i < n * seen;
    const c = on ? BP : alpha(BP, 0.25); circle(g, cx, cy - 22, 18, c); g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy + 22, 28, 22, 0, Math.PI, Math.PI * 2); g.fill();
    if (o.mark) { if (i % 2 === 1) { seg(g, [[cx - 14, cy - 36], [cx + 14, cy - 8]], 4, CORAL); seg(g, [[cx + 14, cy - 36], [cx - 14, cy - 8]], 4, CORAL); } } }
}
// funnel filter
export function funnel(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = BP; g.lineWidth = 6; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-260, -200); g.lineTo(-40, 40); g.lineTo(-40, 180); g.moveTo(260, -200); g.lineTo(40, 40); g.lineTo(40, 180); g.stroke();
  const r = rng(3); for (let i = 0; i < 60; i++) { const ph = (t * 0.5 + r()) % 1, sx = (r() - 0.5) * 560, keep = i % 9 === 0;
    const yy = -320 + ph * (keep ? 560 : 300), xx = keep ? lerp(sx, 0, prog(ph, 0.35, 0.6)) : sx * (1 - ph * 0.2); if (!keep && ph > 0.95) continue;
    circle(g, xx, yy, keep ? 12 : 9, keep ? GOLD : alpha(CORAL, 0.7 * (1 - prog(ph, 0.7, 1)))); }
  g.restore();
}
