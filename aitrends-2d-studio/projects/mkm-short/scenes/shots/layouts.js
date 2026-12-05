// Two vertical (9:16) layouts for the Shorts, both built around Arjun's own shadow.
//  v_wall : the WALL SHADOW layout. A low bedside lamp throws Arjun's shadow huge up the wall; the shadow (Kal form)
//           wakes up while he sleeps. The tall frame is filled by the shadow, the hook text sits above its glowing eyes.
//  v_split: the PLAN vs PARCHHAI layout. Top half: what Arjun plans (bright morning). Bottom half: what his shadow does
//           (night, lying on the bed, hugging the alarm). A scoreboard strip is the divider.
import { E, registerShot, alpha, glow } from '/engine/core.js';
import { LINE, shape, ell, box, stroke, hand, paper, person, bust } from '/projects/mkm/scenes/lib/toon.js';
import { texture, darkness, lightPool } from '/projects/mkm/scenes/lib/cine.js';
import { clockObj } from '/projects/mkm/scenes/lib/monsters.js';
import { chhotu } from '/projects/mkm/scenes/lib/monsters.js';
import { pKal } from '/projects/mkm/scenes/lib/parchhai.js';
import { HERO, SHADOW } from '/projects/mkm/scenes/cast.js';

const T = 0.3;
function bigText(g, str, x, y, size, fill, o = {}) { g.save(); g.font = `700 ${size}px Fredoka`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.fillStyle = alpha('#140c24', 0.55); g.fillText(str, x + size * 0.05, y + size * 0.07); g.strokeStyle = '#140c24'; g.lineWidth = size * 0.17; g.strokeText(str, x, y); g.fillStyle = fill; g.fillText(str, x, y); g.restore(); }
function sleeper(g, x, y, s, t, expr = 'sleepy') {   // Arjun asleep: head on the pillow, blanket to the chin
  box(g, x - 170 * s, y - 70 * s, 260 * s, 110 * s, '#fffaf0', { r: 40 * s, t, lw: 5, seed: 7 });
  g.save(); g.beginPath(); g.rect(x - 400 * s, y - 600 * s, 1400 * s, 640 * s); g.clip(); g.translate(x - 30 * s, y - 20 * s); g.rotate(-1.25); bust(g, 0, 0, 70 * s, { expr, t, who: HERO, still: true, arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); g.restore();
  box(g, x + 20 * s, y - 40 * s, 720 * s, 190 * s, '#4f7cc4', { r: 70 * s, t, lw: 5, seed: 4 }); for (let i = 0; i < 4; i++) stroke(g, [[x + (110 + i * 150) * s, y - 26 * s], [x + (140 + i * 150) * s, y + 136 * s]], alpha('#2f5a9e', 0.8), 6, { t, seed: i });
}

registerShot('v_wall', { draw(g) {
  const W = E.W, H = E.H, t = T;
  // warm wall lit from a low lamp (bottom left), dark toward the ceiling
  const bg = g.createRadialGradient(170, 1480, 60, 170, 1480, 1700); bg.addColorStop(0, '#f4c58e'); bg.addColorStop(0.45, '#a0674e'); bg.addColorStop(1, '#2a1a2c'); g.fillStyle = bg; g.fillRect(0, 0, W, H); texture(g, 0, 0, W, H, 0.3);
  // calendar on the wall (behind the shadow)
  g.save(); g.translate(820, 820); g.rotate(0.06); box(g, -110, -140, 220, 280, '#fffaf0', { r: 6, t, lw: 4 }); box(g, -110, -140, 220, 50, '#e2574c', { r: 6, t, lw: 4 }); hand(g, 'GYM', 0, -114, { size: 34, color: '#fffaf0' });
  for (let i = 0; i < 9; i++) { const cx = -66 + (i % 3) * 66, cy = -50 + Math.floor(i / 3) * 62; hand(g, i < 8 ? 'x' : '1', cx, cy, { size: 34, color: i < 8 ? '#c2412f' : LINE }); } g.restore();
  // Arjun's shadow on the wall, giant, the Kal form: it rises behind the bed
  pKal(g, 560, 1560, 1.85, t, { z: false, clock: false, puddle: false, flow: -Math.PI / 2 - 0.3 });
  // its long arm reaches down to the alarm clock on the side table
  // bed + sleeping Arjun in front
  box(g, 60, 1430, 1000, 420, '#6a4a3a', { r: 18, t, lw: 5 });
  sleeper(g, 250, 1440, 1, t, 'sleepy');
  // side table + lamp + ringing alarm (bottom left, the light source)
  box(g, -20, 1380, 190, 300, '#7a5340', { r: 10, t, lw: 5 }); shape(g, [[30, 1250], [150, 1250], [180, 1330], [0, 1330]], { fill: '#ffe2a8', t, lw: 4 }); stroke(g, [[90, 1330], [90, 1380]], LINE, 8, { t });
  lightPool(g, 90, 1300, 300, '#ffcf7a', 0.35);
  clockObj(g, 960, 1300, 46, t, { ring: 1, rot: -0.15 });
  // hook text above the glowing eyes
  bigText(g, 'YE MERI', W / 2, 270, 118, '#fffaf0'); bigText(g, 'PARCHHAI HAI', W / 2, 400, 118, '#ffd23f');
  hand(g, 'aur ye mujhe gym nahi jaane deti...', W / 2, 480, { size: 46, color: '#fffaf0', stroke: 8, strokeColor: alpha('#140c24', 0.6) });
  g.save(); g.globalAlpha = 0.95; box(g, 690, 1235, 340, 52, '#14233f', { r: 12, line: null, t }); g.font = '700 30px Fredoka'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('6:00 AM  ·  DIN 1', 860, 1262); g.restore();
  paper(g, 0.08);
} });

registerShot('v_split', { draw(g) {
  const W = E.W, H = E.H, t = T, mid = 960;
  // ---- top: Arjun's plan (bright morning) ----
  g.save(); g.beginPath(); g.rect(0, 0, W, mid); g.clip();
  const top = g.createLinearGradient(0, 0, 0, mid); top.addColorStop(0, '#ffe3b3'); top.addColorStop(1, '#f2b98a'); g.fillStyle = top; g.fillRect(0, 0, W, mid); texture(g, 0, 0, W, mid, 0.3);
  box(g, 700, 340, 300, 280, '#fdf0d8', { r: 10, t, lw: 6 }); const sk = g.createLinearGradient(0, 350, 0, 610); sk.addColorStop(0, '#ffb36b'); sk.addColorStop(1, '#ffe7b0'); box(g, 714, 354, 272, 252, sk, { r: 6, t, lw: 3 }); ell(g, 850, 545, 56, 56, '#fff3c2', { line: null, t }); stroke(g, [[850, 354], [850, 606]], '#fdf0d8', 10, { t }); stroke(g, [[714, 480], [986, 480]], '#fdf0d8', 10, { t });
  g.fillStyle = '#c9906c'; g.fillRect(0, 880, W, 80);
  person(g, { x: 380, y: 900, s: 1.05, t, expr: 'determined', who: HERO, arms: { l: [0.2, 0.25], r: [0.5, 2.5], lh: 'relax', rh: 'fist' }, look: [0.4, -0.1], still: true });
  box(g, 650, 760, 220, 130, '#3f6fb5', { r: 28, t, lw: 5 }); stroke(g, [[690, 770], [725, 705], [795, 705], [830, 770]], LINE, 8, { t }); hand(g, 'GYM', 760, 830, { size: 40, color: '#fffaf0' });
  chhotu(g, 920, 880, 52, t, { stage: 1, label: 'DIN 1' });
  box(g, 40, 150, 410, 76, '#f2b33d', { r: 14, t, lw: 4 }); g.save(); g.font = '700 44px Fredoka'; g.fillStyle = '#2a1d18'; g.textBaseline = 'middle'; g.fillText('ARJUN KA PLAN', 64, 190); g.restore();
  hand(g, '"Kal 6 baje gym. Pakka."', 420, 278, { size: 50, color: '#2a1d18', rot: -0.03 });
  g.restore();
  // ---- bottom: what his shadow does (night) ----
  g.save(); g.beginPath(); g.rect(0, mid, W, H - mid); g.clip();
  const bot = g.createLinearGradient(0, mid, 0, H); bot.addColorStop(0, '#2b2142'); bot.addColorStop(1, '#171222'); g.fillStyle = bot; g.fillRect(0, mid, W, H - mid); texture(g, 0, mid, W, H - mid, 0.3);
  box(g, 60, 1440, 980, 420, '#4a3428', { r: 18, t, lw: 5 }); box(g, 80, 1350, 240, 110, '#d8d0c4', { r: 40, t, lw: 5 });
  box(g, 260, 1360, 760, 150, '#3b5c94', { r: 60, t, lw: 5 });
  // the shadow lies on the bed, hugging the alarm clock; head on the pillow
  g.save(); g.translate(880, 1380); g.rotate(-Math.PI / 2 + 0.06); pKal(g, 0, 0, 0.98, t, { z: false, puddle: false, flow: 0.3 }); g.restore();
  for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.9; hand(g, 'z', 330 + ph * 60 + i * 10, 1180 - ph * 110, { size: 44 + i * 16, color: SHADOW.kal }); g.restore(); }
  box(g, 590, 1040, 450, 76, '#7d5fc4', { r: 14, t, lw: 4 }); g.save(); g.font = '700 44px Fredoka'; g.fillStyle = '#fffaf0'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('PARCHHAI KA PLAN', 815, 1080); g.restore();
  hand(g, '"Kal se pakka..."', 830, 1170, { size: 54, color: SHADOW.kal, rot: -0.03 });
  g.restore();
  // ---- divider: the scoreboard strip ----
  box(g, -10, mid - 46, W + 20, 92, '#14233f', { r: 0, line: null, t });
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 50px Fredoka'; g.fillStyle = '#f2b33d'; g.fillText('ARJUN  0', 330, mid + 2); g.fillStyle = '#fff'; g.fillText('-', 540, mid); g.fillStyle = SHADOW.kal; g.fillText('1  PARCHHAI', 760, mid + 2); g.restore();
  paper(g, 0.08);
} });

// v_night: the Night Ink look in 9:16 (frame taken just after "OUT!", while the shadow grows)
import { nightKal, L916 } from '/projects/mkm/scenes/lib/night.js';
registerShot('v_night', { draw(g) { nightKal(g, 5.8, L916); } });
