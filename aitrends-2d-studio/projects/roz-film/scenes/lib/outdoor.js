// scenes/lib/outdoor.js — the world outside the room: an Indian street at sunrise (parallax, scrollable for tracking shots),
// a park/ground, and a side-view runner rig with a real run cycle.
import { E, layer, rng, alpha, shade, glow, linGrad, clamp, lerp, ease } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { LINE, shape, ell, box, stroke, tube, hand, drawHand } from './toon.js';
import { birds } from './common.js';
import { HERO } from '../cast.js';

export const SY = 860;   // sidewalk / ground line
const SKY = { sunrise: ['#f49a7a', '#ffc58f', '#ffe7bd'], morning: ['#8fc7ea', '#cfe8f3', '#fff3da'], dusk: ['#6b5aa8', '#e98a8a', '#ffc88f'] };
const HOUSE = ['#f2c6a0', '#9fd3c7', '#f7a8a8', '#c8b6e2', '#ffd98a', '#b5d99c', '#f6b38a'];
const range = (cm, depth, pad = 1400) => { const cx = (cm.x || 0) * depth + 960; return [cx - 960 / (cm.z || 1) - pad, cx + 960 / (cm.z || 1) + pad]; };

export function street(g, t, cm, o = {}) {
  const tm = o.time || 'sunrise', sk = SKY[tm];
  layer(g, cm, 0.06, (g) => { g.fillStyle = linGrad(g, 0, -300, 0, SY, sk); g.fillRect(-2000, -800, 8000, 2400);
    if (tm !== 'dusk') { glow(g, o.sunX ?? 1350, 560, 520, '#fff3c8', 0.6); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(o.sunX ?? 1350, 560, 80, 0, 7); g.fill(); }
    const r = rng(3); for (let i = 0; i < 6; i++) { const x = r() * 3000 - 500, y = 120 + r() * 260; g.save(); g.globalAlpha = 0.7; for (let j = 0; j < 4; j++) ell(g, x + j * 60, y + Math.sin(j) * 12, 70, 30, '#fff2e4', { line: null, t, seed: i * 7 + j }); g.restore(); } });
  layer(g, cm, 0.22, (g) => { const [a, b] = range(cm, 0.22); let i = Math.floor(a / 170); for (let x = i * 170; x < b; x += 170) { const r = rng(1000 + Math.round(x / 170)), h = 160 + r() * 260, w = 120 + r() * 60;
      box(g, x, SY - 120 - h, w, h + 200, alpha('#9a7fa8', 0.75), { r: 3, t, lw: 0, line: null }); if (r() < 0.35) ell(g, x + w / 2, SY - 120 - h, w * 0.3, w * 0.3, alpha('#9a7fa8', 0.75), { line: null, t }); if (r() < 0.4) box(g, x + w * 0.2, SY - 160 - h, 40, 40, alpha('#8a6f98', 0.8), { r: 2, t, lw: 0, line: null }); } });
  layer(g, cm, 0.5, (g) => { const [a, b] = range(cm, 0.5); const W = 330; for (let x = Math.floor(a / W) * W; x < b; x += W) { const r = rng(2000 + Math.round(x / W)), h = 300 + r() * 220, c = HOUSE[Math.floor(r() * HOUSE.length)], top = SY - 40 - h;
      box(g, x + 8, top, W - 16, h + 60, c, { r: 4, t, seed: Math.round(x) % 97, lw: 4 });
      box(g, x + 2, top - 14, W - 4, 22, shade(c, -0.2), { r: 3, t, seed: 3, lw: 3 });                       // parapet
      for (let fy = top + 50; fy < SY - 150; fy += 120) for (let fx = x + 40; fx < x + W - 90; fx += 100) { box(g, fx, fy, 56, 66, '#fff1d6', { r: 4, t, lw: 3, seed: fx % 13 }); stroke(g, [[fx + 28, fy], [fx + 28, fy + 66]], alpha(LINE, 0.5), 2, { t }); box(g, fx - 8, fy + 64, 72, 10, shade(c, -0.25), { r: 2, t, lw: 2 }); }
      if (r() < 0.55) { const sgn = ['CHAI', 'KIRANA', 'GYM', 'DOODH', 'BOOKS'][Math.floor(r() * 5)]; box(g, x + 40, SY - 180, W - 80, 54, sgn === 'GYM' ? '#2f9e8f' : '#d9534f', { r: 6, t, lw: 4, seed: 5 }); hand(g, sgn, x + W / 2, SY - 152, { size: 40, color: '#fff8e8' }); box(g, x + 50, SY - 120, W - 100, 90, '#5a4636', { r: 4, t, lw: 3 }); }
      if (r() < 0.5) { box(g, x + W * 0.55, top - 90, 70, 76, '#2b2b33', { r: 6, t, lw: 4 }); }                // water tank
    }
    // electric wires with birds
    stroke(g, [[a, SY - 520], [b, SY - 500]], alpha(LINE, 0.7), 3, { t, amp: 0.3 }); stroke(g, [[a, SY - 480], [b, SY - 470]], alpha(LINE, 0.6), 2.5, { t, amp: 0.3 });
  });
  layer(g, cm, 1, (g) => { const [a, b] = range(cm, 1);
    g.fillStyle = '#d8c3a8'; g.fillRect(a - 200, SY - 30, b - a + 400, 60); g.fillStyle = '#b89c80'; g.fillRect(a - 200, SY + 24, b - a + 400, 18);   // sidewalk + curb
    for (let x = Math.floor(a / 160) * 160; x < b; x += 160) stroke(g, [[x, SY - 28], [x - 20, SY + 22]], alpha(LINE, 0.25), 2, { t });
    g.fillStyle = '#6e6a78'; g.fillRect(a - 200, SY + 42, b - a + 400, 700);                                                                          // road
    for (let x = Math.floor(a / 260) * 260; x < b; x += 260) box(g, x, SY + 200, 130, 14, '#f4efe0', { r: 6, t, lw: 0, line: null });
    for (let x = Math.floor(a / 900) * 900 + 300; x < b; x += 900) { const r = rng(3000 + x); tube(g, [[x, SY + 10], [x, SY - 520]], 14, '#4a4a58', { t }); stroke(g, [[x, SY - 520], [x + 70, SY - 540]], LINE, 6, { t }); ell(g, x + 80, SY - 530, 22, 12, '#fff1b0', { t, lw: 3 }); glow(g, x + 80, SY - 520, 90, '#fff1b0', 0.25);   // lamp post
      tube(g, [[x + 420, SY], [x + 430, SY - 260]], 26, '#7a5a40', { t }); for (let j = 0; j < 5; j++) ell(g, x + 430 + Math.cos(j * 1.3) * 80, SY - 330 + Math.sin(j * 1.7) * 50, 90, 70, j % 2 ? '#6fb36a' : '#5fa25e', { t, seed: j + x % 17, lw: 4 }); }   // tree
    o.extra?.(g);
  });
  birds(g, t, { n: 5, y: 200, s: 0.9 });
  if (tm === 'sunrise') { FX.dust(g, t, { count: 40, color: '#fff3d6', a: 0.35 }); }
}

// park / open ground on a little hill at sunrise (finale)
export function park(g, t, cm, o = {}) {
  layer(g, cm, 0.06, (g) => { g.fillStyle = linGrad(g, 0, -300, 0, 900, SKY.sunrise); g.fillRect(-2000, -800, 8000, 2400); glow(g, 960, 640, 700, '#fff3c8', 0.7); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(960, 650, 120, 0, 7); g.fill();
    FX.godRays ? FX.godRays(g, 960, 650, { a: 0.18 }) : null; });
  layer(g, cm, 0.3, (g) => { const r = rng(7); let x = -800; while (x < 2800) { const w = 80 + r() * 140, h = 80 + r() * 200; box(g, x, 700 - h, w, h + 100, alpha('#a77f9a', 0.7), { r: 3, t, lw: 0, line: null }); x += w + 6; } });
  layer(g, cm, 0.6, (g) => { shape(g, [[-800, 820], [200, 700], [900, 740], [1600, 690], [2800, 800], [2800, 1400], [-800, 1400]], { fill: '#8fc27a', t, seed: 4, lw: 4 }); for (let i = 0; i < 6; i++) { const x = -300 + i * 520; tube(g, [[x, 760], [x + 6, 600]], 20, '#7a5a40', { t }); ell(g, x, 560, 90, 80, i % 2 ? '#6fb36a' : '#5fa25e', { t, seed: i, lw: 4 }); } });
  layer(g, cm, 1, (g) => { shape(g, [[-800, 900], [400, 830], [960, 815], [1500, 830], [2800, 900], [2800, 1500], [-800, 1500]], { fill: '#7ab56a', t, seed: 9, lw: 5 }); const r = rng(9); for (let i = 0; i < 80; i++) { const x = -400 + r() * 2800, y = 860 + r() * 400; stroke(g, [[x, y], [x + 4, y - 16]], alpha('#4f8a45', 0.7), 3, { t }); } o.extra?.(g); });
  birds(g, t, { n: 6, y: 160, s: 1 });
}

// side-view runner. x, y = ground point under the body; faces right (dir 1) or left (-1).
// o: {who, ph (run phase, default t*9), speed:1, expr:'determined'|'big'|'smile', talk, stand (0..1 blend to standing), armsUp (0..1 cheer)}
export function runner(g, x, y, s, t, o = {}) {
  const who = o.who || HERO, ph = o.ph ?? t * 9, st = clamp(o.stand || 0), up = clamp(o.armsUp || 0), lw = 4.5, ft = { t, lw };
  const run = 1 - st, bounce = -Math.abs(Math.sin(ph)) * 16 * run;
  g.save(); g.translate(x, y + bounce); g.scale((o.dir || 1) * s, s);
  const hip = [0, -250], lean = 0.18 * run, sh = [hip[0] + Math.sin(lean) * 175, hip[1] - Math.cos(lean) * 175];
  const leg = (p, far) => { const th = 0.75 * Math.sin(p) * run, bend = (0.25 + 1.1 * Math.max(0, -Math.cos(p))) * run; const L1 = 128, L2 = 122;
    const K = [hip[0] + Math.sin(th) * L1, hip[1] + Math.cos(th) * L1], a2 = th - bend, F = [K[0] + Math.sin(a2) * L2, K[1] + Math.cos(a2) * L2];
    const col = far ? shade(who.legs, -0.25) : who.legs; tube(g, [hip, K], 50, col, { ...ft, seed: far ? 41 : 42 }); tube(g, [K, F], 44, col, { ...ft, seed: far ? 43 : 44 });
    const fa = a2 + Math.PI / 2 - 0.1; g.save(); g.translate(F[0], F[1]); g.rotate(-(Math.PI / 2 - fa) * 0.6);
    shape(g, [[-22, -16], [30, -18], [52, -4], [50, 8], [-24, 8]], { fill: far ? shade(who.shoes, -0.12) : who.shoes, t, seed: far ? 45 : 46, lw }); stroke(g, [[-24, 6], [50, 6]], who.shoeAccent, 5, { t }); g.restore(); };
  const arm = (p, far) => { const a1 = (-0.85 * Math.sin(p) * run) + up * (Math.PI - 0.3), a2 = -1.7 * run - up * 0.2; const L1 = 100, L2 = 92;
    const S = [sh[0], sh[1] + 20], El = [S[0] + Math.sin(a1) * L1, S[1] + Math.cos(a1) * L1], ang = a1 + a2, H = [El[0] + Math.sin(-ang) * -L2, El[1] + Math.cos(ang) * L2];
    const H2 = [El[0] + Math.sin(a1 - a2 * -1) * L2, El[1] + Math.cos(a1 - a2 * -1) * L2];
    const sleeve = far ? shade(who.topColor, -0.2) : who.topColor;
    if (who.top === 'tee') { tube(g, [S, El], 34, sleeve, { ...ft, seed: far ? 51 : 52 }); tube(g, [El, H2], 28, far ? shade(who.skin, -0.15) : who.skin, { ...ft, seed: far ? 53 : 54 }); }
    else tube(g, [S, El, H2], 36, sleeve, { ...ft, seed: far ? 51 : 52 });
    drawHand(g, H2[0], H2[1], Math.atan2(H2[1] - El[1], H2[0] - El[0]), 'fist', 1, who, t, 0.95); };
  arm(ph + Math.PI, true); leg(ph + Math.PI, true);
  // torso (side view hoodie / tee)
  const n = [-Math.cos(lean), -Math.sin(lean)];   // normal (back side)
  shape(g, [[hip[0] - 44, hip[1] + 20], [sh[0] - 48, sh[1] + 10], [sh[0] - 30, sh[1] - 18], [sh[0] + 26, sh[1] - 14], [sh[0] + 44, sh[1] + 20], [hip[0] + 46, hip[1] + 10], [hip[0] + 40, hip[1] + 30], [hip[0] - 40, hip[1] + 32]], { fill: who.topColor, t, seed: 61, lw });
  if (who.top === 'hoodie') { shape(g, [[sh[0] - 50, sh[1] + 6], [sh[0] - 62, sh[1] - 40], [sh[0] - 20, sh[1] - 36]], { fill: who.topShade, t, seed: 62, lw: 3.5 }); stroke(g, [[hip[0] - 40, hip[1] + 8], [hip[0] + 44, hip[1]]], who.topShade, 8, { t }); }
  leg(ph, false);
  // head (profile, facing right)
  const hc = [sh[0] + 26, sh[1] - 72], r = 54;
  shape(g, [[sh[0] - 6, sh[1] - 4], [sh[0] - 2, sh[1] - 34], [sh[0] + 30, sh[1] - 34], [sh[0] + 30, sh[1] - 2]], { fill: who.skinShade, t, seed: 63, lw: 3 });
  shape(g, [[hc[0] - r, hc[1] - 4], [hc[0] - r * 0.8, hc[1] - r * 0.75], [hc[0], hc[1] - r * 1.02], [hc[0] + r * 0.78, hc[1] - r * 0.72], [hc[0] + r * 1.0, hc[1] - r * 0.1], [hc[0] + r * 1.12, hc[1] + r * 0.1], [hc[0] + r * 1.0, hc[1] + r * 0.32], [hc[0] + r * 0.86, hc[1] + r * 0.82], [hc[0] + r * 0.3, hc[1] + r * 1.08], [hc[0] - r * 0.4, hc[1] + r * 0.9], [hc[0] - r * 0.9, hc[1] + r * 0.4]], { fill: who.skin, t, seed: 64, lw });
  if (who.stubble) { g.save(); g.globalAlpha *= 0.16; ell(g, hc[0] + r * 0.4, hc[1] + r * 0.72, r * 0.6, r * 0.3, who.stubble, { line: null, t }); g.restore(); }
  if (who.hairStyle === 'cap') { shape(g, [[hc[0] - r * 1.02, hc[1] - r * 0.1], [hc[0] - r * 0.9, hc[1] - r * 0.8], [hc[0] - r * 0.1, hc[1] - r * 1.14], [hc[0] + r * 0.7, hc[1] - r * 0.86], [hc[0] + r * 0.8, hc[1] - r * 0.4], [hc[0] - r * 0.4, hc[1] - r * 0.42]], { fill: who.hat, t, seed: 65, lw }); shape(g, [[hc[0] + r * 0.5, hc[1] - r * 0.48], [hc[0] + r * 1.45, hc[1] - r * 0.4], [hc[0] + r * 1.4, hc[1] - r * 0.28], [hc[0] + r * 0.5, hc[1] - r * 0.32]], { fill: shade(who.hat, -0.25), t, seed: 66, lw: 4 }); }
  else shape(g, [[hc[0] - r * 1.04, hc[1] + r * 0.2], [hc[0] - r * 1.05, hc[1] - r * 0.6], [hc[0] - r * 0.5, hc[1] - r * 1.16], [hc[0] + r * 0.3, hc[1] - r * 1.26], [hc[0] + r * 0.95, hc[1] - r * 0.9], [hc[0] + r * 0.62, hc[1] - r * 0.62], [hc[0] + r * 0.1, hc[1] - r * 0.6], [hc[0] - r * 0.3, hc[1] - r * 0.3], [hc[0] - r * 0.55, hc[1] + r * 0.1]], { fill: who.hair, t, seed: 67, lw });
  ell(g, hc[0] - r * 0.2, hc[1] + r * 0.05, r * 0.2, r * 0.27, who.skin, { t, seed: 68, lw: 3.5 });                                   // ear
  const ex = hc[0] + r * 0.58, ey = hc[1] - r * 0.12, ex2 = o.expr || 'determined';
  if (ex2 === 'big' || ex2 === 'happy') stroke(g, [[ex - 9, ey + 3], [ex, ey - 6], [ex + 9, ey + 3]], LINE, 4.5, { t }); else ell(g, ex, ey, 6, 8, LINE, { line: null, t });
  stroke(g, [[ex - 12, ey - 20 + (ex2 === 'determined' ? -2 : 0)], [ex + 12, ey - 20 + (ex2 === 'determined' ? 5 : -3)]], who.brow || LINE, 5.5, { t });
  stroke(g, [[hc[0] + r * 1.08, hc[1] + r * 0.05], [hc[0] + r * 1.16, hc[1] + r * 0.28], [hc[0] + r * 1.0, hc[1] + r * 0.32]], who.skinShade, 3.5, { t });   // nose
  const mx = hc[0] + r * 0.82, my = hc[1] + r * 0.55;
  if ((o.talk || 0) > 0.05 || ex2 === 'big') ell(g, mx, my, 8, 4 + 9 * Math.max(o.talk || 0, ex2 === 'big' ? 0.7 : 0), '#5a2a26', { t, lw: 3 }); else stroke(g, [[mx - 10, my], [mx + 8, my - (ex2 === 'smile' ? 5 : 0)]], LINE, 4, { t });
  g.save(); g.globalAlpha *= 0.35; ell(g, hc[0] + r * 0.45, hc[1] + r * 0.3, 12, 7, who.cheek, { line: null, t }); g.restore();
  arm(ph, false);
  g.restore();
}
