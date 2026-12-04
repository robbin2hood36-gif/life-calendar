// channel avatar, hand-drawn sketchbook style (like the user's reference): warm paper circle, the Doubt as a dense
// charcoal scribble with glowing eyes looming behind, the hero in front in his mustard hoodie.
import { registerShot, alpha, glow, rng } from '/engine/core.js';
import { person } from '../lib/toon.js';
import { texture } from '../lib/cine.js';

// fill a silhouette (path builder) with loose charcoal scribbles; some strokes run past the edge so the outline stays fuzzy
function scribbleFill(g, path, box, o = {}) {
  const r = rng(o.seed || 7), [x0, y0, x1, y1] = box, n = o.n || 900;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    g.save(); if (pass === 0) { g.beginPath(); path(g); g.clip(); }
    for (let i = 0; i < (pass ? n * 0.9 : n); i++) {
      let x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      if (pass === 1) { g.beginPath(); path(g); if (!g.isPointInPath(x, y)) continue; }   // edge strays start inside and run out
      const a = pass ? r() * Math.PI * 2 : (o.dir ?? -1.2) + (r() - 0.5) * 1.6, L = pass ? 18 + r() * 45 : 40 + r() * 140;
      g.strokeStyle = alpha(o.col || '#211915', (pass ? 0.16 : 0.22) + r() * 0.28); g.lineWidth = 1.5 + r() * (pass ? 2.5 : 4.5);
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const nx = x + Math.cos(a) * L * (k % 2 ? -0.6 : 1) + (r() - 0.5) * 30, ny = y + Math.sin(a) * L * (k % 2 ? -0.6 : 1) + (r() - 0.5) * 30; g.quadraticCurveTo((x + nx) / 2 + (r() - 0.5) * 40, (y + ny) / 2 + (r() - 0.5) * 40, nx, ny); x = nx; y = ny; }
      g.stroke(); }
    g.restore(); }
  g.restore();
}

registerShot('avatar2', { draw(g, t) {
  t = 0.3; const X0 = 420, S = 1080, CX = 960, CY = 540, rr = rng(3);
  // warm sketchbook paper, lighter in the middle, loose crayon hatching
  g.fillStyle = '#d9b47c'; g.fillRect(0, 0, 1920, 1080);
  const p = g.createRadialGradient(820, 600, 60, CX, CY, 620); p.addColorStop(0, '#f6e3bd'); p.addColorStop(0.65, '#e8c891'); p.addColorStop(1, '#c99a5e'); g.fillStyle = p; g.fillRect(X0, 0, S, S);
  g.save(); g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = X0 + rr() * S, y = rr() * S, L = 30 + rr() * 90; g.strokeStyle = alpha('#9a6a3a', 0.06 + rr() * 0.08); g.lineWidth = 2 + rr() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.8, y - L * 0.6); g.stroke(); } g.restore();
  texture(g, X0, 0, S, S, 0.4);
  // the Doubt: head, hunched shoulders, long arms; drawn as scribble, leaning in over his shoulder
  const body = (g) => {
    g.ellipse(1150, 335, 112, 134, -0.22, 0, Math.PI * 2);                                  // head, tilted toward him
    g.moveTo(1035, 1100); g.quadraticCurveTo(985, 720, 1040, 505); g.quadraticCurveTo(1085, 455, 1170, 452);
    g.quadraticCurveTo(1290, 452, 1345, 520); g.quadraticCurveTo(1440, 700, 1420, 1100); g.closePath();   // hunched shoulders, body
    g.moveTo(1335, 515); g.quadraticCurveTo(1470, 690, 1462, 965); g.lineTo(1408, 965); g.quadraticCurveTo(1410, 720, 1318, 590); g.closePath();   // long hanging arm
    g.moveTo(1060, 520); g.quadraticCurveTo(1010, 600, 1035, 690); g.lineTo(1080, 680); g.quadraticCurveTo(1075, 600, 1110, 540); g.closePath();   // near arm, down to his shoulder
  };
  scribbleFill(g, body, [940, 160, 1500, 1100], { n: 2600, seed: 11 });
  scribbleFill(g, body, [940, 160, 1500, 1100], { n: 1400, seed: 12, col: '#120c0a', dir: 0.4 });
  for (const [ex, ey] of [[1104, 330], [1185, 306]]) { glow(g, ex, ey, 42, '#ffb43a', 0.5); g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(ex, ey, 15, 10, -0.25, 0, Math.PI * 2); g.fill(); }
  // soft paper shadow of the hero on the Doubt side
  // the hero, chest-up, calm and sure of himself
  person(g, { x: 830, y: 1520, s: 2.55, t, expr: 'confident', arms: { l: [0.14, 0.12], r: [0.14, 0.12] }, legs: 'none', look: [0.15, 0.05], turn: 0.12 });
  // its scribbly claw resting on his shoulder
  scribbleFill(g, (g) => g.ellipse(1060, 705, 52, 34, -0.4, 0, Math.PI * 2), [1000, 660, 1120, 750], { n: 260, seed: 43 });   // its palm on his shoulder
  { const r = rng(41); g.save(); g.lineCap = 'round';
    for (let f = 0; f < 4; f++) { const bx = 1040 + f * 6, by = 700 + f * 4, a = 2.25 + f * 0.2, L = 140 + (f === 3 ? -30 : f * 8);
      for (let k = 0; k < 5; k++) { g.strokeStyle = alpha('#16100d', 0.35 + r() * 0.3); g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(bx + (r() - 0.5) * 10, by + (r() - 0.5) * 10);
        g.quadraticCurveTo(bx + Math.cos(a - 0.5) * L * 0.6 + (r() - 0.5) * 12, by + Math.sin(a - 0.5) * L * 0.6, bx + Math.cos(a) * L + (r() - 0.5) * 10, by + Math.sin(a) * L + (r() - 0.5) * 10); g.stroke(); } }
    g.restore(); }
}});
