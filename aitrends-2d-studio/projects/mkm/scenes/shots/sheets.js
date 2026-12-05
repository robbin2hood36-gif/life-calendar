// Character sheets for the "Mann Ke Monster" series: the villains, the heroes (with Chhotu's growth), Arjun's expressions, and the Ep 1 thumbnail.
import { E, registerShot, alpha, glow, FONTS } from '/engine/core.js';
import { LINE, shape, ell, box, stroke, hand, paper, person, bust, doubt } from '../lib/toon.js';
import { texture, darkness, lightPool } from '../lib/cine.js';
import { kal, scrollu, adhoora, dhundh, chatora, chhotu, lkk, clockObj } from '../lib/monsters.js';
import { HERO, FRIEND, MON, SHADOW } from '../cast.js';
import { pKal, pScrollu, pAdhoora, pDhundh, pChatora, pLkk } from '../lib/parchhai.js';

const T = 0.3;
function title(g, str, sub, x = 70, y = 86) {
  g.save(); g.font = `700 78px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.strokeStyle = '#2a1d18'; g.lineWidth = 12; g.strokeText(str, x, y); g.fillStyle = '#ffd23f'; g.fillText(str, x, y); g.restore();
  if (sub) hand(g, sub, x + 4, y + 40, { size: 32, color: '#5a463c', align: 'left' });
}
function paperBg(g, top = '#f6ecdb', bot = '#ecdcc2') {
  const bg = g.createLinearGradient(0, 0, 0, E.H); bg.addColorStop(0, top); bg.addColorStop(1, bot); g.fillStyle = bg; g.fillRect(0, 0, E.W, E.H);
  texture(g, 0, 0, E.W, E.H, 0.25);
  g.strokeStyle = alpha('#b9cbe3', 0.35); g.lineWidth = 1.5; for (let x = 0; x < E.W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); } for (let y = 0; y < E.H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); }
}
function wrap(g, str, maxW, size, weight = 700) { g.save(); g.font = `${weight} ${size}px "${FONTS.hand}"`; const out = []; let ln = ''; for (const w of str.split(' ')) { const tst = ln ? ln + ' ' + w : w; if (g.measureText(tst).width > maxW && ln) { out.push(ln); ln = w; } else ln = tst; } if (ln) out.push(ln); g.restore(); return out; }
function para(g, str, x, y, maxW, size, color = LINE, weight = 700) { const L = wrap(g, str, maxW, size, weight); L.forEach((l, i) => hand(g, l, x, y + i * size * 1.12, { size, color, align: 'left', weight })); return y + L.length * size * 1.12; }

// a card: coloured name tab, character on the left, notes on the right
function card(g, x, y, w, h, c, draw) {
  box(g, x + 8, y + 10, w, h, 'rgba(60,40,30,.16)', { line: null, r: 22, t: T });
  box(g, x, y, w, h, '#fffaf0', { r: 22, t: T, seed: x + y, lw: 4 });
  g.save(); g.beginPath(); g.rect(x + 4, y + 4, w * 0.52, h - 8); g.clip(); const bg = g.createRadialGradient(x + w * 0.26, y + h * 0.62, 10, x + w * 0.26, y + h * 0.62, h * 0.6); bg.addColorStop(0, alpha(c.glow || c.col, 0.3)); bg.addColorStop(1, alpha(c.glow || c.col, 0.04)); g.fillStyle = bg; g.fillRect(x, y, w, h); g.restore();
  g.save(); g.beginPath(); g.rect(x + 4, y + 4, w * 0.52, h - 8); g.clip(); draw(x + w * 0.265, y + h - 30); g.restore();
  stroke(g, [[x + w * 0.52, y + 20], [x + w * 0.52, y + h - 20]], alpha(LINE, 0.15), 3, { t: T });
  const tx = x + w * 0.52 + 16, tw = w * 0.48 - 30;
  g.save(); g.font = `700 40px Fredoka`; const nw = g.measureText(c.name).width; g.restore();
  box(g, tx - 6, y + 22, nw + 30, 56, c.col, { r: 12, t: T, lw: 3.5, seed: x }); g.save(); g.font = `700 40px Fredoka`; g.fillStyle = c.ink || '#fffaf0'; g.textBaseline = 'middle'; g.fillText(c.name, tx + 9, y + 51); g.restore();
  let yy = y + 108; hand(g, 'PROBLEM', tx, yy, { size: 20, color: alpha(LINE, 0.55), align: 'left' }); yy = para(g, c.problem, tx, yy + 27, tw, 25, LINE);
  hand(g, 'BOLTA HAI', tx, yy + 12, { size: 20, color: alpha(LINE, 0.55), align: 'left' }); yy = para(g, `"${c.line}"`, tx, yy + 40, tw, 28, '#c2412f');
  hand(g, 'POWER', tx, yy + 12, { size: 20, color: alpha(LINE, 0.55), align: 'left' }); para(g, c.power, tx, yy + 40, tw, 23, '#5a463c', 400);
}

registerShot('sheet_monsters', { draw(g) {
  paperBg(g); title(g, 'MANN KE MONSTER', 'Villains: Arjun ki apni parchhai. Har problem mein ek alag roop, alag aankhon ki chamak.');
  const W = 590, H = 440, X0 = 45, Y0 = 170, GX = 18, GY = 22;
  const C = [
    { name: 'KAL', col: SHADOW.tab.kal, glow: SHADOW.kal, problem: 'Procrastination. Consistency nahi.', line: 'Kal se pakka...', power: 'Har "kal" pe aur bhaari, aur zameen pe phailta jata hai.', draw: (cx, fy) => pKal(g, cx + 6, fy - 6, 0.6, T) },
    { name: 'SCROLLU', col: SHADOW.tab.scrollu, glow: SHADOW.scrollu, problem: 'Phone ki lat. Doom-scrolling.', line: 'Bas ek aur reel.', power: '3 ghante ko 3 minute jaisa bana deta hai.', draw: (cx, fy) => pScrollu(g, cx, fy, 0.62, T) },
    { name: 'ADHOORA', col: SHADOW.tab.adhoora, glow: SHADOW.adhoora, problem: 'Shuru karna, beech mein chhod dena.', line: 'Chhod na, kuch naya karte hain!', power: 'Khud bhi aadhi bani hai. Har kaam 12% pe atka deti hai.', draw: (cx, fy) => pAdhoora(g, cx - 22, fy, 0.6, T) },
    { name: 'DHUNDH', col: SHADOW.tab.dhundh, glow: SHADOW.dhundh, problem: 'Clarity nahi. Overthinking. Kya karun?', line: 'Pehle sab soch lo... phir dekhenge.', power: 'Aage ka rasta dhundh mein chhupa deta hai.', draw: (cx, fy) => pDhundh(g, cx, fy + 10, 0.55, T) },
    { name: 'CHATORA', col: SHADOW.tab.chatora, glow: SHADOW.chatora, problem: 'Health: junk food, late night, no exercise.', line: 'Ek aur kha le... diet kal se.', power: 'Energy aur neend dono kha jata hai.', draw: (cx, fy) => pChatora(g, cx, fy, 0.58, T) },
    { name: 'LKK', col: SHADOW.tab.lkk, glow: SHADOW.lkk, problem: '(Log Kya Kahenge) Comparison, job ka pressure.', line: 'Log kya kahenge?', power: 'BOSS. Baaki sab monsters ko taakat yahi deta hai.', draw: (cx, fy) => pLkk(g, cx + 14, fy, 0.5, T) },
  ];
  C.forEach((c, i) => card(g, X0 + (i % 3) * (W + GX), Y0 + Math.floor(i / 3) * (H + GY), W, H, c, c.draw));
  paper(g, 0.1);
} });

registerShot('sheet_heroes', { draw(g) {
  paperBg(g, '#f3f1e6', '#e3e6d6'); title(g, 'MANN KE MONSTER', 'Heroes: Arjun, uska dost Rohan, aur Chhotu (Aadat)');
  // Arjun
  const floor = 1010; ell(g, 270, floor, 160, 22, alpha('#3b2a24', 0.15), { line: null, t: T });
  person(g, { x: 270, y: floor, s: 1.3, t: T, expr: 'determined', who: HERO, arms: { l: [0.22, 0.25], r: [0.22, 0.25], lh: 'relax', rh: 'fist' }, look: [0.3, 0], still: true });
  note(g, 500, 190, 560, 'ARJUN, 21', HERO.topColor, ['Har Indian youth: college, job hunt, ghar ka pressure.', 'Signature: mustard hoodie (frame mein sirf yahi bright colour).', 'Bolta kam hai. Feelings chehre aur body se dikhti hain.']);
  // Rohan
  ell(g, 650, floor, 110, 18, alpha('#3b2a24', 0.15), { line: null, t: T });
  person(g, { x: 650, y: floor, s: 0.86, t: T, expr: 'smile', who: FRIEND, arms: { l: [0.2, 0.3], r: [0.3, 0.4], lh: 'relax', rh: 'thumb' }, look: [-0.4, 0], still: true });
  note(g, 800, 560, 290, 'ROHAN', FRIEND.hat, ['Dost jo seedhi baat bolta hai.', 'Episode ka "trick" usi se aata hai.']);
  // Chhotu growth strip
  box(g, 1130, 190, 750, 560, '#fffaf0', { r: 22, t: T, lw: 4 });
  g.save(); g.font = '700 40px Fredoka'; const nw = g.measureText('CHHOTU (AADAT)').width; g.restore();
  box(g, 1160, 212, nw + 30, 56, MON.chhotu.leafShade, { r: 12, t: T, lw: 3.5 }); g.save(); g.font = '700 40px Fredoka'; g.fillStyle = '#fffaf0'; g.textBaseline = 'middle'; g.fillText('CHHOTU (AADAT)', 1175, 241); g.restore();
  para(g, 'Arjun ki aadat ka paudha. Jis din Arjun "show up" karta hai, Chhotu badhta hai. Skip kare toh murjha jata hai.', 1160, 310, 690, 28, LINE);
  const st = [[1260, 'DIN 1', 1], [1505, 'DIN 21', 2], [1750, 'DIN 100', 3]];
  st.forEach(([cx, l, s], i) => { chhotu(g, cx, 700, 86, T, { stage: s, label: l }); if (i < 2) { stroke(g, [[cx + 78, 640], [cx + 158, 640]], alpha(LINE, 0.6), 5, { t: T }); stroke(g, [[cx + 142, 626], [cx + 160, 640], [cx + 142, 654]], alpha(LINE, 0.6), 5, { t: T }); } });
  chhotu(g, 1260, 1000, 70, T, { stage: 1, wilt: 1, label: 'SKIP' });
  para(g, 'Skip = murjhaya Chhotu. Viewer usko bachana chahega.', 1340, 920, 520, 27, '#c2412f');
  paper(g, 0.1);
} });
function note(g, x, y, w, name, col, lines) {
  g.save(); g.font = '700 40px Fredoka'; const nw = g.measureText(name).width; g.restore();
  box(g, x, y, nw + 30, 56, col, { r: 12, t: T, lw: 3.5, seed: x + y }); g.save(); g.font = '700 40px Fredoka'; g.fillStyle = '#fffaf0'; g.lineJoin = 'round'; g.strokeStyle = alpha('#2a1d18', 0.5); g.lineWidth = 6; g.textBaseline = 'middle'; g.strokeText(name, x + 15, y + 29); g.fillText(name, x + 15, y + 29); g.restore();
  let yy = y + 92; for (const l of lines) { hand(g, '-', x, yy, { size: 28, align: 'left' }); yy = para(g, l, x + 22, yy, w - 22, 27, LINE) + 8; }
}

registerShot('sheet_arjun', { draw(g) {
  paperBg(g, '#f6ecdb', '#efdfc8'); title(g, 'ARJUN: EXPRESSIONS', 'Dialogue kam hai, toh chehra hi kahani bolta hai');
  const E8 = [['determined', 'JOSH'], ['sleepy', 'NEEND'], ['worried', 'TENSION'], ['sad', 'UDAAS'], ['big', 'KHUSHI'], ['grit', 'ZID'], ['surprised', 'SHOCK'], ['confident', 'SMART']];
  E8.forEach(([ex, lab], i) => { const cx = 260 + (i % 4) * 466, cy = 360 + Math.floor(i / 4) * 400;
    box(g, cx - 200, cy - 170, 400, 360, '#fffaf0', { r: 22, t: T, lw: 4, seed: i });
    g.save(); g.beginPath(); g.rect(cx - 196, cy - 166, 392, 352); g.clip(); bust(g, cx, cy + 10, 82, { expr: ex, t: T, who: HERO, still: true, look: [0, 0], arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); g.restore();
    box(g, cx - 80, cy + 150, 160, 48, HERO.topColor, { r: 12, t: T, lw: 3.5, seed: i + 9 }); hand(g, lab, cx, cy + 176, { size: 32, color: LINE }); });
  paper(g, 0.1);
} });

// thumbnail for the first long episode: Kal sits on Arjun's bed, the calendar is all "DIN 1"
registerShot('thumb_ep1', { draw(g) {
  const W = E.W, H = E.H, t = T;
  const bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, '#2d2350'); bg.addColorStop(0.55, '#5b3f86'); bg.addColorStop(1, '#8a5fa8'); g.fillStyle = bg; g.fillRect(0, 0, W, H); texture(g, 0, 0, W, H, 0.3);
  // bed
  box(g, 100, 700, 1120, 400, '#6a4a3a', { r: 18, t, lw: 5 });
  // Arjun squashed in bed: head on the pillow, Kal sits on his chest
  box(g, 120, 600, 300, 120, '#fffaf0', { r: 40, t, lw: 5, seed: 7 });
  g.save(); g.beginPath(); g.rect(0, 0, 1200, 740); g.clip(); g.translate(300, 596); g.rotate(-1.2); bust(g, 0, 0, 92, { expr: 'worried', t, who: HERO, still: true, look: [0.2, -0.9], arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); g.restore();
  box(g, 360, 600, 840, 200, '#4f7cc4', { r: 70, t, lw: 5, seed: 3 }); for (let i = 0; i < 5; i++) stroke(g, [[450 + i * 150, 615], [480 + i * 150, 780]], alpha('#2f5a9e', 0.7), 6, { t, seed: i });
  pKal(g, 860, 740, 1.05, t, { z: false });
  // calendar on the wall: every box says DIN 1
  g.save(); g.translate(1430, 120); g.rotate(0.05); box(g, 0, 0, 420, 520, '#fffaf0', { r: 8, t, lw: 5 }); box(g, 0, 0, 420, 90, '#e2574c', { r: 8, t, lw: 5 }); hand(g, 'GYM PLAN', 210, 46, { size: 50, color: '#fffaf0' });
  for (let i = 0; i < 12; i++) { const cx = 70 + (i % 3) * 140, cy = 150 + Math.floor(i / 3) * 95; hand(g, 'DIN 1', cx, cy, { size: 34, color: i === 11 ? '#c2412f' : alpha(LINE, 0.75), rot: (i % 2 ? 0.06 : -0.05) }); if (i < 11) stroke(g, [[cx - 50, cy + 12], [cx + 50, cy - 12]], '#c2412f', 5, { t, seed: i }); }
  g.restore();
  darkness(g, '#140c24', 0.35, [{ x: 760, y: 420, r: 620, k: 0.9 }, { x: 1640, y: 380, r: 500, k: 0.9 }]);
  // title
  g.save(); g.font = '700 150px Fredoka'; g.textAlign = 'right'; g.lineJoin = 'round'; g.fillStyle = alpha('#140c24', 0.6); g.font = '700 120px Fredoka'; g.fillText('47vi BAAR', 1880, 1000); g.strokeStyle = '#140c24'; g.lineWidth = 24; g.strokeText('47vi BAAR', 1870, 990); g.fillStyle = '#ffd23f'; g.fillText('47vi BAAR', 1870, 990);
  g.font = '700 150px Fredoka'; g.strokeText('DIN 1', 1870, 850); g.fillStyle = '#fffaf0'; g.fillText('DIN 1', 1870, 850); g.restore();
  paper(g, 0.08);
} });

// style frame: the series' signature device, a cricket-broadcast scoreboard over Arjun's life. Kal "bowls" the snooze; Arjun is OUT.
registerShot('frame_cricket', { draw(g) {
  const W = E.W, H = E.H, t = T;
  // dawn bedroom
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f1c9a0'); bg.addColorStop(1, '#d59a74'); g.fillStyle = bg; g.fillRect(0, 0, W, H); texture(g, 0, 0, W, H, 0.3);
  box(g, 1180, 120, 380, 330, '#fdf0d8', { r: 10, t, lw: 6 }); const sk = g.createLinearGradient(0, 130, 0, 440); sk.addColorStop(0, '#ffb36b'); sk.addColorStop(1, '#ffe2a8'); box(g, 1196, 136, 348, 298, sk, { r: 6, t, lw: 3 });
  ell(g, 1370, 400, 70, 70, '#fff3c2', { line: null, t }); stroke(g, [[1370, 136], [1370, 434]], '#fdf0d8', 12, { t }); stroke(g, [[1196, 285], [1544, 285]], '#fdf0d8', 12, { t });
  g.fillStyle = '#b07a58'; g.fillRect(0, 900, W, 180);
  // gym bag gathering dust by the door
  box(g, 1640, 760, 220, 140, '#3f6fb5', { r: 30, t, lw: 5 }); stroke(g, [[1680, 770], [1720, 700], [1780, 700], [1820, 770]], LINE, 8, { t }); hand(g, 'GYM', 1750, 836, { size: 40, color: '#fffaf0' });
  for (let i = 0; i < 4; i++) stroke(g, [[1650 + i * 50, 748], [1665 + i * 50, 742]], alpha('#fff', 0.6), 3, { t, seed: i });
  // bed + Arjun asleep
  box(g, 120, 640, 1000, 300, '#7a5340', { r: 18, t, lw: 5 }); box(g, 140, 560, 280, 120, '#fffaf0', { r: 40, t, lw: 5, seed: 7 });
  g.save(); g.beginPath(); g.rect(0, 0, 1200, 700); g.clip(); g.translate(290, 560); g.rotate(-1.25); bust(g, 0, 0, 64, { expr: 'sleepy', t, who: HERO, still: true, arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); g.restore();
  box(g, 330, 560, 780, 200, '#e2574c', { r: 70, t, lw: 5, seed: 4 }); for (let i = 0; i < 5; i++) stroke(g, [[420 + i * 140, 575], [450 + i * 140, 740]], alpha('#b83a30', 0.8), 6, { t, seed: i });
  // Kal on the bedside, ringing clock squeezed in its paw
  pKal(g, 1000, 650, 0.74, t, { ring: 1 });
  // big OUT! stamp
  g.save(); g.translate(640, 300); g.rotate(-0.12); g.font = '700 190px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = '#2a1d18'; g.lineWidth = 30; g.strokeText('OUT!', 0, 0); g.fillStyle = '#ff4b3a'; g.fillText('OUT!', 0, 0); g.restore();
  hand(g, 'b KAL  "kal se pakka"', 640, 420, { size: 52, color: '#fffaf0', stroke: 10, strokeColor: '#2a1d18', rot: -0.12 });
  // broadcast scoreboard
  const by = 952; box(g, 60, by, 1800, 96, '#14233f', { r: 14, t, lw: 0, line: null }); box(g, 60, by, 300, 96, '#f2b33d', { r: 14, t, line: null });
  g.save(); g.textBaseline = 'middle'; g.font = '700 46px Fredoka'; g.fillStyle = '#14233f'; g.fillText('ARJUN', 92, by + 50);
  g.font = '800 54px Nunito'; g.fillStyle = '#fff'; g.fillText('0/1', 392, by + 50); g.font = '800 32px Nunito'; g.fillStyle = '#9fb3d6'; g.fillText('(0.1 ov)', 500, by + 52);
  g.fillStyle = '#ff4b3a'; g.fillRect(660, by + 18, 4, 62);
  g.font = '800 32px Nunito'; g.fillStyle = '#fff'; g.fillText('BOWLER', 690, by + 50); g.fillStyle = SHADOW.kal; g.font = '700 40px Fredoka'; g.fillText('KAL  1-0', 855, by + 50);
  g.fillStyle = '#ff4b3a'; g.fillRect(1090, by + 18, 4, 62);
  g.font = '800 30px Nunito'; g.fillStyle = '#9fb3d6'; g.fillText('TARGET:', 1120, by + 50); g.fillStyle = '#fff'; g.font = '700 38px Fredoka'; g.fillText('30 DIN GYM', 1255, by + 50);
  g.font = '800 30px Nunito'; g.fillStyle = '#9fb3d6'; g.fillText('REQ. RATE:', 1520, by + 50); g.fillStyle = '#ffd23f'; g.font = '700 38px Fredoka'; g.fillText('ROZ', 1700, by + 50); g.restore();
  // top-left match tag
  box(g, 60, 40, 520, 70, '#14233f', { r: 12, line: null, t }); g.save(); g.font = '700 38px Fredoka'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText('ARJUN vs KAL  ·  DIN 1', 86, 76); g.restore();
  ell(g, 548, 75, 12, 12, '#ff4b3a', { line: null, t }); 
  paper(g, 0.08);
} });

// sheet_night: all six forms in the Night Ink look ({ night: true } = rim glow in each form's eye colour)
import { nightBg, floorLine, CHALK } from '../lib/night.js';
registerShot('sheet_night', { draw(g) {
  const T = 0.4; nightBg(g, 960, 560, 1100); floorLine(g, 900, T);
  g.save(); g.font = '700 64px Fredoka'; g.fillStyle = '#f2b33d'; g.textBaseline = 'top'; g.fillText('PARCHHAI KE 6 ROOP', 70, 50); g.font = '700 30px Kalam'; g.fillStyle = alpha(CHALK, 0.8); g.fillText('Night Ink look: andhera, chalk lines, har roop apne rang mein peeche se chamakta hai', 72, 128); g.restore();
  const F = [['KAL', (x) => pKal(g, x, 900, 0.74, T, { night: true, z: false, puddle: false })], ['SCROLLU', (x) => pScrollu(g, x, 900, 0.74, T, { night: true })], ['ADHOORA', (x) => pAdhoora(g, x - 20, 900, 0.7, T, { night: true })],
    ['DHUNDH', (x) => pDhundh(g, x + 30, 900, 0.66, T, { night: true })], ['CHATORA', (x) => pChatora(g, x, 900, 0.7, T, { night: true })], ['LKK', (x) => pLkk(g, x - 50, 900, 0.6, T, { night: true, whispers: [] })]];
  const keyOf = { KAL: 'kal', SCROLLU: 'scrollu', ADHOORA: 'adhoora', DHUNDH: 'dhundh', CHATORA: 'chatora', LKK: 'lkk' };
  F.forEach(([n, draw], i) => { const x = 190 + i * 308; draw(x); g.save(); g.font = '700 36px Fredoka'; g.textAlign = 'center'; g.fillStyle = SHADOW[keyOf[n]]; g.fillText(n, x, 975); g.restore(); });
} });
