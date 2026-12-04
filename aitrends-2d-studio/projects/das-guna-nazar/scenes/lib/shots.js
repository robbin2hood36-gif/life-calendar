// lib/shots.js — reusable shot builders: giant-face close-ups, two-shots, birds, numbered pops, eye macro.
import { E, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, alpha, shade, mix, seg, circle, ring, rr, poly, glow, radGrad, linGrad, rng, shake, FONTS } from '/engine/core.js';
import { bigFace, drawFigure, POSES } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, blinkAt, label, eyeGlint, burst } from './kit.js';
import { POWER } from '../cast.js';

// giant face close-up over a blurred, darkened set.  bg(g, t, cam) draws the set; o: who, expr, talk, x, y, r, rim, side, look, tilt, glintA, zoom
export function faceShot(g, t, info, bg, o = {}) {
  const dur = info.dur, M = o.M || mood(o.mood || 'golden');
  blurLayer(g, o.blur ?? 12, (g) => bg(g, t, { z: o.bgZ ?? 1.5, x: (o.bgX ?? 0) + t * 6, y: o.bgY ?? -60 }));
  veil(g, o.veilC || '#120a14', o.veil ?? 0.32);
  const z = lerp(1, o.zoom ?? 1.06, ease.sine(t / dur)), r = (o.r ?? 300) * z;
  const [sx, sy] = o.shake ? shake(t, o.shake, 9) : [0, 0];
  const x = (o.x ?? E.W / 2) + sx + Math.sin(t * 0.7) * 4, y = (o.y ?? E.H * 0.6) + sy + Math.sin(t * 1.1) * 3;
  const talk = o.talk ?? say(info);
  bigFace(g, x, y, r, { outfit: o.who, expr: o.expr || 'neutral', talk, blink: o.blink ?? blinkAt(t, 3.3, o.seed || 0), look: o.look, rimColor: o.rim || M.rim, rimSide: o.side ?? -1, tilt: o.tilt || 0, face: o.face });
  if (o.glintA) eyeGlint(g, x, y, r, o.glintA, 1, true);
  if (talk > 0.05 && o.rings !== false) FX.rings(g, x, y, t, { count: 3, r0: r * 1.08, r1: r * 1.5, color: '#fff3e0', a: 0.22 });
  if (o.after) o.after(g, x, y, r);
}
// birds crossing the sky (stage coords)
export function birds(g, t, o = {}) {
  const { n = 5, y = 200, speed = 70, seed = 4, color = '#1a1420', s = 1 } = o; const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = ((r() * E.W * 1.4 + t * speed * (0.8 + r() * 0.4)) % (E.W * 1.6)) - E.W * 0.2, yy = y + r() * 120 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 9 + i * 2) * 8 * s, w = (12 + r() * 6) * s;
    g.strokeStyle = color; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, yy - f); g.quadraticCurveTo(x - w * 0.4, yy - 4 * s, x, yy); g.quadraticCurveTo(x + w * 0.4, yy - 4 * s, x + w, yy - f); g.stroke(); }
}
// stylised iris macro for power moments
export function irisMacro(g, t, x, y, R, o = {}) {
  const k = o.k ?? 1, ink = '#0b0910';
  g.fillStyle = ink; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, x, y, R * 2.2, POWER, 0.12 * k);
  circle(g, x, y, R, '#0e2a32'); const r = rng(5);
  for (let i = 0; i < 140; i++) { const a = (i / 140) * Math.PI * 2 + Math.sin(i * 7.1) * 0.02 + t * 0.05, r0 = R * (0.32 + r() * 0.1), r1 = R * (0.75 + r() * 0.24); seg(g, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 2 + r() * 3, alpha(i % 3 ? POWER : '#ffd47e', (0.25 + r() * 0.45) * (0.4 + 0.6 * k))); }
  ring(g, x, y, R * 0.98, R * 0.05, alpha('#06141a', 0.9));
  const pr = R * (0.34 - 0.08 * k + 0.01 * Math.sin(t * 3)); circle(g, x, y, pr, '#020204'); ring(g, x, y, pr * 1.06, 4, alpha(POWER, 0.6 * k));
  circle(g, x - R * 0.22, y - R * 0.24, R * 0.1, alpha('#ffffff', 0.85)); circle(g, x + R * 0.12, y + R * 0.18, R * 0.04, alpha('#ffffff', 0.5));
  g.fillStyle = ink; g.beginPath(); g.moveTo(x - R * 2.4, y - R * 2.4); g.lineTo(x + R * 2.4, y - R * 2.4); g.lineTo(x + R * 2.4, y - R * 0.55); g.quadraticCurveTo(x, y - R * 1.75, x - R * 2.4, y - R * 0.55); g.fill();   // upper lid
  g.beginPath(); g.moveTo(x - R * 2.4, y + R * 2.4); g.lineTo(x + R * 2.4, y + R * 2.4); g.lineTo(x + R * 2.4, y + R * 0.7); g.quadraticCurveTo(x, y + R * 1.6, x - R * 2.4, y + R * 0.7); g.fill();
  g.strokeStyle = alpha('#ffc68a', 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(x - R * 1.6, y - R * 0.86); g.quadraticCurveTo(x, y - R * 1.55, x + R * 1.6, y - R * 0.86); g.stroke();
}
// a numbered pop label sequence: items [[t, str, x, y], ...]
export function pops(g, t, items, o = {}) { for (const [at, s, x, y] of items) label(g, s, x, y, { size: o.size || 40, color: o.color || '#ffd47e', t, at, out: o.out }); }
// a soft depth-of-field foreground silhouette shoulder (OTS)
export function otsShoulder(g, t, x, y, s, outfit, M, flip = 1) {
  blurLayer(g, 9, (g) => drawFigure(g, { x, y, s, facing: flip, outfit, pose: POSES.stand, rim: { color: M.rim, dir: [0.6 * flip, -0.6], w: 5 }, shadow: false, expr: 'neutral' }));
}
// end-of-shot fade helper for overlays
export const fadeOut = (t, dur, d = 0.25) => 1 - prog(t, dur - d, dur);
