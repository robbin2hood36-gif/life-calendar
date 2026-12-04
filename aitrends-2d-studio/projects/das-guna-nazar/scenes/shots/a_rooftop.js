// shots/a_rooftop.js — the hook: dawn on the roof, the spider 2 km away, the mirrored newspaper, Maa's chai, the ant.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, key, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, radGrad, linGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, blendPose, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, hand, eyeGlint, zoomLines, blinkAt } from '../lib/kit.js';
import { faceShot, birds, irisMacro, pops, otsShoulder } from '../lib/shots.js';
import { rooftop, courtyard, bell, spider, cupProp, newspaper, temple } from '../sets/world.js';
import { ARJUN, MAA, UNCLE, POWER } from '../cast.js';

const lean = { ...POSES.stand, eF: [22, -140], hF: [44, -132], eB: [14, -142], hB: [36, -134], head: [8, -206] };
const holdCup = { ...POSES.stand, eF: [24, -136], hF: [30, -164], head: [6, -206] };
const sip = { ...POSES.stand, eF: [26, -150], hF: [24, -190], head: [4, -207] };

// a01 — "Subah ke saat baje."  dawn establishing
registerShot('a01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.08, -40, 20, -30, 0);
  const { GY, M } = rooftop(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: E.W / 2 + 60, y: GY, s: 0.85, outfit: ARJUN, pose: lean, t, M, rim: { dir: [0.7, -0.6] } }));
  layer(g, c, 0.3, (g) => birds(g, t, { y: 230, n: 6, color: '#3a2440' }));
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
  label(g, '7:00 AM', 1180, 120, { size: 46, color: '#ffd47e', t, at: 0.3 });
} });
// a02 — "Tum chhat pe khade ho."  medium at the parapet
registerShot('a02', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.3, x: 90, y: 190 }], [info.dur, { z: 2.45, x: 110, y: 200 }, 'sine']]);
  const { GY, M } = rooftop(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: E.W / 2 + 60, y: GY, s: 1, outfit: ARJUN, pose: lean, t, M, expr: 'neutral', look: [0.6, -0.2], rim: { dir: [0.7, -0.6] } }));
  FX.dust(g, t, { count: 40, color: '#ffe2bd', a: 0.35 }); FX.lensStreak(g, E.W * 0.8, E.H * 0.35, E.W * 1.2, '#ffe0b0', 0.16);
} });
// a03 — "Two kilometer door..."  OTS to the far temple, 2 KM dimension
registerShot('a03', { draw(g, t, info) {
  const c = push(t, info.dur, 1.25, 1.35, 230, 260, 40, 30);
  const { GY, M } = rooftop(g, t, c, { bare: true });
  layer(g, c, 0.3, (g) => birds(g, t, { y: 260, n: 4, color: '#3a2440' }));
  dim(g, t, 330, 520, 990, 470, '2 KM', { at: 0.35, color: '#ffd47e', size: 46 });
  otsShoulder(g, t, 180, E.H + 210, 2.6, ARJUN, M, 1);
  glow(g, 1000, 455, 90, POWER, 0.25 * prog(t, 1.0, 1.6));
} });
// the temple bell world (used inside the lens + full macro)
function bellWorld(g, t, cx, cy, s, M, o = {}) {
  g.fillStyle = linGrad(g, 0, cy - 500 * s, 0, cy + 500 * s, ['#7a3a2a', '#c8743a', '#f0a868']); g.fillRect(cx - 900 * s, cy - 700 * s, 1800 * s, 1400 * s);
  for (let i = -4; i <= 4; i++) { g.fillStyle = alpha('#4a1c14', 0.35); g.fillRect(cx + i * 200 * s - 30 * s, cy - 700 * s, 60 * s, 1400 * s); }
  glow(g, cx + 300 * s, cy - 300 * s, 600 * s, '#ffd9a0', 0.35);
  g.fillStyle = '#3a1c12'; g.fillRect(cx - 900 * s, cy - 420 * s, 1800 * s, 60 * s);
  bell(g, cx, cy, s * 1.6, M, { t });
  spider(g, cx + 40 * s * 1.6, cy - 30 * s * 1.6, s * 0.95, t, { legs: o.legs, face: -1 });
  FX.dust(g, t, { count: 30, color: '#ffe8c0', a: 0.4 });
}
// a04 — "...mandir ki ghanti pe ek makdi baithi hai."  the 10x lens dives into the temple
registerShot('a04', { draw(g, t, info) {
  const M = mood('golden'), k = ease.inOut(prog(t, 0, 0.9));
  const c = { z: lerp(1.35, 2.4, k), x: lerp(260, 330, k), y: lerp(30, -230, k) };
  blurLayer(g, 2 + k * 8, (g) => rooftop(g, t, c, { bare: true }));
  zoomLines(g, t, { cx: E.W / 2, cy: E.H / 2, a: 0.5 * (1 - prog(t, 0.6, 1.4)) });
  lens(g, t, { x: E.W / 2, y: E.H / 2 + 10, r: lerp(90, 420, ease.out(prog(t, 0.05, 0.85))), k: Math.min(1, t / 0.2) }, (g) => bellWorld(g, t, E.W / 2, E.H / 2 + 40, lerp(0.35, 0.62, ease.out(prog(t, 0.05, 1.6))), M));
  label(g, '2 KM', 180, 110, { size: 38, color: '#ffd47e', t, at: 0.4 });
} });
// a05 — "Tum uske pair gin sakte ho... aath."  spider macro, legs numbered
registerShot('a05', { draw(g, t, info) {
  const M = mood('golden'), dur = info.dur, ta = wl(info, 'aath', dur - 0.8);
  const c = push(t, dur, 1, 1.12);
  layer(g, c, 1, (g) => {
    bellWorld(g, t, E.W / 2 - 150, E.H / 2 + 120, 2.2, M, { legs: (i, fx, fy) => {
      const order = [3, 2, 1, 0, 4, 5, 6, 7].indexOf(i), at = 0.35 + order * Math.max(0.12, (ta - 0.5) / 8);
      if (t > at) { const k = ease.outBack(prog(t, at, at + 0.25)); circle(g, fx * 1.25, fy * 1.25, 13 * k, alpha('#0b0910', 0.9)); ring(g, fx * 1.25, fy * 1.25, 13 * k, 2.2, '#ffd47e'); text(g, String(order + 1), fx * 1.25, fy * 1.25 + 1, { size: 15 * k, color: '#ffd47e', font: FONTS.ui, weight: 900 }); }
    } });
  });
  label(g, '8', E.W - 210, 260, { size: 170, color: '#ffd47e', t, at: ta, glowC: 'rgba(255,200,90,.7)' });
  label(g, 'PAIR', E.W - 210, 370, { size: 40, color: '#fff6e6', t, at: ta + 0.1 });
  burst(g, t, { cx: E.W / 2, cy: E.H / 2, a: 0.25 * (1 - prog(t, ta, ta + 0.6)) * (t > ta ? 1 : 0), inner: 0.5 });
} });
// opposite balcony with the newspaper uncle
function balcony(g, t, c, M) {
  layer(g, c, 0.6, (g) => {
    g.fillStyle = linGrad(g, 0, -300, 0, E.H, [shade(M.wall, -0.15), shade(M.wall, -0.45)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    FX.windowFrame(g, { x: 840, y: 120, w: 300, h: 380, cols: 2, rows: 2, frame: shade(M.wall, -0.7), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, [M.practical, shade(M.practical, -0.4)]); g.fillRect(x, y, w, h); });
    glow(g, 990, 310, 380, M.practical, 0.18); FX.godRays(g, 1400, -100, { angle: Math.PI * 0.7, spread: 0.5, len: 1400, a: 0.08, t });
    g.fillStyle = shade(M.wall, -0.65); g.fillRect(-E.W, 720, E.W * 3, 40);
  });
  layer(g, c, 0.85, (g) => {
    g.fillStyle = shade(M.floor, -0.2); g.fillRect(-E.W, 760, E.W * 3, 600);
    FX.chair(g, 560, 760, 1.15, '#2a5a8a');
  });
}
function rail(g, c, M) { layer(g, c, 0.95, (g) => { seg(g, [[-E.W, 560], [E.W * 2, 560]], 12, '#16131a'); for (let x = -E.W; x < E.W * 2; x += 56) seg(g, [[x, 560], [x, 790]], 7, '#16131a'); seg(g, [[-E.W, 790], [E.W * 2, 790]], 14, '#16131a'); g.fillStyle = alpha(M.rim, 0.4); g.fillRect(-E.W, 552, E.W * 3, 3); }); }
// a06 — "Saamne wali building mein uncle akhbaar padh rahe hain."
registerShot('a06', { draw(g, t, info) {
  const M = mood('golden'), c = push(t, info.dur, 1.0, 1.06, 40, 10);
  balcony(g, t, c, M);
  layer(g, c, 0.85, (g) => {
    drawFigure(g, { x: 560, y: 760, s: 1.5, facing: 1, outfit: UNCLE, pose: { ...POSES.sit, eF: [30, -140], hF: [56, -160], eB: [22, -138], hB: [48, -162] }, expr: 'neutral', rim: { color: M.rim, dir: [0.8, -0.5], w: 4 }, shadow: false, blink: blinkAt(t, 3.4) });
    newspaper(g, 720, 650, 220, 250, { rot: -0.04 + Math.sin(t * 0.8) * 0.01 });
  });
  rail(g, c, M);
  otsShoulder(g, t, 120, E.H + 260, 2.8, ARJUN, M, 1);
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });
// a07 — "Tum bhi padh rahe ho... ulta."  lens on the back of the paper: mirrored headline
registerShot('a07', { draw(g, t, info) {
  const M = mood('golden'), dur = info.dur, tu = wl(info, 'ulta', dur - 0.6);
  blurLayer(g, 8, (g) => { const c = { z: 1.7, x: 120, y: -60 }; balcony(g, t, c, M); layer(g, c, 0.85, (g) => newspaper(g, 720, 650, 220, 250, { rot: -0.04 })); rail(g, c, M); });
  veil(g, '#120a14', 0.3);
  lens(g, t, { x: E.W / 2, y: E.H / 2, r: 430, at: 0 }, (g) => {
    g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, E.W, E.H); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 30; i++) g.fillRect(0, i * 36, E.W, 1);
    g.save(); g.translate(E.W / 2, E.H / 2); g.scale(-1, 1);                           // mirrored = read through the paper
    text(g, 'AAJ SHAAM', 0, -200, { size: 96, color: 'rgba(40,34,28,.85)', font: FONTS.ui, weight: 900 });
    text(g, 'BAARISH HOGI', 0, -90, { size: 96, color: 'rgba(40,34,28,.85)', font: FONTS.ui, weight: 900 });
    g.fillStyle = 'rgba(40,34,28,.55)'; for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) g.fillRect(-360 + k * 380, 10 + r * 34, 340 - (r * 37 % 60), 12);
    g.restore();
    const sx = lerp(E.W / 2 + 330, E.W / 2 - 330, ease.inOut(prog(t, 0.2, Math.max(0.8, tu)))); g.fillStyle = alpha(POWER, 0.18); g.fillRect(sx - 60, E.H / 2 - 260, 120, 230);
  });
  label(g, 'ULTA', E.W - 220, 160, { size: 70, color: '#ffd47e', t, at: tu });
} });
// a08 — "Neeche se maa chillaati hai."  courtyard: Maa looks up
const callUp = { ...POSES.stand, head: [6, -212], eF: [24, -170], hF: [16, -196], eB: [18, -168], hB: [12, -194] };
registerShot('a08', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.9, x: 220, y: 190, r: -0.03 }], [info.dur, { z: 2.05, x: 230, y: 200, r: -0.03 }, 'sine']]);
  const { GY, M } = courtyard(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: 900, y: GY, s: 1.15, facing: -1, outfit: MAA, pose: posesAt(t, [[0, POSES.stand], [0.25, callUp]]), expr: 'happy', look: [-0.3, -0.8], t, M, rim: { dir: [0.6, -0.6] } }));
} });
// a09 — Maa: "Arjun! Chai!"  giant face calling up with a cup
registerShot('a09', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => courtyard(g, t, c), { who: MAA, expr: 'happy', x: E.W / 2 - 60, y: E.H * 0.62, r: 290, side: 1, look: [0.2, -0.7], tilt: -0.08, mood: 'golden',
    after: (g) => cupProp(g, E.W / 2 + 330, E.H - 60, 2.4, { t }) });
} });
// a10 — "Tum cup uthaate ho. Aur ruk jaate ho."  the cup rises... and stops
registerShot('a10', { draw(g, t, info) {
  const dur = info.dur, tr = wl(info, 'ruk', dur * 0.6), frozen = t > tr;
  const c = cam(t, [[0, { z: 2.3, x: 100, y: 190 }], [tr, { z: 2.36, x: 105, y: 190 }], [tr + 0.4, { z: 2.9, x: 140, y: 150 }, 'out']]);
  const { GY, M } = rooftop(g, frozen ? tr : t, c);
  const p = frozen ? blendPose(holdCup, sip, 0.55) : posesAt(t, [[0, holdCup], [Math.max(0.3, tr - 0.7), blendPose(holdCup, sip, 0.55)]], 0.6);
  layer(g, c, 1, (g) => {
    fig(g, { x: E.W / 2 + 60, y: GY, s: 1, outfit: ARJUN, pose: p, t, M, still: frozen, expr: frozen ? 'surprised' : 'neutral', look: frozen ? [0.4, 0.5] : [0.4, 0], rim: { dir: [0.7, -0.6] } });
    const hx = E.W / 2 + 60 + p.hF[0] + 6, hy = GY + p.hF[1] - 2; cupProp(g, hx, hy, 0.45, { t });
  });
  if (frozen) { burst(g, t, { cx: E.W / 2 + 130, cy: E.H / 2 - 40, a: 0.55 * ease.out(prog(t, tr, tr + 0.25)), wash: 0.3, inner: 0.36 }); }
} });
// a11 — "Chai mein ek chhoti si cheenti tair rahi hai."  top-down into the cup
function ant(g, x, y, s, t) { g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.4) * 0.3); g.scale(s, s); const ink = '#120c0a';
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const ph = Math.sin(t * 14 + i * 2 + sd) * 0.4; seg(g, [[-6 + i * 10, 0], [-10 + i * 12 + ph * 6, sd * 18], [-16 + i * 14 + ph * 8, sd * 30]], 3, ink); }
  circle(g, -14, 0, 9, ink); circle(g, 2, 0, 7, ink); g.beginPath(); g.ellipse(22, 0, 14, 10, 0, 0, 7); g.fillStyle = ink; g.fill(); seg(g, [[-20, -4], [-34, -16]], 2, ink); seg(g, [[-20, 4], [-34, 16]], 2, ink); g.restore(); }
registerShot('a11', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.1, 0, 0, 0, 0, 0.3);
  layer(g, c, 1, (g) => {
    g.fillStyle = '#1a1210'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const x = E.W / 2, y = E.H / 2; circle(g, x, y, 470, '#d8dde6'); circle(g, x, y, 440, '#a8b0bc');
    g.fillStyle = radGrad(g, x - 80, y - 80, 30, 440, ['#d89a5a', '#a8642e', '#6a3a1a']); g.beginPath(); g.arc(x, y, 420, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) { const ph = (t * 0.6 + k / 4) % 1; ring(g, x + 40, y + 20, 30 + ph * 300, 3, alpha('#f0c890', 0.4 * (1 - ph))); }
    glow(g, x - 160, y - 160, 220, '#fff0d0', 0.25); FX.fog(g, y - 300, 260, '#ffffff', 0.08);
    ant(g, x + 40 + Math.sin(t * 0.8) * 20, y + 20 + Math.cos(t * 0.7) * 14, 2.2, t);
  });
  lens(g, t, { x: E.W / 2 + 40, y: E.H / 2 + 20, r: 200, at: 0.4, label: '10x' }, (g) => { const x = E.W / 2 + 40, y = E.H / 2 + 20; g.save(); g.translate(x, y); g.scale(2.2, 2.2); g.translate(-x, -y); g.fillStyle = radGrad(g, x - 80, y - 80, 30, 440, ['#d89a5a', '#a8642e', '#6a3a1a']); g.fillRect(x - 300, y - 300, 600, 600); ant(g, x + Math.sin(t * 0.8) * 20, y + Math.cos(t * 0.7) * 14, 2.2, t); g.restore(); });
} });
// a12 — "Maa ko nahi dikhi."  Maa turns back to the kitchen, humming
registerShot('a12', { draw(g, t, info) {
  const c = push(t, info.dur, 1.8, 1.85, 230, 300, 190, 190);
  const { GY, M } = courtyard(g, t, c);
  const x = lerp(820, 940, ease.inOut(prog(t, 0.3, info.dur)));
  layer(g, c, 1, (g) => fig(g, { x, y: GY, s: 1.15, facing: 1, outfit: MAA, pose: t < 0.3 ? POSES.stand : walkPose((t - 0.3) * Math.PI * 2 * 0.8), still: t >= 0.3, expr: 'happy', t, M, rim: { dir: [0.6, -0.6] } }));
  label(g, '♪', x + 60, GY - 330 - Math.sin(t * 3) * 10, { size: 40, color: '#fff3d6', t, at: 0.5, shadow: false, font: FONTS.title });
} });
// a13 — "Tumhe... sab dikhta hai."  giant face, teal glint
registerShot('a13', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => rooftop(g, t, { ...c, x: c.x + 200 }), { who: ARJUN, expr: 'neutral', r: 300, side: -1, look: [0.1, 0], zoom: 1.1, glintA: ease.inOut(prog(t, 0.4, 1.4)) * 0.9, mood: 'golden' });
} });
// a14 — "Tumhara naam Arjun hai."  low-angle hero shot + name tag
registerShot('a14', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.6, x: 0, y: 250, r: 0.03 }], [info.dur, { z: 2.75, x: 10, y: 235, r: 0.03 }, 'sine']]);
  const { GY, M } = rooftop(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: E.W / 2, y: GY, s: 1, outfit: ARJUN, pose: POSES.relaxed, t, M, expr: 'smirk', look: [0.3, 0], rim: { dir: [0.7, -0.6] } }));
  tag(g, 'ARJUN', E.W / 2 - 330, 300, { t, at: 0.25, size: 44, bg: '#d64a33', color: '#fff6e6' });
  FX.lensStreak(g, E.W * 0.75, E.H * 0.3, E.W * 1.3, '#ffe0b0', 0.2);
} });
// a15 — "Aur tumhari aankhein... das guna tez hain."  the iris + 10x
registerShot('a15', { draw(g, t, info) {
  const dur = info.dur, tz = wl(info, 'das', dur * 0.55), k = ease.out(prog(t, 0, 1.0));
  const c = push(t, dur, 1.0, 1.15, 0, 0, 0, 0, 0.4);
  layer(g, c, 1, (g) => irisMacro(g, t, E.W / 2, E.H / 2, 300, { k }));
  if (t > tz) { const [sx, sy] = shake(t, 10 * (1 - prog(t, tz, tz + 0.5)), 20); burst(g, t, { a: 0.6 * (1 - prog(t, tz + 0.3, tz + 1.2)), inner: 0.48, color: '#0b0910' });
    g.save(); g.translate(sx, sy); label(g, '10x', E.W / 2, E.H / 2 + 10, { size: 230, color: '#ffd47e', t, at: tz, glowC: 'rgba(95,242,232,.8)' }); g.restore(); }
} });
