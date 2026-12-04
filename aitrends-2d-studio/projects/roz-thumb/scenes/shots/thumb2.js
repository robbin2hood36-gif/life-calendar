// thumbnail v2 (warm "just start" layout): golden window light on the wall, he leans in and circles the next day on the
// calendar with a red marker, teeth clenched, while the Doubt grips his shoulder and pulls him back. Big two-line title on the right.
import { E, registerShot, alpha, glow, lerp, rng } from '/engine/core.js';
import { LINE, tube, shape, stroke, ell, person, doubt } from '../lib/toon.js';
import { calendar } from '../lib/sets.js';
import { darkness, lightPool, texture, windowLight, castShadow } from '../lib/cine.js';
import { partial } from '../lib/common.js';

function title(g, l1, l2, x, y) {   // chunky rounded title, right-aligned: white line + yellow line
  const line = (s, yy, size, fill) => { g.save(); g.font = `700 ${size}px Fredoka`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.fillStyle = alpha('#1a0d08', 0.55); g.fillText(s, x + 10, yy + 12);   // drop shadow
    g.strokeStyle = '#1a0d08'; g.lineWidth = size * 0.16; g.strokeText(s, x, yy); g.fillStyle = fill; g.fillText(s, x, yy); g.restore(); };
  line(l1, y, 205, '#fffaf0'); line(l2, y + 200, l2.length > 5 ? 178 : 230, '#ffd23f');
}

function scene(g, t, l1, l2) {
  const W = 1920, H = 1080;
  // warm wall, darker toward the left (where the Doubt is) and the floor
  const bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, '#5a2e22'); bg.addColorStop(0.45, '#b46a45'); bg.addColorStop(1, '#c98257'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  texture(g, 0, 0, W, H, 0.35);
  g.fillStyle = '#4a2a1e'; g.fillRect(0, 1000, W, 80); stroke(g, [[0, 1000], [W, 1000]], alpha('#2a160f', 0.6), 6, { t });
  // golden window light falling across the wall from the right
  windowLight(g, [700, 80], [1250, 20], [760, 760], t, { a: 0.55, color: '#ffd9a0', mode: 'screen', rain: false, id: 'thumbA' });
  windowLight(g, [1260, 10], [1800, -40], [1310, 700], t, { a: 0.45, color: '#ffd9a0', mode: 'screen', rain: false, id: 'thumbB' });
  // hero pose first on a scratch canvas to find his hand, then hang the calendar so the marker lands on DAY 10
  const P = { x: 430, y: 1230, s: 2.0, t, expr: 'grit', legs: 'none', lean: 0.14, turn: 0.95, look: [1, -0.1], tilt: -0.06, arms: { l: [0.3, 1.0], r: [1.9, 0.22], lh: 'fist', rh: 'grip' } };
  const scratch = new OffscreenCanvas(8, 8).getContext('2d'); const info = person(scratch, P), [hx, hy] = info.handsW[1], ha = info.handAng[1];
  const fc = [hx + Math.cos(ha) * 50, hy + Math.sin(ha) * 50], ma = ha - 1.15, md = [Math.cos(ma), Math.sin(ma)];   // fist centre; the marker goes through it, tip up and forward
  const mk = [fc[0] + md[0] * 120, fc[1] + md[1] * 120];   // marker tip
  const cw = 420, chh = 560, cell = (cw - 20) / 7, rowH = (chh * 0.78 - 14) / 4, aEnd = -2.2 + 0.93 * 6.0, ox0 = mk[0] - Math.cos(aEnd) * cell * 0.62, oy0 = mk[1] - Math.sin(aEnd) * rowH * 0.56,   // the circle's last drawn point sits under the tip
    cx = ox0 - (10 + 2 * cell + cell * 0.5), cy = oy0 - (chh * 0.22 + 4 + rowH * 1.5);
  castShadow(g, (x) => { x.fillStyle = '#000'; x.fillRect(cx, cy, cw, chh); }, { dx: -22, dy: 26, a: 0.35, res: 0.15 });
  calendar(g, cx, cy, cw, chh, t, { ticks: 9, total: 28 });
  { const ox = cx + 10 + 2 * cell + cell / 2, oy = cy + chh * 0.22 + 4 + rowH * 1.5, pts = []; for (let i = 0; i <= 40; i++) { const a = -2.2 + i / 40 * 6.0; pts.push([ox + Math.cos(a) * cell * 0.62, oy + Math.sin(a) * rowH * 0.56]); }
    partial(g, pts, 0.93, '#d93a30', 9, { t }); }
  // his shadow on the wall (light from the window, right) + the Doubt's shadow
  castShadow(g, (x) => person(x, P), { anchor: [430, 1000], dx: -120, dy: -10, sx: 1.05, a: 0.3, res: 0.25 });
  // the Doubt: dense, crouched behind him on the left, leaning in
  g.save(); g.translate(70, 1260); g.rotate(0.17); g.translate(-70, -1260);
  doubt(g, 70, 1260, 610, t, { moodE: 'smug', alpha: 1, density: 1.7, aura: 1.0, look: [0.8, 0.1] });
  g.restore();
  lightPool(g, 250, 230, 280, '#ffb43a', 0.2);   // eye glow spill
  // red marker gripped in his fist: drawn first, the fist closes over its middle; cap end pokes out below
  tube(g, [[fc[0] - md[0] * 48, fc[1] - md[1] * 48], [mk[0] - md[0] * 18, mk[1] - md[1] * 18]], 28, '#d93a30', { t, seed: 77, lw: 4, amp: 0.3 });
  tube(g, [[fc[0] - md[0] * 52, fc[1] - md[1] * 52], [fc[0] - md[0] * 40, fc[1] - md[1] * 40]], 30, '#8f1f1a', { t, seed: 79, lw: 4, amp: 0.2 });
  tube(g, [[mk[0] - md[0] * 20, mk[1] - md[1] * 20], mk], 13, '#f4efe6', { t, seed: 78, lw: 3, amp: 0.2 }); ell(g, mk[0], mk[1], 6, 6, '#d93a30', { t, line: null });
  // the hero
  person(g, P);
  // its scribble arm hooks over his near shoulder and pulls
  { const S = [270, 520], Hd = [415, 585], M = [390, 430], r = rng(31); g.save(); g.lineCap = 'round';
    g.strokeStyle = alpha('#1b1620', 0.95); g.lineWidth = 46; g.beginPath(); g.moveTo(...S); g.quadraticCurveTo(...M, ...Hd); g.stroke();
    for (let i = 0; i < 8; i++) { const j = () => (r() - 0.5) * 18; g.strokeStyle = alpha('#000', 0.45); g.lineWidth = 4; g.beginPath(); g.moveTo(S[0] + j(), S[1] + j()); g.quadraticCurveTo(M[0] + j(), M[1] + j(), Hd[0] + j(), Hd[1] + j()); g.stroke(); }
    g.strokeStyle = alpha('#14101a', 0.97); g.lineWidth = 17;
    for (let f = -2; f <= 2; f++) { const a = 0.9 + f * 0.3, L = (Math.abs(f) === 2 ? 90 : 130); g.beginPath(); g.moveTo(...Hd); g.quadraticCurveTo(Hd[0] + Math.cos(a) * L * 0.7, Hd[1] + Math.sin(a) * L * 0.5, Hd[0] + Math.cos(a + 0.6) * L, Hd[1] + Math.sin(a + 0.6) * L); g.stroke(); }
    g.restore(); }
  // vignette: darker on the left, light on the face and the calendar
  darkness(g, '#2a120c', 0.42, [{ x: hx - 260, y: 480, r: 720, k: 0.9 }, { x: 1500, y: 350, r: 900, k: 0.9 }]);
  glow(g, 252, 228, 190, '#ffc23a', 0.32);   // the eyes stay hot after the grade
  title(g, l1, l2, 1875, 500);
}
registerShot('thumb2a', { draw(g, t) { scene(g, 0.3, 'JUST', 'SHOW UP'); } });
registerShot('thumb2b', { draw(g, t) { scene(g, 0.3, 'JUST', 'SHOW'); } });
