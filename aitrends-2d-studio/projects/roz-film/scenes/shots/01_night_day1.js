// shots/01_night_day1.js — A: the night before (plan + "Kal se... sab badlega"), B: Day 1 high.
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, sticky, person, head, ARMS, pushup, dayLabel, paper, cam, blinkAt, armsTo } from '../lib/toon.js';
import { room, deskFront, terrace, burrito, phoneObj, bigClock, TIMES, GY, windowAt, notebook } from '../lib/sets.js';
import { talkFor, insertArm, partial, birds, speedLines, dustPuff, sparkles } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, PAL } from '../cast.js';
import { shotCam, toScreen, darkness, lightPool, castShadow, texture } from '../lib/cine.js';

// ---- the night before (cinematic pass): warm lamp vs. purple night, the camera moves in on the work ----
const NIGHTP = '#140f2e';
const bokeh = (g, t, c, n = 9, y = 40, a = 0.22) => layer(g, c, 1.6, (g) => { for (let i = 0; i < n; i++) { const x = -200 + i * 290 + Math.sin(i * 2.3) * 60, yy = y + Math.sin(i * 1.7) * 30, tw = 0.8 + 0.2 * Math.sin(t * 2 + i); lightPool(g, x, yy, 70 + (i % 3) * 18, '#ffcf7a', a * tw); } });
const DESK_A = { l: [0.5, 1.2], r: [0.5, 1.2] }, DESK_THINK = { l: [0.5, 1.2], r: [0.28, 2.0] };

// a01 — wide establishing at 11:48 PM, then a slow push into the lamp-lit desk where he is writing (pauses to think, writes again)
registerShot('a01', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: -60, y: 0, z: 1.0 }], [0.5, { x: -50, y: 0, z: 1.0 }], [info.dur, { x: 1330 - 960 - 60, y: 600 - 540, z: 1.32 }, 'inOut']]);
  const wr = Math.sin(t * 11) * 0.07 + Math.sin(t * 17) * 0.03;   // busy elbows: typing
  const arms = { ...DESK_A, l: [DESK_A.l[0], DESK_A.l[1] + wr], r: [DESK_A.r[0], DESK_A.r[1] - wr] }, tilt = 0.04 * Math.sin(t * 1.3);
  const heroOpts = { x: 1330, y: GY - 60, s: 0.82, back: true, legs: 'none', arms, tilt, t };
  room(g, t, c, { time: 'night', cine: true, autoLight: false, heroAt: 'desk', notes: [], deskArms: arms, deskTilt: tilt,
    wallFx: (g) => castShadow(g, (x) => person(x, heroOpts), { anchor: [1330, 820], sx: 1.3, sy: 1.15, skewX: -0.28, dx: -150, dy: -30, a: 0.38 }) });
  const [lx, ly] = toScreen(c, 1470, 560), [wx, wy] = toScreen(c, 330, 370), [fx, fy] = toScreen(c, 960, 100, 0.98);
  darkness(g, NIGHTP, 0.66, [{ x: lx, y: ly, r: 640 * c.z, sy: 0.85, k: 0.95 }, { x: wx, y: wy, r: 340 * c.z, k: 0.45 }, { x: fx, y: fy, r: 1500, sy: 0.12, k: 0.35 }]);
  lightPool(g, lx, ly, 420 * c.z, '#ffcf7a', 0.2);
  bokeh(g, t, c);
  FX.dust(g, t, { count: 26, color: '#ffe7b8', a: 0.25 });
  dayLabel(g, t, '11:48', 'RAAT', { at: 0.5, size: 78, color: '#f6a24a' });
  paper(g);
}});

// a01k — over-the-shoulder insert at the desk: both hands type on the laptop (keys light up, text grows on screen),
// then the left hand leaves the keys and turns a page of the open book. Lamp warm from the right, cool screen light on the hands.
const KEYS_L = Array.from({ length: 6 }, (_, i) => ({ t: 0.06 + 0.19 * i + 0.03 * Math.sin(i * 2.7), c: [1, 3, 2, 4, 0, 3][i], r: [1, 0, 2, 1, 1, 0][i] }));
const KEYS_R = Array.from({ length: 11 }, (_, i) => ({ t: 0.14 + 0.18 * i + 0.03 * Math.sin(i * 1.9 + 1), c: 6 + [2, 4, 1, 3, 5, 0, 2, 4, 1, 3, 2][i], r: [0, 1, 2, 1, 0, 2, 1, 0, 1, 2, 1][i] }));
const keyXY = (c, r) => [774 + c * 60 + 27 + r * 12, 484 + r * 60 + 26];
const BOOK = { x: 360, y: 660, rot: -0.1, w: 250, h: 230 };
const bookW = (x, y) => [BOOK.x + x * Math.cos(BOOK.rot) - y * Math.sin(BOOK.rot), BOOK.y + x * Math.sin(BOOK.rot) + y * Math.cos(BOOK.rot)];
function typingHand(t, P) {   // position glides key to key; dip = 1 at the moment of a press
  let i = P.findIndex(p => p.t > t + 0.09); if (i < 0) i = P.length; const cur = P[Math.max(0, i - 1)], prev = P[Math.max(0, i - 2)];
  const nx = i < P.length ? P[i] : cur, k = i < P.length ? ease.inOut(prog(t, nx.t - 0.1, nx.t - 0.02)) : 0;
  const a = keyXY(cur.c, cur.r), b = keyXY(nx.c, nx.r); let dip = 0; for (const p of P) dip = Math.max(dip, Math.exp(-(((t - p.t) / 0.035) ** 2)));
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), dip };
}
// arm seen from above: sleeve from off-frame (sx, sy) to the wrist, back of the hand, four fingers together toward (tx, ty).
// fk[i] = reach of each finger (1 = resting; > 1 = pressing forward), side -1 = his left hand (thumb on screen-right)
function deskArm(g, sx, sy, tx, ty, side, t, fk = [1, 1, 1, 1], k = 1.15) {
  const ang = Math.atan2(ty - sy, tx - sx), ux = Math.cos(ang), uy = Math.sin(ang), Lh = 215 * k;   // fingertip -> wrist distance
  const wx = tx - ux * Lh, wy = ty - uy * Lh, mx = lerp(sx, wx, 0.5) - side * 40, my = lerp(sy, wy, 0.5);
  tube(g, [[sx, sy], [mx, my], [wx - ux * 30, wy - uy * 30]], 150 * k, HERO.topColor, { t, seed: 310 + side, lw: 6 });
  tube(g, [[wx - ux * 62, wy - uy * 62], [wx - ux * 30, wy - uy * 30]], 156 * k, HERO.topShade, { t, seed: 314 + side, lw: 6, amp: 0.5 });   // cuff
  g.save(); g.translate(wx, wy); g.rotate(ang - Math.PI / 2); g.scale(k, k);   // local +y = toward the fingertips
  const ts = side, sk = HERO.skin, sd = HERO.skinShade;
  tube(g, [[ts * 46, 30], [ts * 78, 92], [ts * 74, 128]], 30, sk, { t, seed: 320, lw: 3.6, amp: 0.4 });   // thumb, tucked toward the spacebar
  [[-ts * 48, 0.74], [-ts * 16, 0.94], [ts * 16, 1.0], [ts * 48, 0.92]].forEach(([fx, L], i) => { const len = 98 * L * fk[3 - i];   // pinky .. index
    tube(g, [[fx, 92], [fx * 1.06, 92 + len * 0.55], [fx * 1.1, 92 + len]], 29, sk, { t, seed: 330 + i, lw: 3.6, amp: 0.4 }); });
  shape(g, [[-62, 0], [62, 0], [72, 60], [64, 104], [-64, 104], [-72, 60]], { fill: sk, t, seed: 340, lw: 4, amp: 0.6 });   // back of the hand
  for (const fx of [-48, -16, 16, 48]) stroke(g, [[fx - 6, 96], [fx + 6, 96]], alpha(sd, 0.8), 3, { t, amp: 0.3 });           // knuckles
  stroke(g, [[-30, 34], [-8, 62]], alpha(sd, 0.5), 2.5, { t, amp: 0.3 }); stroke(g, [[22, 30], [10, 60]], alpha(sd, 0.5), 2.5, { t, amp: 0.3 });
  g.restore();
}
const fingersFor = (P, t) => { const f = [1, 1, 1, 1].map((v, i) => v + 0.05 * Math.sin(t * 13 + i * 1.9)); for (const p of P) { const d = Math.exp(-(((t - p.t) / 0.04) ** 2)); const i = p.c % 4; f[i] += 0.22 * d; f[(i + 2) % 4] -= 0.08 * d; } return f; };
registerShot('a01k', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: 70, y: 30, z: 1.1 }], [1.15, { x: 40, y: 40, z: 1.15 }], [1.6, { x: -170, y: 70, z: 1.2 }, 'inOut'], [info.dur, { x: -200, y: 70, z: 1.22 }]]);
  const flip = ease.inOut(prog(t, 1.45, 2.0)), th = Math.PI * flip;
  // hands: the right hand types the whole shot; the left types, then travels to the book corner and rides the turning page's edge
  const R = typingHand(t, KEYS_R), Lk = typingHand(Math.min(t, 1.1), KEYS_L);
  const corner = bookW(BOOK.w * Math.cos(th) * 0.9, 95 - Math.sin(th) * 45), go = ease.inOut(prog(t, 1.12, 1.45));
  const L = { x: lerp(Lk.x, corner[0], go), y: lerp(Lk.y, corner[1], go) - Math.sin(go * Math.PI) * 60, dip: t < 1.1 ? Lk.dip : 0 };
  const fL = t < 1.1 ? fingersFor(KEYS_L, t) : [1, 1, 1, 1].map((v, i) => v + 0.12 * go * (i === 3 ? 1 : 0)), fR = fingersFor(KEYS_R, t);
  const armL = (g) => deskArm(g, 360, 1500, L.x + 30 * (1 - go), L.y + 20 * (1 - go) + L.dip * 6, -1, t, fL);
  const armR = (g) => deskArm(g, 1700, 1500, R.x - 30, R.y + 20 + R.dip * 6, 1, t, fR);
  const typed = KEYS_L.filter(p => p.t <= t).length + KEYS_R.filter(p => p.t <= t).length;
  layer(g, c, 1, (g) => {
    g.fillStyle = '#8a5a3c'; g.fillRect(-600, -500, 3100, 2100); for (let i = 0; i < 18; i++) stroke(g, [[-500, i * 120 - 260], [2500, i * 120 - 230]], alpha('#4a2c18', 0.22), 3, { t }); texture(g, -600, -500, 3100, 2100, 0.35);
    // laptop: screen at the top (text grows with every key press), keyboard deck, trackpad
    castShadow(g, (x) => { x.fillStyle = '#000'; x.fillRect(700, 40, 820, 870); }, { dx: -26, dy: 24, a: 0.4, res: 0.15 });
    box(g, 730, 40, 760, 390, '#2a2a36', { r: 14, t, seed: 201, lw: 5 }); box(g, 758, 66, 704, 336, '#dfe8fb', { r: 4, t, seed: 202, lw: 3 });
    { let n = typed + 46, y = 110; const per = 26; for (let ln = 0; n > 0 && ln < 8; ln++, y += 34) { const k = Math.min(per, n); n -= k; g.fillStyle = alpha('#2a3a6a', ln === 0 ? 0.75 : 0.42); g.fillRect(790, y, k * 23, 13);
        if (n <= 0 && Math.sin(t * 9) > -0.2) { g.fillStyle = '#2a3a6a'; g.fillRect(790 + k * 23 + 6, y - 6, 4, 26); } } }
    box(g, 700, 430, 820, 480, '#4a4a5a', { r: 16, t, seed: 203, lw: 5 }); stroke(g, [[712, 434], [1508, 434]], alpha('#000', 0.35), 6, { t });
    const pressed = [...KEYS_L, ...KEYS_R].filter(p => Math.abs(t - p.t) < 0.07).map(p => p.c + ',' + p.r);
    for (let r = 0; r < 4; r++) for (let col = 0; col < 12; col++) { const [kx, ky] = keyXY(col, r), on = pressed.includes(col + ',' + r);
      g.fillStyle = on ? '#9aa6c8' : '#2e2e3a'; g.fillRect(kx - 26, ky - 24 + (on ? 3 : 0), 52, 48); g.fillStyle = on ? '#c4cde6' : '#3c3c4c'; g.fillRect(kx - 26, ky - 24 + (on ? 3 : 0), 52, 8); }
    g.fillStyle = '#2e2e3a'; g.fillRect(950, 728, 330, 44); box(g, 1010, 800, 200, 90, '#55556a', { r: 8, t, seed: 204, lw: 3 });
    // open book on the left; its right page turns over to the left
    g.save(); g.translate(BOOK.x, BOOK.y); g.rotate(BOOK.rot);
    castShadow(g, (x) => { x.fillStyle = '#000'; x.fillRect(-270, -250, 540, 500); }, { dx: -20, dy: 22, a: 0.4, res: 0.15 });
    box(g, -270, -250, 540, 500, '#3a6ea5', { r: 10, t, seed: 205, lw: 5 });
    const page = (x0, x1, seed, a = 0.45) => { box(g, Math.min(x0, x1), -BOOK.h, Math.abs(x1 - x0), BOOK.h * 2, PAL.paper, { r: 4, t, seed, lw: 3 }); const lo = Math.min(x0, x1) + 24, hi = Math.max(x0, x1) - 24;
      if (hi - lo > 30) for (let y = -190, i = 0; y < 200; y += 30, i++) { const L2 = (hi - lo) * (0.6 + 0.4 * Math.abs(Math.sin(seed * 1.3 + i * 2.1))); g.fillStyle = alpha('#4a4060', a); g.fillRect(lo, y, L2, 7); } };
    page(-BOOK.w, 0, 11); page(0, BOOK.w, flip > 0.5 ? 13 : 12);   // left page; right page (the next page shows once the turn is half way)
    if (flip > 0 && flip < 1) { const ex = BOOK.w * Math.cos(th), lift = Math.sin(th) * 40;   // the turning sheet: narrows over the spine, its free edge lifted
      g.fillStyle = alpha('#000', 0.18 * Math.sin(th)); g.fillRect(Math.min(0, ex) - (ex < 0 ? 40 : 0), -BOOK.h, Math.abs(ex) + 40, BOOK.h * 2);
      g.save(); g.beginPath(); g.moveTo(0, -BOOK.h); g.quadraticCurveTo(ex * 0.6, -BOOK.h - lift, ex, -BOOK.h - lift * 0.5); g.lineTo(ex, BOOK.h - lift * 0.5); g.quadraticCurveTo(ex * 0.6, BOOK.h - lift, 0, BOOK.h); g.closePath();
      g.fillStyle = th < Math.PI / 2 ? PAL.paper : '#e9dfcc'; g.fill(); g.lineWidth = 3; g.strokeStyle = LINE; g.stroke();
      g.clip(); const lo = Math.min(0, ex) + 20, wd = Math.abs(ex) - 40; if (wd > 20) for (let y = -190, i = 0; y < 200; y += 30, i++) { g.fillStyle = alpha('#4a4060', 0.4); g.fillRect(lo, y - lift * 0.5 * (1 - Math.abs(y) / 260), wd * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.1 + (th < Math.PI / 2 ? 15.6 : 18.2)))), 7); } g.restore(); }
    else if (flip >= 1) page(-BOOK.w, 0, 14);
    stroke(g, [[0, -BOOK.h], [0, BOOK.h]], alpha('#000', 0.3), 5, { t });
    g.restore();
    // arms with their soft shadows (lamp is top-right, so shadows fall down-left); a press tightens the shadow
    castShadow(g, armL, { dx: -30 + L.dip * 12, dy: 34 - L.dip * 12, a: 0.3 }); castShadow(g, armR, { dx: -30 + R.dip * 12, dy: 34 - R.dip * 12, a: 0.3 });
    armL(g); armR(g);
  });
  const [sx, sy] = toScreen(c, 1110, 250), [lx, ly] = toScreen(c, 1750, 120), [bx, by] = toScreen(c, 380, 650);
  const [kx, ky] = toScreen(c, 1100, 700);
  darkness(g, '#1c1236', 0.55, [{ x: sx, y: sy + 120, r: 700, sy: 0.8, k: 0.9 }, { x: kx, y: ky + 80, r: 760, sy: 0.75, k: 0.85 }, { x: lx, y: ly, r: 900, k: 0.85 }, { x: bx, y: by, r: 560, k: 0.75 }]);
  lightPool(g, lx, ly, 800, '#ffcf7a', 0.24); lightPool(g, kx, ky + 40, 620, '#b8d2ff', 0.2);   // warm lamp, cool screen spill on the hands
  FX.dust(g, t, { count: 22, color: '#ffe7b8', a: 0.25 }); paper(g);
}});

// a02 — insert: his hand presses two sticky notes onto the wall; shadows close in at each press; the camera travels note to note
registerShot('a02', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: -250, y: 0, z: 1.12 }], [0.75, { x: -240, y: 0, z: 1.12 }], [1.3, { x: 225, y: -10, z: 1.14 }], [info.dur, { x: 240, y: -10, z: 1.2 }, 'out']]); const T = TIMES.night;
  const n1 = ease.outBack(prog(t, 0.35, 0.6)), n2 = ease.outBack(prog(t, 1.35, 1.6));
  const hx = key(t, [[0, 900], [0.25, 790], [0.35, 760], [0.9, 860], [1.25, 1190], [1.35, 1210], [1.9, 1300], [2.6, 1500]]), hy = key(t, [[0, 1300], [0.25, 600], [0.35, 560], [0.9, 760], [1.25, 540], [1.35, 520], [1.9, 800], [2.6, 1400]]);
  const lift = clamp(Math.min(Math.abs(t - 0.38), Math.abs(t - 1.38)) / 0.35);   // 0 = pressing on the wall
  const notes = (g) => { if (n1 > 0) { g.save(); g.translate(720, 500); g.scale(n1, n1); sticky(g, 0, 0, 330, '5 AM\nGYM', { t, rot: -0.07 + 0.04 * Math.sin(prog(t, 0.35, 1.2) * 12) * (1 - prog(t, 0.35, 1.2)), size: 74 }); g.restore(); }
    if (n2 > 0) { g.save(); g.translate(1190, 470); g.scale(n2, n2); sticky(g, 0, 0, 330, 'PADHAI', { t, rot: 0.06, color: PAL.stickyPink, size: 74 }); g.restore(); } };
  const arm = (g) => insertArm(g, 1500, 1400, hx, hy, t, { w: 150, bend: -80, pose: lift < 0.3 ? 'spread' : 'open' });
  layer(g, c, 0.8, (g) => { g.fillStyle = T.wall; g.fillRect(-500, -300, 3000, 1800); texture(g, -500, -300, 3000, 1800, 0.34); for (let i = 0; i < 14; i++) stroke(g, [[i * 150 + 40, -100], [i * 150 + 52, 1200]], alpha('#000', 0.05), 3, { t }); });
  layer(g, c, 1, (g) => {
    castShadow(g, notes, { dx: -16, dy: -20, a: 0.4 });
    notes(g);
    castShadow(g, arm, { dx: -24 - lift * 60, dy: -30 - lift * 70, a: 0.22 + 0.08 * lift });
    arm(g);
  });
  const [lx, ly] = toScreen(c, 1780, 1000); darkness(g, NIGHTP, 0.6, [{ x: lx, y: ly, r: 1300, sy: 0.8, k: 0.95 }]); lightPool(g, lx, ly, 900, '#ffcf7a', 0.25);
  paper(g);
}});

// a03 — medium (front): eyes down on the plan, then up — "Kal se... sab badlega." — the camera punches in on the fist pump
registerShot('a03', { draw(g, t, info) {
  const tk = talkFor(info.globalT, 'd01');
  const tf = (E.words.find(w => w.lid === 'd01' && w.word.startsWith('badlega'))?.start ?? 1e9) - (info.globalT - t);
  const arms = armsTo(t, tf - 0.1, ARMS.front, { l: [0.35, 1.5], r: [0.6, 2.6], lh: 'open', rh: 'fist' }, 0.28);   // fist pump on 'badlega'
  const c = shotCam(t, [[0, { x: 30, y: 60, z: 1.4 }], [Math.max(0.5, tf - 0.08), { x: 10, y: 70, z: 1.52 }], [tf + 0.22, { x: 20, y: 60, z: 1.72 }, 'out'], [info.dur + 0.5, { x: 22, y: 58, z: 1.75 }]]);
  const down = t < 0.45, look = down ? [0.25, 0.9] : [0, 0.05];
  deskFront(g, t, c, { time: 'night', cine: true, autoLight: false, bgBlur: 3, expr: down ? 'neutral' : tk > 0 ? 'determined' : (t > tf + 0.6 ? 'smile' : 'determined'), talk: tk, look, arms, blink: blinkAt(t, 3.2, 1.1) || (t > 0.42 && t < 0.5), lampOn: true,
    front: (g) => { box(g, 1180, 790, 300, 120, '#ece6dc', { r: 6, t, seed: 3 }); stroke(g, [[1200, 830], [1440, 828]], alpha(LINE, 0.5), 3, { t }); stroke(g, [[1200, 860], [1380, 858]], alpha(LINE, 0.5), 3, { t }); } });
  const [fx, fy] = toScreen(c, 960, 640), [lx, ly] = toScreen(c, 1440, 730);
  darkness(g, NIGHTP, 0.58, [{ x: fx, y: fy, r: 620 * c.z, sy: 0.9, k: 0.75 }, { x: lx, y: ly, r: 520 * c.z, k: 0.95 }]);
  lightPool(g, (fx + lx) / 2, fy, 360 * c.z, '#ffcf7a', 0.16);   // warm key on the lamp side of his face
  FX.dust(g, t, { count: 24, color: '#ffe7b8', a: 0.25 });
  paper(g);
}});

// a04 — insert (top-down): phone alarm set 5:00 AM; the lamp clicks off
registerShot('a04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.08, z1: 1.0 }); const off = t > 1.5;
  layer(g, c, 1, (g) => {
    g.fillStyle = '#9a6b4b'; g.fillRect(-200, -200, 2400, 1500); for (let i = 0; i < 9; i++) stroke(g, [[-100, i * 140 + 30], [2100, i * 140 + 50]], alpha('#5a3a24', 0.25), 3, { t });
    phoneObj(g, 960, 540, 330, t, { rot: -0.08, content: (g, w, h) => { g.fillStyle = '#18223a'; g.fillRect(-w, -h, 2 * w, 2 * h); bigClock(g, '5:00', 'AM  •  ALARM ON', w, h); const k = ease.outBack(prog(t, 0.3, 0.6)); g.save(); g.translate(0, h * 0.3); g.scale(k, k); g.fillStyle = '#4ad66d'; g.beginPath(); g.roundRect(-60, -26, 120, 52, 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 0, 20, 0, 7); g.fill(); g.restore(); } });
    insertArm(g, 1500, 1300, key(t, [[0, 1250], [0.3, 1010], [0.8, 1250]]), key(t, [[0, 1250], [0.3, 640], [0.8, 1250]]), t, { w: 120, point: true, px: -30 });
  });
  if (!off) glow(g, 1700, 100, 900, '#ffd58a', 0.3); else veil(g, '#0a0818', 0.55 * clamp((t - 1.5) / 0.15));
  paper(g);
}});

// b01 — pre-dawn: phone on the nightstand rings 5:00 — label DAY 1
registerShot('b01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, x0: 10, x1: -10 }); const T = TIMES.dawn; const sh = shake(t, 4, 30);
  blurLayer(g, 9, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); windowAt(g, 1100, 120, 520, 460, T, t); burrito(g, 200, 560, 1.4, t, { expr: 'sleepy' }); }, c, 0.6);
  veil(g, '#0c1030', 0.25);
  layer(g, c, 1, (g) => { box(g, 380, 760, 1160, 500, '#8a6248', { r: 10, t, seed: 4 }); phoneObj(g, 960 + sh[0], 640 + sh[1] * 0.5, 190, t, { rot: Math.PI / 2 + 0.05 + sh[0] * 0.01, ring: true, glowC: '#bcd4ff', content: (g, w, h) => { g.rotate(-Math.PI / 2); bigClock(g, '5:00', 'ALARM', h, w); } }); });
  dayLabel(g, t, 1, 'DAY', { at: 0.3 }); paper(g);
}});

// b02 — jumps out of bed, fists up: "Chalo! Day one!"
registerShot('b02', { draw(g, t, info) {
  const up = prog(t, 0.15, 0.55), land = t > 0.55; const tk = talkFor(info.globalT, 'd02');
  const sh = land && t < 0.8 ? shake(t, 10, 20) : [0, 0];
  const jy0 = -Math.sin(Math.PI * clamp(up)) * 160; const c = { ...cam(t, info.dur, { z0: 1.12, z1: 1.2, x0: -260, x1: -230, y0: 40, y1: 20 }), x: lerp(-300, -200, ease.inOut(up)) + sh[0], y: 30 + jy0 * 0.45 + sh[1] };   // camera follows the jump
  room(g, t, c, { time: 'dawn', notes: [], extra: (g) => {
    if (t < 0.15) burrito(g, 170, 640, 1, t, { expr: 'surprised' });
    else { const jy = -Math.sin(Math.PI * clamp(up)) * 160; const sqz = t < 0.3 ? -Math.sin(Math.PI * clamp(up / 0.4)) * 0.9 : t > 0.55 ? Math.exp(-(t - 0.55) * 9) * Math.cos((t - 0.55) * 22) * 1.1 : 0; person(g, { x: lerp(300, 560, ease.out(up)), y: GY + 20 + jy, s: 1.1, t, squash: sqz, expr: tk > 0 ? 'big' : 'big', talk: tk, arms: ARMS.cheer, lean: (1 - clamp(up)) * -0.25 });
      shape(g, [[60, 640], [360, 600 - 60 * clamp(up)], [560, 660], [700, 720], [60, 720]], { fill: '#6f7bc9', t, seed: 9, lw: 5 }); }
  } });
  if (t > 0.2 && t < 0.9) speedLines(g, t, 900, 500, { a: 0.4 });
  emote(g, 'exclaim', 860, 130, 0.9, t, 0.35); paper(g);
}});

// b03 — rooftop sunrise: push-ups (wide, lateral drift, birds)
registerShot('b03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.06, x0: -80, x1: 80 }); const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 0.85);
  terrace(g, t, c, { time: 'sunrise', extra: (g) => pushup(g, 760, 925, 1.0, k, { t, expr: 'determined', sweat: 0.6 }) });
  birds(g, t, { y: 180 });
  FX.lensStreak(g, 1380, 560, 1800, '#fff0c8', 0.18);
  blurLayer(g, 12, (g) => { shape(g, [[-40, 1100], [-20, 840], [120, 800], [200, 860], [260, 1100]], { fill: '#6fae5a', t }); box(g, 0, 960, 240, 160, '#c46a3c', { r: 10, t }); }, c, 1.7);
  paper(g);
}});

// b04 — medium (low angle): sweaty grin + thumbs up — "Ho gaya... pehla din!"
registerShot('b04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.05, z1: 1.15, y0: 60, y1: 20 }); const tk = talkFor(info.globalT, 'd03'); const th = t > 1.3;
  terrace(g, t, { ...c, x: c.x + 200 }, { time: 'sunrise', matX: -300 });
  layer(g, c, 1, (g) => person(g, { x: 960, y: 1420, s: 1.7, t, expr: tk > 0 ? 'big' : th ? 'big' : 'smile', talk: tk, arms: armsTo(t, 1.25, ARMS.hips, ARMS.thumbs), thumb: t > 1.4, sweat: 1, blink: blinkAt(t, 2.8) }));
  if (th) sparkles(g, t, 1250, 330, 80, { n: 8, k: ease.out(prog(t, 1.3, 1.8)) });
  glow(g, 1500, 200, 500, '#fff1c0', 0.35);
  paper(g);
}});

// b05 — insert top-down: diary "DAY 1" + a big red tick drawn on
registerShot('b05', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.06, z1: 1.12, r: -0.03 });
  layer(g, c, 1, (g) => { g.fillStyle = '#9a6b4b'; g.fillRect(-300, -300, 2600, 1800);
    box(g, 360, 120, 1200, 860, '#3a6ea5', { r: 16, t, seed: 5 }); box(g, 390, 140, 560, 820, PAL.paper, { r: 6, t, seed: 6 }); box(g, 970, 140, 560, 820, PAL.paper, { r: 6, t, seed: 7 });
    for (let y = 220; y < 940; y += 52) { stroke(g, [[400, y], [940, y]], alpha(PAL.paperLine, 0.8), 2, { t, amp: 0.3 }); stroke(g, [[980, y], [1520, y]], alpha(PAL.paperLine, 0.8), 2, { t, amp: 0.3 }); }
    const wk = prog(t, 0.1, 0.9); g.save(); g.beginPath(); g.rect(1000, 200, 500 * wk, 200); g.clip(); hand(g, 'DAY 1', 1250, 300, { size: 130, color: '#2a3a6a' }); g.restore();
    const tk = prog(t, 1.0, 1.5); partial(g, [[1120, 620], [1210, 740], [1420, 470]], ease.out(tk), '#d64a33', 22, { t });
    const pen = tk > 0 ? [lerp(1120, 1420, tk), tk < 0.3 ? lerp(620, 740, tk / 0.3) : lerp(740, 470, (tk - 0.3) / 0.7)] : [1000 + 500 * wk, 330];
    insertArm(g, 1800, 1200, pen[0] + 60, pen[1] + 90, t, { w: 130, fist: true }); stroke(g, [[pen[0], pen[1]], [pen[0] + 90, pen[1] + 120]], '#222', 14, { t });
  });
  paper(g);
}});
