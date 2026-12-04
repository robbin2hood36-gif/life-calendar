// shots/03_call_decide_show.js — E: video call with Rohan, F: the decision (shoes, laces, timer), G: showing up (Day 10 → 50, bad days).
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, sticky, person, head, bust, ARMS, pushup, doubt, dayLabel, paper, cam, blinkAt, boil, armsTo } from '../lib/toon.js';
import { room, deskFront, terrace, burrito, phoneObj, bigClock, TIMES, GY, windowAt, calendar, sneakers, callRoom } from '../lib/sets.js';
import { talkFor, speaking, insertArm, partial, speedLines, sparkles, dustPuff } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, FRIEND, DOUBT, PAL } from '../cast.js';

// e01 — incoming video call: ROHAN
registerShot('e01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08 }); const sh = shake(t, 3, 25);
  blurLayer(g, 10, (g) => room(g, t, { z: 1.2, x: -300, y: 0 }, { time: 'night', heroAt: 'bed', expr: 'tired' }), null);
  veil(g, '#0c0a18', 0.4);
  layer(g, c, 1, (g) => phoneObj(g, 960 + sh[0], 560 + sh[1], 380, t, { ring: true, bg: '#1d2b33', glowC: '#9fe0d4', content: (g, w, h) => {
    g.fillStyle = '#1d2b33'; g.fillRect(-w, -h, 2 * w, 2 * h); head(g, 0, -h * 0.16, w * 0.26, { who: FRIEND, t, expr: 'smile' });
    hand(g, 'ROHAN', 0, h * 0.12, { size: w * 0.15, color: '#fff' }); hand(g, 'video call...', 0, h * 0.2, { size: w * 0.08, color: '#9fe0d4' });
    ell(g, -w * 0.25, h * 0.36, w * 0.11, w * 0.11, '#e0483a', { lw: 3 }); ell(g, w * 0.25, h * 0.36, w * 0.11, w * 0.11, '#3cc46a', { lw: 3, t }); } }));
  paper(g);
}});

// split-screen call helper
function call(g, t, info, o) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.04 }); g.fillStyle = '#1b1726'; g.fillRect(0, 0, E.W, E.H);
  layer(g, c, 1, (g) => {
    if (o.layout === 'split') { const k = ease.out(prog(t, 0, 0.4)); callRoom(g, lerp(-940, 36, k), 60, 912, 960, t, FRIEND, o.F); callRoom(g, lerp(1960, 972, k), 60, 912, 960, t, HERO, o.H); }
    else { const big = o.layout === 'hero' ? HERO : FRIEND, small = big === HERO ? FRIEND : HERO;
      callRoom(g, 36, 40, 1848, 1000, t, big, big === HERO ? o.H : o.F); callRoom(g, 1500, 70, 340, 260, t, small, big === HERO ? o.F : o.H); }
  });
}
registerShot('e02', { draw(g, t, info) { const tk = talkFor(info.globalT, 'd10');
  call(g, t, info, { layout: 'split', F: { expr: 'smile', talk: tk, arms: ARMS.wave, blink: blinkAt(t, 3) }, H: { expr: 'tired', blink: blinkAt(t, 2.7, 1) } }); paper(g); }});
registerShot('e03', { draw(g, t, info) { const tk = talkFor(info.globalT, 'd11');
  call(g, t, info, { layout: 'hero', H: { expr: 'sad', talk: tk, arms: armsTo(t, 0.6, ARMS.down, ARMS.shrug, 0.4), look: [0, 0.5], blink: blinkAt(t, 3) }, F: { expr: 'worried' } }); emote(g, 'gloom', 946, 520, 1.4, t, 0.3); paper(g); }});
registerShot('e04', { draw(g, t, info) { const tk = talkFor(info.globalT, 'd12');
  call(g, t, info, { layout: 'friend', F: { expr: tk > 0 ? 'determined' : 'smile', talk: tk, arms: ARMS.point, blink: blinkAt(t, 3.3) }, H: { expr: 'worried' } }); paper(g); }});
registerShot('e05', { draw(g, t, info) { const tk = talkFor(info.globalT, 'd13');
  call(g, t, info, { layout: 'friend', F: { expr: 'big', talk: tk, arms: ARMS.ten, blink: blinkAt(t, 3.3) }, H: { expr: 'surprised' } });
  const k = ease.outBack(prog(t, 0.3, 0.7)); g.save(); g.translate(560, 300); g.scale(k, k); g.rotate(-0.08); hand(g, '10 MIN', 0, 0, { size: 150, color: '#f2b33d', stroke: 12, strokeColor: alpha('#2a1d18', 0.6), t }); g.restore();
  paper(g); }});

// e06 — close-up: a tiny spark — "Sirf das minute?"
registerShot('e06', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.1, y0: 20, y1: -10 }); const tk = talkFor(info.globalT, 'd14');
  deskFront(g, t, c, { time: 'night', heroS: 2.3, heroX: 960, expr: tk > 0 ? 'surprised' : 'smile', talk: tk, arms: ARMS.down, lampOn: true, window: false, notes: [] });
  sparkles(g, t, 960, 420, 280, { n: 10, a: prog(t, 0.8, 1.4) });
  emote(g, 'idea', 1230, 200, 1.0, t, 0.9); paper(g);
}});

// f01 — night: he looks at the dusty sneakers; the Doubt behind — "Tumse nahi hoga."
registerShot('f01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.35, z1: 1.45, x0: 700, x1: 760, y0: 120, y1: 110 }); const sp = speaking(info.globalT, 'd15');
  room(g, t, c, { time: 'night', notes: [], lampOn: true, shoes: { dust: 1, cobweb: 1 }, extra: (g) => {
    { const ln = 0.16 * ease.inOut(prog(t, 0.6, 1.4)); g.save(); g.translate(1450, GY + 10); g.rotate(ln); g.translate(-1450, -GY - 10); doubt(g, 1450, GY + 10, 210, t, { moodE: sp ? 'sly' : 'smug', look: [1, 0], aura: 0.7 }); g.restore(); }
    person(g, { x: 1720, y: GY + 20, s: 0.9, t, expr: t > 1.2 ? 'sad' : 'worried', arms: ARMS.down, turn: -0.55 * ease.inOut(prog(t, 0.1, 0.6)) + 0.35 * ease.inOut(prog(t, 2.2, 2.8)), look: [-0.4, t > 1.2 ? 1 : 0.6], blink: blinkAt(t, 3) });
  } });
  if (sp) FX.rings(g, 900, 560, t, { color: '#ffd54a', a: 0.2 });
  paper(g);
}});

// f02 — he picks up the sneakers, dust puff — "Das minute... ho jayega."
registerShot('f02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.14, y0: 0, y1: 30 }); const tk = talkFor(info.globalT, 'd16'); const up = ease.inOut(prog(t, 0.2, 1.0));
  deskFront(g, t, c, { time: 'night', heroS: 1.45, expr: tk > 0 ? 'determined' : 'determined', talk: tk, arms: { l: [0.5, 1.4], r: [0.5, 1.4] }, lampOn: true, notes: [['KAL SE\nPAKKA', 560, 300, -0.07]],
    front: (g) => { sneakers(g, 960, lerp(1300, 980, up), 1.6, t, { dust: 1 - prog(t, 1.0, 1.4) }); dustPuff(g, 960, 960, t, 1.0, { dur: 1.2 }); } });
  emote(g, 'sparkle', 1130, 420, 1.0, t, 0.6); paper(g);
}});

// f03 — close-up: tying the laces
registerShot('f03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.05, z1: 1.14, r: 0.02 }); const T = TIMES.night;
  layer(g, c, 1, (g) => { g.fillStyle = T.floor; g.fillRect(-300, -300, 2600, 1800); for (let i = 0; i < 12; i++) stroke(g, [[i * 200 - 100, -100], [i * 200 - 300, 1300]], alpha('#000', 0.15), 3, { t });
    sneakers(g, 900, 900, 5.5, t, {}); const k = Math.sin(t * 7);
    const pull = ease.out(prog(t, 1.2, 1.6)), hx = 70 * pull;
    const lh = [700 - hx + k * 12, 610 + k * 6], rh = [1120 + hx - k * 12, 610 - k * 6];
    insertArm(g, -100, 1300, lh[0] - 30, lh[1] + 40, t, { w: 150, fist: true, bend: 40 }); insertArm(g, 2000, 1300, rh[0] + 30, rh[1] + 40, t, { w: 150, fist: true, bend: -40 });
    for (const [h, sx] of [[lh, -1], [rh, 1]]) { const bx = 910 + sx * 40; stroke(g, [[bx, 650], [bx + sx * 60, 560 - 30 * pull], [h[0] + sx * 10, h[1]]], '#3b2a24', 22, { t }); stroke(g, [[bx, 650], [bx + sx * 60, 560 - 30 * pull], [h[0] + sx * 10, h[1]]], '#e2574c', 13, { t }); }
    if (pull > 0.9) { hand(g, 'KHATAK!', 910, 420, { size: 70, color: '#f2b33d', rot: -0.08, t }); } });
  glow(g, 1500, 200, 600, '#ffd58a', 0.2); paper(g);
}});

// f04 — the timer starts: 10:00
registerShot('f04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.35, z1: 1.0, r: -0.03 }); const s = Math.max(0, 600 - Math.floor(prog(t, 0.6, 9) * 600 * 0)); const sec = t > 0.6 ? 599 - Math.floor((t - 0.6) * 1) : 600;
  layer(g, c, 1, (g) => { g.fillStyle = '#0f1220'; g.fillRect(-300, -300, 2600, 1800);
    phoneObj(g, 960, 540, 420, t, { bg: '#16233a', glowC: '#ffd58a', content: (g, w, h) => { g.fillStyle = '#16233a'; g.fillRect(-w, -h, 2 * w, 2 * h);
      g.strokeStyle = alpha('#ffffff', 0.15); g.lineWidth = 14; g.beginPath(); g.arc(0, -h * 0.05, w * 0.38, 0, 7); g.stroke();
      g.strokeStyle = '#f2b33d'; g.beginPath(); g.arc(0, -h * 0.05, w * 0.38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - prog(t, 0.6, 30))); g.stroke();
      hand(g, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 0, -h * 0.05, { size: w * 0.26, color: '#fff' }); hand(g, 'START', 0, h * 0.3, { size: w * 0.12, color: '#f2b33d' }); } });
    insertArm(g, 1500, 1300, key(t, [[0, 1300], [0.5, 1000], [0.9, 1300]]), key(t, [[0, 1300], [0.5, 820], [0.9, 1300]]), t, { w: 120, point: true, px: -30 }); });
  paper(g);
}});

// g01 — foggy cold dawn: ONE push-up, the Doubt on the water tank — "Aaj chhod do... thand hai."  DAY 10
registerShot('g01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, x0: 60, x1: 120 }); const sp = speaking(info.globalT, 'd17');
  const k = key(t, [[0, 0], [1.2, 0.95], [2.6, 0.9], [3.8, 0.1], [9, 0.1]]); const sh = shake(t, 2.5, 18);
  terrace(g, t, c, { time: 'fog', doubt: { R: 120, moodE: sp ? 'sly' : 'smug', look: [-1, 0.5] }, extra: (g) => pushup(g, 760 + sh[0], 925, 1.0, k, { t, expr: 'worried', sweat: 0.4 }) });
  dayLabel(g, t, 10, 'DAY', { at: 0.3, color: '#f6a24a' });
  emote(g, 'sweat', 960, 700, 1.3, t, 0.3); paper(g);
}});

// g02 — panting, but smiling — "Bas aaya hoon. Kaafi hai."
registerShot('g02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.05, z1: 1.12, y0: 40, y1: 20 }); const tk = talkFor(info.globalT, 'd18');
  terrace(g, t, { ...c, x: c.x - 300 }, { time: 'fog', matX: -900 });
  layer(g, c, 1, (g) => { person(g, { x: 960, y: 1420, s: 1.75, t, expr: tk > 0 ? 'smile' : 'tired', talk: tk, arms: ARMS.hips, sweat: 1, blink: blinkAt(t, 2.6) });
    const pk = (t * 1.2) % 1; g.save(); g.globalAlpha = 0.5 * (1 - pk); ell(g, 1060 + pk * 80, 520 - pk * 40, 20 + pk * 40, 14 + pk * 24, '#ffffff', { line: null }); g.restore(); });
  FX.fog(g, 760, 400, '#eef2f7', 0.3); emote(g, 'sparkle', 1140, 360, 1.1, t, 1.0); paper(g);
}});

// g03 — calendar: red ticks filling — DAY 21
registerShot('g03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, r: -0.02 });
  layer(g, c, 1, (g) => { g.fillStyle = TIMES.day.wall; g.fillRect(-300, -300, 2600, 1800); calendar(g, 560, 170, 800, 820, t, { ticks: 21, total: 28, popT: t * 1.4, title: 'JANUARY' }); });
  dayLabel(g, t, 21, 'DAY', { at: 1.1, y: 110 }); paper(g);
}});

// g04 — golden rooftop: push-ups 1 → 20, the Doubt small on the tank
registerShot('g04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.06, z1: 1.0, x0: 80, x1: -40 }); const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 2.2); const n = Math.min(20, 1 + Math.floor(t * 6.9));
  terrace(g, t, c, { time: 'golden', doubt: { R: 55, moodE: 'confused', look: [-1, 0.5] }, extra: (g) => pushup(g, 760, 925, 1.0, k, { t, expr: 'determined', sweat: 0.7 }) });
  g.save(); g.translate(1560, 200); const pop = 1 + 0.15 * Math.max(0, 1 - ((t * 6.9) % 1) * 4); g.scale(pop, pop); hand(g, String(n), 0, 0, { size: 190, color: '#f2b33d', stroke: 14, strokeColor: alpha('#2a1d18', 0.5) }); g.restore();
  paper(g);
}});

// g05 — desk: the stack of finished chapters grows — DAY 50
registerShot('g05', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.1, y0: 30, y1: -20 }); const cols = ['#d9534f', '#3a6ea5', '#2f9e8f', '#f2b33d', '#8a5ad6', '#e0703a', '#6fae5a'];
  deskFront(g, t, c, { time: 'day', heroS: 1.2, heroX: 1240, expr: 'smile', arms: ARMS.write, notes: [['1 PAGE\nROZ', 560, 300, -0.07]], front: (g) => {
    const n = Math.min(7, Math.floor(t * 4)); for (let i = 0; i < n; i++) { const k = ease.outBack(clamp((t * 4 - i) / 0.9)); g.save(); g.translate(560, 890 - i * 58); g.scale(k, k); box(g, -170 + (i % 2) * 14, -28, 340, 56, cols[i], { r: 6, t, seed: 60 + i }); stroke(g, [[-140, -6], [120, -6]], alpha('#fff', 0.6), 3, { t }); g.restore(); } } });
  dayLabel(g, t, 50, 'DAY', { at: 0.6 }); paper(g);
}});

// g06 — the Doubt shrinks to cat-size, confused
registerShot('g06', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.3, z1: 1.36, x0: -560, x1: -540, y0: 140, y1: 140 }); const R = lerp(200, 70, ease.inOut(prog(t, 0.1, 1.2)));
  room(g, t, c, { time: 'day', notes: [], doubt: { x: -60, R, moodE: R < 110 ? 'confused' : 'smug', look: [1, -0.3] } });
  if (t > 0.3 && t < 1.3) speedLines(g, t, E.W * 0.42, E.H * 0.62, { r0: 160, n: 12, col: '#3b2a24', a: 0.4 });
  paper(g);
}});

// g07 — rainy night, exhausted, still sets a 5:00 timer — "Aaj bahut thaka hoon... bas paanch minute."
registerShot('g07', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.18, x0: -40, x1: 30 }); const tk = talkFor(info.globalT, 'd19'); const set = t > info.dur - 1.3;
  deskFront(g, t, c, { time: 'rain', heroS: 1.3, expr: set ? 'determined' : 'tired', talk: tk, arms: armsTo(t, info.dur - 1.35, ARMS.front, ARMS.phone, 0.35), lampOn: true, notes: [['1 PAGE\nROZ', 560, 300, -0.07]],
    front: (g) => { phoneObj(g, set ? 960 : 1300, set ? 860 : 920, 120, t, { rot: set ? 0 : 1.4, glowC: '#ffd58a', content: (g, w, h) => hand(g, '5:00', 0, 0, { size: w * 0.32, color: '#fff' }) }); } });
  veil(g, '#101428', 0.18); FX.rain(g, t, { count: 40, color: '#dfe8ff', a: 0.15 }); if (!set) emote(g, 'gloom', 968, 470, 0.9, t, 0.4); else { emote(g, 'exclaim', 968, 420, 0.8, t, info.dur - 1.3); } paper(g);
}});

// g08 — calendar with no empty box — "ZERO MAT HONE DO"
registerShot('g08', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.12, z1: 1.0 });
  layer(g, c, 1, (g) => { g.fillStyle = TIMES.day.wall; g.fillRect(-300, -300, 2600, 1800); calendar(g, 300, 160, 640, 700, t, { ticks: 28, total: 28, title: 'FEBRUARY' }); });
  const k = ease.outBack(prog(t, 0.2, 0.6)); g.save(); g.translate(1420, 470); g.rotate(-0.06); g.scale(k, k);
  hand(g, 'ZERO', 0, -150, { size: 150, color: '#d64a33', t }); hand(g, 'MAT HONE DO', 0, 20, { size: 110, color: '#3b2a24', t });
  partial(g, [[-170, -230], [170, -60]], prog(t, 0.8, 1.1), '#3b2a24', 14, { t }); g.restore();
  paper(g);
}});
