// shots/02_day2_doubt.js — C: rainy Day 2, the Doubt appears ("aaj rehne do… kal se pakka"); D: skipped days, the feed, the low point.
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, sticky, person, head, ARMS, doubt, dayLabel, paper, cam, blinkAt, boil } from '../lib/toon.js';
import { room, burrito, phoneObj, bigClock, TIMES, GY, windowAt, sky, calendar, sneakers } from '../lib/sets.js';
import { talkFor, speaking, insertArm, partial, speedLines, sparkles } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, DOUBT, PAL } from '../cast.js';

const rainWall = (g, t, a = 0.18) => { const r = rng(3); g.save(); g.globalAlpha = a; g.fillStyle = '#1a2040'; for (let i = 0; i < 40; i++) { const x = r() * E.W, y = ((r() * E.H + t * 120 * (0.6 + r())) % (E.H + 200)) - 100; g.fillRect(x, y, 6, 40 + r() * 40); } g.restore(); };

// c01 — window close: rain on the glass, lightning; DAY 2
registerShot('c01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.1, x0: 20, x1: -20 }); const T = TIMES.rain;
  layer(g, c, 1, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); windowAt(g, 360, 90, 1200, 820, T, t, { rain: true }); });
  FX.rain(g, t, { count: 160, color: '#e6eeff', a: 0.35 });
  const fl = Math.max(0, 1 - Math.abs(t - 0.7) / 0.12) + Math.max(0, 1 - Math.abs(t - 0.95) / 0.08) * 0.6; if (fl > 0) veil(g, '#ffffff', 0.35 * fl);
  dayLabel(g, t, 2, 'DAY', { at: 0.3, color: '#f6a24a' });
  paper(g);
}});

// c02 — phone rings 5:00, a hand from the blanket hits snooze
registerShot('c02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.05, z1: 1.1 }); const T = TIMES.rain; const hit = t > 1.3; const sh = hit ? [0, 0] : shake(t, 4, 30);
  blurLayer(g, 8, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); windowAt(g, 1150, 80, 600, 500, T, t, { rain: true }); }, c, 0.6);
  layer(g, c, 1, (g) => {
    box(g, -100, 720, 900, 600, '#6f7bc9', { r: 40, t, seed: 3 });   // blanket edge (left)
    box(g, 820, 760, 900, 520, '#8a6248', { r: 10, t, seed: 4 });
    phoneObj(g, 1220 + sh[0], 650 + sh[1], 180, t, { rot: Math.PI / 2, ring: !hit, glowC: '#bcd4ff', content: (g, w, h) => { g.rotate(-Math.PI / 2); bigClock(g, hit ? '5:09' : '5:00', hit ? 'SNOOZE 💤'.replace('💤', '') : 'ALARM', h, w); } });
    const hx = key(t, [[0, 300], [0.6, 300], [1.25, 1180], [1.6, 1140], [2.4, 500]]), hy = key(t, [[0, 900], [0.6, 860], [1.25, 640], [1.6, 660], [2.4, 900]]);
    insertArm(g, -100, 900, hx, hy, t, { w: 130, fist: true, bend: 60 });
  });
  if (hit && t < 1.5) speedLines(g, t, 1220, 650, { r0: 140, n: 10, col: '#ffffff', a: 0.6 });
  rainWall(g, t, 0.08); pow(g, 'THAP!', 1250, 320, t, 1.3, { size: 100, life: 0.9 }); paper(g);
}});

// c03 — blanket burrito, cosy (slow push, rain shadows on the wall)
registerShot('c03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, x0: -30, x1: 10 }); const T = TIMES.rain;
  layer(g, c, 0.6, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); windowAt(g, 1300, 60, 520, 460, T, t, { rain: true }); });
  rainWall(g, t, 0.12);
  layer(g, c, 1, (g) => { box(g, -100, 640, 2200, 600, '#efe6da', { r: 30, t, seed: 5 }); box(g, 120, 470, 560, 230, '#fbf7f0', { r: 80, t, seed: 6 }); burrito(g, 360, 600, 2.1, t, { expr: 'happyClosed' }); });
  emote(g, 'zzz', 430, 380, 1.4, t, 0.2); paper(g);
}});

// c04 — the dark corner: two yellow eyes open
registerShot('c04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.18, z1: 1.5, x0: -540, x1: -640, y0: 110, y1: 150, r: 0.035 });
  room(g, t, c, { time: 'rain', notes: [], doubt: { x: -90, R: 215, eyes: ease.out(prog(t, 0.7, 1.3)), moodE: 'sly', look: [1, 0] } });
  veil(g, '#0c0a18', 0.62);
  const ex = E.W * 0.45, ey = E.H * 0.52; glow(g, ex, ey, 240, '#ffd54a', 0.12 * prog(t, 0.7, 1.4));
  rainWall(g, t, 0.1); paper(g);
}});

// c05 — the Doubt leans over the bed: "Bahar baarish hai... aaj rehne do."
registerShot('c05', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.3, z1: 1.42, x0: -470, x1: -430, y0: 90, y1: 70 }); const sp = speaking(info.globalT, 'd04');
  room(g, t, c, { time: 'rain', notes: [], heroAt: 'bed', expr: 'sleepy', doubt: { x: 60, y: 760, R: 230, moodE: sp ? 'sly' : 'smug', reach: [230 + Math.sin(t * 2) * 10, 600], look: [1, 0.3] } });
  veil(g, '#0c0a18', 0.25);
  if (sp) FX.rings(g, E.W * 0.36, E.H * 0.3, t, { color: '#ffd54a', a: 0.25, r0: 30, r1: 120 });
  rainWall(g, t, 0.08); paper(g);
}});

// c06 — close-up: sleepy mumble "Bas paanch minute aur..."
registerShot('c06', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.16, y0: 0, y1: 25, r: 0.02 }); const tk = talkFor(info.globalT, 'd05');
  layer(g, c, 0.7, (g) => { g.fillStyle = '#fbf7f0'; g.fillRect(-300, -300, 2600, 1800); box(g, -100, -100, 2200, 520, '#e9e1d4', { r: 120, t, seed: 7 }); });
  layer(g, c, 1, (g) => { head(g, 900, 470, 260, { t, expr: 'sleepy', talk: tk * 0.6, tilt: -0.3, blink: true }); shape(g, [[-200, 640], [600, 600], [1300, 640], [2200, 600], [2200, 1300], [-200, 1300]], { fill: '#6f7bc9', t, seed: 8, lw: 7 }); stroke(g, [[500, 700], [560, 1000]], alpha(LINE, 0.35), 5, { t }); });
  hand(g, 'z', 1350 + Math.sin(t * 2) * 10, 260 - t * 30, { size: 70, color: alpha('#6f7bc9', 0.8), t }); hand(g, 'z', 1430, 180 - t * 30, { size: 50, color: alpha('#6f7bc9', 0.6), t });
  veil(g, '#1a1a3a', 0.12); rainWall(g, t, 0.06); paper(g);
}});

// c07 — a scribble tendril crosses out "5 AM GYM" and writes "KAL SE PAKKA"
registerShot('c07', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.02, z1: 1.1 }); const T = TIMES.rain;
  layer(g, c, 0.9, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); });
  layer(g, c, 1, (g) => {
    sticky(g, 960, 380, 400, '5 AM\nGYM', { t, rot: -0.05, size: 90 });
    const xk = prog(t, 0.2, 0.9); const r = rng(5); const pts = []; for (let i = 0; i < 14; i++) pts.push([lerp(800, 1120, i / 13) + (r() - 0.5) * 30, 380 + ((i % 2) ? -70 : 70) + (r() - 0.5) * 30]);
    partial(g, pts, xk, DOUBT.ink, 14, { t });
    const wk = prog(t, 1.0, 2.2); g.save(); g.beginPath(); g.rect(560, 640, 800 * wk, 260); g.clip(); hand(g, 'KAL SE PAKKA', 960, 760, { size: 110, color: DOUBT.ink, jitter: 4, t }); g.restore();
    const tip = xk < 1 ? pts[Math.min(13, Math.floor(xk * 13))] : [560 + 800 * wk, 790];
    g.strokeStyle = DOUBT.ink; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(-100, 1150); g.quadraticCurveTo(300, 700 + Math.sin(t * 3) * 30, tip[0], tip[1]); g.stroke();
    doubt(g, 60, 1250, 260, t, { eyes: 1, moodE: 'smug' });
  });
  veil(g, '#0c0a18', 0.12); paper(g);
}});

// d01 — calendar: empty boxes; DAY 3 → 5 → 9
registerShot('d01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.12, x0: -20, x1: 20 }); const T = TIMES.night; const n = t < 0.8 ? 3 : t < 1.5 ? 5 : 9;
  layer(g, c, 1, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); calendar(g, 560, 170, 800, 820, t, { ticks: 1, crosses: n - 1, highlight: n - 1, total: 28 }); });
  const ch = t < 0.8 ? 0 : t < 1.5 ? 0.8 : 1.5; dayLabel(g, t - ch + 0.05, n, 'DAY', { at: 0.05, y: 110 });
  veil(g, '#14102a', 0.12); paper(g);
}});

// d02 — sneakers by the door gather dust + a cobweb (low floor angle)
registerShot('d02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.24, y0: 40, y1: 60 }); const T = TIMES.night;
  layer(g, c, 0.7, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); box(g, 900, -100, 700, 900, shade2(T.trim), { r: 8, t, seed: 9 }); ell(g, 980, 420, 18, 18, '#d6b25a', { t }); });
  layer(g, c, 1, (g) => { g.fillStyle = T.floor; g.fillRect(-300, 780, 2600, 800); sneakers(g, 960, 900, 3.2, t, { dust: ease.inOut(prog(t, 0.1, 1.8)), cobweb: prog(t, 0.8, 1.8) }); });
  veil(g, '#14102a', 0.15); paper(g);
}});
const shade2 = (c) => c;

// d03 — night: scrolling on the bed, the Doubt bigger on the wall behind
registerShot('d03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.15, z1: 1.22, x0: -420, x1: -380, y0: 40, y1: 30 });
  room(g, t, c, { time: 'night', notes: [], lampOn: false, extra: (g) => {
    doubt(g, 420, 790, 300, t, { moodE: 'smug', alpha: 0.95, look: [-0.5, 0.6] });
    box(g, 40, 690, 720, 120, '#7c5a43', { r: 10, t, seed: 101 }); box(g, 60, 650, 690, 70, '#efe6da', { r: 18, t, seed: 103 });
    burrito(g, 170, 640, 1, t, { expr: 'tired', phone: (g) => { phoneObj(g, 150, -20, 60, t, { rot: -0.4, glowC: '#9fc8ff' }); } });
    glow(g, 260, 600, 160, '#9fc8ff', 0.3);
  } });
  paper(g);
}});

// d04 / d05 — the feed (generic app cards)
function feed(g, t, info, card) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.06 }); const sc = ease.out(prog(t, 0, 0.35)) * 140;
  layer(g, c, 1, (g) => { g.fillStyle = '#0d0f1a'; g.fillRect(-300, -300, 2600, 1800);
    phoneObj(g, 960, 540, 560, t, { glowC: '#9fc8ff', bg: '#f4f4f7', content: (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(-w / 2, -h / 2, w, 110); hand(g, 'feed', -w / 2 + 40, -h / 2 + 55, { size: 52, color: '#222', align: 'left' });
      g.save(); g.translate(0, 140 - sc); card(g, w, h); g.restore(); } });
    insertArm(g, 1500, 1300, 1260, 900 + Math.sin(t * 6) * 20, t, { w: 150, point: true, px: -40 });
  });
  paper(g);
}
const likeBar = (g, w, y, n) => { ell(g, -w / 2 + 70, y, 20, 18, '#ff4d6d', { line: null }); hand(g, n, -w / 2 + 110, y, { size: 40, color: '#222', align: 'left' }); };
registerShot('d04', { draw(g, t, info) { feed(g, t, info, (g, w, h) => {
  box(g, -w / 2 + 20, -h / 2 + 140, w - 40, 620, '#ffd9a8', { r: 16, t, lw: 3 });
  person(g, { x: 0, y: -h / 2 + 760, s: 1.0, who: { ...HERO, topColor: '#f4f0ea', topShade: '#ddd', top: 'tee', skin: '#d39a6c', hair: '#3a2a20' }, t, expr: 'smirk', arms: { l: [2.2, 2.4], r: [2.2, 2.4] }, legs: 'none' });
  for (const sx of [-1, 1]) ell(g, sx * 28, -h / 2 + 560, 26, 20, alpha('#c9a27a', 0.6), { line: null });
  likeBar(g, w, -h / 2 + 820, (12400 + Math.floor(t * 900)).toLocaleString('en-IN'));
}); }});
registerShot('d05', { draw(g, t, info) { feed(g, t, info, (g, w, h) => {
  box(g, -w / 2 + 20, -h / 2 + 140, w - 40, 620, '#cfe3ff', { r: 16, t, lw: 3 });
  hand(g, 'RESULT', 0, -h / 2 + 260, { size: 60, color: '#2a3a6a' }); hand(g, 'AIR 47', 0, -h / 2 + 420, { size: 150, color: '#d64a33', t });
  const r = rng(boil(t) % 4 + 2); for (let i = 0; i < 30; i++) { g.fillStyle = ['#f2b33d', '#d64a33', '#2f9e8f', '#6f7bc9'][i % 4]; g.fillRect(-w / 2 + r() * w, -h / 2 + 150 + ((r() * 600 + t * 300) % 600), 12, 18); }
  likeBar(g, w, -h / 2 + 820, (8800 + Math.floor(t * 700)).toLocaleString('en-IN'));
}); }});

// d06 — OTS: the Doubt whispers by his ear "Dekha? Sab aage nikal gaye."
registerShot('d06', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, x0: 0, x1: 40 }); const sp = speaking(info.globalT, 'd07'); const T = TIMES.night;
  layer(g, c, 0.5, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); fairyLightsDim(g, t); });
  layer(g, c, 1, (g) => { doubt(g, 1380, 1000, 330, t, { moodE: sp ? 'sly' : 'smug', look: [-1, 0.4] }); phoneObj(g, 1000, 640, 200, t, { rot: 0.12, glowC: '#9fc8ff', content: (g, w, h) => { g.fillStyle = '#f4f4f7'; g.fillRect(-w, -h, 2 * w, 2 * h); for (let i = 0; i < 4; i++) box(g, -w / 2 + 10, -h / 2 + 20 + i * 90 - (t * 60) % 90, w - 20, 78, ['#ffd9a8', '#cfe3ff', '#d8f0d0', '#ffd0dc'][i], { r: 8, t, lw: 2 }); } }); });
  blurLayer(g, 7, (g) => { head(g, 420, 620, 330, { t, back: true, who: HERO }); shape(g, [[100, 1100], [180, 860], [700, 860], [820, 1100]], { fill: HERO.topColor, t }); }, c, 1.5);
  if (sp) FX.rings(g, 1180, 560, t, { color: '#ffd54a', a: 0.25, r0: 40, r1: 160 });
  veil(g, '#0c0a18', 0.18); paper(g);
}});
function fairyLightsDim(g, t) { for (let i = 0; i < 12; i++) glow(g, 100 + i * 160, 120 + Math.sin(i) * 20, 40, '#ffd58a', 0.3); }

// d07 — the Doubt fills the wall: "TUMSE NAHI HOGA"
registerShot('d07', { draw(g, t, info) {
  const c = { ...cam(t, info.dur, { z0: 1.0, z1: 1.1 }) }; const sh = shake(t, 5, 3); c.x += sh[0]; c.y += sh[1]; const T = TIMES.night;
  layer(g, c, 1, (g) => { g.fillStyle = shade3(T.wall); g.fillRect(-300, -300, 2600, 1800); g.fillStyle = T.floor; g.fillRect(-300, 900, 2600, 600);
    doubt(g, 960, 1150, lerp(350, 410, ease.out(prog(t, 0, 1.2))), t, { moodE: 'sly', density: 1.3 });
    person(g, { x: 960, y: 1060, s: 0.55, t, expr: 'worried', arms: ARMS.hug, look: [0, -1] }); });
  const wk = prog(t, 0.35, 1.3); g.save(); g.beginPath(); g.rect(0, 0, E.W * wk, E.H); g.clip(); if (E.cfg.stage) { hand(g, 'TUMSE', 960, 110, { size: 118, color: '#f3e7d3', jitter: 6, t, glowC: alpha('#ffd54a', 0.5) }); hand(g, 'NAHI HOGA', 960, 225, { size: 118, color: '#f3e7d3', jitter: 6, t, glowC: alpha('#ffd54a', 0.5) }); } else hand(g, 'TUMSE NAHI HOGA', 960, 150, { size: 140, color: '#f3e7d3', jitter: 7, t, glowC: alpha('#ffd54a', 0.5) }); g.restore();
  veil(g, '#0c0a18', 0.15); paper(g);
}});
const shade3 = (c) => '#2e2650';

// d08 — the low point: hugging his knees, the giant Doubt curled around the room, rain; slow pull-out
registerShot('d08', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.22, z1: 1.02, x0: 0, x1: 0, y0: 60, y1: 0 }); const tk = talkFor(info.globalT, 'd09');
  room(g, t, c, { time: 'rain', notes: [['KAL SE\nPAKKA', 1180, 400, -0.06]], lampOn: false, extra: (g) => {
    doubt(g, 960, GY + 30, 320, t, { moodE: 'smug', alpha: 0.92, density: 1.2, look: [0, 0.8] });
    person(g, { x: 960, y: GY + 40, s: 0.85, t, expr: 'sad', talk: tk, arms: ARMS.hug, legs: 'none', look: [0, 0.4] });
    for (const sx of [-1, 1]) { ell(g, 960 + sx * 34, GY - 90, 42, 70, HERO.legs, { t, seed: 50 + sx }); ell(g, 960 + sx * 44, GY + 26, 38, 18, HERO.shoes, { t, seed: 52 + sx }); }
    ell(g, 960 - 40, GY - 150, 20, 20, HERO.skin, { t }); ell(g, 960 + 40, GY - 150, 20, 20, HERO.skin, { t });
  } });
  veil(g, '#0c0a18', 0.2); rainWall(g, t, 0.1); paper(g);
}});
