// scenes/lib/comic.js — comic emotion marks (manga-style emotes) and pop-in sound words.
import { E, clamp, lerp, ease, prog, rng, alpha, glow } from '/engine/core.js';
import { LINE, shape, ell, stroke, hand, boil } from './toon.js';

// emote(g, kind, x, y, s, t, t0) — x, y = just above/beside the head; t0 = when it pops in
// kinds: sweat, anger, sparkle, exclaim, question, zzz, gloom, steam, heart, idea
export function emote(g, kind, x, y, s = 1, t = 0, t0 = 0) {
  const k = ease.outBack(prog(t, t0, t0 + 0.25)); if (k <= 0) return; const bob = Math.sin(t * 6) * 4 * s;
  g.save(); g.translate(x, y + bob); g.scale(s * k, s * k);
  if (kind === 'sweat') { const dy = ((t - t0) * 60) % 60; ell(g, 0, dy, 14, 20, '#bfe6ff', { t, lw: 3.5 }); ell(g, -4, dy - 6, 4, 6, '#ffffff', { line: null, t }); }
  else if (kind === 'anger') { const p = 1 + 0.12 * Math.abs(Math.sin(t * 10)); g.scale(p, p); g.strokeStyle = '#e0393e'; g.lineWidth = 7; g.lineCap = 'round';
    for (const [a, b] of [[[-18, -6], [-6, -6]], [[-6, -6], [-6, -18]], [[18, -6], [6, -6]], [[6, -6], [6, -18]], [[-18, 6], [-6, 6]], [[-6, 6], [-6, 18]], [[18, 6], [6, 6]], [[6, 6], [6, 18]]]) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] * 0.3 + b[0] * 0.7 + 3, a[1] * 0.3 + b[1] * 0.7 + 3, ...b); g.stroke(); } }
  else if (kind === 'sparkle') { for (let i = 0; i < 3; i++) { const tw = 0.6 + 0.4 * Math.sin(t * 9 + i * 2), px = [-30, 26, 4][i], py = [0, -18, -46][i], r = [16, 12, 9][i] * tw; g.fillStyle = '#fff3b0'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, rr = j % 2 ? r * 0.28 : r; g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } g.closePath(); g.fill(); glow(g, px, py, r * 2, '#ffe9a8', 0.5); } }
  else if (kind === 'exclaim') { hand(g, '!', 0, 0, { size: 110, color: '#f2b33d', stroke: 10, strokeColor: LINE }); for (let i = 0; i < 3; i++) stroke(g, [[-50 + i * 50, -70], [-60 + i * 60, -96]], '#f2b33d', 6, { t }); }
  else if (kind === 'question') hand(g, '?', 0, 0, { size: 100, color: '#7ec4ff', stroke: 9, strokeColor: LINE, rot: Math.sin(t * 3) * 0.15 });
  else if (kind === 'zzz') { for (let i = 0; i < 3; i++) { const p = ((t - t0) * 0.6 + i / 3) % 1; hand(g, 'z', 20 + p * 60, -p * 110, { size: 34 + p * 36, color: alpha('#cfd8ff', 1 - p), stroke: 5, strokeColor: alpha(LINE, 0.6 * (1 - p)), t }); } }
  else if (kind === 'gloom') { g.save(); g.globalAlpha *= 0.85; ell(g, 0, -30, 90, 34, '#56607a', { t, lw: 3 }); ell(g, -50, -22, 44, 26, '#56607a', { t, lw: 3, seed: 2 }); ell(g, 52, -20, 40, 24, '#56607a', { t, lw: 3, seed: 3 }); g.restore();
    for (let i = 0; i < 6; i++) { const ph = ((t * 1.4 + i / 6) % 1); stroke(g, [[-60 + i * 24, 10 + ph * 40], [-60 + i * 24, 34 + ph * 40]], alpha('#8fb2ff', 0.9 * (1 - ph)), 4, { t }); } }
  else if (kind === 'steam') { for (let i = 0; i < 2; i++) { const p = ((t - t0) * 1.2 + i * 0.5) % 1; g.save(); g.globalAlpha *= 1 - p; ell(g, (i ? 40 : -40) + (i ? 1 : -1) * p * 40, -p * 80, 26 + p * 20, 18 + p * 12, '#f4f1ee', { t, lw: 3 }); g.restore(); } }
  else if (kind === 'heart') { const p = 1 + 0.15 * Math.sin(t * 8); g.scale(p, p); shape(g, [[0, 18], [-26, -4], [-24, -22], [-10, -28], [0, -16], [10, -28], [24, -22], [26, -4]], { fill: '#ff6b81', t, lw: 4 }); }
  else if (kind === 'idea') { ell(g, 0, -10, 30, 34, '#fff1a8', { t, lw: 4 }); stroke(g, [[-12, 26], [12, 26]], LINE, 5, { t }); stroke(g, [[-10, 34], [10, 34]], LINE, 5, { t }); glow(g, 0, -10, 90, '#fff1a8', 0.6); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; stroke(g, [[Math.cos(a) * 46, -10 + Math.sin(a) * 50], [Math.cos(a) * 64, -10 + Math.sin(a) * 70]], '#f2b33d', 5, { t }); } }
  g.restore();
}
// comic sound word that pops in with a burst behind it: pow(g, 'THAP!', x, y, t, t0, {size, color, rot, burst})
export function pow(g, str, x, y, t, t0, o = {}) {
  const life = o.life ?? 0.9, k = ease.outBack(prog(t, t0, t0 + 0.18)), out = clamp(1 - prog(t, t0 + life - 0.2, t0 + life)); if (k <= 0 || out <= 0) return;
  const size = o.size || 90, rot = o.rot ?? -0.12; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.globalAlpha *= out;
  if (o.burst !== false) { const r = rng(boil(t) + 5), n = 14, R = size * (0.9 + str.length * 0.14); g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? R * 0.62 : R * (0.95 + r() * 0.2); g.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr * 0.7); } g.closePath(); g.fillStyle = o.burstC || '#fff3c4'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 5; g.stroke(); }
  hand(g, str, 0, 4, { size, color: o.color || '#e0393e', stroke: size * 0.12, strokeColor: LINE, jitter: 3, t });
  g.restore();
}
// cinematic: thin speed streaks for tracking shots (horizontal)
export function streaks(g, t, o = {}) { const r = rng(boil(t) + 11); g.lineCap = 'round'; for (let i = 0; i < (o.n || 18); i++) { const y = r() * E.H, x = r() * E.W, L = 120 + r() * 300; g.strokeStyle = alpha(o.col || '#ffffff', (o.a ?? 0.35) * r()); g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * (o.dir || -1), y); g.stroke(); } }
