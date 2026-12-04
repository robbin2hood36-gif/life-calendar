// lib/mela.js — Dussehra helpers: crowd scene, fireworks, stadium, hands that slip, the watch.
import { E, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS, backdrop } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { mela, crowdBand } from '../sets/world.js';

// mela + a back crowd band (behind the figures); returns {GY, M}
export function melaScene(g, t, c, o = {}) {
  const r = mela(g, t, c, o);
  crowdBand(g, t, c, 0.8, r.GY + 10, { seed: o.seed || 5, s: 0.75, color: '#1a1220', rim: alpha('#ffb070', 0.45), gap: 58, surge: o.surge || 0 });
  return r;
}
// foreground crowd heads (in front of the figures)
export function fgCrowd(g, t, c, GY, o = {}) { crowdBand(g, t, c, 1.12, GY + 300, { seed: o.seed || 11, s: 1.35, color: '#0c0810', rim: alpha('#ffb070', 0.35), gap: 140, surge: o.surge || 0 }); }
// a firework burst at (x, y) that started at t0
export function firework(g, t, x, y, t0, col = '#ffd27a', n = 26, R = 200) {
  const k = t - t0; if (k < 0 || k > 1.6) return; const p = ease.out(clamp(k / 0.9)), a = 1 - prog(k, 0.6, 1.6);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ang = i / n * Math.PI * 2, d = R * p, x1 = x + Math.cos(ang) * d, y1 = y + Math.sin(ang) * d + k * k * 40;
    seg(g, [[x + Math.cos(ang) * d * 0.7, y + Math.sin(ang) * d * 0.7 + k * k * 30], [x1, y1]], 4, alpha(col, a)); circle(g, x1, y1, 4, alpha('#ffffff', a)); }
  glow(g, x, y, R * 1.4, col, 0.3 * a); g.restore();
}
export function fireworks(g, t, seed = 1, o = {}) {
  const r = rng(seed), cols = ['#ffd27a', '#ff6a8a', '#7ad6ff', '#9aff8a', '#ffffff'];
  for (let i = 0; i < (o.n || 8); i++) { const per = 1.4 + r() * 1.2, off = r() * per, x = (o.x0 ?? 100) + r() * (o.w ?? 1180), y = (o.y0 ?? 100) + r() * (o.h ?? 300); firework(g, t, x, y, Math.floor((t + off) / per) * per - off, cols[i % 5], 22, 120 + r() * 120); }
}
// floodlit stadium (night): stands, towers, field, archery targets
export function stadium(g, t, c, o = {}) {
  const M = mood('night'), GY = E.H * 0.8, CX = E.W / 2, empty = !!o.empty;
  layer(g, c, 0.1, (g) => { backdrop(g, ['#05070f', '#0e1430', '#1a2148']); FX.stars(g, t, { count: 60, area: [-E.W, 0, E.W * 3, E.H * 0.4] }); });
  layer(g, c, 0.35, (g) => {
    g.fillStyle = '#121626'; g.beginPath(); g.moveTo(-E.W, GY - 120); g.lineTo(-E.W, GY - 380); g.quadraticCurveTo(CX, GY - 470, E.W * 2, GY - 380); g.lineTo(E.W * 2, GY - 120); g.fill();
    const r = rng(9); for (let row = 0; row < 7; row++) for (let i = 0; i < 70; i++) { const x = -E.W + i * 55 + (row % 2) * 27, y = GY - 360 + row * 34 + Math.abs(x - CX) * 0.03; if (empty || r() < 0.35) { rr(g, x, y, 34, 14, 3); g.fillStyle = ['#2a3a6a', '#3a2a5a'][row % 2]; g.fill(); } else circle(g, x + 17, y + 4, 8, ['#c24a3a', '#3a7ab0', '#e8b84a', '#d8d2c4'][Math.floor(r() * 4)]); }
    for (const fx of [-300, 220, 1160, 1680]) { seg(g, [[fx, GY - 120], [fx, GY - 800]], 12, '#0c0f1c'); rr(g, fx - 70, GY - 860, 140, 70, 6); g.fillStyle = '#0c0f1c'; g.fill(); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) circle(g, fx - 48 + i * 32, GY - 840 + j * 30, 10, '#f4f8ff');
      glow(g, fx, GY - 826, 200, '#e8f0ff', 0.4); FX.lightCone(g, fx, GY - 800, { angle: Math.PI / 2 + (fx < CX ? -0.5 : 0.5), spread: 0.5, len: 1100, color: '#e8f0ff', a: 0.07 }); }
  });
  layer(g, c, 0.9, (g) => { g.fillStyle = linGrad(g, 0, GY - 120, 0, E.H, ['#2a6a3a', '#123a1e']); g.fillRect(-E.W, GY - 120, E.W * 3, E.H * 2); for (let i = -8; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; g.fillRect(i * 140, GY - 120, 140, E.H); }
    for (let i = 0; i < 5; i++) { const x = CX + 300 + i * 140; seg(g, [[x - 26, GY - 60], [x, GY - 160]], 4, '#3a2a1c'); seg(g, [[x + 26, GY - 60], [x, GY - 160]], 4, '#3a2a1c'); circle(g, x, GY - 150, 34, '#f2f0ea'); circle(g, x, GY - 150, 24, '#3a8ad6'); circle(g, x, GY - 150, 14, '#e04a3a'); circle(g, x, GY - 150, 6, '#f2c21a'); }
    if (o.board !== false) { rr(g, CX - 560, GY - 560, 360, 150, 10); g.fillStyle = '#05060a'; g.fill(); text(g, o.board || 'NATIONAL TRIALS', CX - 380, GY - 510, { size: 34, color: '#ffb040', font: FONTS.ui, weight: 900 }); text(g, o.clock || '6:22', CX - 380, GY - 455, { size: 46, color: '#ff4a3a', font: FONTS.ui, weight: 900 }); }
  });
  return { GY, M, CX };
}
// two hands holding / slipping apart (k = 0 holding .. 1 apart). big hand from the left, small from the right
export function handsSlip(g, t, k, hand) {
  const gap = ease.inOut(k) * 380, cx = E.W / 2, cy = E.H / 2 + 40;
  hand(g, cx - 120 - gap * 0.4, cy, 1.25, { rot: 1.45, pose: k < 0.2 ? 'fist' : 'open', sleeve: '#d64a33', rim: '#ffb070', spread: k });
  hand(g, cx + 90 + gap * 0.6, cy + 10, 0.85, { rot: -1.45 - k * 0.2, pose: k < 0.2 ? 'fist' : 'open', sleeve: '#f29ac0', rim: '#ffb070', smiley: 1 });
}
