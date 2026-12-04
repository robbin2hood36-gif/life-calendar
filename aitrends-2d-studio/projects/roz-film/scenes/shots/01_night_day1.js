// shots/01_night_day1.js — A: the night before (plan + "Kal se... sab badlega"), B: Day 1 high.
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, hand, sticky, person, head, ARMS, pushup, dayLabel, paper, cam, blinkAt, armsTo } from '../lib/toon.js';
import { room, deskFront, terrace, burrito, phoneObj, bigClock, TIMES, GY, windowAt, notebook } from '../lib/sets.js';
import { talkFor, insertArm, partial, birds, speedLines, dustPuff, sparkles } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, PAL } from '../cast.js';

// a01 — establishing: night bedroom, hero writing at the desk (back view), slow push toward the desk
registerShot('a01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.16, x0: -40, x1: 210, y0: 10, y1: -30 });
  room(g, t, c, { time: 'night', heroAt: 'desk', notes: [] });
  FX.dust(g, t, { count: 40, color: '#ffe7b8', a: 0.3 });
  dayLabel(g, t, '11:48', 'RAAT', { at: 0.5, size: 78, color: '#f6a24a' });
  paper(g);
}});

// a02 — insert: hand slaps two sticky notes onto the wall
registerShot('a02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.04, z1: 1.1, x0: -20, x1: 30 }); const T = TIMES.night;
  layer(g, c, 0.8, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1700); for (let i = 0; i < 14; i++) stroke(g, [[i * 150 + 40, -100], [i * 150 + 52, 1200]], alpha('#000', 0.05), 3, { t }); glow(g, 1500, 900, 700, '#ffd58a', 0.25); });
  const n1 = ease.outBack(prog(t, 0.35, 0.6)), n2 = ease.outBack(prog(t, 1.35, 1.6));
  layer(g, c, 1, (g) => {
    if (n1 > 0) { g.save(); g.translate(720, 500); g.scale(n1, n1); sticky(g, 0, 0, 330, '5 AM\nGYM', { t, rot: -0.07 + 0.04 * Math.sin(prog(t, 0.35, 1.2) * 12) * (1 - prog(t, 0.35, 1.2)), size: 74 }); g.restore(); }
    if (n2 > 0) { g.save(); g.translate(1190, 470); g.scale(n2, n2); sticky(g, 0, 0, 330, 'PADHAI', { t, rot: 0.06, color: PAL.stickyPink, size: 74 }); g.restore(); }
    // the hand: reaches note 1, pulls back, reaches note 2
    const hx = key(t, [[0, 900], [0.35, 760], [0.9, 860], [1.35, 1210], [1.9, 1300], [2.6, 1500]]), hy = key(t, [[0, 1300], [0.35, 560], [0.9, 760], [1.35, 520], [1.9, 800], [2.6, 1400]]);
    insertArm(g, 1500, 1400, hx, hy, t, { w: 150, bend: -80 });
  });
  blurLayer(g, 10, (g) => { shape(g, [[1600, 760], [1820, 700], [1900, 880], [1700, 960]], { fill: '#f2c25a', t }); glow(g, 1720, 900, 300, '#ffd58a', 0.5); }, c, 1.6);
  paper(g);
}});

// a03 — medium (front): leans back, determined smile — "Kal se... sab badlega."
registerShot('a03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.12, y0: 40, y1: -10, x0: 20, x1: -20 });
  const tk = talkFor(info.globalT, 'd01');
  const tf = (E.words.find(w => w.lid === 'd01' && w.word.startsWith('badlega'))?.start ?? 1e9) - (info.globalT - t);
  const arms = armsTo(t, tf - 0.1, ARMS.front, { l: [0.35, 1.5], r: [0.6, 2.6], lh: 'open', rh: 'fist' }, 0.28);   // fist pump on 'badlega'
  deskFront(g, t, c, { time: 'night', expr: tk > 0 ? 'determined' : (t > 2.2 ? 'smile' : 'determined'), talk: tk, arms, blink: blinkAt(t, 3.2, 1.1), lampOn: true,
    front: (g) => { box(g, 1180, 790, 300, 120, '#ece6dc', { r: 6, t, seed: 3 }); stroke(g, [[1200, 830], [1440, 828]], alpha(LINE, 0.5), 3, { t }); stroke(g, [[1200, 860], [1380, 858]], alpha(LINE, 0.5), 3, { t }); } });
  FX.dust(g, t, { count: 30, color: '#ffe7b8', a: 0.3 });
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
  const c = { ...cam(t, info.dur, { z0: 1.12, z1: 1.2, x0: -260, x1: -230, y0: 40, y1: 20 }), x: -250 + sh[0], y: 30 + sh[1] };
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
