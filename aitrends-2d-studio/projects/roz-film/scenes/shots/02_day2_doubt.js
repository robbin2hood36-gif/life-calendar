// shots/02_day2_doubt.js — C: rainy Day 2, the Doubt appears ("aaj rehne do… kal se pakka"); D: skipped days, the feed, the low point.
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, sticky, person, head, ARMS, doubt, dayLabel, paper, cam, blinkAt, boil } from '../lib/toon.js';
import { room, burrito, phoneObj, bigClock, TIMES, GY, windowAt, sky, calendar, sneakers } from '../lib/sets.js';
import { talkFor, speaking, insertArm, partial, speedLines, sparkles } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, DOUBT, PAL } from '../cast.js';
import { shotCam, toScreen, darkness, lightPool, windowLight, castShadow, texture, rainOnFace } from '../lib/cine.js';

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
  rainWall(g, t, 0.08); paper(g);
}});

// ---- Day-2 bedroom (cinematic pass): window rain-light, night falloff, the Doubt's arrival told in beats ----
const NIGHT = '#151a3c', SHC = '#2a2432';
const bedPhone = (g, x, y, t) => { box(g, x - 34, y - 8, 68, 12, '#2a2430', { r: 4, t, lw: 3 }); g.fillStyle = '#9fc8ff'; g.fillRect(x - 28, y - 7, 56, 5); glow(g, x, y - 6, 70, '#9fc8ff', 0.35); };
// the Doubt's long arm/claw as a separate overlay (so it can rest ON the blanket): soft core stroke + inner lines + claw fingers
function claw(g, S, Hd, R, t, o = {}) { const E2 = [lerp(S[0], Hd[0], 0.5) + (o.bend ?? R * 0.12), lerp(S[1], Hd[1], 0.5) - R * 0.22], aw = R * 0.064; const r = rng(boil(t) + 21);
  g.save(); g.lineCap = 'round'; g.strokeStyle = alpha(SHC, 0.66); g.lineWidth = aw; g.beginPath(); g.moveTo(...S); g.quadraticCurveTo(...E2, ...Hd); g.stroke();
  for (let i = 0; i < 4; i++) { const j = () => (r() - 0.5) * aw * 0.4; g.strokeStyle = alpha(DOUBT.ink, 0.35 + r() * 0.25); g.lineWidth = Math.max(1, aw * 0.14); g.beginPath(); g.moveTo(S[0] + j(), S[1] + j()); g.quadraticCurveTo(E2[0] + j(), E2[1] + j(), Hd[0] + j(), Hd[1] + j()); g.stroke(); }
  const ang = Math.atan2(Hd[1] - E2[1], Hd[0] - E2[0]); g.strokeStyle = alpha(SHC, 0.8); g.lineWidth = R * 0.017;
  for (let f = -2; f <= 2; f++) { const a = ang + f * 0.3 + (o.curl || 0) * 0.5, L = R * (0.17 + r() * 0.05) * (Math.abs(f) === 2 ? 0.7 : 1); g.beginPath(); g.moveTo(...Hd); g.quadraticCurveTo(Hd[0] + Math.cos(a) * L * 0.6, Hd[1] + Math.sin(a) * L * 0.6, Hd[0] + Math.cos(a + 0.5 + (o.curl || 0)) * L, Hd[1] + Math.sin(a + 0.5 + (o.curl || 0)) * L); g.stroke(); }
  g.restore(); }
// the Doubt with a lean/stretch about its feet (weight, anticipation) — o.lean radians, o.st stretch (+ taller/thinner)
function doubtPose(g, x, y, R, t, o = {}) { g.save(); g.translate(x, y); g.rotate(o.lean || 0); g.scale(1 - (o.st || 0) * 0.12, 1 + (o.st || 0) * 0.12); g.translate(-x, -y); doubt(g, x, y, R, t, o); g.restore(); }
const doubtHead = (x, y, R, lean = 0, pose = 'stand') => { const h = (pose === 'lurk' ? 1.52 : 1.74) * R; return [x + Math.sin(lean) * h, y - Math.cos(lean) * h]; };
const chairFG = (g, t) => { const C = '#0d0a16'; g.fillStyle = C; g.beginPath(); g.moveTo(330, 1300); g.lineTo(350, 470); g.quadraticCurveTo(470, 420, 590, 470); g.lineTo(610, 1300); g.lineTo(568, 1300); g.lineTo(556, 520); g.quadraticCurveTo(470, 488, 384, 520); g.lineTo(372, 1300); g.closePath(); g.fill(); for (const sx of [430, 470, 510]) g.fillRect(sx - 9, 505, 18, 260); g.fillRect(360, 750, 220, 34); };
const winLight = (g, t, a = 0.5) => windowLight(g, [190, 560], [700, 560], [90, 900], t, { a: a * 0.75, color: '#c4d6ff', mode: 'screen' });

// c03 — establishing: the dark rainy room at 5 AM. Rain light crawls over the blanket; lightning briefly shows something in the corner.
registerShot('c03', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: -600, y: 10, z: 1.02 }], [info.dur, { x: -560, y: 30, z: 1.12 }, 'inOut']]);
  const fl = Math.max(0, 1 - Math.abs(t - 1.45) / 0.09) + 0.55 * Math.max(0, 1 - Math.abs(t - 1.68) / 0.07);   // double lightning flicker
  room(g, t, c, { time: 'rain', cine: true, autoLight: false, notes: [], heroAt: 'bed', expr: 'sleepy', headTilt: -0.35 + 0.06 * ease.inOut(prog(t, 1.9, 2.5)), phone: (g, x, y) => bedPhone(g, x, y, t),
    behind: (g) => { if (fl > 0.02) doubtPose(g, -90, GY, 215, t, { eyes: 0, alpha: 0.9 * Math.min(1, fl), aura: 0.6 }); },
    wallFx: (g) => { if (fl > 0.02) castShadow(g, (x) => doubt(x, -90, GY, 215, t, { eyes: 0 }), { anchor: [-90, GY], sx: 1.5, sy: 1.25, skewX: 0.35, a: 0.5 * fl }); } });
  const [wx, wy] = toScreen(c, 330, 370), [px, py] = toScreen(c, 855, 700);
  layer(g, c, 1, (g) => winLight(g, t, 0.45));
  darkness(g, NIGHT, 0.72 * (1 - 0.8 * Math.min(1, fl)), [{ x: wx, y: wy + 120, r: 620, sy: 0.8, k: 0.75 }, { x: px, y: py, r: 260, k: 0.8 }]);
  rainOnFace(g, t, { a: 0.18 });
  blurLayer(g, 9, (g) => chairFG(g, t), { ...c, x: c.x * 1.35 - 560, z: c.z * 1.35 }, 1);   // foreground chair (out of focus) — parallax depth cue
  if (fl > 0) veil(g, '#e8f0ff', 0.4 * fl);
  emote(g, 'zzz', toScreen(c, 260, 520)[0], toScreen(c, 260, 520)[1], 1.0, t, 0.3);
  paper(g);
}});

// c04 — the camera drifts off his sleeping face, across the room, into the dark corner — then two eyes open.
registerShot('c04', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: 190 - 960, y: 600 - 540, z: 1.7 }], [0.45, { x: 190 - 960, y: 600 - 540, z: 1.7 }], [1.9, { x: -90 - 960, y: 600 - 540, z: 1.62 }], [2.05, { x: -90 - 960, y: 600 - 540, z: 1.62 }], [info.dur, { x: -90 - 960, y: 590 - 540, z: 1.8 }, 'out']]);
  const lid = ease.out(prog(t, 2.0, 2.45)), on = prog(t, 1.95, 2.15);
  room(g, t, c, { time: 'rain', cine: true, autoLight: false, notes: [], heroAt: 'bed', expr: 'sleepy', phone: (g, x, y) => bedPhone(g, x, y, t),
    behind: (g) => doubtPose(g, -90, GY, 215, t, { eyes: on, lid: Math.max(0.08, lid), moodE: 'sly', look: [1, 0.1], aura: 0.5 + 0.4 * on, lean: 0.03 * Math.sin(t * 1.2), st: 0.03 * Math.sin(t * 1.7) }) });
  const [ex, ey] = toScreen(c, -90, GY - 1.74 * 215), [wx, wy] = toScreen(c, 330, 370);
  layer(g, c, 1, (g) => winLight(g, t, 0.35));
  darkness(g, NIGHT, 0.8, [{ x: wx, y: wy + 150, r: 700, sy: 0.8, k: 0.6 }, { x: ex, y: ey, r: 380 * on, k: 0.55 * on }]);
  lightPool(g, ex, ey, 300, '#ffd54a', 0.14 * on);
  rainOnFace(g, t, { a: 0.22 });
  blurLayer(g, 12, (g) => chairFG(g, t), { ...c, x: c.x * 2.0 + 1375, z: c.z * 1.3 }, 1);
  paper(g);
}});

// c05 — it glides out of the corner, its shadow climbs the wall; leans over him, whispers, and tucks the blanket up to his chin.
registerShot('c05', { draw(g, t, info) {
  const sp = speaking(info.globalT, 'd04');
  const mv = ease.inOut(prog(t, 0.15, 1.5)), dx = lerp(-90, -30, mv), bob = Math.sin(prog(t, 0.15, 1.5) * Math.PI * 3) * 8 * (mv > 0 && mv < 1 ? 1 : 0);
  const lean = lerp(0, 0.32, ease.inOut(prog(t, 1.2, 2.4))) + 0.02 * Math.sin(t * 1.3), R = 230;
  const tuck = ease.inOut(prog(t, 2.9, 3.9)), [hx, hy] = doubtHead(dx, GY, R, lean);
  const c = shotCam(t, [[0, { x: 120 - 960, y: 560 - 540, z: 1.28 }], [1.5, { x: 100 - 960, y: 560 - 540, z: 1.3 }], [3.0, { x: 150 - 960, y: 575 - 540, z: 1.7 }], [info.dur, { x: 165 - 960, y: 580 - 540, z: 1.78 }, 'out']]);
  room(g, t, c, { time: 'rain', cine: true, autoLight: false, notes: [], heroAt: 'bed', expr: tuck > 0.6 ? 'happyClosed' : 'sleepy', tuck, headTilt: -0.35 - 0.08 * tuck, phone: (g, x, y) => bedPhone(g, x, y, t),
    behind: (g) => doubtPose(g, dx, GY + bob, R, t, { eyes: 1, moodE: sp ? 'sly' : 'smug', look: [1, 0.6], aura: 0.8, lean, st: 0.05 * Math.sin(prog(t, 0.15, 1.5) * Math.PI * 3), pose: mv < 1 ? 'lurk' : 'stand' }),
    wallFx: (g) => castShadow(g, (x) => doubtPose(x, dx, GY, R, t, { eyes: 0, lean }), { anchor: [dx, GY], sx: 1.55, sy: 1.3, skewX: -0.45, dx: -40, a: 0.42 }),
    extra: (g) => { const S = [hx + 24, hy + R * 0.32], tip = [lerp(330, 300, tuck), lerp(556, 574, tuck) + Math.sin(t * 1.6) * 4]; if (t > 2.2) claw(g, S, [lerp(S[0] + 40, tip[0], ease.out(prog(t, 2.2, 2.9))), lerp(S[1] + 40, tip[1], ease.out(prog(t, 2.2, 2.9)))], R, t, { curl: tuck * 0.6 });
      if (sp) for (let i = 0; i < 9; i++) { const ph = (t * 0.7 + i / 9) % 1, px = lerp(hx + 30, 205, ph) + Math.sin(ph * 9 + t * 2) * 16, py = lerp(hy + 20, 600, ph) + Math.cos(ph * 7) * 12, rr = 10 + 14 * ph; const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, alpha(SHC, 0.35 * Math.sin(ph * Math.PI))); gr.addColorStop(1, alpha(SHC, 0)); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); } } });
  const [ex, ey] = toScreen(c, hx, hy), [wx, wy] = toScreen(c, 330, 370), [px, py] = toScreen(c, 855, 700);
  layer(g, c, 1, (g) => winLight(g, t, 0.35));
  darkness(g, NIGHT, 0.7, [{ x: wx, y: wy + 160, r: 700, sy: 0.8, k: 0.6 }, { x: ex, y: ey, r: 420, k: 0.5 }, { x: px, y: py, r: 300, k: 0.7 }]);
  lightPool(g, ex, ey, 360, '#ffd54a', 0.12);
  rainOnFace(g, t, { a: 0.2 });
  paper(g);
}});

// c06 — close on his face: "Bas paanch minute aur..." — the yellow eye-glow on his cheek, a claw resting on the blanket, he snuggles deeper.
registerShot('c06', { draw(g, t, info) {
  const tk = talkFor(info.globalT, 'd05'), sn = ease.inOut(prog(t, 1.7, 2.4));
  const c = shotCam(t, [[0, { x: 0, y: 10, z: 1.0, r: 0.02 }], [1.8, { x: -10, y: 26, z: 1.12, r: 0.02 }], [info.dur, { x: -14, y: 30, z: 1.14, r: 0.02 }]]);
  layer(g, c, 0.7, (g) => { g.fillStyle = '#dcd3e6'; g.fillRect(-300, -300, 2600, 1800); texture(g, -300, -300, 2600, 1800, 0.35); box(g, -100, -100, 2200, 520, '#e9e1d4', { r: 120, t, seed: 7 }); texture(g, -100, -100, 2200, 520, 0.3); });
  layer(g, c, 1, (g) => { head(g, 900, 470 + sn * 18 + Math.sin(t * 1.6 - 0.6) * 3, 260, { t, expr: t < 0.35 ? 'tired' : 'sleepy', talk: tk * 0.6, tilt: -0.3 - 0.06 * sn, blink: t >= 0.35 });
    const br = Math.sin(t * 1.6) * 6, top = lerp(640, 600, sn);
    shape(g, [[-200, top + 10 + br], [600, top - 30 + br], [1300, top + 10 + br], [2200, top - 20 + br], [2200, 1300], [-200, 1300]], { fill: '#6f7bc9', t, seed: 8, lw: 7 }); texture(g, -200, top - 40, 2400, 800, 0.25);
    stroke(g, [[500, top + 60], [560, top + 360]], alpha(LINE, 0.35), 5, { t }); stroke(g, [[1200, top + 50], [1260, top + 340]], alpha(LINE, 0.3), 5, { t }); });
  blurLayer(g, 10, (g) => claw(g, [-200, 1300], [380 + Math.sin(t * 1.2) * 8, 720], 900, t, { bend: 160, curl: 0.3 }), { ...c, z: c.z * 1.1 }, 1);   // foreground claw (out of focus)
  lightPool(g, 260, 420, 700, '#ffd54a', 0.16 + 0.04 * Math.sin(t * 2));   // the Doubt's eye-glow on his cheek
  darkness(g, NIGHT, 0.62, [{ x: 960, y: 470, r: 700, sy: 0.75, k: 0.75 }]);
  rainOnFace(g, t, { a: 0.35 });
  paper(g);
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
  const T = TIMES.night; const n = t < 0.8 ? 3 : t < 1.5 ? 5 : 9; const P = [[848.6, 432.6], [1071.4, 432.6], [737, 589]];   // circled empty boxes: DAY 3, 5, 9 (cell centres from calendar())
  const k = (p, dx = 0, z, off = 70) => ({ x: p[0] - 960 + dx, y: p[1] - 540 - off / z, z });   // circle sits just below frame centre, under the DAY title
  const c = shotCam(t, [[0, k(P[0], -10, 1.32)], [0.74, k(P[0], 10, 1.36)], [0.92, k(P[1], -10, 1.36), 'out'], [1.44, k(P[1], 10, 1.4)], [1.62, k(P[2], -10, 1.28, 230), 'out'], [info.dur, k(P[2], 10, 1.36, 230)]]);
  layer(g, c, 1, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); texture(g, -300, -300, 2600, 1800, 0.32); castShadow(g, (x) => { x.fillStyle = '#000'; x.fillRect(560, 170, 800, 820); }, { dx: 18, dy: 22, a: 0.4, res: 0.15 }); calendar(g, 560, 170, 800, 820, t, { ticks: 1, crosses: n - 1, highlight: n - 1, total: 28 }); });
  { const [hx, hy] = toScreen(c, ...P[n === 3 ? 0 : n === 5 ? 1 : 2]); darkness(g, '#140f2e', 0.55, [{ x: hx, y: hy, r: 560, k: 0.9 }]); }
  const ch = t < 0.8 ? 0 : t < 1.5 ? 0.8 : 1.5; dayLabel(g, t - ch + 0.05, n, 'DAY', { at: 0.05, y: 110 });
  paper(g);
}});

// d02 — sneakers by the door gather dust + a cobweb (low floor angle)
registerShot('d02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.24, y0: 40, y1: 60 }); const T = TIMES.night;
  layer(g, c, 0.7, (g) => { g.fillStyle = T.wall; g.fillRect(-300, -300, 2600, 1800); box(g, 900, -100, 700, 900, shade2(T.trim), { r: 8, t, seed: 9 }); ell(g, 980, 420, 18, 18, '#d6b25a', { t }); });
  layer(g, c, 1, (g) => { g.fillStyle = T.floor; g.fillRect(-300, 780, 2600, 800); texture(g, -300, 780, 2600, 800, 0.3); { const gr = g.createRadialGradient(960, 905, 0, 960, 905, 330); gr.addColorStop(0, 'rgba(12,10,24,.45)'); gr.addColorStop(1, 'rgba(12,10,24,0)'); g.save(); g.translate(960, 905); g.scale(1, 0.12); g.translate(-960, -905); g.fillStyle = gr; g.beginPath(); g.arc(960, 905, 330, 0, 7); g.fill(); g.restore(); } sneakers(g, 960, 900, 3.2, t, { dust: ease.inOut(prog(t, 0.1, 1.8)), cobweb: prog(t, 0.8, 1.8) }); });
  { const [sx, sy] = toScreen(c, 960, 820); const [lx, ly] = toScreen(c, 1250, 400, 0.7); darkness(g, '#140f2e', 0.62, [{ x: sx, y: sy, r: 620, sy: 0.6, k: 0.85 }, { x: lx, y: ly, r: 260, sy: 2.2, k: 0.4 }]); } paper(g);
}});
const shade2 = (c) => c;

// d03 — night: scrolling on the bed, the Doubt bigger on the wall behind
registerShot('d03', { draw(g, t, info) {
  const c = shotCam(t, [[0, { x: -470, y: 50, z: 1.18 }], [info.dur, { x: -430, y: 10, z: 1.36 }]]);
  room(g, t, c, { time: 'night', notes: [], lampOn: false, holes: [[250, 600, 320, 0.85]], extra: (g) => {
    doubt(g, 420, 790, lerp(280, 330, ease.inOut(prog(t, 0.2, info.dur))), t, { moodE: 'smug', alpha: 0.95, look: [-0.5, 0.6], aura: 0.7 });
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
    doubt(g, 960, GY + 30, 320, t, { moodE: 'smug', alpha: 0.92, density: 1.2, look: [0, 0.8], aura: 0.8, reach: [lerp(1260, 1090, ease.inOut(prog(t, 0.6, 2.6))), lerp(560, 700, ease.inOut(prog(t, 0.6, 2.6)))] });
    person(g, { x: 960, y: GY + 40, s: 0.85, t, expr: 'sad', talk: tk, arms: ARMS.hug, legs: 'none', look: [0, 0.4] });
    for (const sx of [-1, 1]) { ell(g, 960 + sx * 34, GY - 90, 42, 70, HERO.legs, { t, seed: 50 + sx }); ell(g, 960 + sx * 44, GY + 26, 38, 18, HERO.shoes, { t, seed: 52 + sx }); }
    ell(g, 960 - 40, GY - 150, 20, 20, HERO.skin, { t }); ell(g, 960 + 40, GY - 150, 20, 20, HERO.skin, { t });
  } });
  rainWall(g, t, 0.1); paper(g);
}});
