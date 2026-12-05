// NIGHT INK look: hand-drawn chalk lines on near-black, Arjun is the only coloured thing, and his parchhai
// (shadow) is lit from behind in its form's colour. Built to compress well: flat dark fills, no grain or paper
// texture, and motion only where the story is. One layout object (L) drives both 16:9 and 9:16.
import { E, clamp, lerp, ease, prog, alpha, glow } from '/engine/core.js';
import { ell, box, stroke, hand, bust, person } from './toon.js';
import { clockObj } from './monsters.js';
import { shadowFigure, headOf, eyes, figure } from './parchhai.js';
import { HERO, SHADOW } from '../cast.js';

export const CHALK = '#e9e2d4';
export const NIGHT = { bg: '#0f0e13', lift: '#1d1b25', fill: '#16151c', fill2: '#1d1c25', blanket: '#2c3656', blanketLine: '#3c4a72', pillow: '#bdb6aa', mustard: '#f2b33d' };
export const ch = (a = 0.55) => alpha(CHALK, a);

export function nightBg(g, cx, cy, r) {
  g.fillStyle = NIGHT.bg; g.fillRect(0, 0, E.W, E.H);
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, NIGHT.lift); gr.addColorStop(1, alpha(NIGHT.lift, 0)); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H);
}
export function floorLine(g, y, t) { g.fillStyle = '#0b0a0e'; g.fillRect(0, y, E.W, E.H - y); stroke(g, [[-20, y], [E.W * 0.5, y + 2], [E.W + 20, y - 1]], ch(0.4), 3, { t, amp: 1.5 }); }
export function nightWindow(g, x, y, w, h, t) {
  box(g, x, y, w, h, '#13131b', { r: 6, line: ch(0.6), lw: 3.5, t, seed: 41 });
  const mx = x + w * 0.68, my = y + h * 0.3, mr = w * 0.11; glow(g, mx, my, mr * 4, '#cfd8ff', 0.16); ell(g, mx, my, mr, mr, '#f2eee6', { line: null, t });
  stroke(g, [[x + w / 2, y + 4], [x + w / 2, y + h - 4]], ch(0.6), 3.5, { t, seed: 42 }); stroke(g, [[x + 4, y + h / 2], [x + w - 4, y + h / 2]], ch(0.6), 3.5, { t, seed: 43 });
}
export function sideTable(g, x, floor, w, h, t) {
  box(g, x, floor - h, w, h, NIGHT.fill2, { r: 6, line: ch(0.5), lw: 3, t, seed: 51 });
  stroke(g, [[x + 12, floor - h * 0.52], [x + w - 12, floor - h * 0.52]], ch(0.35), 2.5, { t, seed: 52 }); ell(g, x + w / 2, floor - h * 0.28, 5, 5, ch(0.6), { line: null });
}
// bed seen from the side, headboard on the left; Arjun asleep with his head on the pillow, blanket to the chin
// o.expr: the sleeper's face; o.who: who sleeps (default Arjun); o.empty: nobody in bed; o.sleeper(hx, hy, s): draw someone else in bed (under the blanket)
export function nightBed(g, x, floor, len, s, t, o = {}) {
  box(g, x - 26 * s, floor - 330 * s, 34 * s, 330 * s, NIGHT.fill2, { r: 8, line: ch(0.5), lw: 3, t, seed: 61 });
  box(g, x, floor - 190 * s, len, 130 * s, NIGHT.fill, { r: 14, line: ch(0.5), lw: 3, t, seed: 62 });
  for (const lx of [x + 20 * s, x + len - 40 * s]) box(g, lx, floor - 62 * s, 20 * s, 62 * s, NIGHT.fill, { r: 4, line: ch(0.4), lw: 2.5, t, seed: 63 });
  box(g, x + 14 * s, floor - 262 * s, 230 * s, 86 * s, NIGHT.pillow, { r: 36 * s, line: ch(0.6), lw: 3, t, seed: 64 });
  const hx = x + 150 * s, hy = floor - 252 * s;
  if (o.sleeper) o.sleeper(hx, hy, s);   // something else sleeps here (e.g. the shadow), drawn under the blanket
  else if (!o.empty) { g.save(); g.beginPath(); g.rect(x - 200 * s, floor - 700 * s, len + 400 * s, 520 * s); g.clip(); g.filter = 'brightness(0.9)';
    g.translate(hx, hy); g.rotate(-1.25); bust(g, 0, 0, 64 * s, { expr: o.expr || 'sleepy', t, who: o.who || HERO, seed: o.seed || 0, still: true, arms: { l: [0.1, 0.1], r: [0.1, 0.1] } }); g.restore(); }
  box(g, x + 200 * s, floor - 262 * s, len - 196 * s, 140 * s, NIGHT.blanket, { r: 60 * s, line: ch(0.55), lw: 3, t, seed: 65 });
  for (let i = 0; i < 4; i++) { const bx = x + 300 * s + i * (len - 360 * s) / 4; stroke(g, [[bx, floor - 248 * s], [bx + 26 * s, floor - 132 * s]], alpha(NIGHT.blanketLine, 0.9), 4, { t, seed: 66 + i }); }
  return [hx, hy - 40 * s];
}
// the cricket scoreboard as a small chalk-edged strip; parts = [[text, colour], ...]
export function scoreStrip(g, x, y, fs, parts, t, align = 'left') {
  g.save(); g.font = `700 ${fs}px Fredoka`; const pad = fs * 0.6, gap = fs * 0.9, ws = parts.map(p => g.measureText(p[0]).width), w = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1) + pad * 2, h = fs * 1.9;
  const x0 = align === 'center' ? x - w / 2 : x; box(g, x0, y, w, h, '#14233f', { r: 10, line: ch(0.5), lw: 3, t, seed: 71 });
  g.textBaseline = 'middle'; let cx = x0 + pad; parts.forEach((p, i) => { g.fillStyle = p[1]; g.fillText(p[0], cx, y + h / 2 + 1); cx += ws[i] + gap; if (i < parts.length - 1) { g.fillStyle = ch(0.35); g.fillRect(cx - gap / 2 - 1, y + h * 0.25, 2, h * 0.5); } });
  g.restore(); return [x0, y, w, h];
}
export function stamp(g, str, x, y, size, k, col = '#ff5a4a') {
  if (k <= 0) return; const sc = 1 + 0.7 * (1 - ease.out(k)); g.save(); g.translate(x, y); g.rotate(-0.12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2);
  g.font = `700 ${size}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = size * 0.3; g.lineJoin = 'round'; g.lineWidth = size * 0.12; g.strokeStyle = '#2a0b0b'; g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
}
// KAL form of the parchhai, standing; k = how far its right arm has reached out (0 rest, 1 full reach)
export function kalReach(g, x, y, s, t, k, o = {}) {
  const A1 = o.reach || [1.1, 0.3], r = [lerp(0.05, A1[0], k), lerp(0.05, A1[1], k)];
  const P = figure(x, y, s, t, { arms: { l: [0.05, 0.05], r, lh: 'relax', rh: k > 0.6 ? 'point' : 'relax' }, tilt: 0.2 - 0.14 * k, lean: -0.03 + 0.05 * k });
  const info = shadowFigure(g, (m) => person(m, P), t, { seed: 11, flow: Math.PI - 0.25, rim: SHADOW.kal, rimK: o.rimK ?? 1, auraCol: SHADOW.kal, aura: 0.1 });
  const h = headOf(info, P); g.save(); g.globalAlpha *= o.eyeA ?? 1; eyes(g, h, SHADOW.kal, { shape: 'sleepy', t, blink: (t % 3.8) > 3.68 }); g.restore();
  return { info, h };
}
// the whole 8-second beat: 5:59, the shadow wakes, the alarm rings, the shadow snoozes it, OUT!, the shadow grows
export function nightKal(g, t, L) {
  nightBg(g, ...L.lift); nightWindow(g, ...L.win, t); floorLine(g, L.floor, t);
  const rimK = 0.12 + 0.88 * ease.inOut(prog(t, 1.3, 2.3)), eyeA = ease.out(prog(t, 1.7, 2.1));
  const reach = ease.inOut(prog(t, 2.9, 3.6)) - ease.inOut(prog(t, 4.3, 5.0)), grow = ease.inOut(prog(t, 4.9, 7.8));
  const ps = L.par[1] * (1 + 0.14 * grow);
  const { h } = kalReach(g, L.par[0], L.floor, ps, t, reach, { rimK, eyeA, reach: L.reach });
  sideTable(g, ...L.table, t);
  const ringing = t > 2.6 && t < 3.62; if (ringing) glow(g, L.clock[0], L.clock[1], L.clock[2] * 2.6, '#ff5a4a', 0.28);
  clockObj(g, L.clock[0], L.clock[1], L.clock[2], t, { ring: ringing ? 1 : 0, rot: -0.1 });
  if (t > 3.62 && t < 4.1) hand(g, 'click', L.clock[0], L.clock[1] - L.clock[2] * 1.9, { size: L.clock[2] * 0.8, color: ch(0.8), a: 1 - prog(t, 3.9, 4.1) });
  const head = nightBed(g, ...L.bed, t);
  for (let i = 0; i < 3; i++) { const ph = (t * 0.3 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.7; hand(g, 'z', head[0] + (30 + ph * 50 + i * 8) * L.bed[3], head[1] - (40 + ph * 110) * L.bed[3], { size: (30 + i * 12) * L.bed[3], color: CHALK }); g.restore(); }
  const time = t < 2.6 ? '5:59 AM' : '6:00 AM', out = prog(t, 4.05, 4.35);
  const parts = out > 0 ? [['ARJUN 0/1', NIGHT.mustard], ['b KAL', SHADOW.kal], [time, CHALK]] : [['ARJUN 0/0', NIGHT.mustard], ['TARGET: 30 DIN GYM', CHALK], [time, CHALK]];
  const sb = scoreStrip(g, L.strip[0], L.strip[1], L.strip[2], parts, t, L.strip[3]);
  stamp(g, 'OUT!', sb[0] + sb[2] * L.out[0], sb[1] + sb[3] + L.out[1], L.out[2], out);
  const c1 = prog(t, 0.3, 0.7) * (1 - prog(t, 2.3, 2.6)); if (c1 > 0) hand(g, 'Raat ko bola tha: "Kal se gym. Pakka."', L.cap[0], L.cap[1], { size: L.cap[2], color: CHALK, a: c1 });
  const c2 = prog(t, 5.0, 5.4); if (c2 > 0) hand(g, '"Kal se pakka..."', h[0] + L.say[0] * ps, h[1] + L.say[1] * ps, { size: L.say[2], color: SHADOW.kal, a: c2, glowC: alpha(SHADOW.kal, 0.6) });
}
// layouts: lift [cx,cy,r], win [x,y,w,h], floor, par [x,s], reach [a1,a2], table [x,floor,w,h], clock [x,y,r], bed [x,floor,len,s], strip [x,y,fs,align], out [fx,dy,size], cap [x,y,size], say [dx,dy,size]
export const L169 = { lift: [960, 620, 1050], win: [1350, 150, 260, 260], floor: 900, par: [500, 0.92], reach: [0.62, 0.2], table: [590, 900, 170, 170], clock: [675, 694, 34], bed: [830, 900, 900, 1], strip: [60, 50, 30, 'left'], out: [0.5, 70, 96], cap: [960, 1000, 48], say: [190, -80, 46] };
export const L916 = { lift: [540, 1150, 1100], win: [660, 330, 300, 300], floor: 1560, par: [180, 1.42], reach: [0.32, 0.12], table: [215, 1560, 200, 200], clock: [315, 1312, 44], bed: [470, 1560, 760, 1.05], strip: [540, 120, 40, 'center'], out: [0.5, 110, 150], cap: [540, 1730, 54], say: [260, -150, 64] };
