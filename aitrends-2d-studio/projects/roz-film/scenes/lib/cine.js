// scenes/lib/cine.js — cinematic toolkit (lightweight: every soft effect is drawn at low resolution and upscaled).
//   shotCam   keyframed camera with holds + eased moves + gentle handheld (every move is placed on a story beat)
//   toScreen  world point -> screen point for a layer depth (to aim lights/holes at things in the set)
//   darkness  multiply the frame toward a night colour, with soft "holes" where light falls
//   lightPool additive soft light, windowLight projected window light with mullions + sliding rain-drop shadows
//   castShadow draw any figure again as a soft, skewed shadow (wall / floor)
//   texture   crayon/paper grain over an area (cached pattern)
import { E, clamp, lerp, ease, rng, alpha } from '/engine/core.js';

const _buf = {};
const buf = (k, w, h) => { let c = _buf[k]; if (!c || c.width !== w || c.height !== h) { c = _buf[k] = document.createElement('canvas'); c.width = w; c.height = h; } return c; };

// keys: [[t, {x, y, z, r}, easeName?], ...] — holds between keys with equal values; each move eased (default inOut)
export function shotCam(t, keys, o = {}) {
  let a = keys[0], b = keys[keys.length - 1], k = 1;
  if (t <= keys[0][0]) { a = b = keys[0]; k = 0; }
  else for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; k = (t - a[0]) / (b[0] - a[0]); break; }
  const e = (ease[b[2] || 'inOut'] || ease.inOut)(clamp(k)); const A = a[1], B = b[1];
  const v = (n, d) => lerp(A[n] ?? d, B[n] ?? A[n] ?? d, e); const hh = o.handheld ?? 0.6;
  return { x: v('x', 0) + hh * (Math.sin(t * 0.73 + 1.3) * 7 + Math.sin(t * 1.91) * 3), y: v('y', 0) + hh * (Math.sin(t * 0.61) * 5 + Math.sin(t * 2.3 + 0.7) * 2), z: v('z', 1), r: v('r', 0) + hh * Math.sin(t * 0.47 + 0.4) * 0.003 };
}
export function toScreen(cm, wx, wy, depth = 1) { const z = 1 + ((cm.z ?? 1) - 1) * depth; return [(wx - E.W / 2 - (cm.x || 0) * depth) * z + E.W / 2, (wy - E.H / 2 - (cm.y || 0) * depth) * z + E.H / 2, z]; }

// darkness(g, '#141a3a', 0.7, [{x, y, r, sy, k}]) — screen coords; k = how much light the hole lets through (0..1)
export function darkness(g, col, a, holes = [], o = {}) {
  const s = 0.2, W = Math.ceil(E.W * s), H = Math.ceil(E.H * s), c = buf('dark', W, H), x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = alpha(col, a); x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'destination-out';
  for (const h of holes) { x.save(); x.translate(h.x * s, h.y * s); x.scale(1, h.sy || 1); const gr = x.createRadialGradient(0, 0, 0, 0, 0, h.r * s); gr.addColorStop(0, `rgba(0,0,0,${h.k ?? 1})`); gr.addColorStop(0.45, `rgba(0,0,0,${(h.k ?? 1) * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, h.r * s, 0, 7); x.fill(); x.restore(); }
  g.save(); g.globalCompositeOperation = o.mode || 'multiply'; g.drawImage(c, 0, 0, E.W, E.H); g.restore();
}
export function lightPool(g, x, y, r, col, a = 0.3, sy = 1) { g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, alpha(col, a)); gr.addColorStop(1, alpha(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }

// window light projected onto a parallelogram P0 (top-left), P1 (top-right), P3 (bottom-left) in the current space
export function windowLight(g, P0, P1, P3, t, o = {}) {
  const W = 96, H = 96, c = buf('win' + (o.id || ''), W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, alpha(o.color || '#cfe0ff', 1)); gr.addColorStop(1, alpha(o.color || '#cfe0ff', 0.55)); x.fillStyle = gr; x.fillRect(4, 4, W - 8, H - 8);
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fillRect(W / 2 - 3, 0, 6, H); x.fillRect(0, H * 0.45 - 3, W, 6);   // mullions
  if (o.rain !== false) { const r = rng(o.seed || 5); for (let i = 0; i < 26; i++) { const px = 6 + r() * (W - 12), sp = 6 + r() * 14, py = ((r() * H + t * sp) % (H + 20)) - 10, L = 3 + r() * 9; x.globalAlpha = 0.5 + r() * 0.4; x.beginPath(); x.ellipse(px, py, 1.6 + r() * 1.4, 2.2, 0, 0, 7); x.fill(); x.fillRect(px - 0.6, py - L, 1.2, L); } x.globalAlpha = 1; }
  // feather the edges so the patch reads as light, not as a shape
  x.globalCompositeOperation = 'destination-in'; const fx = x.createLinearGradient(0, 0, W, 0); fx.addColorStop(0, 'rgba(0,0,0,0)'); fx.addColorStop(0.22, '#000'); fx.addColorStop(0.78, '#000'); fx.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = fx; x.fillRect(0, 0, W, H);
  const fy = x.createLinearGradient(0, 0, 0, H); fy.addColorStop(0, 'rgba(0,0,0,0)'); fy.addColorStop(0.2, '#000'); fy.addColorStop(0.7, 'rgba(0,0,0,.8)'); fy.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = fy; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  g.save(); g.globalCompositeOperation = o.mode || 'screen'; g.globalAlpha *= o.a ?? 0.35;
  g.transform((P1[0] - P0[0]) / W, (P1[1] - P0[1]) / W, (P3[0] - P0[0]) / H, (P3[1] - P0[1]) / H, P0[0], P0[1]); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0); g.restore();
}
// castShadow(g, (gg) => drawFigure(gg), {anchor:[x,y], skewX, sx, sy, color, a, res}) — the figure is redrawn through a shear/scale about the anchor
export function castShadow(g, fn, o = {}) {
  const s = o.res || 0.25, cw = g.canvas.width, ch = g.canvas.height, c = buf('cs', Math.ceil(cw * s), Math.ceil(ch * s)), x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height);
  const M = g.getTransform(); x.setTransform(M.a * s, M.b * s, M.c * s, M.d * s, M.e * s, M.f * s);
  const [ax, ay] = o.anchor || [0, 0]; x.translate(ax + (o.dx || 0), ay + (o.dy || 0)); x.transform(o.sx ?? 1, 0, o.skewX || 0, o.sy ?? 1, 0, 0); x.translate(-ax, -ay);
  fn(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = o.color || '#0c0a18'; x.fillRect(0, 0, c.width, c.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o.a ?? 0.4; g.globalCompositeOperation = o.mode || 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, cw, ch); g.restore();
}
// crayon / paper grain over a rect (cached pattern, multiply)
let _tex = null;
export function texture(g, x0, y0, w, h, a = 0.18, o = {}) {
  if (!_tex) { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); const r = rng(31);
    for (let i = 0; i < 1400; i++) { const px = r() * S, py = r() * S, L = 4 + r() * 14, an = -1.2 + (r() - 0.5) * 0.5; x.strokeStyle = `rgba(${r() < 0.75 ? '60,50,70' : '255,255,255'},${0.08 + r() * 0.18})`; x.lineWidth = 0.8 + r() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(an) * L, py + Math.sin(an) * L); x.stroke(); }
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(40,30,50,${r() * 0.1})`; x.fillRect(r() * S, r() * S, 1.5, 1.5); } _tex = x.createPattern(c, 'repeat'); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= a; g.fillStyle = _tex; g.fillRect(x0, y0, w, h); g.restore();
}
// soft rain-drop shadows sliding over a close-up (faces, blankets) — cool light with dark drips, at low res
export function rainOnFace(g, t, o = {}) {
  const W = 120, H = 68, c = buf('rof', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const r = rng(o.seed || 8);
  for (let i = 0; i < 26; i++) { const px = r() * W, sp = 2 + r() * 5, py = ((r() * H + t * sp) % (H + 16)) - 8, L = 5 + r() * 9; const gr = x.createLinearGradient(0, py - L, 0, py); gr.addColorStop(0, 'rgba(20,24,50,0)'); gr.addColorStop(1, `rgba(20,24,50,${0.25 + r() * 0.3})`); x.fillStyle = gr; x.beginPath(); x.ellipse(px, py - L / 2, 0.9 + r() * 0.8, L / 2, 0, 0, 7); x.fill(); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= o.a ?? 0.5; g.drawImage(c, 0, 0, E.W, E.H); g.restore();
}
