// shots/k_mela1.js — Dussehra, part 1: the mela, the fire, the surge, the empty hand, the overload, the phone, the choice.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, hand, smiley, zoomLines, eyeGlint } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { faceTile, reticle, phoneUI, watchFace, medal, card, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { melaScene, fgCrowd, fireworks, firework, stadium, handsSlip } from '../lib/mela.js';
import { ravan, ferris, crowdBand, archery, target } from '../sets/world.js';
import { ARJUN, CHHUTKI, COACH, POWER } from '../cast.js';

const holdHand = { ...POSES.stand, eF: [16, -136], hF: [30, -112] };
const kidHold = { ...POSES.stand, eB: [-10, -150], hB: [-22, -176] };
// k01 — "Dussehra. Shaam ke chhe bajkar twenty minute."
registerShot('k01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.1, -100, 0, 0, 20);
  const { GY } = melaScene(g, t, c); fgCrowd(g, t, c, GY);
  FX.dust(g, t, { count: 40, color: '#ffc890', a: 0.3 });
  label(g, 'DUSSEHRA', E.W / 2, 140, { size: 80, color: GOLD, t, at: 0.15, glowC: 'rgba(255,160,60,.6)' }); label(g, '6:20 PM', E.W / 2, 240, { size: 54, color: CREAM, t, at: wl(info, 'chhe', 1) });
} });
// k02 — "Mela ground ke us paar stadium hai."  pan right to the floodlights
registerShot('k02', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.15, x: 0, y: -40 }], [info.dur, { z: 1.4, x: 1300, y: -120 }, 'inOut']]);
  const { GY } = melaScene(g, t, c, { stadiumX: 760 });
  tag(g, 'STADIUM', 1000, 240, { t, at: wl(info, 'stadium', info.dur * 0.6), size: 44, bg: '#dfe8ff', color: '#0c1020' });
} });
// k03 — "Saat baje tumhara trial final hai."  watch + phone note
registerShot('k03', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.06, 0, 0, 0, 0, 0.4);
  blurLayer(g, 10, (g) => melaScene(g, t, { z: 1.6, x: 0, y: 0 })); veil(g, '#0c0812', 0.35);
  layer(g, c, 1, (g) => { seg(g, [[-100, 700], [520, 560]], 120, '#d64a33'); watchFace(g, 430, 560, 120, 6, 20 + t * 0.5); phoneUI(g, 960, 520, 0.95, t, { name: 'REMINDER', state: 'call' }); });
  g.save(); g.translate(960, 520); rr(g, -130, -60, 260, 130, 16); g.fillStyle = '#f2c21a'; g.fill(); g.restore();
  label(g, '7:00 PM', 960, 500, { size: 50, color: '#14101a', shadow: false }); label(g, 'TRIAL FINAL', 960, 556, { size: 34, color: '#14101a', shadow: false });
} });
// k04 — "Chhutki tumhara haath pakde chal rahi hai."  tracking hand in hand
registerShot('k04', { draw(g, t, info) {
  const x = 420 + t * 90, c = cam(t, [[0, { z: 2.4, x: x - 645, y: 220 }], [info.dur, { z: 2.4, x: x - 645, y: 220 }]]);
  const { GY, M } = melaScene(g, t, c);
  layer(g, c, 1, (g) => { const w = walkPose(t * 4); fig(g, { x: x + 90, y: GY, s: 1.05, outfit: CHHUTKI, pose: { ...walkPose(t * 4 + 0.6), eB: [-14, -150], hB: [-30, -172] }, still: true, t, M, expr: 'happy', look: [0, -0.4], rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    fig(g, { x, y: GY, s: 1.05, outfit: ARJUN, pose: { ...w, eF: [18, -136], hF: [34, -116] }, still: true, t, M, expr: 'smile', look: [0.5, 0.4], rim: { color: '#ffb070', dir: [0.7, -0.6] } }); });
  fgCrowd(g, t, c, GY);
} });
// k05 — "Raavan ke putle mein aag lagti hai."  low angle, the effigy catches fire
registerShot('k05', { draw(g, t, info) {
  const dur = info.dur, ta = wl(info, 'aag', dur * 0.5), burn = ease.inOut(prog(t, ta - 0.3, dur));
  const c = cam(t, [[0, { z: 1.1, x: 0, y: -30, r: -0.04 }], [dur, { z: 1.2, x: 0, y: -60, r: -0.04 }, 'sine']]);
  const { GY, M } = melaScene(g, t, c, { burn, ravan: false });
  layer(g, c, 0.85, (g) => ravan(g, 690, GY + 90, 0.95, t, M, { burn }));
  crowdBand(g, t, c, 1.1, GY + 260, { seed: 4, s: 1.3, color: '#0c0810', rim: alpha('#ff8a3a', 0.6), gap: 130 });
  if (burn > 0) FX.dust(g, t, { count: 60, color: '#ffb050', a: 0.6 * burn, speed: 60 });
} });
// k06 — "Pataakhe. Shor."  fireworks + shake
registerShot('k06', { draw(g, t, info) {
  const [sx, sy] = shake(t, 9, 6), c = push(t, info.dur, 1.2, 1.25, 150, 170, -150, -170, 1.5);
  g.save(); g.translate(sx, sy); const { GY } = melaScene(g, t, c, { burn: 1 }); fgCrowd(g, t, c, GY); g.restore();
  fireworks(g, t, 3, { n: 9, y0: 60, h: 380 }); if (Math.sin(t * 13) > 0.85) veil(g, '#fff0d0', 0.18);
  label(g, 'BOOM!', 300, 200, { size: 90, color: GOLD, t, at: 0.05 }); label(g, 'SHOR', 1080, 300, { size: 80, color: CORAL, t, at: wl(info, 'shor', 0.7) });
} });
// k07 — "Bheed ek lehar ki tarah aage badhti hai."  the surge
registerShot('k07', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.5, x: -100, y: 120 }], [info.dur, { z: 1.6, x: 150, y: 110 }, 'in']], 1.6);
  const { GY, M } = melaScene(g, t, c, { burn: 1, surge: 1 });
  layer(g, c, 1, (g) => { fig(g, { x: 660 + t * 20, y: GY, s: 1, outfit: ARJUN, pose: walkPose(t * 6), still: true, t, M, expr: 'scared', rim: { color: '#ff9a4a', dir: [0.7, -0.6] } }); fig(g, { x: 760 + t * 60, y: GY, s: 1, outfit: CHHUTKI, pose: walkPose(t * 7), still: true, t, M, expr: 'scared', rim: { color: '#ff9a4a', dir: [0.7, -0.6] } }); });
  for (let i = 0; i < 3; i++) crowdBand(g, t, c, 1.05 + i * 0.08, GY + 180 + i * 90, { seed: 20 + i, s: 1.1 + i * 0.2, color: '#0c0810', rim: alpha('#ff8a3a', 0.4), gap: 110, surge: 3 });
  label(g, 'LEHAR', E.W / 2, 150, { size: 70, color: CORAL, t, at: wl(info, 'lehar', 0.6) });
} });
// k08 — "Aur tumhara haath... khaali ho jaata hai."  slow motion: the hands slip apart
registerShot('k08', { draw(g, t, info) {
  const dur = info.dur, k = prog(t, 0.3, dur * 0.75);
  blurLayer(g, 14, (g) => melaScene(g, t * 0.3, { z: 1.8, x: 0, y: 100 }, { burn: 1 })); veil(g, '#0c0610', 0.35);
  handsSlip(g, t, k, hand);
  label(g, 'SLOW-MO', 140, 70, { size: 28, color: '#ff6a5a', t, at: 0 }); if (k >= 1) label(g, 'KHAALI', E.W / 2 - 200, 220, { size: 76, color: CORAL, t, at: dur * 0.75 + 0.05 });
} });
// k09 — Arjun: "Chhutki? Chhutki!"  panic
registerShot('k09', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 1 }), { who: ARJUN, expr: t < info.dur * 0.45 ? 'worried' : 'shocked', side: 1, look: [0.5, 0], shake: t > info.dur * 0.45 ? 8 : 2, zoom: 1.15, mood: 'dusk', rim: '#ff9a4a' });
  burst(g, t, { a: t > info.dur * 0.45 ? 0.45 : 0, inner: 0.55, color: '#1a0808' });
} });
// k10 — "Tum chaaron taraf dekhte ho."  turning in the crowd, the camera circles
registerShot('k10', { draw(g, t, info) {
  const spin = t * 0.9, c = { z: 1.9, x: Math.sin(spin) * 500, y: 180, r: Math.sin(spin) * 0.03 };
  const { GY, M } = melaScene(g, t, c, { burn: 1 });
  layer(g, c, 1, (g) => fig(g, { x: 690 + Math.sin(spin) * 500, y: GY, s: 1.05, facing: Math.cos(spin) > 0 ? 1 : -1, outfit: ARJUN, pose: POSES.handsOnHead, t, M, expr: 'scared', look: [Math.cos(spin), -0.2], rim: { color: '#ff9a4a', dir: [0.7, -0.6] } }));
  fgCrowd(g, t, c, GY);
  zoomLines(g, t, { a: 0.3 });
} });
// k11 — "Fifty thousand chehre. Har chehra sharp."  overload
registerShot('k11', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.4, 0, 0, 0, 0, 1.6), n = Math.floor(lerp(0, 50000, ease.in(prog(t, 0, dur))));
  layer(g, c, 1, (g) => { g.fillStyle = '#140c14'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); let k = 0;
    for (let row = -2; row < 10; row++) for (let col = -2; col < 13; col++) { const x = col * 120 + (row % 2) * 60, y = row * 120; faceTile(g, x, y, 0.72, row * 17 + col * 5 + 9, { detail: true, rim: '#ff9a4a' }); reticle(g, x, y, 50, prog(t, (k % 23) * 0.06, (k % 23) * 0.06 + 0.2), POWER, t + k); k++; } });
  veil(g, '#ff3a2a', 0.08 + 0.06 * Math.sin(t * 9));
  label(g, n.toLocaleString('en-IN'), E.W / 2, 150, { size: 110, color: CORAL, t, at: 0 }); label(g, 'SHARP', E.W / 2, 950, { size: 70, color: POWER, t, at: wl(info, 'sharp', dur * 0.7) });
} });
// k12 — "Har pore. Har jhumka. Har aansu. Sab ek saath."  rapid lenses
function poreView(g, x, y) { g.fillStyle = '#2a2026'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); const r = rng(5); for (let i = 0; i < 90; i++) { const px = x - 300 + r() * 600, py = y - 300 + r() * 600, s = 4 + r() * 8; circle(g, px, py, s, '#0e0a0e'); circle(g, px - s * 0.3, py - s * 0.3, s * 0.35, 'rgba(255,198,138,.2)'); } }
function jhumkaView(g, x, y, t) { g.fillStyle = '#1a1218'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.save(); g.translate(x, y - 160); g.rotate(Math.sin(t * 3) * 0.15); seg(g, [[0, 0], [0, 80]], 8, '#e8b83a'); circle(g, 0, 90, 30, '#e8b83a'); g.fillStyle = '#e8b83a'; g.beginPath(); g.moveTo(-110, 260); g.quadraticCurveTo(0, 60, 110, 260); g.fill(); for (let i = 0; i < 9; i++) { circle(g, -100 + i * 25, 268 + Math.sin(i) * 4, 10, i % 2 ? '#e04a3a' : '#fff0b0'); seg(g, [[-100 + i * 25, 278], [-100 + i * 25, 310]], 3, '#e8b83a'); } glow(g, 0, 200, 200, '#ffd27a', 0.3); g.restore(); }
function tearView(g, x, y, t) { g.fillStyle = '#221a20'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.strokeStyle = '#0e0a0e'; g.lineWidth = 16; g.beginPath(); g.moveTo(x - 260, y - 160); g.quadraticCurveTo(x, y - 300, x + 260, y - 160); g.stroke(); const ty = y - 60 + (t % 1.2) * 60;
  g.fillStyle = linGrad(g, x - 60, ty - 60, x + 60, ty + 80, ['rgba(220,240,255,.95)', 'rgba(110,170,230,.6)']); g.beginPath(); g.moveTo(x, ty - 110); g.quadraticCurveTo(x + 70, ty + 10, x, ty + 70); g.quadraticCurveTo(x - 70, ty + 10, x, ty - 110); g.fill(); circle(g, x - 20, ty - 10, 14, '#ffffff'); }
registerShot('k12', { draw(g, t, info) {
  const dur = info.dur, t1 = wl(info, 'pore', 0.1), t2 = wl(info, 'jhumka', dur * 0.25), t3 = wl(info, 'aansu', dur * 0.5), t4 = wl(info, 'sab', dur * 0.75, 0.5);
  blurLayer(g, 10, (g) => melaScene(g, t, { z: 1.7, x: 0, y: 80 }, { burn: 1 })); veil(g, '#0c0610', 0.4);
  const views = [[poreView, 'HAR PORE', t1], [jhumkaView, 'HAR JHUMKA', t2], [tearView, 'HAR AANSU', t3]];
  if (t < t4) { let cur = 0; views.forEach((v, i) => { if (t >= v[2]) cur = i; }); const [fn, lab, at] = views[cur]; lens(g, t, { x: E.W / 2, y: E.H / 2 + 20, r: 400, at }, (g) => fn(g, E.W / 2, E.H / 2 + 20, t)); label(g, lab, E.W / 2, 90, { size: 60, color: POWER, t, at }); }
  else { const [sx, sy] = shake(t, 8, 20); views.forEach(([fn], i) => { const x = 260 + i * 430 + sx, y = E.H / 2 + (i % 2 ? 120 : -100) + sy; lens(g, t, { x, y, r: 200, at: t4 + i * 0.06, label: false }, (g) => fn(g, x, y, t)); }); label(g, 'SAB EK SAATH', E.W / 2, 90, { size: 66, color: CORAL, t, at: t4 }); }
} });
// k13 — "Dimaag jaise jal raha ho."  burning
registerShot('k13', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 1 }), { who: ARJUN, expr: 'cry', side: 1, look: [0, 0], shake: 9, zoom: 1.2, mood: 'dusk', rim: '#ff5a2a', veilC: '#3a0806', veil: 0.5,
    after: (g, x, y, r) => { glow(g, x, y - r * 0.8, r * 1.6, '#ff3a10', 0.4 + 0.2 * Math.sin(t * 14)); for (let i = 0; i < 12; i++) { const ph = (t * 1.5 + i / 12) % 1; circle(g, x + Math.sin(i * 7) * r * 0.9, y - r * (0.9 + ph * 1.2), 10 * (1 - ph), alpha('#ffb040', 1 - ph)); } } });
  veil(g, '#ff2a0a', 0.12, 'overlay');
} });
// k14 — "Aankhon ke aage safedi chhaa jaati hai."  white-out
registerShot('k14', { draw(g, t, info) {
  const k = ease.in(prog(t, 0.2, info.dur - 0.2));
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 1 }), { who: ARJUN, expr: 'shocked', side: 1, shake: 5 * (1 - k), zoom: 1.3, mood: 'dusk', rim: '#ffffff', glintA: 1 });
  veil(g, '#ffffff', k); FX.speedLines(g, t, { a: 0.4 * (1 - k), count: 50, inner: 200 });
} });
// k15 — "Ye power kaafi nahi hai. Ye power... hi problem hai."  alone in the white void
registerShot('k15', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.4, 1.1, 0, 0, 120, 60, 0.3), M = { ...mood('void'), rim: '#9aa0b8' }, tp = wl(info, 'problem', dur * 0.7);
  layer(g, c, 1, (g) => { g.fillStyle = radGrad(g, E.W / 2, 700, 100, 900, ['#ffffff', '#e8eaf2', '#c8cad8']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(E.W / 2, 866, 140, 18, 0, 0, Math.PI * 2); g.fill();
    fig(g, { x: E.W / 2, y: 864, s: 1.2, outfit: ARJUN, pose: { ...POSES.kneel, head: [14, -160], eF: [26, -110], hF: [36, -84] }, t, M, expr: 'sad', look: [0, 1], rim: { color: '#9aa0b8', dir: [0, -1] }, shadow: false }); });
  label(g, 'POWER ≠ KAAFI', E.W / 2, 170, { size: 60, color: '#5a5a70', t, at: 0.3, shadow: false, out: tp - 0.2 }); label(g, 'POWER = PROBLEM', E.W / 2, 170, { size: 66, color: '#d63a2a', t, at: tp, shadow: false });
} });
// k16 — "Phone bajta hai. Coach Mehra."
registerShot('k16', { draw(g, t, info) {
  blurLayer(g, 12, (g) => melaScene(g, t, { z: 1.6, x: 100, y: 60 }, { burn: 1 })); veil(g, '#0c0812', 0.45);
  const [sx] = shake(t, 6, 40); phoneUI(g, E.W / 2 + sx, E.H / 2 + 20, 1.35, t, { name: 'COACH MEHRA', state: 'ring' });
  label(g, 'BZZZ', 300, 250, { size: 60, color: '#3fb950', t, at: 0.05 }); label(g, 'BZZZ', 1080, 820, { size: 60, color: '#3fb950', t, at: 0.3 });
} });
// k17 — Coach (phone): "Arjun! Forty minute! Ye mauka zindagi mein ek baar aata hai!"
registerShot('k17', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.4, x: -130, y: 220 }], [info.dur, { z: 2.6, x: -120, y: 220 }, 'sine']], 1.0);
  const { GY, M } = stadium(g, t, c, { clock: '6:20' });
  layer(g, c, 1, (g) => fig(g, { x: 520, y: GY, s: 1.1, outfit: COACH, pose: { ...POSES.phone, eB: [-26, -170], hB: [-46, -196] }, prop: 'phone', talk: say(info), t, M, expr: 'angry', look: [0.6, 0], rim: { color: '#e8f0ff', dir: [-0.7, -0.6], w: 5 } }));
  if (say(info) > 0.1) FX.rings(g, 600, 470, t, { count: 3, r0: 60, r1: 180, color: '#e8f0ff', a: 0.3 });
  const tm = wl(info, 'forty', 0.6); if (t > tm) { card(g, t, [['40 MIN', '#ff6a5a']], { at: tm, x: 1060, y: 220, size: 70, w: 380 }); }
} });
// k18 — "Teen saal ki mehnat. Ek trial. Ek sapna."  three panels
registerShot('k18', { draw(g, t, info) {
  const dur = info.dur, ta = [wl(info, 'teen', 0.05), wl(info, 'trial', dur * 0.4), wl(info, 'sapna', dur * 0.7)], M = mood('golden');
  g.fillStyle = '#08060c'; g.fillRect(0, 0, E.W, E.H);
  const W3 = E.W / 3;
  ta.forEach((at, i) => { const k = ease.out(prog(t, at, at + 0.35)); if (k <= 0) return; g.save(); g.beginPath(); g.rect(i * W3 + 8, 8 + (1 - k) * 200, W3 - 16, E.H - 16); g.clip(); g.globalAlpha *= k;
    const cx = i * W3 + W3 / 2;
    if (i === 0) { archery(g, t, { z: 1.0, x: cx - 690 + 120, y: 0 }); const GY = E.H * 0.76; fig(g, { x: cx - 30, y: GY, s: 1, outfit: ARJUN, pose: { ...POSES.stand, eF: [36, -176], hF: [74, -178], eB: [0, -172], hB: [4, -182] }, t, M, expr: 'determined', look: [1, 0] }); for (let j = 0; j < 3; j++) label(g, ['2023', '2024', '2025'][j], cx, 160 + j * 70, { size: 38, color: CREAM, t, at: at + 0.2 + j * 0.12 }); }
    if (i === 1) { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a5a4a', '#3a2e26']); g.fillRect(i * W3, 0, W3, E.H); target(g, cx, E.H / 2, 170); }
    if (i === 2) { g.fillStyle = radGrad(g, cx, E.H / 2, 40, 500, ['#3a2a10', '#0c0806']); g.fillRect(i * W3, 0, W3, E.H); medal(g, cx, E.H / 2 + 80, 110, t); }
    g.restore(); label(g, ['3 SAAL', '1 TRIAL', '1 SAPNA'][i], cx, E.H - 110, { size: 58, color: i === 2 ? GOLD : CREAM, t, at: at + 0.1 }); });
} });
// k19 — "Aur kahin is bheed mein, ek chhota sa haath."  high wide over the crowd
registerShot('k19', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.15, 0, -200, -120, -80, 0.4), th = wl(info, 'haath', dur * 0.7);
  layer(g, c, 1, (g) => { g.fillStyle = '#1a1220'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); const r = rng(8);
    for (let i = 0; i < 700; i++) { const x = -300 + r() * 2000, y = -200 + r() * 1500, s = 0.8 + r() * 0.5; circle(g, x + 2, y + 2, 14 * s, alpha('#ffb070', 0.35)); circle(g, x, y, 13 * s, '#0c0810'); }
    for (let i = 0; i < 30; i++) glow(g, r() * E.W, r() * E.H, 60, ['#ffd27a', '#ff7aa8', '#7ad6ff'][i % 3], 0.2);
    if (t > th) { const x = 300, y = 340; glow(g, x, y, 60, '#4fb0ff', 0.6 * prog(t, th, th + 0.4)); hand(g, x, y, 0.28, { pose: 'open', sleeve: '#f29ac0', rim: '#4fb0ff', rot: Math.sin(t * 10) * 0.3 }); } });
  label(g, 'KAHIN...', E.W / 2, 140, { size: 60, color: CREAM, t, at: 0.2 });
} });
// k20 — "Gold... ya Chhutki?"  split screen
registerShot('k20', { draw(g, t, info) {
  const dur = info.dur, tc = wl(info, 'chhutki', dur * 0.6), sp = Math.sin(t * 0.8) * 20;
  g.save(); g.beginPath(); g.rect(0, 0, E.W / 2 + sp, E.H); g.clip(); g.fillStyle = radGrad(g, E.W / 4, E.H / 2, 40, 700, ['#4a3410', '#0c0806']); g.fillRect(0, 0, E.W, E.H); medal(g, E.W / 4, E.H / 2 + 60, 150, t); g.restore();
  g.save(); g.beginPath(); g.rect(E.W / 2 + sp, 0, E.W, E.H); g.clip(); g.fillStyle = radGrad(g, E.W * 0.75, E.H / 2, 40, 700, ['#4a1a30', '#0c0610']); g.fillRect(0, 0, E.W, E.H); hand(g, E.W * 0.75, E.H / 2 + 40, 1.7, { pose: 'open', sleeve: '#f29ac0', rim: '#ff9ab8', smiley: t > tc ? 1 : 0.999, spread: 1 }); g.restore();
  seg(g, [[E.W / 2 + sp, 0], [E.W / 2 + sp, E.H]], 8, '#fff6e6');
  label(g, 'GOLD', E.W / 4, 150, { size: 80, color: GOLD, t, at: 0.05 }); label(g, 'CHHUTKI', E.W * 0.75, 150, { size: 80, color: '#ff9ab8', t, at: tc });
  if (t > tc) label(g, '?', E.W / 2 + sp, E.H / 2, { size: 160, color: '#fff6e6', t, at: tc + 0.2 });
} });
// k21 — "Tum phone kaat dete ho."  thumb on the red button
registerShot('k21', { draw(g, t, info) {
  const dur = info.dur, tk = wl(info, 'kaat', dur * 0.5), k = ease.inOut(prog(t, 0.1, tk)), ended = prog(t, tk, tk + 0.3);
  blurLayer(g, 12, (g) => melaScene(g, t, { z: 1.6, x: 100, y: 60 }, { burn: 1 })); veil(g, '#0c0812', 0.45);
  phoneUI(g, E.W / 2, E.H / 2 + 20, 1.35, t, { name: 'COACH MEHRA', state: 'call', ended });
  const bx = E.W / 2 - 80 * 1.35, by = E.H / 2 + 20 + (300 - 100) * 1.35; hand(g, lerp(bx + 300, bx + 40, k), lerp(by + 300, by + 110, k), 1.1, { pose: 'fist', sleeve: '#d64a33', rim: '#ffb070', rot: -0.5 });
  if (t > tk) burst(g, t, { cx: bx, cy: by, a: 0.3 * (1 - prog(t, tk, tk + 0.5)), inner: 0.2 });
} });
// k22 — "Aankhein band karte ho."  eyes close, the noise dims
registerShot('k22', { draw(g, t, info) {
  const k = prog(t, 0.2, info.dur * 0.7);
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 1 }), { who: ARJUN, expr: k > 0.5 ? 'sleepy' : 'sad', side: 1, look: [0, 0.2], zoom: 1.1, mood: 'dusk', rim: '#ff9a4a', blur: 12 + k * 10, veil: 0.32 + k * 0.4, talk: 0 });
} });
// k23 — "Saans. Ek. Do."  a breathing ring in the dark
registerShot('k23', { draw(g, t, info) {
  const dur = info.dur, t1 = wl(info, 'ek', dur * 0.4), t2 = wl(info, 'do', dur * 0.75), b = 0.5 + 0.5 * Math.sin(t * 2.4 - 1.5);
  g.fillStyle = '#05060a'; g.fillRect(0, 0, E.W, E.H); glow(g, E.W / 2, E.H / 2, 300 + b * 200, POWER, 0.12 + b * 0.1); ring(g, E.W / 2, E.H / 2, 180 + b * 90, 6, alpha(POWER, 0.6));
  label(g, 'SAANS', E.W / 2, 160, { size: 54, color: CREAM, t, at: 0.05 });
  if (t > t1 && t < t2) label(g, '1', E.W / 2, E.H / 2, { size: 170, color: POWER, t, at: t1 }); if (t > t2) label(g, '2', E.W / 2, E.H / 2, { size: 170, color: POWER, t, at: t2 });
} });
