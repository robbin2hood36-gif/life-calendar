// Channel profile picture ("Kya Ho Agar"): the main hero in front, pointing up at a big glowing "?", with icons of
// many what-if topics (space, power, time, brain, rocket) floating in a dusk sky, so it fits every animated topic.
// Rendered 9:16 and cropped to the centre 1080x1080 square (y 420..1500); key content stays inside the circle.
import { E, registerShot, alpha, glow, ring, circle, seg, poly, text, linGrad, FONTS } from '/engine/core.js';
import { drawFigure, POSES } from '/engine/rig2d.js';
import { ARJUN } from '../cast.js';

const GOLD = '#ffd47e', TEAL = '#5ff2e8', CREAM = '#fff6e6';
const Y0 = 420;   // top of the square crop
function icon(g, kind, x, y, s, col, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 70, col, 0.35);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'planet') { circle(g, 0, 0, 30, col); g.save(); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, 54, 15, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
  if (kind === 'bolt') poly(g, [[8, -44], [-22, 6], [-2, 6], [-10, 44], [22, -8], [2, -8]], col);
  if (kind === 'clock') { g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.stroke(); seg(g, [[0, 0], [0, -20]], 7, col); seg(g, [[0, 0], [16, 8]], 7, col); }
  if (kind === 'rocket') { g.rotate(0.6); poly(g, [[0, -46], [16, -16], [16, 24], [-16, 24], [-16, -16]], col); poly(g, [[-16, 8], [-30, 30], [-16, 24]], col); poly(g, [[16, 8], [30, 30], [16, 24]], col); glow(g, 0, 36, 22, '#ff9a5a', 0.9); }
  if (kind === 'brain') { for (const [dx, dy, r] of [[-14, -10, 18], [12, -12, 18], [-18, 10, 16], [14, 10, 17], [0, 0, 14]]) { g.beginPath(); g.arc(dx, dy, r, 0, Math.PI * 2); g.stroke(); } }
  if (kind === 'star') { for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); seg(g, [[0, -26], [0, 26]], i % 2 ? 4 : 8, col); } }
  g.restore();
}
registerShot('dp', { draw(g) {
  const cx = 540;
  // dusk sky: deep violet top -> warm orange horizon, a low sun behind the hero
  g.fillStyle = linGrad(g, 0, Y0, 0, Y0 + 1080, ['#1a1238', '#3a2160', '#a8456a', '#f09a5a']); g.fillRect(0, 0, E.W, E.H);
  glow(g, cx, Y0 + 900, 620, '#ffb36a', 0.55); glow(g, cx, Y0 + 330, 420, '#8a5ad6', 0.35);
  for (let i = 0; i < 60; i++) { const x = (i * 197) % 1080, y = Y0 + (i * 89) % 520; circle(g, x, y, (i % 3) + 1.2, alpha(CREAM, 0.25 + (i % 4) * 0.12)); }
  // far city silhouette on the horizon
  g.fillStyle = '#2a1840'; for (let i = 0; i < 18; i++) { const w = 50 + (i * 23) % 40, h = 40 + (i * 53) % 90, x = i * 62 - 20; g.fillRect(x, Y0 + 1040 - h, w, h + 200); }
  // the big glowing "?" behind the hero's head
  g.save(); text(g, '?', cx + 200, Y0 + 300, { size: 380, color: GOLD, font: FONTS.title, weight: 700, glow: 60, glowColor: 'rgba(255,190,90,.8)' }); g.restore();
  // topic icons orbiting: space, power, time, brain, rocket, sparkle
  icon(g, 'planet', 210, Y0 + 250, 1.25, TEAL, 0.95); icon(g, 'bolt', 900, Y0 + 640, 1.1, GOLD, 0.95);
  icon(g, 'clock', 200, Y0 + 560, 1.0, '#ff9ad0', 0.9); icon(g, 'rocket', 930, Y0 + 400, 1.0, CREAM, 0.95);
  icon(g, 'brain', 330, Y0 + 120, 0.85, '#b89aff', 0.85); icon(g, 'star', 520, Y0 + 130, 0.8, GOLD, 0.9); icon(g, 'star', 120, Y0 + 400, 0.6, CREAM, 0.8);
  // the hero, waist up, pointing at the "?", smiling with wonder; warm rim from the sun + cool rim from the sky
  const hero = { ...POSES.stand, head: [2, -210], eF: [30, -196], hF: [44, -238], eB: [-20, -140], hB: [-6, -108] };
  const fig = (rim) => drawFigure(g, { x: cx - 30, y: Y0 + 1590, s: 4.7, outfit: ARJUN, pose: hero, facing: 1, expr: 'joy', look: [0.5, -0.6], rim });
  fig({ color: '#ffc27a', dir: [-0.7, 0.4], w: 7 });
  glow(g, cx - 30 + 44 * 4.7, Y0 + 1590 - 238 * 4.7, 60, GOLD, 0.7);   // spark at the fingertip
} });
