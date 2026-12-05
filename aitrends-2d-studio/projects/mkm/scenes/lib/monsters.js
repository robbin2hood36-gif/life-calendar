// scenes/lib/monsters.js — the "Mann Ke Monster" cast: one monster per problem young Indians fight every day.
// Every function draws at (x, y) = the point on the floor under the character; R = size (R 100 ≈ 260-300 units tall).
// The monsters share the toon look: flat fills, soft wobbly dark-brown outline that boils at 8 fps.
import { rng, clamp, lerp, alpha, shade, glow, FONTS } from '/engine/core.js';
import { LINE, shape, ell, ellPts, box, tube, stroke, hand, boil } from './toon.js';
import { MON } from '../cast.js';

const eyeWhite = '#fffaf0';
function eye(g, x, y, rx, ry, o = {}) {   // white eye, pupil, sparkle; o.look [-1..1], o.lid 0..1 (from the top), o.lidCol
  const { look = [0, 0], lid = 0, lidCol = '#999', pr = Math.min(rx, ry) * 0.42, t = 0 } = o;
  ell(g, x, y, rx, ry, eyeWhite, { t, lw: 4, amp: 0.5 });
  g.save(); g.beginPath(); g.ellipse(x, y, rx - 1, ry - 1, 0, 0, 7); g.clip();
  ell(g, x + look[0] * rx * 0.38, y + look[1] * ry * 0.3 + lid * ry * 0.35, pr, pr, LINE, { line: null, amp: 0.3, t });
  ell(g, x + look[0] * rx * 0.38 + pr * 0.35, y + look[1] * ry * 0.3 + lid * ry * 0.35 - pr * 0.4, pr * 0.32, pr * 0.32, '#fff', { line: null, amp: 0, n: 8 });
  if (lid > 0) { g.fillStyle = lidCol; g.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); }
  g.restore();
  if (lid > 0) stroke(g, [[x - rx, y - ry + ry * 2 * lid], [x, y - ry + ry * 2 * lid + 2], [x + rx, y - ry + ry * 2 * lid]], LINE, 4, { t, amp: 0.4 });
}
function mitt(g, x, y, r, fill, t, seed = 1) { ell(g, x, y, r, r * 0.9, fill, { t, seed, lw: 4 }); }

// ---------------- KAL: procrastination. A soft lavender pear-blob, sleepy lids, an alarm clock for a hat (stuck on "KAL"). Gets fatter on every "kal se". ----------------
// o: expr 'sleepy' | 'smug' | 'yawn' | 'shock' | 'squeak', hold 'page' | 'clock' | null, hat (bool), fat (0..1 extra width), zzz (bool), look
export function kal(g, x, y, R, t, o = {}) {
  const C = MON.kal, { expr = 'sleepy', hold = 'page', hat = true, fat = 0, zzz = true, look = [0.2, 0.1] } = o, k = R / 100;
  const br = Math.sin(t * 1.7) * 0.025;
  g.save(); g.translate(x, y); g.scale(k * (1 + br + fat * 0.35), k * (1 - br));
  ell(g, -46, -8, 30, 15, C.shade, { t, seed: 2 }); ell(g, 46, -8, 30, 15, C.shade, { t, seed: 3 });
  const body = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, sy = Math.sin(a); body.push([Math.cos(a) * (96 + 22 * sy), -104 + Math.max(-0.97, Math.min(0.86, sy)) * 102]); }
  // arms behind the body
  const armL = [[-96, -96], [-128, -70], [-132, -44]];
  tube(g, armL, 30, C.body, { t, seed: 5 }); mitt(g, -132, -40, 17, C.body, t, 6);
  shape(g, body, { fill: C.body, t, seed: 7, lw: 5, amp: 1.4 });
  ell(g, 0, -62, 66, 46, C.belly, { line: null, t, seed: 8, amp: 1 });
  stroke(g, [[-40, -52], [-30, -44]], alpha(C.shade, 0.8), 4, { t }); stroke(g, [[28, -40], [40, -48]], alpha(C.shade, 0.8), 4, { t });
  // face
  g.save(); g.globalAlpha *= 0.5; ell(g, -56, -112, 14, 8, C.cheek, { line: null, t }); ell(g, 56, -112, 14, 8, C.cheek, { line: null, t }); g.restore();
  const lid = { sleepy: 0.55, smug: 0.42, yawn: 0.7, shock: 0, squeak: 0.05 }[expr] ?? 0.5, ery = expr === 'shock' ? 24 : 19;
  for (const sx of [-1, 1]) { eye(g, sx * 32, -140, 19, ery, { look, lid, lidCol: C.shade, t }); stroke(g, [[sx * 32 - 14, -116], [sx * 32, -112], [sx * 32 + 14, -116]], alpha(C.shade, 0.9), 3, { t }); }   // + eye bags
  if (expr === 'yawn' || expr === 'shock' || expr === 'squeak') { const h = expr === 'yawn' ? 26 : expr === 'shock' ? 18 : 10; ell(g, 0, -92, expr === 'squeak' ? 9 : 22, h, '#5a2a3a', { t, lw: 4 }); if (expr === 'yawn') ell(g, 0, -80, 12, 7, '#f08aa0', { line: null, t }); }
  else { stroke(g, expr === 'smug' ? [[-24, -98], [0, -90], [30, -104]] : [[-22, -98], [0, -89], [22, -98]], LINE, 4.5, { t }); shape(g, [[6, -91], [16, -94], [14, -84], [8, -84]], { fill: '#fff', lw: 2.5, t, amp: 0.3 }); }   // lazy smile + one tooth
  // right arm: holds a torn "AAJ" calendar page or the alarm clock
  if (hold === 'page') {
    tube(g, [[94, -104], [126, -128], [140, -152]], 30, C.body, { t, seed: 9 });
    g.save(); g.translate(168, -186); g.rotate(0.18);
    shape(g, [[-44, -46], [44, -46], [44, 30], [30, 40], [18, 28], [4, 42], [-10, 30], [-24, 44], [-44, 32]], { fill: '#fffaf0', t, seed: 10, lw: 3.5 });
    box(g, -44, -46, 88, 22, '#e2574c', { r: 3, t, seed: 11, lw: 3 }); hand(g, 'AAJ', 0, 6, { size: 30, color: LINE });
    g.restore(); mitt(g, 140, -158, 17, C.body, t, 12);
  } else if (hold === 'clock') {
    tube(g, [[94, -104], [130, -110], [150, -128]], 30, C.body, { t, seed: 9 }); clockObj(g, 182, -150, 34, t, { ring: o.ring ?? 1, rot: 0.2 }); mitt(g, 152, -132, 17, C.body, t, 12);
  } else { tube(g, [[96, -96], [126, -70], [130, -44]], 30, C.body, { t, seed: 9 }); mitt(g, 130, -40, 17, C.body, t, 12); }
  if (hat) clockObj(g, -18, -222, 36, t, { rot: -0.22, ring: o.ring || 0 });
  g.restore();
  if (zzz) { for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.85; hand(g, 'z', x + (70 + ph * 60 + i * 6) * k, y - (250 + ph * 90) * k, { size: (26 + i * 10) * k, color: C.shade }); g.restore(); } }
}
// alarm clock prop (also Kal's hat): two bells, red rim, hands frozen on "KAL"
export function clockObj(g, x, y, r, t, o = {}) {
  const j = o.ring ? Math.sin(t * 60) * 3 * o.ring : 0; g.save(); g.translate(x + j, y); g.rotate(o.rot || 0);
  tube(g, [[-r * 0.55, r * 0.8], [-r * 0.75, r * 1.15]], r * 0.14, LINE, { t, lw: 0 }); tube(g, [[r * 0.55, r * 0.8], [r * 0.75, r * 1.15]], r * 0.14, LINE, { t, lw: 0 });
  ell(g, -r * 0.62, -r * 0.88, r * 0.36, r * 0.3, '#f2c14b', { t, seed: 31, lw: 3.5, rot: -0.5 }); ell(g, r * 0.62, -r * 0.88, r * 0.36, r * 0.3, '#f2c14b', { t, seed: 32, lw: 3.5, rot: 0.5 });
  ell(g, 0, 0, r, r, '#e2574c', { t, seed: 33, lw: 4 }); ell(g, 0, 0, r * 0.78, r * 0.78, '#fffaf0', { t, seed: 34, lw: 3 });
  stroke(g, [[0, 0], [0, -r * 0.55]], LINE, 3.5, { t, amp: 0.3 }); stroke(g, [[0, 0], [r * 0.4, r * 0.1]], LINE, 3.5, { t, amp: 0.3 });
  hand(g, 'KAL', 0, r * 0.38, { size: r * 0.36, color: '#e2574c' });
  if (o.ring) for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) stroke(g, [[sx * (r * 1.25 + i * 12), -r * 0.6], [sx * (r * 1.4 + i * 12), -r * 0.2], [sx * (r * 1.25 + i * 12), r * 0.2]], alpha(LINE, 0.7), 3, { t, seed: i + sx });
  g.restore();
}

// ---------------- SCROLLU: phone addiction. A walking phone, hypnotic spiral eyes on a glowing screen, a "99+" badge, long thumbs. ----------------
// o: expr 'hypno' | 'grin' | 'shock', glowA, reach (bool: beckoning arm)
export function scrollu(g, x, y, R, t, o = {}) {
  const C = MON.scrollu, { expr = 'hypno', glowA = 0.45 } = o, k = R / 100, sw = Math.sin(t * 2.2) * 0.03;
  g.save(); g.translate(x, y); g.scale(k, k);
  if (glowA) glow(g, 0, -170, 230, C.glow, glowA);
  tube(g, [[-26, -66], [-30, -34], [-36, -6]], 18, C.body, { t, seed: 2 }); tube(g, [[26, -66], [30, -34], [36, -6]], 18, C.body, { t, seed: 3 });
  ell(g, -42, -6, 22, 11, C.shade, { t, seed: 4 }); ell(g, 42, -6, 22, 11, C.shade, { t, seed: 5 });
  g.save(); g.rotate(sw);
  // arms: one beckons ("aa jao"), one hangs with a big thumb
  tube(g, [[-70, -196], [-128, -214], [-150, -262]], 16, C.body, { t, seed: 6 }); thumbHand(g, -152, -272, -1, t);
  tube(g, [[70, -180], [112, -150], [124, -104]], 16, C.body, { t, seed: 7 }); thumbHand(g, 126, -96, 1, t, true);
  box(g, -74, -284, 148, 226, C.body, { r: 30, t, seed: 8, lw: 5 });
  const sg = g.createLinearGradient(0, -266, 0, -80); sg.addColorStop(0, C.scrA); sg.addColorStop(1, C.scrB);
  box(g, -60, -266, 120, 188, sg, { r: 18, t, seed: 9, lw: 3, line: alpha('#000', 0.35) });
  box(g, -16, -278, 32, 7, '#0b0d1c', { r: 4, line: null, t });
  // scrolling feed ghosts on the screen
  g.save(); g.globalAlpha *= 0.22; const off = (t * 60) % 60; for (let i = 0; i < 4; i++) box(g, -46, -250 + i * 60 - off + 40, 92, 40, '#fff', { r: 6, line: null, t, seed: 40 + i }); g.restore();
  // face on the screen
  for (const sx of [-1, 1]) {
    const cx = sx * 28, cy = -200;
    if (expr === 'shock') { ell(g, cx, cy, 16, 18, eyeWhite, { t, lw: 3.5 }); ell(g, cx, cy, 5, 5, LINE, { line: null, t }); }
    else { ell(g, cx, cy, 19, 19, eyeWhite, { t, lw: 3.5, seed: 20 + sx }); const pts = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 5 + t * 6 * sx, r = 1 + i / 36 * 15; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } stroke(g, pts, '#3b2a6a', 3.2, { t, amp: 0.2 }); }
  }
  if (expr === 'shock') ell(g, 0, -146, 14, 16, '#2a1a3a', { t, lw: 3 });
  else { shape(g, [[-36, -160], [36, -160], [26, -136], [0, -128], [-26, -136]], { fill: '#2a1a3a', t, seed: 22, lw: 3.5 }); ell(g, 10, -136, 12, 6, '#f07a9a', { line: null, t }); box(g, -22, -161, 44, 7, '#fff', { r: 2, line: null, t }); }
  // notification badge
  ell(g, 70, -282, 25, 22, '#ff3b5c', { t, seed: 24, lw: 4 }); g.save(); g.font = `800 17px "${FONTS.ui}"`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('99+', 70, -281); g.restore();
  g.restore();
  // floating likes
  for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI); heart(g, (i - 1) * 70 + Math.sin(t * 2 + i) * 10, -300 - ph * 90, 11 + i * 2, t); g.restore(); }
  g.restore();
}
function thumbHand(g, x, y, s, t, down) { ell(g, x, y, 16, 15, MON.scrollu.body, { t, lw: 4, seed: 50 + s }); tube(g, down ? [[x + s * 6, y - 4], [x + s * 16, y - 20]] : [[x + s * 4, y - 6], [x + s * 6, y - 30]], 13, MON.scrollu.body, { t, lw: 4, seed: 52 + s }); }
export function heart(g, x, y, r, t, col = '#ff3b5c') { shape(g, [[x, y + r], [x - r * 1.2, y - r * 0.1], [x - r * 0.9, y - r * 0.9], [x - r * 0.3, y - r * 0.9], [x, y - r * 0.4], [x + r * 0.3, y - r * 0.9], [x + r * 0.9, y - r * 0.9], [x + r * 1.2, y - r * 0.1]], { fill: col, lw: 3, t, amp: 0.4 }); }

// ---------------- ADHOORA: starts and quits. Only half of him is finished: the left half is a dashed pencil sketch with construction lines. ----------------
// o: expr 'excited' | 'bored', pct (the number on his progress board), sign (bool)
export function adhoora(g, x, y, R, t, o = {}) {
  const C = MON.adhoora, { expr = 'excited', pct = 12, sign = true } = o, k = R / 100, hop = Math.abs(Math.sin(t * 3.2)) * 6;
  g.save(); g.translate(x, y - hop * k); g.scale(k, k);
  const body = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, sy = Math.sin(a); body.push([Math.cos(a) * (84 - 8 * sy), -128 + sy * 112]); }
  const finished = (fn) => { g.save(); g.beginPath(); g.rect(0, -600, 600, 800); g.clip(); fn(); g.restore(); };
  const sketch = (fn) => { g.save(); g.beginPath(); g.rect(-600, -600, 600, 800); g.clip(); g.setLineDash([9, 8]); fn(); g.restore(); };
  const SK = { fill: alpha('#fffaf0', 0.55), line: C.sketch, lw: 3 };
  // legs
  finished(() => { tube(g, [[30, -24], [36, 0]], 20, C.shade, { t, seed: 2 }); ell(g, 44, -2, 24, 11, C.shade, { t, seed: 3 }); });
  sketch(() => { shape(g, [[-40, -24], [-22, -24], [-24, 0], [-64, 2], [-62, -12], [-40, -12]], { ...SK, t, seed: 4 }); });
  // right arm (finished) holds the progress board; left arm only sketched
  if (sign) finished(() => {
    tube(g, [[78, -140], [120, -150], [134, -186]], 22, C.body, { t, seed: 5 });
    g.save(); g.translate(150, -238); g.rotate(0.08); stroke(g, [[-8, 40], [-8, 90]], '#8a5a3c', 8, { t });
    box(g, -60, -40, 120, 80, '#fffaf0', { r: 6, t, seed: 6, lw: 3.5 }); box(g, -48, 6, 96, 18, alpha(LINE, 0.12), { r: 5, t, lw: 2.5 }); box(g, -48, 6, 96 * pct / 100, 18, '#6cc070', { r: 5, line: null, t });
    hand(g, `${pct}%`, 0, -16, { size: 34, color: '#e2574c' }); g.restore();
    ell(g, 134, -192, 15, 14, C.body, { t, seed: 7 });
  });
  sketch(() => { shape(g, [[-80, -150], [-130, -112], [-136, -100], [-122, -94], [-76, -124]], { ...SK, t, seed: 8 }); ell(g, -136, -96, 14, 13, null, { ...SK, t, seed: 9 }); });
  // body: coloured right half, sketched left half, a ragged pencil edge in between
  finished(() => { shape(g, body, { fill: C.body, t, seed: 10, lw: 5, amp: 1.3 }); ell(g, 30, -88, 36, 30, alpha('#fff', 0.18), { line: null, t }); });
  sketch(() => { shape(g, body, { ...SK, t, seed: 10, amp: 1.3 }); g.setLineDash([]);
    stroke(g, [[-84, -150], [0, -150]], alpha(C.sketch, 0.5), 2, { t }); stroke(g, [[-60, -230], [-60, -20]], alpha(C.sketch, 0.35), 2, { t });
    const r = rng(boil(t) + 5); g.strokeStyle = alpha(C.sketch, 0.35); g.lineWidth = 2; for (let i = 0; i < 14; i++) { const yy = -220 + i * 14; g.beginPath(); g.moveTo(-70 + r() * 10, yy); g.lineTo(-30 + r() * 10, yy + 22); g.stroke(); } });   // light hatching
  { const pts = []; for (let i = 0; i <= 16; i++) pts.push([(i % 2 ? 5 : -5), -236 + i * 14.6]); stroke(g, pts, alpha(C.sketch, 0.8), 2.5, { t, amp: 1 }); }
  // eyes: right one finished, left one a dashed guide circle
  finished(() => eye(g, 34, -160, 22, 26, { look: [-0.1, -0.2], lid: expr === 'bored' ? 0.5 : 0, lidCol: C.shade, t }));
  sketch(() => { ell(g, -34, -160, 22, 26, null, { ...SK, t, seed: 11 }); stroke(g, [[-44, -160], [-24, -160]], alpha(C.sketch, 0.6), 2, { t }); stroke(g, [[-34, -170], [-34, -150]], alpha(C.sketch, 0.6), 2, { t }); });
  finished(() => stroke(g, [[8, -192], [22, -202], [46, -198]], LINE, 5, { t }));
  sketch(() => stroke(g, [[-46, -198], [-22, -202], [-8, -192]], C.sketch, 3, { t }));
  // mouth: a big grin, the left half only outlined
  const mouth = expr === 'bored' ? [[-30, -104], [30, -104], [28, -98], [-28, -98]] : [[-38, -116], [38, -116], [26, -88], [0, -80], [-26, -88]];
  finished(() => shape(g, mouth, { fill: '#5a2a26', t, seed: 12, lw: 4 }));
  sketch(() => shape(g, mouth, { ...SK, fill: null, t, seed: 12 }));
  g.restore();
  // his pencil, dropped at his feet (he quit drawing himself too)
  g.save(); g.translate(x - 95 * k, y - 8 * k); g.rotate(-0.12); g.scale(k, k); box(g, -46, -7, 80, 14, '#f2c14b', { r: 3, t, lw: 3 }); shape(g, [[34, -7], [52, 0], [34, 7]], { fill: '#f1d9b5', t, lw: 3 }); ell(g, 50, 0, 3, 3, LINE, { line: null }); box(g, -54, -7, 10, 14, '#f08aa0', { r: 2, t, lw: 3 }); g.restore();
}

// ---------------- DHUNDH: no clarity / overthinking. A fog cloud stuck full of signposts that all point different ways; eyes look in two directions. ----------------
// o: signs [labels], expr 'lost' | 'calm', density (0..1)
export function dhundh(g, x, y, R, t, o = {}) {
  const C = MON.dhundh, { signs = ['UPSC', 'MBA', 'CODING', 'BUSINESS', 'GOVT JOB'], expr = 'lost' } = o, k = R / 100, fl = Math.sin(t * 1.3) * 6;
  g.save(); g.translate(x, y - 40 * k + fl * k); g.scale(k, k);
  const cy = -150;
  // a crossroads signpost growing out of its head: every board points a different way
  stroke(g, [[4, cy - 40], [0, cy - 150], [6, cy - 330]], '#6e4630', 12, { t, seed: 60 });
  signs.forEach((s, i) => { const d = i % 2 ? 1 : -1, py = cy - 310 + i * 38, wob = Math.sin(t * 2 + i) * 0.04 + d * (0.05 + (i % 3) * 0.04);
    g.save(); g.translate(4, py); g.rotate(wob); g.font = `700 24px "${FONTS.hand}"`; const w = g.measureText(s).width + 30;
    shape(g, [[-d * 10, -17], [d * (w - 6), -17], [d * (w + 12), 0], [d * (w - 6), 17], [-d * 10, 17]], { fill: ['#e9c98f', '#f3d9a4', '#dcb77a'][i % 3], t, seed: 70 + i, lw: 3.5 });
    hand(g, s, d * (w / 2 + 2), 1, { size: 24, color: LINE }); g.restore(); });
  // cloud: outlined puffs first, then the same puffs filled on top so only the outer scallops keep a line
  const P = [[-96, -6, 58], [-52, -62, 70], [18, -76, 74], [84, -40, 64], [108, 22, 50], [52, 52, 62], [-18, 56, 64], [-86, 44, 52], [0, -4, 92]];
  for (const [dx, dy, r] of P) ell(g, dx, cy + dy, r, r * 0.92, C.body, { t, seed: dx + 7, lw: 9, amp: 1.4 });
  for (const [dx, dy, r] of P) ell(g, dx, cy + dy, r - 4.5, r * 0.92 - 4.5, C.body, { line: null, t, seed: dx + 7, amp: 1.4 });
  for (const [dx, dy, r] of P.slice(0, 4)) { g.save(); g.globalAlpha *= 0.5; ell(g, dx - r * 0.2, cy + dy - r * 0.35, r * 0.45, r * 0.22, C.hi, { line: null, t }); g.restore(); }
  // wispy tail
  for (let i = 0; i < 3; i++) stroke(g, [[-40 + i * 40, cy + 100], [-50 + i * 44 + Math.sin(t * 2 + i) * 8, cy + 150], [-30 + i * 40, cy + 190]], alpha(C.shade, 0.7), 10 - i * 2, { t, seed: 80 + i });
  // face: worried brows, eyes looking two different ways, wavy mouth
  const calm = expr === 'calm';
  eye(g, -38, cy - 10, 24, 28, { look: calm ? [0, 0] : [-0.9, -0.2], t }); eye(g, 38, cy - 10, 24, 28, { look: calm ? [0, 0] : [0.9, 0.3], t });
  stroke(g, calm ? [[-56, -54 + cy], [-22, -52 + cy]] : [[-58, -46 + cy], [-22, -58 + cy]], LINE, 5, { t }); stroke(g, calm ? [[22, -52 + cy], [56, -54 + cy]] : [[22, -58 + cy], [58, -46 + cy]], LINE, 5, { t });
  stroke(g, calm ? [[-18, cy + 40], [0, cy + 48], [18, cy + 40]] : [[-26, cy + 44], [-13, cy + 36], [0, cy + 44], [13, cy + 36], [26, cy + 44]], LINE, 4.5, { t });
  g.restore();
  if (!calm) for (let i = 0; i < 3; i++) { const ph = (t * 0.4 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.8; hand(g, '?', x + (-150 + i * 140) * k, y - (300 + ph * 80 + i * 10) * k, { size: (40 + i * 8) * k, color: C.shade }); g.restore(); }
}

// ---------------- CHATORA: junk food and late nights (health). A walking jalebi with a greedy grin, holding a samosa. ----------------
// o: expr 'greedy' | 'shock', snack (bool)
export function chatora(g, x, y, R, t, o = {}) {
  const C = MON.chatora, { expr = 'greedy', snack = true } = o, k = R / 100, wig = Math.sin(t * 2.6) * 0.04;
  g.save(); g.translate(x, y); g.scale(k, k);
  tube(g, [[-30, -56], [-34, -28], [-40, -6]], 16, C.shade, { t, seed: 2 }); tube(g, [[30, -56], [34, -28], [40, -6]], 16, C.shade, { t, seed: 3 });
  ell(g, -46, -6, 20, 10, '#7a3e12', { t, seed: 4 }); ell(g, 46, -6, 20, 10, '#7a3e12', { t, seed: 5 });
  g.save(); g.translate(0, -150); g.rotate(wig);
  // arms: left beckons, right holds a samosa
  tube(g, [[-90, 10], [-132, -18], [-142, -60]], 18, C.shade, { t, seed: 6 }); ell(g, -142, -66, 15, 14, C.body, { t, seed: 7 });
  tube(g, [[92, 14], [128, 0], [146, -30]], 18, C.shade, { t, seed: 8 });
  if (snack) { g.save(); g.translate(168, -58); g.rotate(-0.3); shape(g, [[0, -46], [40, 30], [-40, 30]], { fill: '#e0a74f', t, seed: 9, lw: 4, amp: 1.2 }); for (let i = 0; i < 5; i++) stroke(g, [[-34 + i * 17, 30], [-30 + i * 17, 22]], '#9a6420', 3, { t }); ell(g, -6, 0, 8, 5, alpha('#fff', 0.35), { line: null, t }); g.restore(); }
  ell(g, 146, -36, 15, 14, C.body, { t, seed: 10 });
  // the jalebi coil
  const pts = []; for (let i = 0; i <= 140; i++) { const u = i / 140, a = -Math.PI / 2 + u * Math.PI * 2 * 2.15, r = 10 + u * 92 + Math.sin(a * 3 + 1) * 6; pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]); }
  ell(g, 0, 0, 100, 92, alpha(C.syrup, 0.25), { line: null, t });
  tube(g, pts, 24, C.body, { t, seed: 11, lw: 5, amp: 1.6 });
  stroke(g, pts.map(([px, py]) => [px - 2, py - 5]), alpha(C.hi, 0.8), 5, { t, seed: 12, amp: 1.4 });
  const r = rng(5); for (let i = 0; i < 9; i++) { const p = pts[Math.floor(r() * 140)]; ell(g, p[0] - 4, p[1] - 7, 3.5, 2.5, alpha('#fff', 0.8), { line: null, amp: 0 }); }
  // syrup drips
  for (const [dx, len] of [[-50, 26], [8, 38], [58, 22]]) { const ph = (t * 0.6 + dx) % 1; shape(g, [[dx - 7, 74], [dx + 7, 74], [dx + 5, 74 + len * (0.6 + ph * 0.4)], [dx, 82 + len * (0.6 + ph * 0.4)], [dx - 5, 74 + len * (0.6 + ph * 0.4)]], { fill: alpha(C.syrup, 0.9), line: alpha(C.shade, 0.8), lw: 2.5, t, amp: 0.4 }); }
  // face on the coil (a syrup-glazed centre so the features read)
  ell(g, 0, 6, 62, 58, C.body, { t, seed: 15, lw: 4.5 });
  if (expr === 'shock') { eye(g, -30, -12, 20, 24, { t }); eye(g, 30, -12, 20, 24, { t }); ell(g, 0, 40, 13, 16, '#5a2a26', { t, lw: 4 }); }
  else {
    for (const sx of [-1, 1]) { eye(g, sx * 30, -14, 22, 24, { look: [0.6, -0.2], pr: 11, t }); g.save(); g.globalCompositeOperation = 'source-over'; hand(g, '*', sx * 30 + 10, -24, { size: 22, color: '#fff' }); g.restore(); }
    stroke(g, [[-48, -46], [-16, -40]], LINE, 5, { t }); stroke(g, [[16, -40], [48, -46]], LINE, 5, { t });
    shape(g, [[-34, 22], [34, 22], [22, 46], [0, 52], [-22, 46]], { fill: '#5a2a26', t, seed: 13, lw: 4 }); shape(g, [[10, 36], [34, 30], [40, 48], [24, 54]], { fill: '#f07a8a', t, seed: 14, lw: 3 });
  }
  g.restore(); g.restore();
}

// ---------------- CHHOTU (Aadat): the habit sprout, Arjun's ally. Grows on every day he shows up, wilts when he skips. ----------------
// stage 0 seed · 1 sprout (Din 1) · 2 plant (Din 21) · 3 flowering (Din 100); o.label, o.wilt (0..1), o.expr 'happy' | 'sad'
export function chhotu(g, x, y, R, t, o = {}) {
  const C = MON.chhotu, { stage = 1, label = null, wilt = 0, expr = wilt > 0.4 ? 'sad' : 'happy' } = o, k = R / 100;
  g.save(); g.translate(x, y); g.scale(k, k);
  const H = [8, 70, 150, 215][stage], sway = Math.sin(t * 1.8) * 0.05 + wilt * 0.5;
  // stem + leaves
  if (stage > 0) {
    g.save(); g.translate(0, -104); g.rotate(sway);
    stroke(g, [[0, 0], [6, -H * 0.4], [-4, -H * 0.75], [0, -H]], LINE, 14, { t, seed: 2 }); stroke(g, [[0, 0], [6, -H * 0.4], [-4, -H * 0.75], [0, -H]], C.leaf, 8, { t, seed: 2 });
    const leaf = (lx, ly, a, s) => { g.save(); g.translate(lx, ly); g.rotate(a + wilt * 0.9 * Math.sign(a)); shape(g, [[0, 0], [s * 0.5, -s * 0.35], [s, 0], [s * 0.5, s * 0.3]], { fill: C.leaf, t, seed: lx + ly, lw: 3.5 }); stroke(g, [[4, 0], [s * 0.85, 0]], C.leafShade, 2.5, { t }); g.restore(); };
    const pairs = [[], [[-H, 0.6]], [[-H * 0.45, 0.35], [-H, 0.55]], [[-H * 0.3, 0.3], [-H * 0.62, 0.45], [-H * 0.92, 0.6]]][stage];
    for (const [ly, a] of pairs) { leaf(0, ly, -Math.PI + a, 58 + stage * 6); leaf(0, ly, -a, 58 + stage * 6); }
    if (stage === 3) { g.save(); g.translate(0, -H - 10); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 0.3; ell(g, Math.cos(a) * 20, Math.sin(a) * 20, 16, 11, C.flower, { t, seed: 90 + i, lw: 3, rot: a }); } ell(g, 0, 0, 13, 13, '#f28a3a', { t, lw: 3 }); g.restore(); }
    g.restore();
  }
  // pot with a face
  shape(g, [[-62, -84], [62, -84], [48, 0], [-48, 0]], { fill: C.pot, t, seed: 20, lw: 4.5 });
  box(g, -72, -112, 144, 32, C.potShade, { r: 8, t, seed: 21, lw: 4.5 });
  ell(g, 0, -112, 62, 8, '#5a3a24', { line: null, t });
  const ey = -56; for (const sx of [-1, 1]) { if (expr === 'sad') stroke(g, [[sx * 20 - 6, ey - 2], [sx * 20 + 6, ey + 2]], LINE, 4, { t }); else ell(g, sx * 20, ey, 5.5, 7, LINE, { line: null, t }); }
  g.save(); g.globalAlpha *= 0.5; ell(g, -34, ey + 14, 9, 5, '#ff9a8a', { line: null, t }); ell(g, 34, ey + 14, 9, 5, '#ff9a8a', { line: null, t }); g.restore();
  stroke(g, expr === 'sad' ? [[-9, ey + 22], [0, ey + 17], [9, ey + 22]] : [[-10, ey + 14], [0, ey + 21], [10, ey + 14]], LINE, 4, { t });
  if (label) hand(g, label, 0, -96, { size: 22, color: '#fff3dc' });
  g.restore();
}

// ---------------- LKK (Log Kya Kahenge): comparison and judgement, the boss. A lumpy wine-coloured blob covered in judging eyes and whispering mouths. ----------------
// o: point (bool: long arm pointing at the viewer), bubbles [strings], expr 'judge' | 'shock'
export function lkk(g, x, y, R, t, o = {}) {
  const C = MON.lkk, { point = true, bubbles = ['Sharma ji ka beta...', 'Abhi tak job nahi?'], expr = 'judge' } = o, k = R / 100, br = Math.sin(t * 1.5) * 0.02;
  g.save(); g.translate(x, y); g.scale(k * (1 + br), k * (1 - br));
  ell(g, -40, -8, 28, 13, C.shade, { t, seed: 2 }); ell(g, 40, -8, 28, 13, C.shade, { t, seed: 3 });
  // lumpy body: a tall blob with bumps (heads in a crowd)
  const body = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, sy = Math.sin(a), top = sy < 0 ? 1 : 0; const bump = top * Math.max(0, Math.cos(a * 5)) * 16; body.push([Math.cos(a) * (92 + 10 * sy + bump * 0.4), -130 + sy * (128 + bump)]); }
  tube(g, [[-86, -150], [-124, -120], [-130, -84]], 20, C.body, { t, seed: 4 }); ell(g, -130, -80, 14, 13, C.body, { t, seed: 5 });
  shape(g, body, { fill: C.body, t, seed: 6, lw: 5, amp: 1.4 });
  ell(g, -20, -200, 50, 26, alpha(C.hi, 0.4), { line: null, t });
  // eyes: many, half-lidded, all judging in the same direction
  const EY = [[-44, -196, 15], [10, -214, 19], [56, -186, 13], [-60, -140, 11], [30, -150, 16], [-14, -116, 12], [64, -112, 10]];
  for (const [ex, ey, r] of EY) eye(g, ex, ey, r, r * 1.08, { look: [0.5, 0.2], lid: expr === 'shock' ? 0 : 0.38, lidCol: C.shade, pr: r * 0.5, t });
  // whispering mouths
  for (const [mx, my, w] of [[-30, -70, 16], [36, -64, 12], [-62, -96, 9]]) { ell(g, mx, my, w, w * 0.55, '#3a1424', { t, lw: 3.5, seed: mx }); }
  // pointing arm
  if (point) { tube(g, [[84, -150], [128, -150], [160, -172]], 20, C.body, { t, seed: 7 }); g.save(); g.translate(168, -178); g.rotate(-0.5); ell(g, 0, 0, 14, 12, C.body, { t, seed: 8 }); tube(g, [[8, -2], [36, -4]], 9, C.body, { t, seed: 9, lw: 3.5 }); g.restore(); }
  g.restore();
  // whisper bubbles
  bubbles.forEach((s, i) => { const bx = x + (bubbles.length === 1 ? 10 : i ? 120 : -150) * k, by = y - (300 + i * 40 + Math.sin(t * 2 + i) * 6) * k; g.save(); g.font = `700 ${22 * k}px "${FONTS.hand}"`; const w = g.measureText(s).width + 30 * k; g.restore();
    box(g, bx - w / 2, by - 22 * k, w, 44 * k, '#fffaf0', { r: 20 * k, t, lw: 3, seed: 90 + i }); shape(g, [[bx - 10 * k, by + 20 * k], [bx + 8 * k, by + 20 * k], [bx + (i ? -14 : 16) * k, by + 40 * k]], { fill: '#fffaf0', lw: 3, t, seed: 95 + i }); g.fillStyle = '#fffaf0'; g.fillRect(bx - 12 * k, by + 14 * k, 22 * k, 8 * k);
    hand(g, s, bx, by, { size: 22 * k, color: '#74304c' }); });
}
