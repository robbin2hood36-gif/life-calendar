// channel avatar (square, shown as a circle): the hero in front, calm and confident, lit by a warm sunrise glow;
// the Doubt looms in the dark behind his shoulder with glowing eyes. Everything important sits inside the centre circle.
import { registerShot, alpha, glow } from '/engine/core.js';
import { stroke, person, doubt } from '../lib/toon.js';
import { darkness, lightPool, texture } from '../lib/cine.js';

registerShot('avatar', { draw(g, t) {
  t = 0.3; const X0 = 420, S = 1080, CX = 960, CY = 540;
  // night on the right, warm sunrise breaking through on the left
  g.fillStyle = '#120d28'; g.fillRect(0, 0, 1920, 1080);
  const sky = g.createLinearGradient(X0, S, X0 + S, 0); sky.addColorStop(0, '#ffb347'); sky.addColorStop(0.38, '#e0663a'); sky.addColorStop(0.62, '#4a2456'); sky.addColorStop(1, '#130e2c'); g.fillStyle = sky; g.fillRect(X0, 0, S, S);
  g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.2; g.fillStyle = alpha('#ffd9a0', 0.06); g.beginPath(); g.moveTo(560, 1000); g.lineTo(560 + Math.cos(a - 0.05) * 1400, 1000 + Math.sin(a - 0.05) * 1400); g.lineTo(560 + Math.cos(a + 0.05) * 1400, 1000 + Math.sin(a + 0.05) * 1400); g.fill(); } g.restore();
  texture(g, X0, 0, S, S, 0.3);
  { const d = g.createRadialGradient(1330, 1080, 0, 1330, 1080, 560); d.addColorStop(0, alpha('#0c0820', 0.95)); d.addColorStop(1, alpha('#0c0820', 0)); g.fillStyle = d; g.fillRect(X0, 0, S, S); }   // its own darkness pooled at its feet
  // the Doubt behind his right shoulder, leaning in
  g.save(); g.translate(1340, 1300); g.rotate(-0.1); g.translate(-1340, -1300);
  doubt(g, 1340, 1300, 580, t, { moodE: 'smug', alpha: 1, density: 1.6, aura: 1.0, look: [-0.6, 0.2] });
  g.restore();
  // the hero, chest-up, looking straight at you
  person(g, { x: 860, y: 1480, s: 2.85, t, expr: 'confident', arms: { l: [0.14, 0.12], r: [0.14, 0.12] }, legs: 'none', look: [0, 0.05], turn: 0.12 });
  darkness(g, '#120d28', 0.35, [{ x: 850, y: 440, r: 540, k: 0.9 }, { x: 600, y: 900, r: 600, k: 0.8 }]);
  lightPool(g, 640, 560, 520, '#ffcf7a', 0.25);   // warm key from the sunrise side
  glow(g, 1238, 330, 160, '#ffc23a', 0.3);         // keep its eyes hot
  // mustard ring at the circle edge, so the avatar pops at tiny sizes
  g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 22; g.beginPath(); g.arc(CX, CY, S / 2 - 14, 0, Math.PI * 2); g.stroke(); g.restore();
}});
