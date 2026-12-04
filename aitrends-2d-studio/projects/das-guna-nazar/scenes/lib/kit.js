// lib/kit.js — shared helpers for "Das Guna Nazar": camera, figures, the 10x lens, manga bursts, labels, hands, timing.
// Stage = 1380 x 1080 logical units (framed into the 9:16 panel). Ground line for wides: GY = 0.8 * H.
import { E, clamp, lerp, ease, prog, rng, noise, alpha, shade, mix, seg, circle, ring, rr, poly, glow, radGrad, linGrad, talkAmount, wordTime, FONTS, mood } from '/engine/core.js';
import { drawFigure, POSES, breathe, headPos } from '/engine/rig2d.js';
import { POWER } from '../cast.js';

export const P = POSES;
export const CX = () => E.W / 2;
export const GYw = () => E.H * 0.8;

// ---------- timing ----------
// local time of a spoken word inside this shot (falls back to def)
export function wl(info, word, def = 0, after = 0) { const w = wordTime(word, info.shot.start + after - 0.3); return w == null || w > info.shot.end + 0.5 ? def : w - info.shot.start; }
export const say = (info) => (info.say ? talkAmount(info.globalT, info.say[0], info.say[1]) : 0);
export const blinkAt = (t, per = 3.1, off = 0) => ((t + off) % per) > per - 0.12;

// ---------- camera: keyed moves + gentle handheld ----------
export function cam(t, keys, hh = 0.6) {
  let a = keys[0], b = keys[keys.length - 1], k = 1;
  if (t <= keys[0][0]) { a = b = keys[0]; k = 0; } else for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; k = (t - a[0]) / (b[0] - a[0]); break; }
  const e = (ease[b[2] || 'inOut'] || ease.inOut)(clamp(k)), A = a[1], B = b[1], v = (n, d) => lerp(A[n] ?? d, B[n] ?? A[n] ?? d, e);
  return { x: v('x', 0) + hh * (Math.sin(t * 0.73 + 1.3) * 6 + Math.sin(t * 1.91) * 2.5), y: v('y', 0) + hh * (Math.sin(t * 0.61) * 4 + Math.sin(t * 2.3 + 0.7) * 1.6), z: v('z', 1), r: v('r', 0) + hh * Math.sin(t * 0.47 + 0.4) * 0.002 };
}
// simple push: z0 -> z1 and x0 -> x1 over the shot
export const push = (t, dur, z0 = 1, z1 = 1.07, x0 = 0, x1 = 0, y0 = 0, y1 = 0, hh = 0.6) => cam(t, [[0, { z: z0, x: x0, y: y0 }], [dur, { z: z1, x: x1, y: y1 }, 'sine']], hh);

// ---------- figures ----------
export function fig(g, o) {
  const M = o.M || mood('dusk'), seed = o.seed ?? 0;
  const pose = o.still ? o.pose : breathe(o.pose || P.stand, (o.t ?? 0), o.breath ?? 1, seed);
  drawFigure(g, { s: 1, facing: 1, expr: 'neutral', blink: o.blink ?? blinkAt(o.t ?? 0, 2.6 + (seed % 5) * 0.37, seed), ...o, pose, rim: o.rim === false ? false : { color: M.rim, dir: [-0.7, -0.6], w: 4, ...(o.rim || {}) } });
}
export const head = headPos;

// ---------- the 10x lens (signature motif) ----------
// lens(g, t, {x, y, r, k (0..1 open), label, tilt}, inner(g)) — inner draws the magnified view in stage coords (clipped to the circle)
export function lens(g, t, o, inner) {
  const k = o.k ?? ease.outBack(prog(t, o.at ?? 0, (o.at ?? 0) + 0.45)); if (k <= 0.01) return;
  const r = o.r * k, x = o.x, y = o.y, col = o.color || POWER;
  g.save(); g.fillStyle = alpha('#000', 0.35 * Math.min(1, k)); g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, E.H * 3); g.arc(x, y, r * 1.08, 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip(); inner(g, r);
  g.fillStyle = radGrad(g, x, y, r * 0.55, r, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
  glow(g, x, y, r * 1.25, col, 0.12);
  ring(g, x, y, r, 10, '#0b0d14'); ring(g, x, y, r + 1, 3.5, alpha(col, 0.95)); ring(g, x, y, r - 10, 1.5, alpha(col, 0.45));
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2 + t * 0.15, L = i % 6 === 0 ? 16 : 7; seg(g, [[x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6)], [x + Math.cos(a) * (r + 6 + L), y + Math.sin(a) * (r + 6 + L)]], 2.5, alpha(col, 0.7)); }
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) seg(g, [[x + Math.cos(a) * (r - 30), y + Math.sin(a) * (r - 30)], [x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)]], 3, alpha(col, 0.8));
  if (o.label !== false) label(g, o.label || '10x', x + r * 0.72, y - r * 0.8, { size: 34, color: col, a: Math.min(1, k) });
}
// manga-style focus burst: cream wash (optional) + black radial wedges from the frame edge (re-drawn every 2 frames)
export function burst(g, t, o = {}) {
  const { cx = E.W / 2, cy = E.H / 2, a = 1, wash = 0, inner = 0.42, count = 70, color = '#0b0a10', seed = 3 } = o; if (a <= 0) return;
  if (wash > 0) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = alpha('#f4ece0', wash * a); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
  const r = rng(seed + Math.floor(t * 12)), R = Math.hypot(E.W, E.H) * 0.75, rin = Math.min(E.W, E.H) * inner;
  g.save(); g.globalAlpha *= a; g.fillStyle = color;
  for (let i = 0; i < count; i++) { const ang = (i / count) * Math.PI * 2 + r() * 0.08, w = 0.006 + r() * 0.018, r0 = rin * (0.8 + r() * 0.55);
    g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang - w) * R, cy + Math.sin(ang - w) * R); g.lineTo(cx + Math.cos(ang + w) * R, cy + Math.sin(ang + w) * R); g.closePath(); g.fill(); }
  g.restore();
}
// white motion lines flying outward (for fast zooms)
export function zoomLines(g, t, o = {}) {
  const { cx = E.W / 2, cy = E.H / 2, a = 0.5, count = 50, seed = 9, color = '#ffffff' } = o; if (a <= 0) return; const r = rng(seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) { const ang = r() * Math.PI * 2, sp = 0.6 + r(), ph = (t * sp * 1.4 + r()) % 1, R0 = 120 + ph * 900, L = 60 + r() * 140;
    seg(g, [[cx + Math.cos(ang) * R0, cy + Math.sin(ang) * R0], [cx + Math.cos(ang) * (R0 + L), cy + Math.sin(ang) * (R0 + L)]], 2 + r() * 2, alpha(color, a * (1 - ph) * 0.8)); }
  g.restore();
}

// ---------- text ----------
export function label(g, str, x, y, o = {}) {
  const { size = 44, color = '#fff6e6', a = 1, at = null, font = FONTS.ui, weight = 900, align = 'center', shadow = true, t = 0, spacing = 1, glowC = null } = o;
  let s = 1, aa = a; if (at != null) { const k = prog(t, at, at + 0.35); if (k <= 0) return; s = 0.6 + 0.4 * ease.outBack(k); aa *= Math.min(1, k * 2.5); }
  if (o.out != null) aa *= 1 - prog(t, o.out, o.out + 0.25); if (aa <= 0.01) return;
  g.save(); g.globalAlpha *= aa; g.translate(x, y); g.scale(s, s); g.font = `${weight} ${size}px "${font}"`; g.textAlign = align; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = size * 0.3; g.shadowOffsetY = size * 0.06; }
  if (glowC) { g.shadowColor = glowC; g.shadowBlur = size * 0.6; }
  g.lineJoin = 'round'; g.lineWidth = size * 0.1; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(str, 0, 0); g.fillStyle = color; g.fillText(str, 0, 0); g.restore();
}
// pill tag (name intros, PLUS / MINUS)
export function tag(g, str, x, y, o = {}) {
  const { size = 34, bg = '#f2c21a', color = '#14101a', t = 0, at = 0, out = null } = o; const k = ease.outBack(prog(t, at, at + 0.4)); if (k <= 0) return;
  const a = out != null ? 1 - prog(t, out, out + 0.25) : 1; if (a <= 0) return;
  g.save(); g.globalAlpha *= a * Math.min(1, k * 2); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px "${FONTS.ui}"`; const w = g.measureText(str).width + size * 1.1, h = size * 1.5;
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = bg; g.fill(); g.shadowBlur = 0;
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 2); g.restore();
}
// animated dimension line with end ticks and a label
export function dim(g, t, x1, y1, x2, y2, str, o = {}) {
  const { at = 0, color = '#ffd47e', size = 40, off = -46 } = o; const p = ease.out(prog(t, at, at + 0.7)); if (p <= 0) return;
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p), ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang), ny = Math.cos(ang);
  g.save(); g.setLineDash([16, 10]); seg(g, [[x1, y1], [x, y]], 4, alpha(color, 0.95)); g.setLineDash([]);
  for (const [px, py] of [[x1, y1], [x, y]]) seg(g, [[px + nx * 16, py + ny * 16], [px - nx * 16, py - ny * 16]], 4, color);
  g.restore(); label(g, str, (x1 + x2) / 2 + nx * off, (y1 + y2) / 2 + ny * off, { size, color, t, at: at + 0.35 });
}

// ---------- big ink hands for inserts ----------
// hand(g, x, y, s, {rot, pose: 'open'|'fist'|'point'|'hold', sleeve, rim, smiley: 0..1, wave})
export function hand(g, x, y, s = 1, o = {}) {
  const ink = o.ink || '#0e0b12', rimC = o.rim || '#ffc68a';
  const draw = (col, sl, dx, dy, grow) => { g.save(); g.translate(x + dx, y + dy); g.rotate(o.rot || 0); g.scale(s, s); handShape(g, col, sl, grow, o); g.restore(); };
  if (o.rim !== false) draw(rimC, rimC, -5, -5, 3);
  draw(ink, o.sleeve, 0, 0, 0);
  if (o.smiley) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s); smiley(g, 0, 8, 30, o.smiley); g.restore(); }
}
function handShape(g, ink, sleeve, grow, o) {
  const pose = o.pose || 'open';
  seg(g, [[0, 40], [0, 400]], 64 + grow * 2, ink);                         // wrist + forearm (downwards)
  if (sleeve) seg(g, [[0, 150], [0, 420]], 92 + grow * 2, sleeve);
  rr(g, -46 - grow, -34 - grow, 92 + grow * 2, 92 + grow * 2, 34); g.fillStyle = ink; g.fill();      // palm
  const fing = [[-33, -1, 72], [-11, -1, 84], [11, -1, 80], [32, -1, 66]];
  if (pose === 'open') fing.forEach(([fx, , L], i) => seg(g, [[fx, -20], [fx * 1.18 + (o.spread || 0) * (i - 1.5) * 6, -20 - L]], 21 + grow, ink));
  if (pose === 'point') { seg(g, [[-11, -20], [-14, -20 - 98]], 21 + grow, ink); fing.filter((_, i) => i !== 1).forEach(([fx]) => { rr(g, fx - 12 - grow, -52 - grow, 24 + grow * 2, 34 + grow * 2, 12); g.fill(); }); }
  if (pose === 'fist' || pose === 'hold') fing.forEach(([fx]) => { rr(g, fx - 12 - grow, -52 - grow, 24 + grow * 2, 40 + grow * 2, 12); g.fill(); });
  seg(g, [[38, 18], [70, -14], [80, -46]], 22 + grow, ink);                 // thumb
}
// the blue-pen smiley (draws on with p 0..1)
export function smiley(g, x, y, r, p = 1, col = '#4fb0ff') {
  g.save(); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = r * 0.14; g.shadowColor = alpha(col, 0.8); g.shadowBlur = r * 0.4;
  const a = clamp(p / 0.55); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a); g.stroke();
  if (p > 0.62) circle(g, x - r * 0.35, y - r * 0.25, r * 0.12, col); if (p > 0.72) circle(g, x + r * 0.35, y - r * 0.25, r * 0.12, col);
  const m = clamp((p - 0.78) / 0.22); if (m > 0) { g.beginPath(); g.arc(x, y + r * 0.02, r * 0.55, 0.25 * Math.PI, 0.25 * Math.PI + 0.5 * Math.PI * m); g.stroke(); }
  g.restore();
}
// glowing pupils on a head (power moments): x, y head centre, r head radius, facing
export function eyeGlint(g, x, y, r, a = 1, facing = 1, front = false) {
  if (a <= 0) return; const fx = x + (front ? 0 : r * 0.34 * facing), ey = y - r * 0.16;
  for (const dx of front ? [-0.34, 0.34] : [-0.26, 0.32]) glow(g, fx + dx * r * facing, ey, r * 0.5, POWER, 0.55 * a);
}
// sound rings for a speaking character
export { talkAmount };
