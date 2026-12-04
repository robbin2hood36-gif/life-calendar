// thumbnail for "Roz Show Up Karo": the giant Doubt looms and whispers, the hero stares back, determined.
import { E, registerShot, layer, blurLayer, ease, prog, clamp, lerp, alpha, glow, rng } from '/engine/core.js';
import { LINE, shape, ell, box, stroke, hand, person, ARMS, doubt } from '../lib/toon.js';
import { darkness, lightPool, texture } from '../lib/cine.js';
import { HERO } from '../cast.js';

const O = (globalThis.THUMB = globalThis.THUMB || {});
registerShot('thumb', { draw(g, t) {
  const W = 1920, H = 1080, cm = { x: 0, y: 0, z: 1 };
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2d2258'); bg.addColorStop(1, '#130e2a'); g.fillStyle = bg; g.fillRect(0, 0, W, H); texture(g, 0, 0, W, H, 0.3);
  // soft background: window with moon + city, fairy lights (out of focus)
  blurLayer(g, 4, (g) => {
    box(g, 60, 120, 420, 400, '#1b1f45', { r: 6, t, seed: 3, lw: 6 }); ell(g, 380, 210, 34, 34, '#f4f0dc', { t, line: null });
    for (let i = 0; i < 7; i++) { const bx = 70 + i * 58, bh = 60 + (i * 37) % 110; g.fillStyle = '#0e1030'; g.fillRect(bx, 520 - bh, 52, bh); }
    stroke(g, [[270, 120], [270, 520]], '#3a3060', 10, { t }); stroke(g, [[60, 320], [480, 320]], '#3a3060', 10, { t });
    for (let i = 0; i < 14; i++) { const x = 40 + i * 140, y = 40 + Math.sin(i * 0.9) * 18; glow(g, x, y, 40, '#ffcf7a', 0.5); ell(g, x, y, 7, 7, '#ffe7b8', { t, line: null }); }
  }, cm, 1);
  // the Doubt: huge, leaning in from the left, one claw reaching for his shoulder
  g.save(); g.translate(600, 1330); g.rotate(0.12); g.translate(-600, -1330);
  doubt(g, 600, 1330, 570, t, { moodE: 'smug', alpha: 0.97, density: 1.25, aura: 1.0, look: [0.75, 0.3] });
  g.restore();
  // the hero: big, front, determined, warm lamp light from the right
  person(g, { x: 1430, y: 1230, s: 2.55, t, expr: 'determined', arms: ARMS.down, legs: 'none', look: [-0.55, 0.05], turn: -0.25, sweat: 1 });
  // its long scribble arm comes over and its claw closes on his shoulder
  { const S = [860, 560], Hd = [1235, 545], M = [1060, 380], r = rng(21); g.save(); g.lineCap = 'round';
    g.strokeStyle = alpha('#2a2432', 0.85); g.lineWidth = 40; g.beginPath(); g.moveTo(...S); g.quadraticCurveTo(...M, ...Hd); g.stroke();
    for (let i = 0; i < 7; i++) { const j = () => (r() - 0.5) * 14; g.strokeStyle = alpha('#120e18', 0.5); g.lineWidth = 4; g.beginPath(); g.moveTo(S[0] + j(), S[1] + j()); g.quadraticCurveTo(M[0] + j(), M[1] + j(), Hd[0] + j(), Hd[1] + j()); g.stroke(); }
    g.strokeStyle = alpha('#1c1724', 0.95); g.lineWidth = 16;
    for (let f = -2; f <= 2; f++) { const a = 0.55 + f * 0.32, L = (Math.abs(f) === 2 ? 95 : 135) + f * 6; g.beginPath(); g.moveTo(...Hd); g.quadraticCurveTo(Hd[0] + Math.cos(a) * L * 0.7, Hd[1] + Math.sin(a) * L * 0.5, Hd[0] + Math.cos(a + 0.7) * L, Hd[1] + Math.sin(a + 0.7) * L); g.stroke(); }
    g.restore(); }
  darkness(g, '#120d28', 0.5, [{ x: 1420, y: 420, r: 620, k: 0.95 }, { x: 760, y: 330, r: 360, k: 0.7 }]);
  lightPool(g, 1700, 300, 700, '#ffcf7a', 0.22); lightPool(g, 760, 330, 300, '#ffd54a', 0.22);   // lamp on his face, eye-glow
  // title: the Doubt's line, big and readable at phone size
  hand(g, 'TUMSE NAHI', 60, 790, { size: 168, color: '#fffaf0', align: 'left', rot: -0.035, stroke: 18, strokeColor: '#0b0818' });
  hand(g, 'HOGA?', 70, 965, { size: 230, color: '#ffd24a', align: 'left', rot: -0.035, stroke: 20, strokeColor: '#0b0818', glowC: alpha('#ffb000', 0.35) });
}});
