// shots/b_clinic.js — the eye chart: 6/6, "Tum?", the last line and the printer's name.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, seg, circle, ring, rr, glow, linGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, hand, blinkAt } from '../lib/kit.js';
import { faceShot, pops } from '../lib/shots.js';
import { bpFigure, BP, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { clinic, snellen, blueprintBg } from '../sets/world.js';
import { ARJUN, DOC, POWER } from '../cast.js';

const seated = { ...POSES.sit, eF: [20, -112], hF: [40, -92] };
const pointer = { ...POSES.point, eF: [30, -176], hF: [62, -196] };
function chair(g, x, GY) { FX.stool(g, x, GY, 1.1, '#1c2034'); }
const wall = (g, M) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [shade(M.wall, -0.4), shade(M.wall, -0.05)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); };

// b01 — "Eye doctor ka chart yaad hai?"  establishing
registerShot('b01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.02, 1.12, 40, 90, 20, 0);
  const { GY, M } = clinic(g, t, c);
  layer(g, c, 1, (g) => {
    chair(g, 470, GY); fig(g, { x: 470, y: GY - 6, s: 1.05, outfit: ARJUN, pose: seated, t, M, look: [0.7, -0.3], rim: { color: '#cfe6ff', dir: [-0.7, -0.6] } });
    fig(g, { x: 860, y: GY, s: 1.1, outfit: DOC, pose: posesAt(t, [[0, POSES.stand], [0.5, pointer]]), prop: 'pointer', t, M, look: [0.6, -0.4], rim: { color: '#cfe6ff', dir: [0.7, -0.6] } });
  });
  FX.dust(g, t, { count: 24, color: '#dfefff', a: 0.25 });
} });
// b02 — "Normal nazar ko kehte hain six by six."  chart insert + 6/6 badge
registerShot('b02', { draw(g, t, info) {
  const M = mood('interiorCool'), ts = wl(info, 'six', info.dur * 0.6), c = push(t, info.dur, 1.0, 1.08, 0, 0, 40, 30, 0.4);
  layer(g, c, 1, (g) => { wall(g, M); glow(g, 600, 520, 700, '#e8f4ff', 0.25); snellen(g, 340, 90, 560, 805, { hi: t > ts ? 6 : null }); });
  if (t > ts) { glow(g, 1120, 520, 260, GOLD, 0.25 * prog(t, ts, ts + 0.4)); label(g, '6/6', 1120, 500, { size: 150, color: GOLD, t, at: ts }); label(g, 'NORMAL', 1120, 610, { size: 44, color: CREAM, t, at: ts + 0.15 }); }
} });
// b03 — "Matlab six meter se woh line padhna..."  diagram: normal figure at 6 m reads the 6/6 line
registerShot('b03', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.05, 0, 20, 0, 0, 0.3);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => {
    seg(g, [[60, 820], [1320, 820]], 3, alpha(BP, 0.6));
    bpFigure(g, 260, 820, 1.4, POSES.stand, BP, 1, { expr: 'neutral' });
    snellen(g, 1070, 380, 200, 290, { hi: t > 1.2 ? 6 : null });
    dim(g, t, 300, 880, 1170, 880, '6 M', { at: 0.3, color: GOLD, size: 52, off: 50 });
    const p = ease.inOut(prog(t, 0.9, 1.6)); if (p > 0) { g.save(); g.setLineDash([10, 10]); seg(g, [[300, 530], [lerp(300, 1070, p), lerp(530, 560, p)]], 3, alpha(GOLD, 0.8)); g.restore(); }
    label(g, 'AAM INSAAN', 260, 470, { size: 40, color: BP, t, at: 0.2 });
  });
} });
// b04 — "Tum?"  Arjun smirks
registerShot('b04', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => clinic(g, t, c), { who: ARJUN, expr: 'smirk', side: 1, look: [0.15, -0.05], zoom: 1.1, mood: 'interiorCool', rim: '#cfe6ff', glintA: 0.5 * prog(t, 0.2, 0.8) });
} });
// b05 — "Six meter se woh padhte ho... jo baaki log sixty centimeter se padhte hain."  ghost walks up to 60 cm
registerShot('b05', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.04, 0, 10, 0, 0, 0.3), tg = wl(info, 'baaki', dur * 0.45), gp = ease.inOut(prog(t, tg, tg + 1.6));
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => {
    seg(g, [[60, 820], [1320, 820]], 3, alpha(BP, 0.6));
    snellen(g, 1110, 360, 190, 275, { hi: 8 }); glow(g, 1205, 650, 120, CORAL, 0.25);
    const gx = lerp(300, 1010, gp), ph = gp > 0 && gp < 1 ? t * 9 : 0;
    if (t > tg) bpFigure(g, gx, 820, 1.25, gp > 0 && gp < 1 ? walkPose(ph) : POSES.stand, alpha(BP, 0.55), 1);
    fig(g, { x: 250, y: 820, s: 1.3, outfit: ARJUN, pose: POSES.relaxed, t, M: mood('void'), expr: 'smirk', look: [0.8, -0.2], rim: { color: POWER, dir: [-0.7, -0.6], w: 5 } });
    glow(g, 268, 820 - 270, 80, POWER, 0.35);
    dim(g, t, 290, 880, 1200, 880, '6 M', { at: 0.2, color: GOLD, size: 50, off: 50 });
    if (gp >= 1) dim(g, t, 1030, 760, 1110, 760, '60 CM', { at: tg + 1.6, color: CORAL, size: 40, off: -170 });
    label(g, 'TUM', 250, 470, { size: 48, color: GOLD, t, at: 0.15 });
    if (t > tg) label(g, 'BAAKI LOG', gx, 520, { size: 36, color: BP, t, at: tg + 0.1 });
  });
} });
// b06 — "Doctor chart pe ungli rakhta hai."  the finger on the bottom line
registerShot('b06', { draw(g, t, info) {
  const M = mood('interiorCool'), c = push(t, info.dur, 1.0, 1.06, 0, 0, 0, 0, 0.3), k = ease.out(prog(t, 0.05, 0.6));
  layer(g, c, 1, (g) => { wall(g, M); glow(g, 690, 400, 700, '#e8f4ff', 0.2); snellen(g, 240, -700, 900, 1300, { hi: 8 }); });
  layer(g, c, 1.1, (g) => hand(g, 820 + (1 - k) * 140, 555 + (1 - k) * 380, 1.0, { pose: 'point', rot: -0.35, sleeve: '#ebe7f0', rim: '#cfe6ff' }));
} });
// b07 — doctor: "Beta, aakhri line?"
registerShot('b07', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => clinic(g, t, { ...c, x: c.x + 300 }), { who: DOC, expr: 'neutral', face: { brows: 'raised' }, side: -1, look: [-0.4, 0.1], tilt: 0.05, mood: 'interiorCool', rim: '#cfe6ff', x: E.W / 2 + 80 });
} });
// b08 — "Tum padhte ho."  relaxed reader; the bottom line lights letter by letter
registerShot('b08', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.1, x: -170, y: 200 }], [info.dur, { z: 2.2, x: -160, y: 200 }, 'sine']]);
  const { GY, M } = clinic(g, t, c, { chartX: 380 });
  layer(g, c, 1, (g) => { chair(g, 470, GY); fig(g, { x: 470, y: GY - 6, s: 1.05, outfit: ARJUN, pose: { ...POSES.sitBack, eB: [-14, -112], hB: [-2, -128] }, t, M, expr: 'smirk', look: [0.8, -0.5], rim: { color: '#cfe6ff', dir: [0.7, -0.6] } }); });
  const L = 'L E F O D P C T'.split(' '), dt = Math.max(0.08, (info.dur - 0.3) / L.length);
  L.forEach((ch, i) => label(g, ch, 305 + i * 110, 150, { size: 74, color: GOLD, t, at: 0.1 + i * dt }));
} });
// b09 — "Aur uske neeche chhapa printer ka naam."  lens on the tiny footer
registerShot('b09', { draw(g, t, info) {
  const M = mood('interiorCool'), c = push(t, info.dur, 1.0, 1.05, 0, 0, 0, 0, 0.3);
  blurLayer(g, 6, (g) => layer(g, c, 1, (g) => { wall(g, M); snellen(g, 240, -700, 900, 1300, { hi: 8 }); }));
  veil(g, '#0a0e18', 0.35);
  lens(g, t, { x: E.W / 2, y: E.H / 2 + 20, r: 400, at: 0.1 }, (g) => {
    const hh = 3800, ww = hh * 250 / 360; wall(g, M); g.save(); g.translate(E.W / 2 - ww / 2, E.H / 2 + 20 - 0.97 * hh); snellen(g, 0, 0, ww, hh, {}); g.restore();
    const p = ease.inOut(prog(t, 0.5, info.dur - 0.3)); g.fillStyle = alpha(POWER, 0.16); g.fillRect(E.W / 2 - 360 + p * 600, E.H / 2 - 30, 120, 100);
  });
  label(g, 'FOOTER • 1.5 MM', E.W / 2, 110, { size: 36, color: POWER, t, at: 0.5 });
} });
// b10 — doctor: "Ye... ye kaise?"  shocked, glasses slip down his nose
registerShot('b10', { draw(g, t, info) {
  const slip = ease.out(prog(t, 0.2, 0.9));
  faceShot(g, t, info, (g, t, c) => clinic(g, t, { ...c, x: c.x + 260 }), { who: { ...DOC, face: undefined }, expr: 'shocked', side: -1, look: [0, -0.1], tilt: -0.04, zoom: 1.14, shake: 3, mood: 'interiorCool', rim: '#cfe6ff',
    after: (g, x, y, r) => { g.save(); g.translate(x, y + slip * r * 0.22); g.rotate(-0.04 + slip * 0.12); g.strokeStyle = '#f2ead8'; g.lineWidth = r * 0.06; for (const dx of [-0.34, 0.34]) { g.beginPath(); g.arc(dx * r, -r * 0.16, r * 0.26, 0, Math.PI * 2); g.stroke(); } seg(g, [[-r * 0.08, -r * 0.16], [r * 0.08, -r * 0.16]], r * 0.05, '#f2ead8'); g.restore(); } });
  burst(g, t, { a: 0.35 * (1 - prog(t, 0.3, 1.1)), inner: 0.5 });
} });
