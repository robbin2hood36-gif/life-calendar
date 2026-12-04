// shots/lm_science_end.js — is it real? eagles, physics, the invisible gorilla; then the moon cliffhanger and the CTA.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose, drawFigure } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, hand, zoomLines, eyeGlint } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { eyeIcon, eyeSection, brainIcon, bars, card, eagle, gorilla, basketball, audience, funnel, bpFigure, BP, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { blueprintBg, rooftop, moonBig } from '../sets/world.js';
import { ARJUN, CHHUTKI, KABIR, COACH, MAA, POWER } from '../cast.js';

// l01 — "Par kya ye sach ho sakta hai?"
registerShot('l01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.06, 0, 0, 0, 0, 0.3); blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { eyeIcon(g, E.W / 2, 700, 1.2, { color: alpha(BP, 0.5) }); });
  card(g, t, [['KYA YE SACH', CREAM], ['HO SAKTA HAI?', GOLD]], { at: 0.15, y: 360, size: 80, w: 860 });
} });
// l02 — "Eagle ki nazar insaan se lagbhag do se teen guna tez maani jaati hai."
registerShot('l02', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.04, 0, 0, 0, 0, 0.3), te = wl(info, 'teen', dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { eagle(g, 1000, 330, 0.95, t, alpha(BP, 0.9)); bpFigure(g, 260, 600, 1.2, POSES.stand, alpha(CREAM, 0.8), 1);
    bars(g, 180, 960, [['INSAAN', 0.12, CREAM, '1x'], ['EAGLE', 0.3 * ease.out(prog(t, te - 0.3, te + 0.5)), GOLD, t > te - 0.3 ? '2–3x' : '']], { bw: 220, gap: 340, h: 900, vs: 64, ls: 38 }); });
} });
// l03 — "Uski har aankh mein ek nahi, do fovea hote hain."
registerShot('l03', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.06, 0, 40, 0, 0, 0.3), td = wl(info, 'do', dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { eyeSection(g, 620, 540, 300, t, { two: t > td, fovea: t > td ? prog(t, td, td + 0.4) : 1 }); });
  label(g, 'EAGLE EYE', 300, 140, { size: 50, color: BP, t, at: 0.1 }); if (t > td) label(g, '2 FOVEA', 1130, 300, { size: 64, color: GOLD, t, at: td });
} });
// l04 — "Wahi sabse sharp hissa."
registerShot('l04', { draw(g, t, info) {
  const k = ease.inOut(prog(t, 0, info.dur)), c = { z: lerp(1.6, 3.0, k), x: lerp(300, 330, k), y: lerp(-100, -95, k) };
  blueprintBg(g, t, c); layer(g, c, 1, (g) => eyeSection(g, 620, 540, 300, t, { two: true, fovea: 1 }));
  label(g, 'SABSE SHARP', E.W / 2, 140, { size: 64, color: GOLD, t, at: 0.2 });
} });
// l05 — "Lekin das guna?"
registerShot('l05', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.08, 0, 0, 0, 0, 0.3); blueprintBg(g, t, c);
  g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(Math.sin(t * 5) * 0.06); label(g, '10x ?', 0, 0, { size: 230, color: GOLD, t, at: 0.1, glowC: 'rgba(255,200,90,.6)' }); g.restore();
} });
// l06 — "Physics kehti hai, itni sharp nazar ke liye aankh aur pupil kaafi bade hone chahiye."
registerShot('l06', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.04, 0, 0, 0, 0, 0.3), tb = wl(info, 'bade', dur * 0.7), k = ease.out(prog(t, tb - 0.8, tb + 0.4));
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { seg(g, [[E.W * 0.38, 200], [E.W * 0.38, 900]], 3, alpha(BP, 0.4));
    ring(g, 260, 540, 60, 5, BP); circle(g, 260, 540, 20, BP); label(g, 'AAM AANKH', 260, 700, { size: 38, color: BP, t, at: 0.1 });
    const R = lerp(60, 300, k); ring(g, 900, 540, R, 6, GOLD); circle(g, 900, 540, R * 0.42, alpha(GOLD, 0.85)); glow(g, 900, 540, R * 1.4, GOLD, 0.15);
    label(g, '10x NAZAR KE LIYE', 900, 140, { size: 44, color: GOLD, t, at: 0.3 }); if (k > 0.5) label(g, 'PUPIL BAHUT BADA', 900, 930, { size: 44, color: CREAM, t, at: tb }); });
  label(g, 'PHYSICS', 260, 150, { size: 50, color: CORAL, t, at: 0.05 });
} });
// l07 — "Aur dimaag ka filter? Woh bilkul real hai."
registerShot('l07', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.05, 0, 0, 0, 0, 0.3); blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { funnel(g, E.W / 2 - 160, 560, 1.15, t); brainIcon(g, E.W / 2 - 160, 930, 0.55, { color: CORAL }); });
  label(g, 'DIMAAG KA FILTER', 1060, 330, { size: 46, color: CREAM, t, at: 0.15 }); tag(g, '✓ REAL', 1060, 430, { t, at: wl(info, 'real', info.dur * 0.7), size: 52, bg: '#3fb950', color: '#0c1410' });
} });
// l08 — "1999 mein Simons aur Chabris ne ek experiment kiya."
registerShot('l08', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.06, 0, 0, 0, 0, 0.3); blueprintBg(g, t, c);
  card(g, t, [['1999', GOLD], ['SIMONS & CHABRIS', CREAM], ['EXPERIMENT', BP]], { at: 0.1, y: E.H / 2, size: 72, w: 900 });
} });
// gym (basketball experiment): wood floor, padded wall, 6 players passing
function gym(g, t, c, o = {}) {
  const GY = E.H * 0.8, M = { ...mood('interiorWarm'), rim: '#ffe2b0' };
  layer(g, c, 0.6, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#3a3448', '#6a6070']); g.fillRect(-E.W, -E.H, E.W * 3, E.H + GY); for (let i = -10; i < 20; i++) { rr(g, i * 160 + 10, GY - 330, 140, 220, 10); g.fillStyle = '#2a3a6a'; g.fill(); }
    for (let i = 0; i < 4; i++) { const lx = 200 + i * 330; FX.lightCone(g, lx, -40, { angle: Math.PI / 2, spread: 0.6, len: 1100, color: '#fff2d8', a: o.dark ? 0.02 : 0.07 }); } });
  layer(g, c, 0.9, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, E.H, ['#c8894a', '#7a4a22']); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); for (let i = -20; i < 40; i++) seg(g, [[i * 70, GY], [i * 110 - 800, E.H + 100]], 2, 'rgba(0,0,0,.12)'); ring(g, E.W / 2, GY + 110, 160, 5, 'rgba(255,255,255,.4)'); });
  return { GY, M };
}
const PL = [[220, '#f2efe8'], [430, '#1a1820'], [610, '#f2efe8'], [790, '#1a1820'], [960, '#f2efe8'], [1150, '#1a1820']];
function players(g, t, c, GY, M, o = {}) {
  layer(g, c, 1, (g) => { PL.forEach(([x, col], i) => fig(g, { x: x + Math.sin(t * 1.3 + i) * 30, y: GY + (i % 2) * 30, s: 0.95, facing: i % 2 ? -1 : 1, outfit: { top: 'tshirt', color: col }, pose: Math.sin(t * 3 + i * 1.7) > 0.3 ? POSES.reach : POSES.ready, still: true, t, M, seed: i, dim: o.dim, alpha: o.alpha, expr: 'neutral' }));
    const pass = (t * 1.2) % 1, idx = Math.floor(t * 1.2) % 3, a = [0, 2, 4][idx], b = [2, 4, 0][idx], [ax] = PL[a], [bx] = PL[b], bxp = lerp(ax, bx, pass), byp = GY - 170 - Math.sin(pass * Math.PI) * 160;
    if (o.ballGlow) { glow(g, bxp, byp, 140, '#fff2d8', 0.6); } basketball(g, bxp, byp, 22, t * 6); o.ball && o.ball(bxp, byp); });
}
// l09 — "Log basketball passes gin rahe the."
registerShot('l09', { draw(g, t, info) {
  const c = push(t, info.dur, 1.25, 1.32, 0, 10, 120, 120); const { GY, M } = gym(g, t, c);
  players(g, t, c, GY, M); const n = Math.floor(t * 1.2);
  rr(g, 60, 60, 300, 90, 14); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); label(g, `PASSES: ${n}`, 210, 106, { size: 42, color: GOLD, shadow: false });
} });
// l10 — "Beech mein ek insaan gorilla suit pehen ke nikla."
registerShot('l10', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.25, 1.3, 0, 0, 120, 120); const { GY, M } = gym(g, t, c);
  players(g, t, c, GY, M, { alpha: 0.85 });
  const gx = lerp(1500, 200, prog(t, 0, dur)), mid = Math.abs(gx - 690) < 200;
  layer(g, c, 1.02, (g) => gorilla(g, gx, GY + 50, 1.0, t, { beat: mid ? 1 : 0, facing: -1 }));
  label(g, 'GORILLA!', E.W / 2, 140, { size: 70, color: CORAL, t, at: wl(info, 'gorilla', dur * 0.5) });
} });
// l11 — "Lagbhag aadhe logon ne... use dekha hi nahi."
registerShot('l11', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.04, 0, 0, 0, 0, 0.3), td = wl(info, 'dekha', dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => audience(g, 200, 330, 40, 10, 1, { sp: 110, mark: t > td }));
  label(g, '50%', E.W / 2, 130, { size: 100, color: GOLD, t, at: 0.2 }); if (t > td) label(g, 'DEKHA HI NAHI', E.W / 2, 900, { size: 64, color: CORAL, t, at: td });
} });
// l12 — "Dimaag wahi dekhta hai, jis pe dhyaan ho."  spotlight on the ball only
registerShot('l12', { draw(g, t, info) {
  const c = push(t, info.dur, 1.3, 1.36, 0, 0, 120, 120); const { GY, M } = gym(g, t, c, { dark: true });
  let bp = [E.W / 2, E.H / 2]; players(g, t, c, GY, M, { ballGlow: true, ball: (x, y) => { bp = [x, y]; } });
  g.save(); g.fillStyle = 'rgba(0,0,0,.82)'; g.beginPath(); g.rect(0, 0, E.W, E.H); const sx = E.W / 2 + (bp[0] - E.W / 2 - c.x) * c.z, sy = E.H / 2 + (bp[1] - E.H / 2 - c.y) * c.z; g.arc(sx, sy, 110, 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
  label(g, 'DHYAAN', E.W / 2, 140, { size: 70, color: GOLD, t, at: wl(info, 'dhyaan', info.dur * 0.7) });
} });
// l13 — "Toh kya hamara dimaag kabhi itni nazar sambhaal paayega?"
registerShot('l13', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.08, 0, 0, 0, 0, 0.3); blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { eyeIcon(g, 330, 560, 1.1, { color: GOLD, glowC: GOLD }); seg(g, [[500, 560], [800, 560]], 5, alpha(BP, 0.6)); poly(g, [[800, 540], [830, 560], [800, 580]], BP); brainIcon(g, 1020, 560, 1.05, { color: CORAL }); glow(g, 1020, 560, 260, CORAL, 0.15 + 0.1 * Math.sin(t * 4)); });
  g.save(); g.translate(E.W / 2, 250); g.rotate(Math.sin(t * 3) * 0.08); label(g, '?', 0, 0, { size: 170, color: CREAM, t, at: 0.3 }); g.restore();
} });
// ---------- M: the cliffhanger + CTA ----------
// m01 — "Us raat tum chhat pe chaand dekh rahe the."
registerShot('m01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.4, 1.5, 0, 0, -60, -80, 0.3);
  const { GY, M } = rooftop(g, t, c, { mood: 'night', moonX: 0, moonY: 0.36, moonR: 230 });
  layer(g, c, 1, (g) => fig(g, { x: E.W / 2 + 40, y: GY, s: 1.15, outfit: ARJUN, pose: { ...POSES.stand, head: [2, -210] }, t, M, expr: 'neutral', look: [0, -1], rim: { color: '#dfe6ff', dir: [0, -1], w: 6 } }));
} });
// m02 — "Aur ek crater ke kinaare... kuch hila."
registerShot('m02', { draw(g, t, info) {
  const dur = info.dur, th = wl(info, 'hila', dur * 0.7);
  g.fillStyle = '#05060e'; g.fillRect(0, 0, E.W, E.H); FX.stars(g, t, { count: 140, area: [0, 0, E.W, E.H] });
  lens(g, t, { x: E.W / 2, y: E.H / 2, r: 440, at: 0 }, (g) => { g.fillStyle = '#05060e'; g.fillRect(0, 0, E.W, E.H); const k = ease.inOut(prog(t, 0.1, th)); g.save(); g.translate(E.W / 2, E.H / 2); g.scale(lerp(1, 3.2, k), lerp(1, 3.2, k)); g.translate(-E.W / 2 + lerp(0, 120, k), -E.H / 2 + lerp(0, 60, k));
    moonBig(g, E.W / 2, E.H / 2, 400, t, { count: 34 }); g.restore();
    if (t > th) { const p = t - th, x = E.W / 2 - 40 + p * 30, y = E.H / 2 - 30; circle(g, x, y, 9, '#0a0a12'); glow(g, x, y, 40, '#ff3a2a', 0.5 + 0.3 * Math.sin(t * 20)); circle(g, x + 3, y - 2, 2.5, '#ff4a3a'); } });
  if (t > th) { reticle(g, E.W / 2 - 40, E.H / 2 - 30, 70, prog(t, th, th + 0.3), '#ff4a3a', t); label(g, 'KUCH HILA...', E.W / 2, 90, { size: 60, color: '#ff6a5a', t, at: th }); }
} });
function reticle(g, x, y, r, a, col, t) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(t * 0.6); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); seg(g, [[r * 0.55, -r], [r, -r], [r, -r * 0.55]], 4, col); } g.restore(); }
// m03 — "Jo hilna nahi chahiye tha."
registerShot('m03', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => rooftop(g, t, c, { mood: 'night', moonX: -200, moonR: 150 }), { who: ARJUN, expr: 'shocked', side: -1, look: [0, -0.3], zoom: 1.18, shake: 3, mood: 'night', rim: '#dfe6ff',
    after: (g, x, y, r) => { for (const dx of [-0.34, 0.34]) { circle(g, x + dx * r, y - r * 0.16, r * 0.075, '#e6e8f2'); glow(g, x + dx * r, y - r * 0.16, r * 0.25, '#dfe6ff', 0.3); } } });
  burst(g, t, { a: 0.35 * prog(t, 0.3, 0.8), inner: 0.6 });
} });
// m04 — "Tum kya sochte ho?"
registerShot('m04', { draw(g, t, info) {
  const c = push(t, info.dur, 1.2, 1.3, 0, 0, -40, -60, 0.3);
  blurLayer(g, 6, (g) => rooftop(g, t, c, { mood: 'night', moonX: 0, moonY: 0.3, moonR: 200 })); veil(g, '#05060e', 0.5);
  card(g, t, [['TUM KYA', CREAM], ['SOCHTE HO?', GOLD]], { at: 0.1, y: E.H / 2, size: 96, w: 820 });
} });
// m05 — "Comments mein batao, aur batao agla superpower kaunsa ho."
function bubble(g, x, y, w, h, str, k, col = '#fff6e6') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rr(g, -w / 2, -h / 2, w, h, 30); g.fillStyle = col; g.fill(); poly(g, [[-w / 2 + 60, h / 2 - 2], [-w / 2 + 40, h / 2 + 50], [-w / 2 + 110, h / 2 - 2]], col); g.restore(); label(g, str, x, y, { size: 44, color: '#14101a', shadow: false, a: Math.min(1, k * 2) }); }
registerShot('m05', { draw(g, t, info) {
  const dur = info.dur, ta = wl(info, 'agla', dur * 0.5);
  g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 50, 900, ['#1a1430', '#05060e']); g.fillRect(0, 0, E.W, E.H);
  bubble(g, 430, 300, 600, 130, 'COMMENTS MEIN BATAO', ease.outBack(prog(t, 0.1, 0.5)));
  bubble(g, 900, 620, 640, 130, 'AGLA SUPERPOWER?', ease.outBack(prog(t, ta, ta + 0.4)), GOLD);
  ['X-RAY?', 'SUPER SPEED?', '100x SUNNA?'].forEach((s, i) => label(g, s, 300 + i * 390, 900, { size: 38, color: CREAM, t, at: ta + 0.4 + i * 0.25 }));
} });
// m06 — "Like karo, aur follow karo Part Two ke liye"
registerShot('m06', { draw(g, t, info) {
  const dur = info.dur, M = { ...mood('night'), rim: '#ffd27a' }, tl = wl(info, 'like', 0.2), tf = wl(info, 'follow', dur * 0.35), tp = wl(info, 'part', dur * 0.6);
  g.fillStyle = radGrad(g, E.W / 2, 700, 50, 1000, ['#2a1c3a', '#06060e']); g.fillRect(0, 0, E.W, E.H); FX.stars(g, t, { count: 80, area: [0, 0, E.W, 500] });
  const cast = [[ARJUN, 690, 1.7], [CHHUTKI, 890, 1.7], [KABIR, 480, 1.5], [COACH, 1110, 1.5], [MAA, 270, 1.5]];
  cast.forEach(([o, x, s], i) => fig(g, { x, y: 1050, s, outfit: o, facing: x < 690 ? 1 : -1, pose: i < 2 ? POSES.wave : POSES.stand, t, M, expr: 'happy', seed: i, look: [0, -0.2], rim: { color: '#ffd27a', dir: [0, -1], w: 4 } }));
  const kl = ease.outBack(prog(t, tl, tl + 0.4)); if (kl > 0) { g.save(); g.translate(330, 260); g.scale(kl, kl); circle(g, 0, 0, 80, '#e04a3a'); label(g, '♥', 0, 4, { size: 90, color: '#fff6e6', shadow: false }); g.restore(); label(g, 'LIKE', 330, 380, { size: 44, color: CREAM, t, at: tl }); }
  const kf = ease.outBack(prog(t, tf, tf + 0.4)); if (kf > 0) { g.save(); g.translate(1050, 260); g.scale(kf, kf); rr(g, -150, -55, 300, 110, 55); g.fillStyle = '#3a8ad6'; g.fill(); g.restore(); label(g, '+ FOLLOW', 1050, 262, { size: 46, color: '#fff6e6', a: Math.min(1, kf * 2) }); }
  label(g, 'EPISODE 2', E.W / 2, 520, { size: 104, color: GOLD, t, at: tp, glowC: 'rgba(255,200,90,.6)' });
} });
