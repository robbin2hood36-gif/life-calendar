// Instagram profile picture: Arjun's face with the glowing 10x eyes inside a lens reticle. Rendered 9:16, cropped to the
// centre 1080x1080 square (everything important sits inside the 1080 px circle Instagram shows).
import { E, registerShot, alpha, glow, ring, circle, seg, text, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import { ARJUN, POWER } from '../cast.js';

registerShot('dp', { draw(g) {
  const cx = 540, cy = 960, fy = cy + 40, R = 300;
  const bg = g.createRadialGradient(cx, cy - 60, 40, cx, cy, 760); bg.addColorStop(0, '#2c2150'); bg.addColorStop(0.55, '#140f2a'); bg.addColorStop(1, '#06060e');
  g.fillStyle = bg; g.fillRect(0, 0, E.W, E.H);
  glow(g, cx, fy - 40, 620, POWER, 0.22); glow(g, cx + 160, fy - 240, 420, '#ff9a5a', 0.16);
  // lens reticle: two rings, tick marks, crosshair gaps
  ring(g, cx, cy, 470, 6, alpha(POWER, 0.85)); ring(g, cx, cy, 440, 2, alpha(POWER, 0.35));
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, l = i % 6 ? 12 : 26; seg(g, [[cx + Math.cos(a) * 470, cy + Math.sin(a) * 470], [cx + Math.cos(a) * (470 - l), cy + Math.sin(a) * (470 - l)]], i % 6 ? 2 : 4, alpha(POWER, 0.7)); }
  // the face: big head, warm rim on one side, eyes glowing teal
  bigFace(g, cx, fy, R, { outfit: ARJUN, expr: 'smirk', look: [0, -0.05], rimColor: '#ffc27a', rimSide: -1 });
  const ey = fy - R * 0.16;
  for (const dx of [-0.34, 0.34]) { glow(g, cx + dx * R, ey, R * 0.48, POWER, 0.6); glow(g, cx + dx * R, ey, R * 0.22, '#e8fffd', 0.7); }
  // "10x" badge on the lens rim
  g.save(); g.translate(cx + 262, cy - 292); g.rotate(0.12);
  g.fillStyle = '#0b0a18'; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.fill(); ring(g, 0, 0, 92, 6, POWER);
  text(g, '10x', 0, 4, { size: 78, color: '#ffd47e', font: FONTS.ui, weight: 900, glow: 18, glowColor: 'rgba(255,200,90,.6)' }); g.restore();
} });
