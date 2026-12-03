// scenes/lib/common.js — helpers shared by the shots: lip-sync from dialogue words, inserts (sleeve + hand), partial strokes, birds.
import { E, clamp, lerp, ease, prog, rng, alpha, glow } from '/engine/core.js';
import { LINE, tube, ell, stroke, shape, boil, drawHand } from './toon.js';
import { HERO } from '../cast.js';

// mouth openness for a dialogue line id (driven by its real word timings)
export function talkFor(globalT, lid) {
  const w = E.words.find(w => w.lid === lid && globalT >= w.start && globalT <= w.end);
  if (!w) return 0; return clamp(0.25 + 0.75 * Math.abs(Math.sin(globalT * 16)) * (0.6 + 0.4 * Math.sin(globalT * 5.1)));
}
export const lineSpan = (lid) => { const W = E.words.filter(w => w.lid === lid); return W.length ? [W[0].start, W[W.length - 1].end] : [1e9, 1e9]; };
export const speaking = (globalT, lid) => { const [a, b] = lineSpan(lid); return globalT >= a - 0.05 && globalT <= b + 0.1; };

// big insert arm: sleeve from off-frame (sx, sy) to the hand (hx, hy)
export function insertArm(g, sx, sy, hx, hy, t, o = {}) {
  const { w = 120, who = HERO, fist = false, point = false } = o; const mx = lerp(sx, hx, 0.55) + (o.bend || 0), my = lerp(sy, hy, 0.55);
  const ang = Math.atan2(hy - my, hx - mx), cx = hx - Math.cos(ang) * w * 0.32, cy = hy - Math.sin(ang) * w * 0.32;
  tube(g, [[sx, sy], [mx, my], [cx, cy]], w, who.topColor, { t, seed: 300, lw: 6 });
  tube(g, [[cx - Math.cos(ang) * w * 0.12, cy - Math.sin(ang) * w * 0.12], [cx, cy]], w * 1.04, who.topShade || who.topColor, { t, seed: 304, lw: 6, amp: 0.5 });
  const side = o.side ?? (hx > sx ? -1 : 1);
  drawHand(g, cx, cy, ang, o.pose || (point ? 'point' : fist ? 'fist' : 'open'), side, who, t, w / 44);
}
// draw a polyline progressively (k 0..1)
export function partial(g, pts, k, col = LINE, w = 6, o = {}) {
  if (k <= 0) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  let need = L * clamp(k); const out = [pts[0]];
  for (let i = 1; i < pts.length && need > 0; i++) { const d = seglen[i - 1]; if (need >= d) { out.push(pts[i]); need -= d; } else { const f = need / d; out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); need = 0; } }
  if (out.length > 1) stroke(g, out, col, w, { ...o, amp: o.amp ?? 0.8 });
}
export function birds(g, t, o = {}) { const { n = 4, y = 260, seed = 4, col = LINE, s = 1 } = o; const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = ((r() * E.W + t * (90 + r() * 60)) % (E.W + 200)) - 100, yy = y + r() * 140 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 9 + i * 2) * 10 * s;
    g.strokeStyle = col; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 16 * s, yy - f); g.quadraticCurveTo(x - 6 * s, yy - 6 * s, x, yy); g.quadraticCurveTo(x + 6 * s, yy - 6 * s, x + 16 * s, yy - f); g.stroke(); } }
export function speedLines(g, t, cx, cy, o = {}) { const r = rng(boil(t) + 3); g.strokeStyle = alpha(o.col || '#fff6dc', o.a ?? 0.55); g.lineWidth = 4; for (let i = 0; i < (o.n || 22); i++) { const a = r() * Math.PI * 2, r0 = (o.r0 || 260) + r() * 80, r1 = r0 + 80 + r() * 140; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); } }
export function dustPuff(g, x, y, t, t0, o = {}) { const k = prog(t, t0, t0 + (o.dur || 1.2)); if (k <= 0 || k >= 1) return; const r = rng(o.seed || 9); for (let i = 0; i < 18; i++) { const a = -Math.PI * r(), d = ease.out(k) * (60 + r() * 140); g.fillStyle = alpha('#b8ab9a', 0.5 * (1 - k)); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 10 + r() * 18 + k * 20, 0, 7); g.fill(); } }
export function sparkles(g, t, x, y, R, o = {}) { const r = rng(o.seed || 12); for (let i = 0; i < (o.n || 26); i++) { const a = r() * 7, d = R * (0.3 + r()) * (o.k ?? 1); const tw = 0.5 + 0.5 * Math.sin(t * 8 + i); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d - (o.rise || 0) * r(); glow(g, px, py, 14, o.col || '#ffe9a8', 0.6 * tw * (o.a ?? 1)); g.fillStyle = alpha('#fffbe8', tw * (o.a ?? 1)); g.beginPath(); g.arc(px, py, 3, 0, 7); g.fill(); } }
