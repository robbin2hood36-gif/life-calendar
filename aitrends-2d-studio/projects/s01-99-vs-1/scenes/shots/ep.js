// s01-99-vs-1 (v2): "99% vs 1%". 37.5 s, 9:16, no voice at all (music + SFX only).
// Split screen, LEFT | RIGHT. LEFT = the 99%: a crowd (bheed) of grey people doing what most people do.
// RIGHT = the 1%: Arjun alone (the only warm colour), doing the opposite. Same clock for both sides; only the ACTION differs.
// Text is kept to labels: 99% / 1%, the time chip, and the closing question. No dialogue, no narration.
import { E, registerShot, clamp, lerp, ease, prog, alpha, glow } from '/engine/core.js';
import { shape, ell, box, stroke, hand, person, pushup, armsTo, walkArms, blinkAt } from '/projects/mkm/scenes/lib/toon.js';
import { CHALK, NIGHT, ch } from '/projects/mkm/scenes/lib/night.js';
import { chhotu, heart } from '/projects/mkm/scenes/lib/monsters.js';
import { HERO } from '/projects/mkm/scenes/cast.js';

const MID = 540, FL = 1560, RX = 810, AS = 0.88;                 // divider x, floor, Arjun's x and scale
const C99 = '#a9b1c6', C1 = NIGHT.mustard, RED = '#ff5a4a', CYAN = '#5ee7f0';
const REST = { l: [0.05, 0.05], r: [0.05, 0.05], lh: 'relax', rh: 'relax' };
const HOLD = { l: [0.12, 3.9], r: [0.12, 3.9], lh: 'grip', rh: 'grip' };           // both hands at the chest (paper, book)
const PHONE = { l: [0.3, 1.7], r: [0.3, 1.9], lh: 'grip', rh: 'grip' };
const FIST = { l: [0.05, 0.05], r: [0.5, 2.5], lh: 'relax', rh: 'fist' };

// ---------- the crowd: muted greys, so Arjun's mustard is the only warm thing on screen ----------
const mk = (i, o) => ({ name: 'c' + i, cheek: '#a9786c', hair: '#1c191d', brow: '#1c191d', eye: '#1c191d', stubble: '#1c191d', shoes: '#8f8c87', shoeAccent: '#55525e', legs: '#2b2a31', top: 'hoodie', handK: 0.78, ...o });
const CROWD = [
  mk(0, { skin: '#a8846b', skinShade: '#8b6b55', topColor: '#5e5c6c', topShade: '#4a4857' }),
  mk(1, { skin: '#9a7559', skinShade: '#7d5d46', top: 'tee', topColor: '#6b6f78', topShade: '#565a62' }),
  mk(2, { skin: '#b08d73', skinShade: '#92735c', topColor: '#4e5a68', topShade: '#3e4854', hairStyle: 'cap', hat: '#3f4650' }),
  mk(3, { skin: '#8f6d55', skinShade: '#735643', topColor: '#655d5a', topShade: '#524b48' }),
  mk(4, { skin: '#a27c62', skinShade: '#85634d', top: 'tee', topColor: '#58625b', topShade: '#474f49' }),
  mk(5, { skin: '#b39077', skinShade: '#95745e', topColor: '#6a6577', topShade: '#555062', hairStyle: 'cap', hat: '#4b4458' }),
];
const ROWS = [                                                   // back to front; each row smaller and darker the further back
  { y: 905, s: 0.2, xs: [40, 120, 200, 280, 360, 440, 520] },
  { y: 1090, s: 0.27, xs: [-10, 95, 200, 305, 410, 515] },
  { y: 1310, s: 0.34, xs: [30, 160, 290, 420, 545] },
  { y: FL, s: 0.44, xs: [95, 270, 445] },
];
const WALKER = 20;                                               // front-row right: the one who steps out at the end
const whoOf = (i, ri) => CROWD[(i * 5 + ri * 2) % CROWD.length];
function crowd(g, fn, skip = -1) {
  let i = 0;
  ROWS.forEach((R, ri) => {
    R.xs.forEach((x) => { if (i !== skip) fn({ x, y: R.y, s: R.s, who: whoOf(i, ri), i, ri, seed: i * 1.37 }); i++; });
    if (ri < ROWS.length - 1) { g.fillStyle = alpha(NIGHT.bg, 0.24); g.fillRect(0, 0, MID, E.H); }   // depth haze
  });
}
// all heads turn to `to` together (a small ripple), and back at t1
const lookAt = (t, i, t0, t1, to, from = [0, 0.05]) => { const d = (i % 7) * 0.025, k = ease.inOut(prog(t, t0 + d, t0 + 0.18 + d)) - ease.inOut(prog(t, t1, t1 + 0.25)); return [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; };

// ---------- frame pieces ----------
function side(g, which, fn) { g.save(); g.beginPath(); if (which === 'L') g.rect(0, 0, MID, E.H); else g.rect(MID, 0, E.W - MID, E.H); g.clip(); fn(); g.restore(); }
function floor(g, x0, x1, t) { g.fillStyle = '#0b0a0e'; g.fillRect(x0, FL, x1 - x0, E.H - FL); stroke(g, [[x0 - 10, FL], [x1 + 10, FL + 1]], ch(0.4), 3, { t, seed: 3 + x0 }); }
function bgL(g, t, cx = 270, cy = 1150) {
  g.fillStyle = NIGHT.bg; g.fillRect(0, 0, MID, E.H);
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 760); gr.addColorStop(0, NIGHT.lift); gr.addColorStop(1, alpha(NIGHT.lift, 0)); g.fillStyle = gr; g.fillRect(0, 0, MID, E.H);
  floor(g, 0, MID, t);
}
function bgR(g, t, warm = 0.5, cx = RX, cy = 1150) {
  g.fillStyle = NIGHT.bg; g.fillRect(MID, 0, E.W - MID, E.H);
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 760); gr.addColorStop(0, warm > 0.5 ? '#2e2530' : '#262230'); gr.addColorStop(1, alpha(NIGHT.lift, 0)); g.fillStyle = gr; g.fillRect(MID, 0, E.W - MID, E.H);
  if (warm > 0) glow(g, cx, cy, 520, '#ffb36b', 0.07 * warm);
  floor(g, MID, E.W, t);
}
function lerpCol(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k))).toString(16).padStart(2, '0')).join(''); }
function sunrise(g, t, k, hz = 1290) {                           // right column outdoors: dawn sky, sun, ground
  const sk = g.createLinearGradient(0, 300, 0, hz); sk.addColorStop(0, '#16141f'); sk.addColorStop(0.55, lerpCol('#1d1a29', '#5a3550', k)); sk.addColorStop(1, lerpCol('#2a2333', '#ff9a5c', k));
  g.fillStyle = sk; g.fillRect(MID, 0, E.W - MID, hz);
  const sy = hz + 40 - 170 * k; glow(g, 900, sy, 330, '#ffd27a', 0.45 * k); ell(g, 900, sy, 62, 62, alpha('#fff1c4', clamp(k * 1.4)), { line: null, t });
  g.fillStyle = '#17141c'; g.fillRect(MID, hz, E.W - MID, FL - hz); stroke(g, [[MID - 10, hz], [E.W + 10, hz - 2]], ch(0.35), 3, { t, seed: 5 });
  floor(g, MID, E.W, t);
}
function divider(g, t, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#07060a'; g.fillRect(MID - 7, 330, 14, 1440);
  stroke(g, [[MID - 7, 330], [MID - 8, 1770]], ch(0.4), 2.5, { t, seed: 81 }); stroke(g, [[MID + 7, 330], [MID + 8, 1770]], ch(0.4), 2.5, { t, seed: 82 }); g.restore();
}
function bigText(g, str, x, y, size, col, k, glowOn = true) {
  if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k * 2); g.translate(x, y); const sc = 1 + 0.5 * (1 - ease.out(clamp(k))); g.scale(sc, sc);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${size}px Fredoka`; g.lineJoin = 'round'; g.lineWidth = size * 0.15; g.strokeStyle = '#0b0a0f'; g.strokeText(str, 0, 0);
  g.fillStyle = col; if (glowOn) { g.shadowColor = col; g.shadowBlur = size * 0.16; } g.fillText(str, 0, 0); g.restore();
}
// header: 99% | 1%, plus the habit plants as the progress meter (the left one wilts, Chhotu on the right grows each round)
function header(g, T, t, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  g.fillStyle = alpha('#07060a', 0.85); g.fillRect(0, 150, E.W, 180);
  bigText(g, '99%', 255, 245, 128, C99, prog(T, 0.05, 0.3)); bigText(g, '1%', 790, 245, 128, C1, prog(T, 0.35, 0.6));
  if (T > 0.6) {
    g.save(); g.translate(455, 318); chhotu(g, 0, 0, 30, t, { stage: 0, wilt: clamp(0.3 + T / 30) }); g.restore();
    const st = T < 10.2 ? 0 : T < 17.7 ? 1 : T < 24.7 ? 2 : 3, pk = [10.2, 17.7, 24.7].map(x => prog(T, x, x + 0.3)).find(k => k > 0 && k < 1);
    g.save(); g.translate(975, 318); const sc = pk ? 1 + 0.35 * Math.sin(pk * Math.PI) : 1; g.scale(sc, sc); chhotu(g, 0, 0, 30, t, { stage: st }); g.restore();
    if (pk) glow(g, 975, 280, 90, '#ffd23f', 0.35 * Math.sin(pk * Math.PI));
  }
  g.restore();
}
function chip(g, str, t, k = 1, col = CHALK) {                   // the shared time chip on the divider
  if (k <= 0) return; g.save(); g.font = '700 44px Fredoka'; const w = g.measureText(str).width + 76, h = 76, x = MID - w / 2, y = 356;
  const sc = 1 + 0.35 * (1 - ease.out(clamp(k))); g.translate(MID, y + h / 2); g.scale(sc, sc); g.translate(-MID, -(y + h / 2)); g.globalAlpha *= clamp(k * 2);
  box(g, x, y, w, h, '#14233f', { r: 38, line: ch(0.6), lw: 3, t, seed: 71 }); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, MID, y + h / 2 + 2); g.restore();
}
const clockStr = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return `${(h % 12) || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };
const pop = (t, t0) => { const k = prog(t, t0, t0 + 0.25); return k <= 0 ? 0 : 1 + 0.25 * Math.sin(k * Math.PI); };
function arjun(g, x, y, s, t, o) { return person(g, { x, y, s, t, who: HERO, still: true, legs: 'stand', ...o }); }
function crowdMan(g, p, t, o) { return person(g, { x: p.x, y: p.y, s: p.s, t, who: p.who, seed: p.seed, legs: 'stand', blink: blinkAt(t, 3.1, p.seed), ...o }); }
function frame(g, T, t, chipStr, chipK, L, R, o = {}) {
  side(g, 'L', L); side(g, 'R', R); if (o.over) o.over();
  if (o.flash) { g.save(); g.globalAlpha = o.flash; g.fillStyle = '#fff4dc'; g.fillRect(MID, 0, E.W - MID, E.H); g.restore(); }
  divider(g, t, o.divA ?? 1); header(g, T, t, o.headA ?? 1); chip(g, chipStr, t, chipK, o.chipCol);
}

// ---------- props ----------
function phoneIn(g, info, s, t, glowA = 1) {                     // phone between the hands + cyan light on the face
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], px = (ax + bx) / 2, py = (ay + by) / 2 - 14 * s;
  glow(g, info.head[0], info.head[1] + info.head[2] * 0.4, info.head[2] * 2.6, CYAN, (0.2 + 0.05 * Math.sin(t * 9 + px)) * glowA);
  box(g, px - 26 * s, py - 44 * s, 52 * s, 88 * s, '#1a1a24', { r: 8 * s, line: ch(0.5), lw: 2, t }); box(g, px - 20 * s, py - 37 * s, 40 * s, 74 * s, '#7cecf2', { r: 5 * s, line: null, t });
  return [px, py];
}
function feedIcon(g, x, y, s, t, kind, k) {                      // a heart / play / +1 icon floating up out of a phone
  if (k <= 0 || k >= 1) return; g.save(); g.globalAlpha *= Math.sin(k * Math.PI); const yy = y - 150 * s * k, r = 22 * s * (0.8 + 0.4 * k);
  if (kind === 0) heart(g, x, yy, r, t, '#ff6b8a');
  else if (kind === 1) { box(g, x - r * 1.3, yy - r * 0.9, r * 2.6, r * 1.8, '#e8484a', { r: r * 0.5, line: null, t }); shape(g, [[x - r * 0.35, yy - r * 0.5], [x + r * 0.55, yy], [x - r * 0.35, yy + r * 0.5]], { fill: '#fff', line: null, t }); }
  else { ell(g, x, yy, r, r, CYAN, { line: null, t }); hand(g, '+1', x, yy + 2, { size: r * 1.1, color: '#0d2a33' }); }
  g.restore();
}
function phoneCrowd(g, t, o = {}) {                             // everyone heads-down on the phone; o.lower(p) 0..1 puts it away
  crowd(g, (p) => {
    const lk = o.look ? o.look(p) : [0, 0.6], down = o.lower ? o.lower(p) : 0;
    const arms = down > 0 ? armsTo(down, 0, PHONE, REST, 1) : { ...PHONE, r: [0.3, 1.9 + 0.08 * Math.sin(t * 7 + p.seed * 5)] };
    const info = crowdMan(g, p, t, { expr: o.expr ? o.expr(p) : 'tired', arms, look: lk, lean: o.lean || 0 });
    if (down < 1) {
      g.save(); g.globalAlpha *= 1 - down; const [px, py] = phoneIn(g, info, p.s, t);
      if (!o.noIcons) { const per = 1.7 + (p.i % 3) * 0.3, ph = ((t + p.seed * 0.9) % per) / 1.1; feedIcon(g, px, py - 40 * p.s, p.s * 1.6, t, (p.i + Math.floor((t + p.seed * 0.9) / per)) % 3, ph); }
      g.restore();
    }
  }, o.skip ?? -1);
}
function miniPaper(g, x, y, s, t, crumple = 0) {                 // small FAIL paper (red cross); crumple 0..1 turns it into a ball
  if (crumple >= 1) { ell(g, x, y, 22 * s, 20 * s, '#d8d2c6', { line: ch(0.6), lw: 2, t }); stroke(g, [[x - 10 * s, y - 6 * s], [x + 6 * s, y + 4 * s]], alpha('#6b5a50', 0.7), 2, { t }); return; }
  g.save(); g.translate(x, y); g.scale(1 - 0.55 * crumple, 1 - 0.6 * crumple); g.rotate(crumple * 0.6);
  box(g, -38 * s, -50 * s, 76 * s, 100 * s, '#fbf6ec', { r: 4, line: ch(0.8), lw: 2, t, seed: 131 });
  stroke(g, [[-20 * s, -24 * s], [20 * s, 24 * s]], RED, 7 * s, { t }); stroke(g, [[20 * s, -24 * s], [-20 * s, 24 * s]], RED, 7 * s, { t, seed: 2 });
  g.restore();
}
function resultPaper(g, x, y, t, sc = 1, rot = 0, pass = false) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  box(g, -78, -100, 156, 200, '#fbf6ec', { r: 6, line: ch(0.8), lw: 3, t, seed: 131 }); hand(g, 'RESULT', 0, -72, { size: 26, color: '#4a3a30' });
  for (let i = 0; i < 3; i++) stroke(g, [[-54, -40 + i * 18], [54, -40 + i * 18]], alpha('#6b5a50', 0.5), 2, { t, seed: 132 + i });
  const col = pass ? '#2f9e4f' : '#d63a2a';
  hand(g, pass ? '78/100' : '32/100', 0, 30, { size: 40, color: col }); g.save(); g.translate(0, 72); g.rotate(-0.14); box(g, -54, -20, 108, 40, null, { r: 6, line: col, lw: 3.5, t }); hand(g, pass ? 'PASS' : 'FAIL', 0, 1, { size: 30, color: col }); g.restore();
  g.restore();
}
function book(g, x, y, t, sc = 1) { g.save(); g.translate(x, y); g.scale(sc, sc);
  shape(g, [[-120, -6], [-4, -18], [-4, 4], [-130, 10]], { fill: '#efe7d8', line: ch(0.7), lw: 2.5, t, seed: 111 }); shape(g, [[4, -18], [120, -6], [130, 10], [4, 4]], { fill: '#f6efe2', line: ch(0.7), lw: 2.5, t, seed: 112 });
  for (let i = 0; i < 3; i++) { stroke(g, [[-104, -4 + i * 5], [-20, -12 + i * 5]], alpha('#6b5a50', 0.6), 1.6, { t, seed: 113 + i }); stroke(g, [[20, -12 + i * 5], [104, -4 + i * 5]], alpha('#6b5a50', 0.6), 1.6, { t, seed: 116 + i }); }
  g.restore(); }

// ================= HOOK (0 - 3 s): one crowd, one man. The whole crowd turns its head at once. =================
registerShot('h01', { draw(g, t, info) {
  frame(g, info.globalT, t, 'SAME 24 GHANTE', prog(t, 0.9, 1.15), () => {
    bgL(g, t);
    crowd(g, (p) => crowdMan(g, p, t, { expr: 'neutral', arms: REST, look: lookAt(t, p.i, 1.45, 2.55, [0.95, 0], [Math.sin(p.seed * 3) * 0.3, 0.05]) }));
  }, () => {
    bgR(g, t, 0.6); glow(g, RX, 1250, 380, '#ffcf7a', 0.12);
    arjun(g, RX, FL, AS, t, { expr: 'determined', arms: REST, look: [0, 0], blink: blinkAt(t, 3.3) });
  });
} });

// ================= ROUND 1 (3 - 10.5 s): bus stop, the same 20-minute wait. Left: everyone scrolls. Right: Arjun reads a chapter.
// The bus comes; Arjun gets on, the crowd is still scrolling. =================
function street(g, t) {                                          // full width; the caller's clip keeps it to one side
  g.fillStyle = NIGHT.bg; g.fillRect(0, 0, E.W, E.H);
  const sk = g.createLinearGradient(0, 330, 0, 860); sk.addColorStop(0, '#12141c'); sk.addColorStop(1, '#232a38'); g.fillStyle = sk; g.fillRect(0, 330, E.W, 530);
  const B = [[-10, 150], [90, 260], [180, 190], [300, 300], [420, 210], [560, 280], [690, 170], [800, 320], [930, 230], [1010, 270]];
  B.forEach(([x, h], j) => { box(g, x, 860 - h, 112, h + 4, '#181b25', { r: 3, line: ch(0.22), lw: 2, t, seed: 340 + j });
    for (let k = 0; k < 4; k++) if ((j * 3 + k) % 3) ell(g, x + 28 + (k % 2) * 52, 860 - h + 34 + Math.floor(k / 2) * 52, 7, 9, alpha('#ffd9a0', 0.22), { line: null, t }); });
  g.fillStyle = '#16151c'; g.fillRect(0, 860, E.W, FL - 860); stroke(g, [[-10, 860], [E.W + 10, 858]], ch(0.3), 3, { t, seed: 349 }); floor(g, 0, E.W, t);
  for (let j = 0; j < 6; j++) stroke(g, [[30 + j * 190, 1745], [120 + j * 190, 1745]], ch(0.3), 6, { t, seed: 350 + j });     // lane marks
  box(g, -30, 560, E.W + 60, 44, '#1f2533', { r: 8, line: ch(0.6), lw: 3.5, t, seed: 360 });                                   // shelter roof
  for (const x of [18, 1062]) stroke(g, [[x, 600], [x, FL]], ch(0.5), 8, { t, seed: 361 + x });
  stroke(g, [[990, FL], [990, 690]], ch(0.55), 6, { t, seed: 363 }); box(g, 930, 630, 120, 66, '#2a5a7a', { r: 12, line: ch(0.7), lw: 3, t, seed: 364 });
  hand(g, 'BUS', 990, 664, { size: 36, color: '#f3ecdd' });
}
function bus(g, x, t) {
  const y = FL - 18, w = 1000, h = 540;
  box(g, x, y - h, w, h, '#2f4a5d', { r: 34, line: ch(0.65), lw: 4, t, seed: 400 });
  for (let i = 0; i < 6; i++) box(g, x + 50 + i * 152, y - h + 50, 124, 150, alpha('#a9d3e3', 0.55), { r: 12, line: ch(0.5), lw: 2.5, t, seed: 401 + i });
  box(g, x, y - 230, w, 30, '#c9a84a', { r: 4, line: null, t }); box(g, x + 760, y - 330, 120, 300, '#24394a', { r: 10, line: ch(0.5), lw: 2.5, t, seed: 410 });
  for (const wx of [x + 190, x + w - 200]) { ell(g, wx, y, 62, 62, '#0f0f14', { line: ch(0.6), lw: 3, t }); ell(g, wx, y, 22, 22, ch(0.5), { line: null, t }); }
  glow(g, x + w - 20, y - 110, 120, '#ffd27a', 0.5); ell(g, x + w - 26, y - 110, 18, 14, '#fff1c4', { line: null, t });
}
function bookFront(g, x, y, t, sc = 1, flip = -1) {               // an open book facing us; flip 0..1 = a page turning
  g.save(); g.translate(x, y); g.scale(sc, sc);
  box(g, -84, -58, 168, 116, '#7a3b34', { r: 8, line: ch(0.7), lw: 3, t, seed: 421 });
  shape(g, [[-78, -52], [-4, -46], [-4, 54], [-78, 48]], { fill: '#f6efe2', line: ch(0.6), lw: 2, t, seed: 422 }); shape(g, [[4, -46], [78, -52], [78, 48], [4, 54]], { fill: '#fbf6ec', line: ch(0.6), lw: 2, t, seed: 423 });
  for (let i = 0; i < 5; i++) { stroke(g, [[-66, -32 + i * 17], [-16, -28 + i * 17]], alpha('#6b5a50', 0.55), 2, { t, seed: 424 + i }); stroke(g, [[16, -28 + i * 17], [66, -32 + i * 17]], alpha('#6b5a50', 0.55), 2, { t, seed: 430 + i }); }
  if (flip >= 0 && flip < 1) { const w = 74 * Math.cos(flip * Math.PI); shape(g, [[0, -46], [w, -52 + 6 * Math.sin(flip * Math.PI)], [w, 48], [0, 54]], { fill: '#efe7d8', line: ch(0.7), lw: 2, t, seed: 436 }); }
  g.restore();
}
function busRight(g, t) {
  street(g, t);
  if (t > 6.6) return;                                           // he got on the bus
  const close = t > 5.0, info = arjun(g, RX, FL, AS, t, { expr: t < 5.3 ? 'determined' : 'happy', arms: close ? armsTo(t, 5.0, HOLD, { l: [0.12, 3.9], r: [0.5, 2.5], lh: 'grip', rh: 'fist' }, 0.3) : HOLD, look: close ? [0.4, -0.1] : [0, 0.55] });
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], hx = (ax + bx) / 2, hy = (ay + by) / 2 - 20;
  if (!close) { const f = ((t - 0.4) % 1.3) / 0.45; bookFront(g, hx, hy + 10, t, 0.78, t > 0.4 ? f : -1); }
  else { const [px, py] = info.handsW[0]; box(g, px - 40, py - 62, 80, 104, '#7a3b34', { r: 6, line: ch(0.7), lw: 3, t, seed: 420 }); }
  const k = pop(t, 5.15); if (k) { g.save(); g.translate(RX + 130, 980); g.scale(k, k); ell(g, 0, 0, 46, 46, '#2f9e4f', { line: ch(0.8), lw: 3, t }); stroke(g, [[-20, 2], [-5, 18], [22, -16]], '#ffffff', 9, { t }); g.restore(); }
}
registerShot('r1', { draw(g, t, info) {
  const mins = 9 * 60 + 20 * ease.inOut(prog(t, 0.4, 5.8)), bx = t < 6.4 ? lerp(-1100, 40, ease.out(prog(t, 5.7, 6.4))) : lerp(40, 1200, ease.in(prog(t, 6.75, 7.3)));
  frame(g, info.globalT, t, clockStr(mins), prog(t, 0, 0.25), () => { street(g, t); phoneCrowd(g, t); }, () => busRight(g, t),
    { over: () => { if (t > 5.6 && t < 7.4) bus(g, bx, t); } });
} });

// ================= ROUND 2 (10.5 - 18 s): park, 6 PM, everyone starts push-ups. Left: one by one they give up and lie there with the phone.
// Right: Arjun keeps going; the count climbs. =================
const PROWS = [{ y: 905, s: 0.19, xs: [45, 175, 305, 435] }, { y: 1080, s: 0.25, xs: [45, 210, 375] }, { y: 1300, s: 0.32, xs: [62, 228, 394] }, { y: FL, s: 0.41, xs: [80, 330] }];
function tree(g, x, y, s, t, seed) {
  stroke(g, [[x, y], [x - 4 * s, y - 120 * s]], '#2a2230', 18 * s, { t, seed }); stroke(g, [[x, y], [x - 4 * s, y - 120 * s]], ch(0.35), 3, { t, seed: seed + 1 });
  for (const [dx, dy, r] of [[-46, -150, 62], [40, -160, 66], [0, -210, 70]]) ell(g, x + dx * s, y + dy * s, r * s, r * 0.9 * s, '#1c2a24', { line: ch(0.4), lw: 3, t, seed: seed + dx });
}
function park(g, t, warm) {
  g.fillStyle = NIGHT.bg; g.fillRect(0, 0, E.W, E.H);
  const sk = g.createLinearGradient(0, 330, 0, 900); sk.addColorStop(0, '#15131d'); sk.addColorStop(1, warm ? '#3a2834' : '#1f2030'); g.fillStyle = sk; g.fillRect(0, 330, E.W, 570);
  g.fillStyle = '#141a17'; g.fillRect(0, 880, E.W, FL - 880); stroke(g, [[-10, 880], [E.W + 10, 878]], ch(0.3), 3, { t, seed: 371 });
  if (!warm) glow(g, 270, 1250, 520, '#9fb0d0', 0.08);
  tree(g, warm ? 960 : 110, 880, 1.2, t, 372); tree(g, warm ? 640 : 420, 880, 0.9, t, 380);
  if (warm) { stroke(g, [[1040, FL], [1040, 600], [990, 575]], ch(0.55), 7, { t, seed: 390 }); ell(g, 985, 582, 22, 12, '#ffe2a0', { line: ch(0.6), lw: 2, t }); glow(g, 985, 620, 420, '#ffcf7a', 0.2); }
  floor(g, 0, E.W, t);
}
function pushCrowd(g, t) {
  const ph = t / 0.95, kRep = (1 - Math.cos(ph * Math.PI * 2)) / 2;
  let i = 0;
  PROWS.forEach((R, ri) => {
    R.xs.forEach((x) => {
      const who = whoOf(i, ri), s = R.s, q = 1.3 + ((i * 5) % 12) * 0.36, down = ease.out(prog(t, q, q + 0.35)), k = lerp(kRep, 1, down);
      pushup(g, x, R.y - 4, s, k, { t, who, expr: 'determined', sweat: clamp((t - q + 1.2) / 1.2) * (1 - down) });
      if (down > 0 && down < 1) for (let j = 0; j < 3; j++) ell(g, x + (40 + j * 60) * s, R.y - 10 - down * 30 * s * (j + 1), 10 * s * (1 + j * 0.3), 8 * s, alpha(CHALK, 0.4 * (1 - down)), { line: null, t });   // flop dust
      if (t > q + 0.7) { const hx = x + 232 * s, hy = R.y - 96 * s, a = clamp((t - q - 0.7) * 3); glow(g, hx - 30 * s, hy, 90 * s, CYAN, 0.28 * a);
        g.save(); g.globalAlpha *= a; box(g, hx - 12 * s, hy - 34 * s, 22 * s, 44 * s, '#7cecf2', { r: 4 * s, line: ch(0.5), lw: 1.6, t }); g.restore(); }
      i++;
    });
    if (ri < PROWS.length - 1) { g.fillStyle = alpha(NIGHT.bg, 0.16); g.fillRect(0, 0, MID, E.H); }
  });
}
const REP = 0.95;
function pushRight(g, t) {
  park(g, t, true);
  const ph = t / REP, k = (1 - Math.cos(ph * Math.PI * 2)) / 2, reps = Math.floor(ph);
  if (reps > 0) { const kk = pop(t, reps * REP) || 1; g.save(); g.translate(RX, 1010); g.scale(kk, kk); bigText(g, String(reps), 0, 0, 220, C1, 1); g.restore(); }
  box(g, 600, FL - 16, 440, 16, '#3b3446', { r: 6, line: ch(0.5), lw: 2.5, t, seed: 270 });
  pushup(g, 790, FL - 14, 1.05, k, { t, expr: 'determined', sweat: clamp(t / 4) });
  box(g, 1015, FL - 86, 30, 70, '#5ec8e8', { r: 8, line: ch(0.6), lw: 2.5, t, seed: 271 });                                     // water bottle
}
registerShot('r2', { draw(g, t, info) {
  frame(g, info.globalT, t, '6:00 PM', prog(t, 0, 0.25), () => { park(g, t, false); pushCrowd(g, t); }, () => pushRight(g, t));
} });

// ================= ROUND 3 (18 - 25 s): RESULT: FAIL for everyone. Left: crumple, throw, turn around and walk away. Right: pin it up, fist, start again. =================
function failCrowd(g, t) {
  crowd(g, (p) => {
    const ts = 3.0 + (p.i % 5) * 0.22 + (3 - p.ri) * 0.12, w = ease.in(prog(t, ts, ts + 3.2)), sc = p.s / 0.44;
    if (w >= 1) return;
    if (t < ts) {
      const has = t > 0.3 + p.i * 0.015, cr = ease.inOut(prog(t, 1.8, 2.2)), th = prog(t, 2.3, 2.9);
      let arms = REST;
      if (has && th <= 0) arms = HOLD;
      else if (th > 0) { const u = ease.out(clamp(th / 0.4)), d = ease.inOut(prog(th, 0.55, 1)); arms = { l: [lerp(0.12, 0.05, u), lerp(3.9, 0.05, u)], r: [lerp(lerp(0.12, 2.4, u), 0.05, d), lerp(lerp(3.9, 0.5, u), 0.05, d)], lh: 'relax', rh: 'relax' }; }
      const info = crowdMan(g, p, t, { expr: t < 1.2 ? 'worried' : 'sad', arms, look: [0, 0.45] });
      if (has && th <= 0) { const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1]; miniPaper(g, (ax + bx) / 2, (ay + by) / 2 - 10 * p.s, p.s * 1.25, t, cr); }
      if (th > 0 && th < 1) { const f = ease.out(th); g.save(); g.globalAlpha *= 1 - f; miniPaper(g, p.x + 30 * p.s - 300 * f * sc, p.y - 330 * p.s - Math.sin(f * Math.PI) * 240 * sc, p.s * 1.25, t, 1); g.restore(); }
      return;
    }
    g.save(); g.globalAlpha *= 1 - w;                             // walking away into the dark, back to us
    person(g, { x: p.x + Math.sin(p.seed) * 40 * w, y: p.y - 330 * w * sc, s: p.s * (1 - 0.5 * w), t, who: p.who, seed: p.seed, legs: 'walk', walkPh: t * 7 + p.seed, back: true, arms: walkArms(t * 7 + p.seed, 0.2) });
    g.restore();
  });
  for (let j = 0; j < 7; j++) { const k = prog(t, 2.6 + j * 0.05, 3.0 + j * 0.05); if (k > 0) miniPaper(g, 40 + j * 70, FL - 18 + (j % 2) * 6, 0.5, t, 1); }   // crumpled balls left on the floor
}
function failRight(g, t) {
  bgR(g, t, 0.5);
  box(g, 600, 560, 210, 300, '#2b2420', { r: 8, line: ch(0.6), lw: 3, t, seed: 151 });                                           // cork board
  const fly = ease.inOut(prog(t, 2.2, 2.8)), pinned = t > 2.8;
  const arms = t < 0.3 ? REST : t < 2.2 ? HOLD : t < 3.0 ? armsTo(t, 2.2, HOLD, REST, 0.3) : t < 4.4 ? armsTo(t, 3.0, REST, FIST, 0.3) : armsTo(t, 4.4, FIST, HOLD, 0.35);
  const info = arjun(g, 860, FL, AS, t, { expr: t < 1.4 ? 'worried' : t < 3.0 ? 'grit' : 'determined', arms, look: t < 2.2 ? [0, 0.45] : t < 3.0 ? [-0.6, -0.2] : t < 4.4 ? [0, 0] : [0, 0.5] });
  const [ax, ay] = info.handsW[0], [bx, by] = info.handsW[1], hx = (ax + bx) / 2, hy = (ay + by) / 2;
  if (t > 0.3 && !pinned) resultPaper(g, lerp(hx, 705, fly), lerp(hy - 20, 690, fly) - Math.sin(fly * Math.PI) * 70, t, lerp(0.6, 0.75, fly) * (pop(t, 0.3) || 1), lerp(0, -0.06, fly));
  if (pinned) { resultPaper(g, 705, 690, t, 0.75, -0.06); ell(g, 705, 620, 8, 8, '#e2574c', { line: ch(0.6), lw: 2, t }); }
  if (t > 3.8) { const k = pop(t, 3.8) || 1; g.save(); g.translate(705, 812); g.scale(k, k); box(g, -70, -30, 140, 60, '#ffe27a', { r: 4, line: ch(0.6), lw: 2, t, seed: 152 }); hand(g, 'TRY #2', 0, 2, { size: 30, color: '#4a3a30' }); g.restore(); }
  if (t > 4.6) book(g, hx, hy - 30, t, 0.55);
}
registerShot('r3', { draw(g, t, info) {
  frame(g, info.globalT, t, 'RESULT: FAIL', prog(t, 0, 0.25), () => { bgL(g, t); failCrowd(g, t); }, () => failRight(g, t), { chipCol: RED });
} });

// ================= RESULT (25 - 31 s): 1 saal baad. Left: still on the phone, then they all look over. Right: PASS, sunrise, Chhotu in flower. =================
function sparkles(g, t, x0, x1) { for (let j = 0; j < 14; j++) { const x = x0 + ((j * 97.3) % (x1 - x0)), y = ((t * 120 + j * 173) % 1300) + 350; ell(g, x, y, 5, 5, alpha(j % 2 ? '#ffd23f' : CHALK, 0.7), { line: null, t }); } }
function winRight(g, t) {
  sunrise(g, t, 1, 1330);
  glow(g, RX, 1150, 420, '#ffd27a', 0.18);
  g.save(); g.translate(1010, FL); chhotu(g, 0, 0, 52, t, { stage: 3 }); g.restore();
  const up = { l: [0.5, 2.5], r: [2.3, 0.45], lh: 'fist', rh: 'grip' };
  const info = arjun(g, 780, FL, AS, t, { expr: t < 0.5 ? 'determined' : 'happy', arms: armsTo(t, 0.4, REST, up, 0.35), look: [0, -0.15] });
  if (t > 0.55) { const [hx, hy] = info.handsW[1]; resultPaper(g, hx + 6, hy - 92, t, 0.62 * (pop(t, 0.55) || 1), 0.08, true); }
  if (t > 0.6) sparkles(g, t, MID + 20, E.W - 20);
}
registerShot('r4', { draw(g, t, info) {
  frame(g, info.globalT, t, '1 SAAL BAAD', prog(t, 0, 0.25), () => {
    bgL(g, t);
    phoneCrowd(g, t, { lean: 0.03, noIcons: t > 2.6, look: (p) => lookAt(t, p.i, 2.6, 99, [0.95, -0.05], [0, 0.6]), lower: (p) => ease.inOut(prog(t, 2.6 + (p.i % 7) * 0.025, 2.9 + (p.i % 7) * 0.025)), expr: () => (t < 2.6 ? 'tired' : 'surprised') });
  }, () => winRight(g, t), { chipCol: C1 });
} });

// ================= END (31 - 37.5 s): one man leaves the crowd and walks into the light. The question. =================
registerShot('e01', { draw(g, t, info) {
  const divA = 1 - prog(t, 0.6, 1.4), headA = 1 - prog(t, 0, 0.35);
  side(g, 'L', () => { bgL(g, t); phoneCrowd(g, t, { noIcons: true, look: () => [0.95, -0.05], lower: () => 1, expr: () => 'neutral', skip: WALKER }); });
  side(g, 'R', () => { sunrise(g, t, 1, 1330); g.save(); g.translate(1010, FL); chhotu(g, 0, 0, 52, t, { stage: 3 }); g.restore(); });
  divider(g, t, divA); header(g, info.globalT, t, headA);
  // the walker: steps out of the front row, grows into the light, his hoodie warms up
  const W0 = ROWS[3], wx0 = W0.xs[2], k = ease.inOut(prog(t, 1.0, 3.6)), walking = k > 0 && k < 1;
  const who = { ...whoOf(WALKER, 3) }; who.topColor = lerpCol(who.topColor, '#d9893a', k); who.topShade = lerpCol(who.topShade, '#b06a26', k);
  if (k > 0.3) glow(g, lerp(wx0, 640, k), FL - 220, 260, '#ffcf7a', 0.12 * k);
  person(g, { x: lerp(wx0, 640, k), y: FL, s: lerp(W0.s, 0.8, k), t, who, seed: 3, legs: walking ? 'walk' : 'stand', walkPh: t * 8, expr: k < 1 ? 'determined' : 'confident', look: [0.6, 0], arms: walking ? walkArms(t * 8, 0.18) : k >= 1 ? FIST : REST });
  arjun(g, 900, FL, AS, t, { expr: 'happy', arms: t > 3.7 ? armsTo(t, 3.7, REST, { l: [0.05, 0.05], r: [2.4, 0.55], lh: 'relax', rh: 'wave' }, 0.35) : REST, look: [-0.6, 0] });
  // the question
  bigText(g, 'Tum kaun ho?', 540, 245, 104, '#fffaf0', prog(t, 0.4, 0.7), false);
  const q = prog(t, 1.3, 1.6); if (q > 0) { g.save(); g.globalAlpha *= clamp(q * 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 100px Fredoka'; g.lineJoin = 'round'; g.lineWidth = 15; g.strokeStyle = '#0b0a0f';
    g.strokeText('99%', 340, 385); g.fillStyle = C99; g.fillText('99%', 340, 385); g.font = '700 70px Fredoka'; g.strokeText('ya', 540, 392); g.fillStyle = CHALK; g.fillText('ya', 540, 392);
    g.font = '700 100px Fredoka'; g.strokeText('1%?', 725, 385); g.fillStyle = C1; g.shadowColor = C1; g.shadowBlur = 16; g.fillText('1%?', 725, 385); g.restore(); }
  hand(g, 'Comment karo', 540, 500, { size: 58, color: CHALK, a: prog(t, 2.6, 2.9) });
} });
