// s01-99-vs-1: "99% vs 1%: Same Parchhai, Alag Choice". 41 s, 9:16, no voice (music + SFX only).
// Split screen. TOP half = 99% (listens to his parchhai; stays in the dark). BOTTOM half = 1% (just starts; dawn light comes in).
// Each half is drawn in "half-local" coordinates: x 0..1080, floor at y = F. Captions sit on the floor strip under each scene.
import { E, registerShot, clamp, lerp, ease, prog, alpha, glow } from '/engine/core.js';
import { shape, ell, box, stroke, hand, person, armsTo } from '/projects/mkm/scenes/lib/toon.js';
import { pKal, pScrollu, shadowFigure, figure, headOf, eyes } from '/projects/mkm/scenes/lib/parchhai.js';
import { CHALK, NIGHT, ch, floorLine, nightWindow, sideTable, nightBed, scoreStrip, stamp, kalReach } from '/projects/mkm/scenes/lib/night.js';
import { clockObj, chhotu } from '/projects/mkm/scenes/lib/monsters.js';
import { HERO, SHADOW } from '/projects/mkm/scenes/cast.js';

const F = 700, S = 0.8;                                        // floor (half-local), Arjun's scale in the halves
const HALF = { top: { y0: 0, y1: 950, ty: 120 }, bot: { y0: 950, y1: 1920, ty: 860 } };
const C99 = '#b9a7e8', C1 = NIGHT.mustard, RED = '#ff5a4a';
const REST = { l: [0.05, 0.05], r: [0.05, 0.05], lh: 'relax', rh: 'relax' };
const HOLD = { l: [0.12, 3.9], r: [0.12, 3.9], lh: 'grip', rh: 'grip' };       // both hands at the chest (phone, paper)

// ---------- frame pieces ----------
function inHalf(g, which, fn) { const H = HALF[which]; g.save(); g.beginPath(); g.rect(0, H.y0, E.W, H.y1 - H.y0); g.clip(); g.translate(0, H.ty); fn(); g.restore(); }
function halfBg(g, warm, t) {
  g.fillStyle = NIGHT.bg; g.fillRect(0, -1200, E.W, 3200);
  const gr = g.createRadialGradient(540, 430, 0, 540, 430, 760); gr.addColorStop(0, warm ? '#29222f' : NIGHT.lift); gr.addColorStop(1, alpha(NIGHT.lift, 0)); g.fillStyle = gr; g.fillRect(0, -1200, E.W, 3200);
  floorLine(g, F, t);
}
function dawnWindow(g, x, y, w, h, t, k) {   // k: 0 = still night, 1 = full sunrise; also pours warm light on the floor
  box(g, x, y, w, h, '#15142a', { r: 6, line: ch(0.6), lw: 3.5, t, seed: 41 });
  g.save(); g.beginPath(); g.rect(x + 3, y + 3, w - 6, h - 6); g.clip();
  const sk = g.createLinearGradient(0, y, 0, y + h); sk.addColorStop(0, alpha('#ff9a5c', 0.25 * k)); sk.addColorStop(1, alpha('#ffcf7a', 0.9 * k)); g.fillStyle = sk; g.fillRect(x, y, w, h);
  const sy = y + h * (1.0 - 0.45 * k); glow(g, x + w * 0.5, sy, w * 0.55, '#ffd27a', 0.55 * k); ell(g, x + w * 0.5, sy, w * 0.13, w * 0.13, alpha('#fff1c4', k), { line: null, t });
  g.restore();
  stroke(g, [[x + w / 2, y + 4], [x + w / 2, y + h - 4]], ch(0.6), 3.5, { t, seed: 42 }); stroke(g, [[x + 4, y + h / 2], [x + w - 4, y + h / 2]], ch(0.6), 3.5, { t, seed: 43 });
  if (k > 0) glow(g, x + w / 2, F - 20, 420, '#ffb36b', 0.09 * k);
}
function divider(g, t, parts) {
  g.fillStyle = '#09080c'; g.fillRect(0, 905, E.W, 90);
  stroke(g, [[-10, 906], [E.W + 10, 905]], ch(0.35), 2.5, { t, seed: 81 }); stroke(g, [[-10, 994], [E.W + 10, 995]], ch(0.35), 2.5, { t, seed: 82 });
  if (parts) scoreStrip(g, 540, 912, 40, parts, t, 'center');
}
function tag(g, which, score, t, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  scoreStrip(g, 40, which === 'top' ? 190 : 1012, 34, which === 'top' ? [['99%', C99], ['ARJUN ' + score, CHALK]] : [['1%', C1], ['ARJUN ' + score, CHALK]], t); g.restore();
}
function cap(g, which, str, col, a) { if (a <= 0) return; hand(g, str, 540, which === 'top' ? 864 : 1604, { size: 50, color: col, a, glowC: col === CHALK ? null : alpha(col, 0.55) }); }
function stampAt(g, which, str, t, t0, col, y) {   // pops in at t0, stays 2.2 s, fades
  const k = prog(t, t0, t0 + 0.3); if (k <= 0) return; const a = 1 - prog(t, t0 + 2.2, t0 + 2.6); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; stamp(g, str, which === 'top' ? 790 : 740, y ?? (which === 'top' ? 590 : 1330), str.length > 5 ? 84 : 104, k, col); g.restore();
}
function hookBadge(g, t) {
  const k = prog(t, 0.1, 0.45); if (k <= 0) return; const a = 1 - prog(t, 2.7, 3.0); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const sc = 1 + 0.5 * (1 - ease.out(k)); g.translate(540, 950); g.scale(sc, sc);
  box(g, -310, -86, 620, 172, '#14233f', { r: 24, line: ch(0.6), lw: 4, t, seed: 91 });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 116px Fredoka'; g.fillStyle = C99; g.fillText('99%', -160, 8); g.fillStyle = C1; g.fillText('1%', 175, 8);
  g.font = '700 56px Fredoka'; g.fillStyle = ch(0.85); g.fillText('vs', 10, 12); g.restore();
}
const pop = (t, t0) => { const k = prog(t, t0, t0 + 0.25); return k <= 0 ? 0 : 1 + 0.25 * Math.sin(k * Math.PI); };
function arjun(g, x, y, s, t, o) { return person(g, { x, y, s, t, who: HERO, still: true, legs: 'stand', ...o }); }

// ---------- round 1: 6:00 AM alarm ----------
const R1 = { table: [215, F, 130, 148], clock: [282, 514, 33], bed: [410, F, 600, 0.85], par: 128, reach: [0.62, 0.2], win: [610, 120, 200, 200] };
function bedroom(g, t, warmK, winK) {
  halfBg(g, warmK > 0, t);
  if (winK === null) nightWindow(g, ...R1.win, t); else dawnWindow(g, ...R1.win, t, winK);
}
function alarmClock(g, t, ringing) { const [x, y, r] = R1.clock; if (ringing) glow(g, x, y, r * 2.6, RED, 0.3); clockObj(g, x, y, r, t, { ring: ringing ? 1 : 0, rot: -0.1 }); }
function zzz(g, x, y, t, col, k = 1) { for (let i = 0; i < 3; i++) { const ph = (t * 0.3 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.75; hand(g, 'z', x + (24 + ph * 44 + i * 7) * k, y - (34 + ph * 95) * k, { size: (28 + i * 11) * k, color: col }); g.restore(); } }
function sillChhotu(g, t, stage, wilt, sc = 1) { const [wx, wy, ww, wh] = R1.win; stroke(g, [[wx - 14, wy + wh + 4], [wx + ww + 14, wy + wh + 4]], ch(0.5), 4, { t, seed: 44 }); g.save(); g.translate(wx + ww * 0.78, wy + wh + 2); g.scale(sc, sc); chhotu(g, 0, 0, 30, t, { stage, wilt }); g.restore(); }

function r1Top(g, t) {
  bedroom(g, t, 0, null);
  const eyeA = ease.out(prog(t, 0.5, 0.9)), rimK = 0.12 + 0.88 * ease.inOut(prog(t, 0.6, 1.4));
  const reach = ease.inOut(prog(t, 3.9, 4.6)) - ease.inOut(prog(t, 5.6, 6.3)), grow = 1 + 0.28 * ease.inOut(prog(t, 6.0, 11.8));
  kalReach(g, R1.par, F, S * grow, t, reach, { rimK, eyeA, reach: R1.reach });
  sideTable(g, ...R1.table, t); alarmClock(g, t, t > 3.3 && t < 4.75);
  if (t > 4.75 && t < 5.15) hand(g, 'click', R1.clock[0], R1.clock[1] - 70, { size: 30, color: ch(0.8) });
  const head = nightBed(g, ...R1.bed, t); zzz(g, head[0], head[1], t, CHALK, 0.85);
  sillChhotu(g, t, 0, 0.2 + 0.6 * prog(t, 5.5, 8));
}
function r1Bot(g, t) {
  if (t < 4.2) { bedroom(g, t, 0, null); const eyeA = ease.out(prog(t, 0.5, 0.9)), rimK = 0.12 + 0.88 * ease.inOut(prog(t, 0.6, 1.4));
    kalReach(g, R1.par, F, S, t, 0, { rimK, eyeA, reach: R1.reach }); sideTable(g, ...R1.table, t); alarmClock(g, t, t > 3.3);
    const head = nightBed(g, ...R1.bed, t); zzz(g, head[0], head[1], t, CHALK, 0.85); sillChhotu(g, t, 0, 0); return; }
  // he is up: the alarm is his, the bed belongs to the sleeping shadow now
  const winK = ease.inOut(prog(t, 4.6, 7.2)); bedroom(g, t, 1, winK);
  const grab = 1 - ease.inOut(prog(t, 5.0, 5.6)), up = { l: [2.75, 0.12], r: [2.75, 0.12], lh: 'open', rh: 'open' };
  const reachA = { l: [0.05, 0.05], r: [lerp(0.05, R1.reach[0], grab), lerp(0.05, R1.reach[1], grab)], lh: 'relax', rh: 'point' };
  const arms = t < 7.0 ? reachA : armsTo(t, 7.0, reachA, up, 0.45), arms2 = t < 8.6 ? arms : armsTo(t, 8.6, up, REST, 0.4);
  sideTable(g, ...R1.table, t); alarmClock(g, t, t < 4.9);
  if (t > 4.9 && t < 5.3) hand(g, 'click', R1.clock[0], R1.clock[1] - 70, { size: 30, color: ch(0.8) });
  arjun(g, R1.par, F, S, t, { expr: t < 5.8 ? 'sleepy' : 'determined', arms: arms2, look: [0.3, 0] });
  const head = nightBed(g, ...R1.bed, t, { sleeper: (hx, hy, s) => { g.save(); g.translate(hx + 395, hy + 6); g.rotate(-Math.PI / 2 + 0.05); pKal(g, 0, 0, 0.78, t, { night: true, rimK: 0.45, z: false, clock: false, puddle: false, flow: 0.3 }); g.restore(); } });
  zzz(g, head[0] - 10, head[1] - 10, t, SHADOW.kal, 0.85);
  sillChhotu(g, t, t < 8.5 ? 0 : 1, 0, pop(t, 8.5) || 1);
}
registerShot('s01', { draw(g, t) {
  inHalf(g, 'top', () => r1Top(g, t)); inHalf(g, 'bot', () => r1Bot(g, t));
  if (t > 4.15 && t < 4.35) { g.save(); g.globalAlpha = 0.5 * (1 - prog(t, 4.15, 4.35)); g.fillStyle = '#fff4dc'; g.fillRect(0, 950, E.W, 970); g.restore(); }   // swish flash
  divider(g, t, t < 3 ? null : [['ROUND 1', C1], ['6:00 AM ALARM', CHALK]]);
  hookBadge(g, t);
  const ta = prog(t, 3.0, 3.3); tag(g, 'top', t < 5.3 ? '0/0' : '0/1', t, ta); tag(g, 'bot', t < 5.5 ? '0/0' : '1*', t, ta);
  const same = prog(t, 1.1, 1.4) * (1 - prog(t, 2.7, 3.0)); cap(g, 'top', 'Same Arjun.', CHALK, same); cap(g, 'bot', 'Same parchhai.', CHALK, same);
  cap(g, 'top', '"5 minute aur..."', SHADOW.kal, prog(t, 5.6, 6.0)); cap(g, 'bot', 'Uth gaya.', C1, prog(t, 5.4, 5.8));
  stampAt(g, 'top', 'OUT!', t, 5.3, RED); stampAt(g, 'bot', 'NOT OUT', t, 5.5, C1);
} });

// ---------- round 2: 11:47 PM, exam tomorrow, the phone ----------
function desk(g, t, warm) {
  box(g, 150, F - 192, 780, 22, NIGHT.fill2, { r: 6, line: ch(0.55), lw: 3, t, seed: 101 });
  box(g, 170, F - 170, 740, 170, NIGHT.fill, { r: 4, line: ch(0.45), lw: 3, t, seed: 102 });
  stroke(g, [[540, F - 160], [540, F - 8]], ch(0.3), 2.5, { t, seed: 103 }); ell(g, 500, F - 90, 5, 5, ch(0.5), { line: null }); ell(g, 580, F - 90, 5, 5, ch(0.5), { line: null });
  if (warm) {   // desk lamp: the 1% half studies in warm light
    stroke(g, [[255, F - 192], [255, F - 300], [320, F - 360]], ch(0.6), 5, { t, seed: 104 }); shape(g, [[300, F - 380], [360, F - 345], [330, F - 318], [290, F - 352]], { fill: '#f2c14b', line: ch(0.6), lw: 3, t });
    glow(g, 335, F - 300, 260, '#ffcf7a', 0.16); ell(g, 255, F - 194, 40, 8, NIGHT.fill2, { line: ch(0.5), lw: 2.5, t });
  }
}
function wallBox(g, t, str, col, sub) { box(g, 670, 150, 250, 96, '#121118', { r: 10, line: ch(0.55), lw: 3, t, seed: 105 }); g.save(); g.font = '700 58px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.fillText(str, 795, 200); g.restore(); if (sub) hand(g, sub, 795, 272, { size: 28, color: ch(0.7) }); }
const clockStr = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return `${(h % 12) || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };
function r2Top(g, t) {
  halfBg(g, false, t);
  const mins = 23 * 60 + 47 + 146 * ease.inOut(prog(t, 1.5, 4.0)); wallBox(g, t, clockStr(mins), '#8fe9f0');
  const grow = 1 + 0.25 * ease.inOut(prog(t, 4.6, 8.4));
  pScrollu(g, 300, F + 10, 0.95 * grow, t, { night: true, rimK: 0.4 + 0.6 * prog(t, 0, 0.8) });
  g.save(); g.beginPath(); g.rect(0, -2000, E.W, 2000 + F - 20); g.clip(); const info = arjun(g, 470, F + 40, S, t, { expr: 'tired', arms: HOLD, look: [0, 0.55] }); g.restore();
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], px = (ax + bx) / 2, py = (ay + by) / 2 - 16;
  glow(g, info.head[0], info.head[1] + 20, 120, '#5ee7f0', 0.22 + 0.05 * Math.sin(t * 9));
  box(g, px - 28, py - 46, 56, 92, '#1a1a24', { r: 10, line: ch(0.5), lw: 3, t }); const sg = g.createLinearGradient(0, py - 40, 0, py + 40); sg.addColorStop(0, '#d6fcff'); sg.addColorStop(1, '#5ee7f0'); box(g, px - 22, py - 38, 44, 76, sg, { r: 6, line: null, t });
  desk(g, t, false);
  g.save(); g.translate(205, F - 192); chhotu(g, 0, 0, 30, t, { stage: 0, wilt: 0.8 }); g.restore();
}
function book(g, x, y, t) { shape(g, [[x - 120, y - 6], [x - 4, y - 18], [x - 4, y + 4], [x - 130, y + 10]], { fill: '#efe7d8', line: ch(0.7), lw: 2.5, t, seed: 111 }); shape(g, [[x + 4, y - 18], [x + 120, y - 6], [x + 130, y + 10], [x + 4, y + 4]], { fill: '#f6efe2', line: ch(0.7), lw: 2.5, t, seed: 112 });
  for (let i = 0; i < 3; i++) { stroke(g, [[x - 104, y - 4 + i * 5], [x - 20, y - 12 + i * 5]], alpha('#6b5a50', 0.6), 1.6, { t, seed: 113 + i }); stroke(g, [[x + 20, y - 12 + i * 5], [x + 104, y - 4 + i * 5]], alpha('#6b5a50', 0.6), 1.6, { t, seed: 116 + i }); } }
function r2Bot(g, t) {
  halfBg(g, true, t);
  const left = 25 * 60 * (1 - ease.linear(prog(t, 1.2, 4.2))), mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0');
  wallBox(g, t, `${mm}:${ss}`, C1, 'padhai timer');
  pScrollu(g, 100, F, 0.42, t, { night: true, rimK: 0.35 - 0.2 * prog(t, 2, 4) });
  const w = Math.sin(t * 13) * 0.07;
  g.save(); g.beginPath(); g.rect(0, -2000, E.W, 2000 + F - 20); g.clip(); arjun(g, 470, F + 40, S, t, { expr: 'determined', arms: { l: [0.18, -1.55], r: [0.2, -1.62 + w], lh: 'relax', rh: 'grip' }, look: [0, 0.6] }); g.restore();
  desk(g, t, true); book(g, 470, F - 196, t);
  stroke(g, [[528 + Math.sin(t * 13) * 6, F - 214], [548 + Math.sin(t * 13) * 6, F - 196]], '#e2574c', 4, { t });   // pencil moving
  box(g, 735, F - 236, 130, 44, '#262331', { r: 6, line: ch(0.6), lw: 3, t, seed: 121 }); hand(g, 'PHONE', 800, F - 213, { size: 26, color: ch(0.85) });
  g.save(); g.translate(205, F - 192); const sc = pop(t, 5.2) || 1; g.scale(sc, sc); chhotu(g, 0, 0, 30, t, { stage: t < 5.2 ? 1 : 2 }); g.restore();
}
registerShot('s02', { draw(g, t) {
  inHalf(g, 'top', () => r2Top(g, t)); inHalf(g, 'bot', () => r2Bot(g, t));
  divider(g, t, [['ROUND 2', C1], ['11:47 PM, EXAM KAL', CHALK]]);
  tag(g, 'top', t < 4.3 ? '0/1' : '0/2', t); tag(g, 'bot', t < 4.6 ? '1*' : '2*', t);
  cap(g, 'top', '"Bas ek aur reel..."', SHADOW.scrollu, prog(t, 0.8, 1.2)); cap(g, 'bot', 'Phone door. Bas 25 minute.', C1, prog(t, 0.8, 1.2));
  stampAt(g, 'top', 'OUT!', t, 4.3, RED); stampAt(g, 'bot', 'NOT OUT', t, 4.6, C1, 1195);
} });

// ---------- round 3: the result says FAIL ----------
function paper(g, x, y, t, sc = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  box(g, -78, -100, 156, 200, '#fbf6ec', { r: 6, line: ch(0.8), lw: 3, t, seed: 131 }); hand(g, 'RESULT', 0, -72, { size: 26, color: '#4a3a30' });
  for (let i = 0; i < 3; i++) stroke(g, [[-54, -40 + i * 18], [54, -40 + i * 18]], alpha('#6b5a50', 0.5), 2, { t, seed: 132 + i });
  hand(g, '32/100', 0, 30, { size: 40, color: '#d63a2a' }); g.save(); g.translate(0, 72); g.rotate(-0.14); box(g, -50, -20, 100, 40, null, { r: 6, line: '#d63a2a', lw: 3.5, t }); hand(g, 'FAIL', 0, 1, { size: 30, color: '#d63a2a' }); g.restore();
  g.restore();
}
function bin(g, x, t) { shape(g, [[x - 60, F - 130], [x + 60, F - 130], [x + 46, F], [x - 46, F]], { fill: NIGHT.fill2, line: ch(0.55), lw: 3, t, seed: 141 }); for (const dx of [-24, 0, 24]) stroke(g, [[x + dx, F - 118], [x + dx * 0.8, F - 12]], ch(0.3), 2.5, { t, seed: 142 + dx }); }
function pointer(g, x, s, t, rimK, grow = 1) {   // ADHOORA-coloured shadow pointing at the bin: "chhod de"
  const P = figure(x, F, s * grow, t, { arms: { l: [0.05, 0.05], r: [1.42, 0.1], lh: 'relax', rh: 'point' }, tilt: 0.08 });
  const info = shadowFigure(g, (m) => person(m, P), t, { seed: 31, rim: SHADOW.adhoora, rimK, auraCol: SHADOW.adhoora, aura: 0.1, flow: -Math.PI / 2 + 0.3 });
  eyes(g, headOf(info, P), SHADOW.adhoora, { shape: 'round', t, k: 0.2 });
}
function r3Top(g, t) {
  halfBg(g, false, t); bin(g, 900, t);
  pointer(g, 650, 0.95, t, 0.3 + 0.7 * prog(t, 0, 0.8), 1 + 0.22 * ease.inOut(prog(t, 4.2, 8.4)));
  const fly = ease.inOut(prog(t, 2.4, 3.2)), after = t > 3.2;
  const info = arjun(g, 430, F, S, t, { expr: t < 1.0 ? 'worried' : after ? 'sad' : 'worried', arms: after ? armsTo(t, 3.2, HOLD, REST, 0.4) : HOLD, look: [0, 0.4], lean: after ? 0.05 * prog(t, 3.2, 3.8) : 0 });
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], hx = (ax + bx) / 2, hy = (ay + by) / 2;
  if (fly < 1) paper(g, lerp(hx, 900, fly), lerp(hy, F - 150, fly) - Math.sin(fly * Math.PI) * 170, t, lerp(1, 0.35, fly), fly * 5);
  g.save(); g.translate(120, F); chhotu(g, 0, 0, 30, t, { stage: 0, wilt: 1 }); g.restore();
}
function r3Bot(g, t) {
  halfBg(g, true, t);
  box(g, 700, 140, 230, 180, '#2b2420', { r: 8, line: ch(0.6), lw: 3, t, seed: 151 });   // cork board
  pointer(g, 640, 0.55, t, 0.35);
  const fly = ease.inOut(prog(t, 2.2, 3.0)), after = t > 3.0, fist = { l: [0.05, 0.05], r: [0.5, 2.5], lh: 'relax', rh: 'fist' };
  const info = arjun(g, 430, F, S, t, { expr: t < 1.0 ? 'worried' : t < 3.0 ? 'grit' : 'determined', arms: after ? armsTo(t, 3.2, HOLD, fist, 0.4) : HOLD, look: [0.3, t < 3 ? 0.4 : 0] });
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], hx = (ax + bx) / 2, hy = (ay + by) / 2;
  paper(g, lerp(hx, 815, fly), lerp(hy, 232, fly) - Math.sin(fly * Math.PI) * 60, t, lerp(1, 0.7, fly), lerp(0, -0.06, fly));
  if (after) { ell(g, 815, 168, 8, 8, '#e2574c', { line: ch(0.6), lw: 2, t }); hand(g, 'GALTI #1: dekhi', 815, 352, { size: 30, color: C1, a: prog(t, 3.1, 3.4) }); }
  g.save(); g.translate(120, F); const sc = pop(t, 4.6) || 1; g.scale(sc, sc); chhotu(g, 0, 0, 30, t, { stage: t < 4.6 ? 2 : 3 }); g.restore();
}
registerShot('s03', { draw(g, t) {
  inHalf(g, 'top', () => r3Top(g, t)); inHalf(g, 'bot', () => r3Bot(g, t));
  divider(g, t, [['ROUND 3', C1], ['RESULT: FAIL', RED]]);
  tag(g, 'top', t < 3.8 ? '0/2' : '0/3', t); tag(g, 'bot', t < 4.0 ? '2*' : '3*', t);
  cap(g, 'top', '"Chhod de. Kuch naya kar."', SHADOW.adhoora, prog(t, 0.9, 1.3)); cap(g, 'bot', 'Galti dekhi. Phir se.', C1, prog(t, 3.4, 3.8));
  stampAt(g, 'top', 'OUT!', t, 3.8, RED); stampAt(g, 'bot', 'NOT OUT', t, 4.0, C1);
} });

// ---------- scorecard: 3 din baad ----------
function bigScore(g, x, y, main, sub, col, k) { if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k * 2); g.translate(x, y); const sc = 1 + 0.4 * (1 - ease.out(k)); g.scale(sc, sc);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 150px Fredoka'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#0b0a0f'; g.strokeText(main, 0, 0); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 24; g.fillText(main, 0, 0); g.restore();
  hand(g, sub, x, y + 100, { size: 40, color: col, a: clamp(k * 2) }); }
function r4Top(g, t) {
  halfBg(g, false, t);
  pKal(g, 230, F, 1.05 + 0.12 * ease.inOut(prog(t, 0.5, 5.5)), t, { night: true, z: false, clock: false, puddle: true });
  const head = nightBed(g, 420, F, 600, 0.85, t); zzz(g, head[0], head[1], t, CHALK, 0.85);
  g.save(); g.translate(1000, F); chhotu(g, 0, 0, 30, t, { stage: 0, wilt: 1 }); g.restore();
  bigScore(g, 790, 190, '0/3', 'OUT, OUT, OUT', C99, prog(t, 0.3, 0.7));
}
function r4Bot(g, t) {
  halfBg(g, true, t); dawnWindow(g, 90, 140, 200, 200, t, 1);
  pKal(g, 430, F, 0.24, t, { night: true, rimK: 0.5, z: false, clock: false, puddle: false });
  arjun(g, 560, F, S, t, { expr: 'confident', arms: armsTo(t, 0.8, REST, { l: [0.05, 0.05], r: [0.5, 2.5], lh: 'relax', rh: 'fist' }, 0.4), look: [0.2, 0] });
  g.save(); g.translate(820, F); const sc = pop(t, 1.2) || 1; g.scale(sc * 1.25, sc * 1.25); chhotu(g, 0, 0, 30, t, { stage: 3 }); g.restore();
  if (t > 1.2) glow(g, 820, F - 120, 120, '#ffd23f', 0.25 * (1 - prog(t, 1.2, 2.6)));
  bigScore(g, 800, 260, '3*', 'NOT OUT', C1, prog(t, 0.5, 0.9));
}
registerShot('s04', { draw(g, t) {
  inHalf(g, 'top', () => r4Top(g, t)); inHalf(g, 'bot', () => r4Bot(g, t));
  divider(g, t, [['3 DIN BAAD', C1], ['SCORECARD', CHALK]]);
  cap(g, 'top', '"Kal se pakka..."', SHADOW.kal, prog(t, 1.6, 2.0)); cap(g, 'bot', 'Wahi Arjun. Alag choice.', C1, prog(t, 2.0, 2.4));
} });

// ---------- ending: one Arjun, the shadow shrinks as he starts; question + loop ----------
function bigLine(g, str, y, size, col, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${size}px Fredoka`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0a0f'; g.strokeText(str, 540, y); g.fillStyle = col; g.fillText(str, 540, y); g.restore(); }
registerShot('s05', { draw(g, t) {
  const W = E.W, H = E.H; g.fillStyle = NIGHT.bg; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(540, 1150, 0, 540, 1150, 1000); gr.addColorStop(0, NIGHT.lift); gr.addColorStop(1, alpha(NIGHT.lift, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  floorLine(g, 1480, t);
  const shrink = ease.inOut(prog(t, 2.3, 3.8)), sK = lerp(1.45, 0.42, shrink);
  pKal(g, lerp(740, 640, shrink), 1480, sK, t, { night: true, z: false, clock: false, puddle: false });
  const fist = { l: [0.05, 0.05], r: [0.5, 2.5], lh: 'relax', rh: 'fist' };
  person(g, { x: 400, y: 1480, s: 1.2, t, who: HERO, still: true, expr: t < 2.2 ? 'neutral' : 'confident', arms: armsTo(t, 2.3, REST, fist, 0.4), look: [0.25, 0] });
  const a1 = prog(t, 0.2, 0.5) * (1 - prog(t, 1.9, 2.2)), a2 = prog(t, 2.3, 2.6) * (1 - prog(t, 3.9, 4.2)), a3 = prog(t, 4.3, 4.6);
  bigLine(g, 'Parchhai', 300, 92, CHALK, a1); bigLine(g, 'sabke paas hai.', 410, 92, CHALK, a1);
  bigLine(g, '1% bas', 300, 92, C1, a2); bigLine(g, 'shuru kar dete hain.', 410, 80, C1, a2); hand(g, '(pehle sirf 2 minute)', 540, 510, { size: 52, color: CHALK, a: a2 });
  bigLine(g, 'Tum kaun ho?', 300, 108, '#fffaf0', a3);
  if (a3 > 0) { g.save(); g.globalAlpha *= a3; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 96px Fredoka'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#0b0a0f';
    g.strokeText('99%  ya  1%?', 540, 425); g.fillStyle = C99; g.fillText('99%', 540 - 190, 425); g.fillStyle = CHALK; g.font = '700 70px Fredoka'; g.fillText('ya', 540 - 10, 430); g.font = '700 96px Fredoka'; g.fillStyle = C1; g.fillText('1%?', 540 + 175, 425); g.restore(); }
  hand(g, 'Comment karo', 540, 540, { size: 54, color: CHALK, a: prog(t, 4.8, 5.1) });
} });
