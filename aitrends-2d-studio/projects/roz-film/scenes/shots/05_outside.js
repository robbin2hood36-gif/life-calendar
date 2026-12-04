// shots/05_outside.js — action-focus inserts (hands doing the work) + the new outdoor ending (street run, park sunrise).
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, rng, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, person, ARMS, pushup, dayLabel, paper, cam, blinkAt, drawHand, walkArms } from '../lib/toon.js';
import { TIMES } from '../lib/sets.js';
import { insertArm, partial, sparkles, dustPuff, birds } from '../lib/common.js';
import { street, park, runner, SY } from '../lib/outdoor.js';
import { emote, pow, streaks } from '../lib/comic.js';
import { HERO, FRIEND, PAL } from '../cast.js';
import { shotCam, toScreen, darkness, lightPool, castShadow, texture } from '../lib/cine.js';

// ---- top-down desk insert: notebook + a hand writing line by line; the camera follows the pen
function deskWrite(g, t, info, o) {
  const L = o.lines;
  // pen path: writing loops along each line, then an eased lift-and-travel to the next line (no teleports)
  const penAt = (tt) => { let p = [L[0].x - 60, L[0].y + 60], lift = 1;
    for (let i = 0; i < L.length; i++) { const l = L[i], k = prog(tt, l.t0, l.t0 + l.d);
      if (tt < l.t0) { const pe = i ? [L[i - 1].x + L[i - 1].w + 20, L[i - 1].y + 10] : [l.x - 60, l.y + 60], st = i ? L[i - 1].t0 + L[i - 1].d : 0, e = ease.inOut(prog(tt, st, l.t0));
        p = [lerp(pe[0], l.x, e), lerp(pe[1], l.y, e) - Math.sin(e * Math.PI) * 40]; lift = 1; break; }
      if (k < 1) { p = [l.x + l.w * k + Math.sin(tt * 16 + 1) * 6, l.y + Math.sin(tt * 16) * 9]; lift = 0; break; }
      p = [l.x + l.w + 20, l.y + 10]; lift = 1; }
    return [p, lift]; };
  const [pen, lift] = penAt(t); let fx = 0, fy = 0; for (let k = 0; k < 5; k++) { const [q] = penAt(t - k * 0.08); fx += q[0] / 5; fy += q[1] / 5; }   // camera follows a smoothed pen
  const base = cam(t, info.dur, o.cam || { z0: 1.12, z1: 1.32 });
  const c = { ...base, x: lerp(0, fx - 960, 0.45), y: lerp(0, fy - 540, 0.4) + base.y };
  const armPen = (g) => { const hx = pen[0] + 120, hy = pen[1] + 120 - lift * 24;
    insertArm(g, 1900, 1400, hx, hy, t, { w: 104, bend: 70, pose: 'grip', side: 1 });
    tube(g, [[pen[0], pen[1] - lift * 14], [pen[0] + 190, pen[1] + 110 - lift * 14]], 16, o.penC || '#3a6ea5', { t, seed: 70, lw: 4 }); shape(g, [[pen[0] - 4, pen[1] - 2 - lift * 14], [pen[0] + 22, pen[1] + 4 - lift * 14], [pen[0] + 14, pen[1] + 16 - lift * 14]], { fill: '#e9e1d2', t, lw: 3 }); };
  layer(g, c, 1, (g) => {
    g.fillStyle = o.wood || '#8a5a3c'; g.fillRect(-500, -500, 2900, 2100); for (let i = 0; i < 16; i++) stroke(g, [[-400, i * 120 - 200], [2400, i * 120 - 180]], alpha('#4a2c18', 0.22), 3, { t }); texture(g, -500, -500, 2900, 2100, 0.35);
    castShadow(g, (x) => { x.fillStyle = '#000'; x.fillRect(280, 90, 1360, 940); }, { dx: 14, dy: 18, a: 0.35, res: 0.15 });   // notebook sits on the desk
    box(g, 280, 90, 1360, 940, '#2c4a7a', { r: 18, t, seed: 5, lw: 6 }); box(g, 310, 110, 640, 900, PAL.paper, { r: 6, t, seed: 6 }); box(g, 970, 110, 640, 900, PAL.paper, { r: 6, t, seed: 7 }); texture(g, 310, 110, 1300, 900, 0.22);
    for (let y = 190; y < 990; y += 58) { stroke(g, [[320, y], [940, y]], alpha(PAL.paperLine, 0.8), 2, { t, amp: 0.3 }); stroke(g, [[980, y], [1600, y]], alpha(PAL.paperLine, 0.8), 2, { t, amp: 0.3 }); }
    stroke(g, [[392, 120], [392, 1000]], alpha('#e58a8a', 0.6), 2.5, { t });
    o.left?.(g, t);
    for (const l of L) { const k = prog(t, l.t0, l.t0 + l.d); if (k <= 0) continue; g.save(); g.beginPath(); g.rect(l.x - 20, l.y - 80, l.w * k + 30, 160); g.clip(); hand(g, l.s, l.x, l.y, { size: l.size || 70, color: l.col || '#2a3a6a', align: 'left', rot: l.rot || 0 }); g.restore();
      if (l.under) partial(g, [[l.x, l.y + 44], [l.x + l.w, l.y + 40]], prog(t, l.t0 + l.d, l.t0 + l.d + 0.3), l.col || '#d64a33', 8, { t }); }
    o.props?.(g, t);
    castShadow(g, armPen, { dx: 34 + lift * 16, dy: 40 + lift * 20, a: 0.32 });   // soft shadow of hand + pen (lamp is top-left)
    armPen(g);
  });
  if (o.lamp) { const [lx, ly] = toScreen(c, 640, 260); darkness(g, '#1c1236', 0.62, [{ x: lx, y: ly, r: 1100, sy: 0.75, k: 0.95 }]); lightPool(g, lx, ly, 900, '#ffcf7a', 0.28); }
  if (o.light) glow(g, 1500, 100, 900, '#fff1c0', 0.35);
}

// a01b — over the desk: his hand writes the plan under the lamp (camera rides the pen)
registerShot('a01b', { draw(g, t, info) {
  deskWrite(g, t, info, { lamp: true, cam: { z0: 1.18, z1: 1.38 }, lines: [
    { s: 'MERA PLAN:', x: 1010, y: 200, w: 380, t0: 0.15, d: 0.7, col: '#d64a33', under: true },
    { s: '5 AM - GYM', x: 1020, y: 360, w: 400, t0: 1.0, d: 0.8 },
    { s: '1 PAGE ROZ', x: 1020, y: 476, w: 410, t0: 1.9, d: 0.8 },
    { s: 'NO EXCUSE!', x: 1020, y: 592, w: 420, t0: 2.8, d: 0.7, col: '#d64a33' } ],
    left: (g) => { hand(g, 'Raat 11:48', 640, 210, { size: 46, color: alpha('#2a3a6a', 0.6), rot: -0.04 }); },
    props: (g, t) => { ell(g, 160, 860, 110, 110, '#e9e1d2', { t, lw: 6 }); ell(g, 160, 860, 80, 80, '#5a3a24', { t, lw: 3 }); for (let i = 0; i < 2; i++) { const p = (t * 0.5 + i * 0.5) % 1; g.save(); g.globalAlpha *= (1 - p) * 0.6; stroke(g, [[150 + i * 20, 760 - p * 120], [170 + i * 20 + Math.sin(t * 3 + i) * 20, 700 - p * 140]], '#fff', 6, { t }); g.restore(); } } });
  FX.dust(g, t, { count: 24, color: '#ffe7b8', a: 0.3 }); paper(g);
}});

// b03b — ground-level close-up: palms on the mat, face drops in, sweat hits the mat, count 1..2..3
registerShot('b03b', { draw(g, t, info) {
  const per = 1.05, k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / per), n = Math.min(3, Math.floor(t / per + 0.5) + 1);
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.1, x0: 40, x1: -30, y0: 20, y1: 0 });
  layer(g, c, 0.2, (g) => { g.fillStyle = linGrad(g, 0, -200, 0, 900, ['#f6b37a', '#ffd9a0', '#ffeccc']); g.fillRect(-600, -400, 3200, 1500); glow(g, 1500, 520, 520, '#fff1c0', 0.6); });
  blurLayer(g, 8, (g) => { const r = rng(21); let x = -500; while (x < 2500) { const w = 120 + r() * 160, h = 120 + r() * 220; box(g, x, 640 - h, w, h + 200, '#d69a74', { r: 4, t, lw: 0, line: null }); x += w + 10; } }, c, 0.4);
  layer(g, c, 1, (g) => { g.fillStyle = '#c9a98a'; g.fillRect(-500, 900, 2900, 600); box(g, -200, 930, 2200, 90, '#2f9e8f', { r: 14, t, seed: 3, lw: 6 }); stroke(g, [[-200, 960], [2000, 962]], alpha('#fff', 0.3), 4, { t });
    pushup(g, 330, 960, 2.7, k, { t, expr: 'determined', sweat: 1 });
    const dp = (t % per) / per; if (t > 0.6) { const yy = lerp(560, 930, dp * dp); ell(g, 1010, yy, 10, 15, '#bfe6ff', { t, lw: 3 }); }
  });
  const cnt = ((t + per * 0.5) % per) / per; g.save(); g.translate(1560, 260); g.scale(1 + 0.25 * Math.max(0, 1 - cnt * 4), 1 + 0.25 * Math.max(0, 1 - cnt * 4)); hand(g, String(n), 0, 0, { size: 200, color: '#f2b33d', stroke: 14, strokeColor: alpha('#2a1d18', 0.5) }); g.restore();
  FX.lensStreak(g, 1500, 520, 1800, '#fff0c8', 0.2); paper(g);
}});

// g05b — top-down: highlighter over the chapter, a tick on the checklist
registerShot('g05b', { draw(g, t, info) {
  deskWrite(g, t, info, { light: true, wood: '#a0704c', penC: '#f2d43d', cam: { z0: 1.15, z1: 1.3 }, lines: [
    { s: 'CH 7 - DONE', x: 1020, y: 220, w: 300, t0: 0.1, d: 0.6, col: '#2f9e8f' },
    { s: 'CH 8 - DONE', x: 1020, y: 336, w: 300, t0: 0.8, d: 0.6, col: '#2f9e8f' },
    { s: 'CH 9 - DONE', x: 1020, y: 452, w: 300, t0: 1.5, d: 0.6, col: '#2f9e8f' } ],
    left: (g, t) => { for (let i = 0; i < 9; i++) { const w = 380 + ((i * 53) % 140); g.fillStyle = alpha('#3b2a24', 0.55); g.fillRect(420, 220 + i * 58, w, 10); }
      const hk = prog(t, 0.2, 1.9); g.fillStyle = alpha('#fff04a', 0.55); g.fillRect(410, 380, 460 * hk, 46); } });
  paper(g);
}});

// i01 — outside at last: he steps onto the street at sunrise and stretches; sparkle of pride
registerShot('i01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.14, x0: -60, x1: 20, y0: 40, y1: 10 }); const st = ease.inOut(prog(t, 0.6, 1.6));
  street(g, t, c, { time: 'sunrise', extra: (g) => {
    const wk = t < 0.6, ph = t * 7.5, px = lerp(780, 900, ease.out(prog(t, 0, 0.62)));   // two steps out onto the street, then the stretch
    person(g, { x: px, y: SY + 6, s: 1.0, t, legs: wk ? 'walk' : 'stand', walkPh: ph, expr: st > 0.5 ? 'big' : 'smile', arms: wk ? walkArms(ph) : st > 0.1 ? { l: [lerp(0.14, 2.6, st), lerp(0.12, 0.5, st)], r: [lerp(0.14, 2.6, st), lerp(0.12, 0.5, st)], lh: 'fist', rh: 'fist' } : ARMS.down, blink: blinkAt(t, 3, 0.4) });
  } });
  if (st > 0.9) emote(g, 'sparkle', 1080, 260, 1.2, t, 1.6);
  dayLabel(g, t, 'BAHAR', 'CHALO', { at: 0.3, size: 70, color: '#f2b33d' });
  FX.lensStreak(g, 1350, 560, 1800, '#fff0c8', 0.22); paper(g);
}});

// i02 — tracking side shot: he runs down the street; Rohan sprints in and joins him
registerShot('i02', { draw(g, t, info) {
  const speed = 520, cx = t * speed; const c = { z: 1.05, x: cx - 200, y: 30, r: 0 };
  const rj = ease.out(prog(t, 0.6, 2.2));
  street(g, t, c, { time: 'sunrise', sunX: 1350 + cx * 0.06, extra: (g) => {
    runner(g, cx + 560 + lerp(-900, 0, rj) - 140, SY + 10, 1.0, t, { who: FRIEND, ph: t * 10.5 + 1.5, expr: rj > 0.9 ? 'smile' : 'determined' });
    runner(g, cx + 1000, SY + 14, 1.05, t, { who: HERO, ph: t * 10, expr: t > 2.2 ? 'smile' : 'determined' });
    for (let i = 0; i < 8; i++) dustPuff(g, cx + 960 - (t - i * 0.4) * speed * 0.2, SY + 18, t, i * 0.4, { dur: 0.6, seed: i });
  } });
  streaks(g, t, { n: 14, a: 0.3, dir: -1 });
  if (t > 2.3) { emote(g, 'exclaim', 640, 330, 0.7, t, 2.3); }
  paper(g);
}});

// i03 — ground level: sneakers slap the road, dust kicks up, camera low and fast
registerShot('i03', { draw(g, t, info) {
  const speed = 900, cx = t * speed; const c = { z: 1.0, x: cx, y: 0, r: -0.02 };
  layer(g, c, 0.15, (g) => { g.fillStyle = linGrad(g, 0, -200, 0, 900, ['#f49a7a', '#ffc58f', '#ffe7bd']); g.fillRect(-2000, -800, 9000, 2400); glow(g, 1400 + cx * 0.15, 520, 600, '#fff3c8', 0.7); });
  blurLayer(g, 10, (g) => { const a = cx * 0.5 - 600, r = rng(5); for (let x = Math.floor(a / 300) * 300; x < a + 2600; x += 300) { const rr = rng(7000 + x); box(g, x, 200 + rr() * 200, 280, 700, ['#f2c6a0', '#9fd3c7', '#f7a8a8', '#c8b6e2'][Math.floor(rr() * 4)], { r: 4, t, lw: 0, line: null }); } }, { ...c, x: cx * 0.5 }, 1);
  layer(g, c, 1, (g) => { g.fillStyle = '#6e6a78'; g.fillRect(cx - 600, 880, 3200, 600); for (let x = Math.floor((cx - 600) / 400) * 400; x < cx + 2600; x += 400) box(g, x, 1000, 200, 20, '#f4efe0', { r: 8, t, lw: 0, line: null });
    for (let i = 0; i < 60; i++) { const r = rng(i * 31 + Math.floor(cx / 2000)); stroke(g, [[cx - 600 + r() * 3200, 900 + r() * 300], [cx - 590 + r() * 3200, 902 + r() * 300]], alpha('#4a4652', 0.5), 4, { t }); } });
  const ph = t * 11; runner(g, 900, 905, 2.7, t, { who: HERO, ph });
  for (let i = 0; i < 10; i++) { const tf = (Math.floor(ph / Math.PI) - i) * Math.PI / 11; if (tf > 0) dustPuff(g, 1000 - (t - tf) * 700, 900, t, tf, { dur: 0.7, seed: i }); }
  streaks(g, t, { n: 24, a: 0.4, dir: -1 });
  paper(g);
}});

// i04 — park on the hill at sunrise: they stop, CHAPAK! high-five, then both arms up to the sun
registerShot('i04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.12, z1: 0.98, y0: 60, y1: -10 }); const hf = ease.outBack(prog(t, 0.5, 0.85)), up = ease.inOut(prog(t, 2.0, 2.7));
  const sh = t > 0.85 && t < 1.05 ? shake(t, 10, 30) : [0, 0];
  park(g, t, { ...c, x: c.x + sh[0], y: c.y + sh[1] }, { extra: (g) => {
    glow(g, 960, 650, 260, '#fff6dc', 0.5);
    const armH = up > 0 ? { l: [lerp(0.6, 2.6, up), 0.4], r: [lerp(2.6, 2.6, up), 0.4], lh: 'fist', rh: 'fist' } : { l: [0.2, 0.4], r: [lerp(0.4, 2.7, hf), 0.1], lh: 'relax', rh: 'spread' };
    const armF = up > 0 ? { l: [2.6, 0.4], r: [lerp(0.6, 2.6, up), 0.4], lh: 'fist', rh: 'fist' } : { l: [lerp(0.4, 2.7, hf), 0.1], r: [0.2, 0.4], lh: 'spread', rh: 'relax' };
    person(g, { x: 1140, y: 880, s: 0.95, t, who: FRIEND, expr: 'big', arms: armF, blink: blinkAt(t, 2.9, 0.6), look: [-1, -0.2] });
    person(g, { x: 800, y: 880, s: 1.0, t, who: HERO, expr: hf > 0.5 ? 'big' : 'smile', arms: armH, blink: blinkAt(t, 3.2), look: [1, -0.2] });
  } });
  if (t > 0.8) { sparkles(g, t, 970, 360, 200, { n: 16, k: ease.out(prog(t, 0.8, 1.4)) }); }
  if (up > 0.5) { emote(g, 'sparkle', 800, 260, 1.1, t, 2.4); emote(g, 'heart', 1150, 300, 1.0, t, 2.6); }
  FX.dust(g, t, { count: 50, color: '#fff3d0', a: 0.4 }); FX.lensStreak(g, 960, 650, 1900, '#fff0c8', 0.3);
  paper(g);
}});
