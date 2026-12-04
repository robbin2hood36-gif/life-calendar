// shots/c_rule.js — the one rule (eyes 10x, brain 1x) and the title.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, seg, circle, ring, rr, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, burst, label, zoomLines } from '../lib/kit.js';
import { faceShot, irisMacro } from '../lib/shots.js';
import { eyeIcon, brainIcon, battery, card, BP, GOLD, CORAL, CREAM } from '../lib/icons.js';
import { voidBg, blueprintBg, rooftop } from '../sets/world.js';
import { ARJUN, POWER } from '../cast.js';

// c01 — "Lekin ek rule hai."  void + spotlight + 1 RULE
registerShot('c01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.12, 0, 0, 0, -20, 0.3);
  const { GY, M } = voidBg(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: E.W / 2, y: GY, s: 1.25, outfit: ARJUN, pose: POSES.stand, t, M, expr: 'worried', look: [0, 0.4], rim: { color: '#dfe6ff', dir: [0, -1], w: 5 } }));
  FX.dust(g, t, { count: 30, color: '#dfe6ff', a: 0.25, area: [E.W / 2 - 300, 0, 600, E.H] });
  card(g, t, [['1 RULE', GOLD]], { at: wl(info, 'rule', 0.5), y: 220, size: 90, w: 460 });
} });
// thumbnails of "everything he sees" (used by c03 / c04)
const THUMBS = ['#c8743a', '#3a6ea5', '#e9e2cf', '#3fa06a', '#8a5ad6', '#e04a3a', '#f2c21a'];
function thumb(g, x, y, w, i, a = 1) {
  g.save(); g.globalAlpha *= a; rr(g, x - w / 2, y - w * 0.36, w, w * 0.72, 8); g.fillStyle = THUMBS[i % THUMBS.length]; g.fill(); g.strokeStyle = alpha(CREAM, 0.8); g.lineWidth = 3; g.stroke();
  g.fillStyle = 'rgba(10,8,14,.75)'; const k = i % 4;
  if (k === 0) { circle(g, x, y, w * 0.12, 'rgba(10,8,14,.8)'); for (let j = 0; j < 8; j++) seg(g, [[x, y], [x + Math.cos(j) * w * 0.25, y + Math.sin(j) * w * 0.2]], 2, 'rgba(10,8,14,.8)'); }
  if (k === 1) for (let j = 0; j < 4; j++) g.fillRect(x - w * 0.36, y - w * 0.2 + j * w * 0.12, w * 0.72, w * 0.05);
  if (k === 2) { circle(g, x, y - w * 0.05, w * 0.14, 'rgba(10,8,14,.8)'); g.beginPath(); g.ellipse(x, y + w * 0.3, w * 0.24, w * 0.16, 0, Math.PI, Math.PI * 2); g.fill(); }
  if (k === 3) { ring(g, x, y, w * 0.2, 3, 'rgba(10,8,14,.8)'); circle(g, x, y, w * 0.07, 'rgba(10,8,14,.8)'); }
  g.restore();
}
// c02 — "Aankhein das guna tez ho gayin. Dimaag nahi."  EYE 10x vs BRAIN 1x
registerShot('c02', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.04, 0, 0, 0, 0, 0.3), tb = wl(info, 'dimaag', info.dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => {
    seg(g, [[E.W / 2, 170], [E.W / 2, 910]], 3, alpha(BP, 0.4));
    const ke = ease.out(prog(t, 0.1, 0.7)); glow(g, 360, 500, 300, GOLD, 0.2 * ke); eyeIcon(g, 360, 500, 1.6, { color: GOLD, k: ke, glowC: GOLD });
    label(g, 'AANKHEIN', 360, 250, { size: 50, color: CREAM, t, at: 0.15 }); label(g, '10x', 360, 760, { size: 120, color: GOLD, t, at: 0.4, glowC: 'rgba(255,212,126,.7)' });
    if (t > tb) { brainIcon(g, 1020, 500, 1.45 * ease.outBack(prog(t, tb, tb + 0.4)), { color: CORAL }); label(g, 'DIMAAG', 1020, 250, { size: 50, color: CREAM, t, at: tb }); label(g, '1x', 1020, 760, { size: 120, color: CORAL, t, at: tb + 0.2 }); }
  });
} });
// c03 — "Jitna zyada dikhta hai, dimaag utna jaldi thakta hai."  images pour in, the battery drains
registerShot('c03', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.05, 0, 0, 0, 0, 0.3), lvl = lerp(1, 0.08, ease.in(prog(t, 0.2, dur - 0.1)));
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => {
    eyeIcon(g, 230, 430, 0.9, { color: GOLD, glowC: GOLD }); brainIcon(g, 1060, 400, 1.1, { color: lvl < 0.25 ? '#ff4a3a' : CORAL, w: 1.2 });
    if (lvl < 0.25) glow(g, 1060, 400, 260, '#ff3a2a', 0.25 + 0.15 * Math.sin(t * 12));
    const r = rng(4), n = Math.floor(8 + t * 10); for (let i = 0; i < Math.min(n, 60); i++) { const sp = 0.5 + r() * 0.5, ph = (t * sp * 0.9 + r()) % 1, yy = 430 + Math.sin(ph * Math.PI) * (r() - 0.5) * 360;
      thumb(g, lerp(320, 960, ph), lerp(yy, 400, ph * ph), 70 + r() * 30, i, Math.min(1, ph * 4) * (1 - prog(ph, 0.85, 1))); }
    battery(g, 930, 640, 260, 110, lvl);
    label(g, 'THAKAAN', 1060, 160, { size: 48, color: CORAL, t, at: wl(info, 'thakta', dur * 0.7) });
  });
} });
// c04 — "Aur tum dekhna band nahi kar sakte."  wide eyes, images flicker all around
registerShot('c04', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => voidBg(g, t, c), { who: ARJUN, expr: 'shocked', side: -1, look: [0, 0], zoom: 1.12, shake: 2.5, mood: 'void', rim: '#dfe6ff', y: E.H * 0.62, r: 280, glintA: 0.6,
    after: (g, x, y, r) => { const R = rng(Math.floor(t * 8)); for (let i = 0; i < 10; i++) { const a = R() * Math.PI * 2, d = r * (1.4 + R() * 0.6); thumb(g, x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 0.8 - 60, 90 + R() * 50, Math.floor(R() * 20), 0.5 + R() * 0.5); } } });
} });
// c05 — TITLE: "Toh kya ho agar tumhari aankhein das guna tez hon?"
registerShot('c05', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.12, 1.2, 0, 30, -40, -60, 0.3);
  blurLayer(g, 5, (g) => rooftop(g, t, c));
  veil(g, '#0c0812', 0.45);
  const k = ease.out(prog(t, 0.1, 1.0));
  g.save(); g.translate(E.W / 2, 400); const s = lerp(0.5, 1, k); g.scale(s, s); g.globalAlpha *= Math.min(1, k * 2);
  g.save(); g.beginPath(); g.ellipse(0, 0, 300, 140, 0, 0, Math.PI * 2); g.clip(); irisMacro(g, t, 0, 0, 120, { k: 1 }); g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 10; g.beginPath(); g.moveTo(-320, 0); g.quadraticCurveTo(0, -300, 320, 0); g.quadraticCurveTo(0, 300, -320, 0); g.stroke();
  g.restore();
  zoomLines(g, t, { cx: E.W / 2, cy: 400, a: 0.4 * (1 - prog(t, 0.6, 1.6)) });
  label(g, 'DAS GUNA', E.W / 2, 700, { size: 150, color: GOLD, t, at: 0.5, glowC: 'rgba(255,190,90,.6)', spacing: 6 });
  label(g, 'NAZAR', E.W / 2, 860, { size: 150, color: CREAM, t, at: 0.75, spacing: 18 });
} });
