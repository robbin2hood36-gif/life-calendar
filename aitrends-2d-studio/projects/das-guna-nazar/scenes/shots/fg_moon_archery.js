// shots/fg_moon_archery.js — the moon without a telescope; archery at 70 m: ten, ten, and the split arrow.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, zoomLines, blinkAt } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { card, GOLD, CREAM } from '../lib/icons.js';
import { rooftop, moonBig, archery, target, targetStand, arrow, bowStick } from '../sets/world.js';
import { ARJUN, COACH, POWER } from '../cast.js';

// ---------- F: the moon ----------
function scope(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[0, 0], [-30, -110]], 5, '#141226'); seg(g, [[0, 0], [30, -110]], 5, '#141226'); seg(g, [[0, 0], [0, -110]], 5, '#141226');
  g.rotate(-0.6); rr(g, -20, -170, 150, 46, 18); g.fillStyle = '#4a3a5a'; g.fill(); g.fillStyle = alpha('#9fb0ff', 0.3); g.fillRect(-10, -160, 120, 6); g.restore(); }
const sitLook = { ...POSES.sit, head: [6, -186], eF: [22, -116], hF: [40, -90] };
// f01 — "Raat ko tum chaand dekhte ho. Bina telescope."
registerShot('f01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.25, 1.35, -80, -40, 120, 100);
  const { GY, M } = rooftop(g, t, c, { mood: 'night', moonX: 260, moonY: 0.26, moonR: 130 });
  layer(g, c, 1, (g) => { FX.stool(g, 560, GY, 1.1, '#100e1c'); fig(g, { x: 560, y: GY - 6, s: 1, outfit: ARJUN, pose: sitLook, t, M, look: [0.6, -0.9], rim: { color: '#b8c4ff', dir: [0.7, -0.6] } }); scope(g, 380, GY, 1); });
  const tb = wl(info, 'bina', info.dur * 0.6); if (t > tb) { label(g, 'TELESCOPE', 390, 590, { size: 34, color: '#fff6e6', t, at: tb }); const a = prog(t, tb + 0.1, tb + 0.4); seg(g, [[260, 560], [520, 620]], 7, alpha('#ff4a3a', a)); }
} });
// f02 — "Aur craters... gin lete ho."  lens on the moon, counter climbs
registerShot('f02', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.06, 0, 0, 0, 0, 0.3), n = Math.floor(lerp(0, 34, prog(t, 0.6, dur - 0.2)));
  layer(g, c, 1, (g) => { g.fillStyle = '#05060e'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); FX.stars(g, t, { count: 140, area: [-E.W, -E.H, E.W * 3, E.H * 3] }); });
  lens(g, t, { x: E.W / 2, y: E.H / 2, r: 440, at: 0 }, (g) => { g.fillStyle = '#05060e'; g.fillRect(0, 0, E.W, E.H);
    moonBig(g, E.W / 2, E.H / 2, 400, t, { count: 34, onCrater: (i, x, y, r) => { if (i < n) { ring(g, x, y, r + 8, 3, alpha(POWER, 0.9)); if (i === n - 1) glow(g, x, y, r * 3, POWER, 0.4); } } }); });
  label(g, `CRATERS: ${n}`, E.W / 2, 90, { size: 52, color: POWER, t, at: 0.5 });
} });

// ---------- G: archery ----------
const aim = (d) => ({ ...POSES.stand, head: [4, -207], eF: [36, -176], hF: [74, -176], eB: [24 - d * 26, -172], hB: [30 - d * 26, -180] });
function archer(g, x, GY, s, t, M, d = 0.8, o = {}) { const p = aim(d), f = o.fig?.facing ?? 1; fig(g, { x, y: GY, s, outfit: ARJUN, pose: p, t, M, expr: o.expr || 'determined', look: [1, 0], rim: { dir: [-0.7, -0.6] }, ...o.fig });
  g.save(); g.translate(x, 0); g.scale(f, 1); bowStick(g, 74 * s, GY - 176 * s, 0.75 * s, d); if (o.arrow !== false && d > 0.1) arrow(g, 92 * s, GY - 176 * s, 0, (70 + d * 20) * s, 0.9 * s); g.restore(); }
// g01 — "Phir aata hai archery."
registerShot('g01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.1, -120, 40, 40, 30);
  const { GY, M } = archery(g, t, c);
  layer(g, c, 1, (g) => archer(g, 330, GY, 1, t, M, 0.15 + 0.1 * Math.sin(t)));
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 }); label(g, 'ARCHERY', E.W / 2, 150, { size: 64, color: GOLD, t, at: 0.3 });
} });
// g02 — "Coach Mehra tumhe seventy meter door khada karte hain."  points Arjun back, 70 M
registerShot('g02', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.1, 1.0, -60, 120, 40, 20);
  const { GY, M } = archery(g, t, c);
  const ax = lerp(560, 180, ease.inOut(prog(t, 0.5, 2.2))), walking = t > 0.5 && t < 2.2;
  layer(g, c, 1, (g) => { fig(g, { x: 700, y: GY, s: 1.05, outfit: COACH, pose: posesAt(t, [[0, POSES.stand], [0.3, { ...POSES.point, eF: [-34, -170], hF: [-68, -172] }]]), t, M, expr: 'determined', look: [-0.8, 0], rim: { dir: [0.7, -0.6] } });
    fig(g, { x: ax, y: GY, s: 1, outfit: ARJUN, facing: walking ? -1 : 1, pose: walking ? walkPose(t * 7) : POSES.stand, still: walking, t, M, look: [1, 0] }); });
  tag(g, 'COACH MEHRA', 700, 230, { t, at: 0.2, size: 38, bg: '#3fb950', color: '#0c1410' });
  dim(g, t, 230, 900, 1340, 900, '70 M', { at: wl(info, 'seventy', 1.2), color: GOLD, size: 60, off: -60 });
} });
// g03 — "Olympic distance."  lateral pan along the range
registerShot('g03', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.05, x: -420, y: 30 }], [info.dur, { z: 1.05, x: 380, y: 30 }, 'inOut']], 0.3);
  const { GY, M } = archery(g, t, c, { tx: -180 });
  layer(g, c, 1, (g) => archer(g, 120, GY, 0.8, t, M, 0.2));
  card(g, t, [['OLYMPIC DISTANCE', GOLD], ['70 METER', CREAM]], { at: 0.2, y: 190, size: 58, w: 760 });
} });
// g04 — "Target ke beech ka gola, ten ring, sirf twelve centimeter ka hota hai."
registerShot('g04', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.12, 0, 0, 0, 0, 0.3), tr = wl(info, 'ten', 1), tc = wl(info, 'twelve', dur * 0.7);
  layer(g, c, 1, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a5a4a', '#3a2e26']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.fillStyle = '#d8cfb8'; g.fillRect(E.W / 2 - 470, E.H / 2 - 470, 940, 940);
    target(g, E.W / 2, E.H / 2, 420); if (t > tr) { const p = 0.5 + 0.5 * Math.sin(t * 6); glow(g, E.W / 2, E.H / 2, 160, GOLD, 0.35 + 0.2 * p); ring(g, E.W / 2, E.H / 2, 42, 6, alpha('#fff', 0.6 + 0.4 * p)); } });
  label(g, '10 RING', E.W / 2 + 330, 160, { size: 52, color: GOLD, t, at: tr });
  dim(g, t, E.W / 2 - 42, E.H / 2 + 120, E.W / 2 + 42, E.H / 2 + 120, '12 CM', { at: tc, color: '#fff6e6', size: 60, off: 80 });
} });
// g05 — "Aam tirandaaz ko woh ek bindu lagta hai."  POV from 70 m: a dot
function rangePOV(g, t, c) {
  layer(g, c, 1, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, 470, ['#4e4a7e', '#f0a46a', '#fbd8a0']); g.fillRect(-E.W, -E.H, E.W * 3, E.H + 470);
    FX.hills(g, { y: 470, amp: 40, color: mix('#b8708a', '#2a1c34', 0.55), seed: 11 });
    g.fillStyle = linGrad(g, 0, 470, 0, E.H, ['#9aa85a', '#3e5a2a']); g.fillRect(-E.W, 470, E.W * 3, E.H * 2);
    for (let i = -8; i <= 8; i++) seg(g, [[E.W / 2 + i * 8, 472], [E.W / 2 + i * 300, E.H + 200]], 2, 'rgba(255,255,255,.12)');
    targetStand(g, E.W / 2, 476, 0.1, null); });
}
registerShot('g05', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.05, 0, 0, 0, 0, 0.5);
  rangePOV(g, t, c); veil(g, '#7a7a7a', 0.2, 'saturation');
  ring(g, E.W / 2, 460, 40 + Math.sin(t * 4) * 4, 3, alpha('#fff6e6', 0.8)); label(g, 'EK BINDU', E.W / 2, 370, { size: 52, color: '#fff6e6', t, at: wl(info, 'bindu', 0.8) });
  label(g, 'AAM TIRANDAAZ', E.W / 2, 150, { size: 50, color: '#d8d2c4', t, at: 0.15 });
} });
// g06 — "Tumhe? Ek poori thaali."  lens: the 10-ring fills the view like a plate
registerShot('g06', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.05, 0, 0, 0, 0, 0.5);
  rangePOV(g, t, c);
  lens(g, t, { x: E.W / 2, y: 520, r: 410, at: 0.05 }, (g) => { g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, E.W, E.H); const k = ease.out(prog(t, 0.05, 0.9)); target(g, E.W / 2, 520, lerp(900, 2400, k)); });
  label(g, 'EK POORI THAALI', E.W / 2, 90, { size: 56, color: GOLD, t, at: wl(info, 'thaali', 1) });
} });
// g07 — "Pehla teer."  draw and release
registerShot('g07', { draw(g, t, info) {
  const dur = info.dur, trel = Math.max(0.5, dur - 0.35), d = t < trel ? ease.out(prog(t, 0, trel * 0.8)) : 0;
  const c = cam(t, [[0, { z: 2.4, x: -230, y: 210 }], [trel, { z: 2.6, x: -220, y: 210 }], [dur, { z: 2.3, x: -180, y: 210 }, 'out']], t > trel ? 1.5 : 0.5);
  const { GY, M } = archery(g, t, c, { noTargets: true });
  layer(g, c, 1, (g) => { archer(g, 400, GY, 1, t, M, d, { arrow: t < trel });
    if (t >= trel) { const k = (t - trel) * 3000; arrow(g, 492 + k, GY - 176, 0, 90, 0.9); FX.speedLines(g, t, { cx: 500, cy: GY - 176, a: 0.2, count: 18, inner: 30 }); } });
  label(g, 'PEHLA TEER', 300, 140, { size: 48, color: '#fff6e6', t, at: 0.1 });
} });
// shared: target face with arrows (front view): hits = [[dx, dy, at]]
function targetHits(g, t, hits, o = {}) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a5a4a', '#3a2e26']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.fillStyle = '#d8cfb8'; g.fillRect(E.W / 2 - 520, E.H / 2 - 520, 1040, 1040);
  target(g, E.W / 2, E.H / 2, 470);
  for (const [dx, dy, at] of hits) if (t >= at) { const x = E.W / 2 + dx, y = E.H / 2 + dy, k = ease.outBack(prog(t, at, at + 0.15)); circle(g, x + 6, y + 6, 18 * k, 'rgba(0,0,0,.35)'); circle(g, x, y, 14 * k, '#2a2430'); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; seg(g, [[x, y], [x + Math.cos(a) * 46 * k, y + Math.sin(a) * 46 * k]], 9, i ? '#e04a3a' : '#f2efe8'); } circle(g, x, y, 7, '#d8cfb8'); }
}
// g08 — THUNK: "Ten."
registerShot('g08', { draw(g, t, info) {
  const ti = 0.12, [sx, sy] = t > ti ? shake(t, 14 * (1 - prog(t, ti, ti + 0.4)), 30) : [0, 0];
  g.save(); g.translate(sx, sy); const c = push(t, info.dur, 1.06, 1.12, 0, 0, 0, 0, 0.3); layer(g, c, 1, (g) => targetHits(g, t, [[0, 0, ti]])); g.restore();
  if (t > ti) { burst(g, t, { a: 0.4 * (1 - prog(t, ti, ti + 0.5)), inner: 0.3 }); label(g, '10', E.W / 2 + 330, 250, { size: 200, color: GOLD, t, at: ti, glowC: 'rgba(255,200,90,.7)' }); label(g, 'THUNK!', 280, 200, { size: 70, color: '#fff6e6', t, at: ti, out: ti + 0.8 }); }
} });
// g09 — "Doosra. Ten."
registerShot('g09', { draw(g, t, info) {
  const ti = wl(info, 'ten', 0.5) - 0.15, [sx, sy] = t > ti ? shake(t, 12 * (1 - prog(t, ti, ti + 0.4)), 30) : [0, 0];
  g.save(); g.translate(sx, sy); const c = push(t, info.dur, 1.12, 1.18, 0, 0, 0, 0, 0.3); layer(g, c, 1, (g) => targetHits(g, t, [[0, 0, -1], [26, -18, ti]])); g.restore();
  label(g, 'DOOSRA', 280, 150, { size: 54, color: '#fff6e6', t, at: 0.05 });
  if (t > ti) label(g, '10', E.W / 2 + 330, 250, { size: 200, color: GOLD, t, at: ti, glowC: 'rgba(255,200,90,.7)' });
} });
// g10 — "Teesra... pichhle teer ko cheer deta hai."  slow motion side view: the third arrow splits the first
registerShot('g10', { draw(g, t, info) {
  const dur = info.dur, ti = wl(info, 'cheer', dur * 0.6), slow = t < ti ? ease.out(prog(t, 0, ti)) : 1;
  g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 60, 900, ['#4a3426', '#140e12']); g.fillRect(0, 0, E.W, E.H);
  const TX = 1060, TY = E.H / 2; g.fillStyle = '#d8cfb8'; g.fillRect(TX, TY - 460, 120, 920); g.fillStyle = '#c9b48a'; g.fillRect(TX + 120, TY - 460, 30, 920);
  const cols = ['#f2c21a', '#e04a3a', '#3a8ad6', '#1a1820', '#f2f0ea']; for (let i = 4; i >= 0; i--) { g.fillStyle = cols[i]; g.fillRect(TX - 10, TY - (i + 1) * 80, 10, (i + 1) * 160); }
  const L = 520, split = t > ti, open = ease.out(prog(t, ti, ti + 0.5));
  if (!split) arrow(g, TX + 10, TY, 0, L / 1.8, 1.8); else { g.save(); g.translate(0, -open * 30); g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, TY + E.H); g.clip(); arrow(g, TX + 10, TY, -open * 0.06, L / 1.8, 1.8); g.restore(); g.save(); g.translate(0, open * 30); g.beginPath(); g.rect(-E.W, TY, E.W * 3, E.H * 2); g.clip(); arrow(g, TX + 10, TY, open * 0.06, L / 1.8, 1.8); g.restore(); }
  const ax = split ? TX + 6 : lerp(-200, TX + 6 - 0, slow); arrow(g, ax, TY, 0, L / 1.8, 1.8, { fletch: '#3fb950' });
  if (!split) { for (let i = 0; i < 12; i++) seg(g, [[ax - L - 40 - i * 30, TY - 60 + i * 11], [ax - L - 140 - i * 30, TY - 60 + i * 11]], 2, alpha('#ffffff', 0.25)); }
  if (split) { burst(g, t, { cx: TX, cy: TY, a: 0.7 * (1 - prog(t, ti + 0.4, ti + 1.4)), inner: 0.25, wash: 0.25 }); for (let i = 0; i < 14; i++) { const a = rng(i)() * Math.PI * 2, d = open * (60 + i * 12); seg(g, [[TX - 30 + Math.cos(a) * d, TY + Math.sin(a) * d], [TX - 30 + Math.cos(a) * (d + 20), TY + Math.sin(a) * (d + 20)]], 4, '#e8dcc0'); }
    label(g, 'CHEER DIYA!', E.W / 2 - 100, 170, { size: 72, color: GOLD, t, at: ti + 0.1 }); }
  label(g, 'SLOW-MO', 160, 80, { size: 30, color: '#ff6a5a', t, at: 0 }); if (Math.floor(t * 2) % 2 === 0) circle(g, 60, 80, 10, '#ff3a2a');
} });
// g11 — "Coach Mehra der tak chup rehte hain."  speechless, clipboard drops
registerShot('g11', { draw(g, t, info) {
  const fall = prog(t, 0.6, 1.3);
  faceShot(g, t, info, (g, t, c) => archery(g, t, c), { who: COACH, expr: 'awe', side: 1, look: [0.3, 0], mood: 'golden', talk: 0,
    after: (g, x, y, r) => { g.save(); g.translate(x + 300, y + 260 + fall * fall * 700); g.rotate(-0.3 + fall * 1.4); rr(g, -90, -120, 180, 240, 10); g.fillStyle = '#8a5a3a'; g.fill(); g.fillStyle = '#f2efe8'; g.fillRect(-74, -96, 148, 200); g.fillStyle = '#3a3346'; for (let i = 0; i < 6; i++) g.fillRect(-60, -76 + i * 30, 120 - (i % 2) * 30, 6); g.fillStyle = '#c9c4cc'; g.fillRect(-30, -128, 60, 20); g.restore(); } });
  label(g, '...', E.W / 2, 140, { size: 110, color: '#fff6e6', t, at: 0.3 });
} });
// g12 — Coach: "National trials. Agle hafte."
registerShot('g12', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.8, x: 0, y: 180 }], [info.dur, { z: 1.9, x: 10, y: 180 }, 'sine']]);
  const { GY, M } = archery(g, t, c, { noTargets: true });
  layer(g, c, 1, (g) => { fig(g, { x: 520, y: GY, s: 1.1, outfit: COACH, pose: { ...POSES.point, eF: [34, -170], hF: [68, -172] }, talk: say(info), t, M, expr: 'smile', look: [1, 0], rim: { dir: [-0.7, -0.6] } });
    archer(g, 860, GY, 1, t, M, 0, { expr: 'surprised', fig: { facing: -1, look: [1, 0] } }); });
  card(g, t, [['NATIONAL TRIALS', GOLD], ['AGLE HAFTE', CREAM]], { at: wl(info, 'national', 0.2), y: 140, size: 60, w: 780 });
} });
