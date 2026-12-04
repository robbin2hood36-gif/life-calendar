// shots/h_cost.js — the real problem: Kabir's pores, the station of a thousand sharp faces, the drill in the head.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose, drawFigure } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, hand, blinkAt, eyeGlint } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { faceTile, reticle, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { street, station, crowdBand } from '../sets/world.js';
import { ARJUN, KABIR, POWER } from '../cast.js';

const OUTF = [{ top: 'tshirt', color: '#5a5a7a' }, { top: 'dress', color: '#9c2f55', head: 'bun' }, { top: 'suit', color: '#2a2833' }, { top: 'tshirt', color: '#6a5a4a', head: 'cap', headColor: '#3a6ea5' }, { top: 'trench', color: '#4a4a5a' }, { top: 'dress', color: '#3a7a6a', head: 'ponytail' }];
// h01 — "Lekin asli problem... yahin se shuru hoti hai."  dusk street, a flickering lamp
registerShot('h01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.15, 1.25, -40, 0, 60, 70);
  const { GY, M } = street(g, t, c, { mood: 'dusk' });
  layer(g, c, 1, (g) => fig(g, { x: 690 + t * 18, y: GY, s: 1, outfit: ARJUN, pose: walkPose(t * 4.2), still: true, t, M, expr: 'worried', look: [0.6, 0.3] }));
  const fl = (Math.sin(t * 37) > 0.4 || Math.sin(t * 11) > 0.7) ? 0 : 1; if (!fl) veil(g, '#000', 0.18);
  glow(g, 1000, 300, 300, '#ffb860', 0.2 * fl);
} });
// h02 — "Kabir tumse baat karta hai."  two-shot: Kabir animated, Arjun staring
registerShot('h02', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.0, x: 0, y: 200 }], [info.dur, { z: 2.1, x: 20, y: 200 }, 'sine']]);
  const { GY, M } = street(g, t, c, { mood: 'dusk' });
  layer(g, c, 1, (g) => { fig(g, { x: 560, y: GY, s: 1, outfit: KABIR, pose: posesAt(t, [[0, POSES.talk], [0.6, POSES.explain], [1.3, POSES.shrug], [2.0, POSES.talk]]), talk: 0.3 + 0.6 * Math.abs(Math.sin(t * 8)), t, M, expr: 'happy', look: [0.8, 0] });
    fig(g, { x: 830, y: GY, s: 1, outfit: ARJUN, facing: -1, pose: POSES.stand, t, M, expr: 'neutral', look: [1, -0.1], blink: false }); eyeGlint(g, 827, GY - 208, 26, 0.8 * prog(t, 0.5, 1.2), -1); });
} });
// h03 — "Tum uske chehre ka har pore dekh rahe ho. Har paseene ki boond."  lens on Kabir's skin
registerShot('h03', { draw(g, t, info) {
  const dur = info.dur, tb = wl(info, 'paseene', dur * 0.6);
  faceShot(g, t, info, (g, t, c) => street(g, t, c, { mood: 'dusk' }), { who: KABIR, expr: 'happy', talk: 0.3 + 0.5 * Math.abs(Math.sin(t * 8)), rings: false, side: 1, look: [-0.2, 0], blur: 14, veil: 0.4 });
  lens(g, t, { x: E.W / 2 + 40, y: E.H * 0.62 + 20, r: 330, at: 0.15 }, (g) => {
    const x0 = E.W / 2, y0 = E.H * 0.6; g.fillStyle = radGrad(g, x0 - 120, y0 - 100, 40, 600, ['#2e2630', '#141018']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const r = rng(12); for (let i = 0; i < 140; i++) { const x = x0 - 340 + r() * 720, y = y0 - 300 + r() * 660, s = 3 + r() * 6; circle(g, x, y, s, '#0a080c'); circle(g, x - s * 0.3, y - s * 0.3, s * 0.35, 'rgba(255,198,138,.18)'); }
    for (let i = 0; i < 9; i++) { const x = x0 - 260 + r() * 560, y = y0 - 220 + r() * 400 + (t > tb ? (t - tb) * 30 * (0.5 + r()) : 0), s = 16 + r() * 16, a = t > tb - 0.3 ? 1 : 0.25;
      g.save(); g.globalAlpha *= a; g.fillStyle = linGrad(g, x - s, y - s, x + s, y + s, ['rgba(220,240,255,.95)', 'rgba(120,170,220,.6)']); g.beginPath(); g.moveTo(x, y - s * 1.5); g.quadraticCurveTo(x + s, y, x, y + s); g.quadraticCurveTo(x - s, y, x, y - s * 1.5); g.fill(); circle(g, x - s * 0.3, y - s * 0.1, s * 0.22, '#ffffff'); g.restore(); }
  });
  label(g, 'HAR PORE', 260, 140, { size: 50, color: POWER, t, at: wl(info, 'pore', 0.8) }); label(g, 'HAR BOOND', 1110, 140, { size: 50, color: '#9fd8ff', t, at: tb });
} });
// h04 — Kabir: "Bhai... aise ghoor mat. Darr lagta hai."  leaning away
registerShot('h04', { draw(g, t, info) {
  const lean = ease.inOut(prog(t, 0.2, 1.2));
  faceShot(g, t, info, (g, t, c) => street(g, t, c, { mood: 'dusk' }), { who: KABIR, expr: 'nervous', side: 1, look: [-0.5, 0], tilt: 0.12 * lean, x: E.W / 2 + 120 * lean, zoom: 0.95 });
} });
// station crowd walkers
function walkers(g, t, c, GY, M, o = {}) {
  const r = rng(o.seed || 7);
  for (let i = 0; i < (o.n || 14); i++) { const dir = r() < 0.5 ? 1 : -1, sp = 90 + r() * 70, off = r() * 2400, x = ((off + dir * t * sp) % 2400 + 2400) % 2400 - 500, d = 0.85 + r() * 0.25, s = 0.85 + r() * 0.25;
    if (Math.abs(x - 690) < 60 && o.gap) continue;
    layer(g, c, d, (g) => fig(g, { x, y: GY + (d - 0.85) * 120, s, outfit: OUTF[i % OUTF.length], facing: dir, pose: walkPose(t * 4.5 + i), still: true, t, M, seed: i, dim: d < 0.95 })); }
}
// h05 — "Railway station pe tum ruk jaate ho."
registerShot('h05', { draw(g, t, info) {
  const c = push(t, info.dur, 1.2, 1.4, 0, 0, 80, 110);
  const { GY, M } = station(g, t, c, { trainMove: 1 });
  walkers(g, t, c, GY, M, { n: 16, gap: true });
  const stop = prog(t, 0.2, 0.8);
  layer(g, c, 1, (g) => fig(g, { x: 690, y: GY + 20, s: 1.05, outfit: ARJUN, pose: stop < 1 ? walkPose(t * 4.2) : POSES.stand, still: stop < 1, t, M, expr: 'worried', look: [0, -0.1], rim: { color: '#ffd59a', dir: [0, -1] } }));
} });
// h06 — "Hazaaron chehre. Sab ke sab crystal clear. Ek saath."  wall of faces, reticles everywhere
registerShot('h06', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.25, 0, 0, 0, 0, 1.2), tc = wl(info, 'crystal', dur * 0.4), te = wl(info, 'ek', dur * 0.8, 1);
  layer(g, c, 1, (g) => { g.fillStyle = '#0c0e1c'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); let k = 0;
    for (let row = -1; row < 8; row++) for (let col = -1; col < 11; col++) { const x = col * 150 + (row % 2) * 75 + 40, y = row * 150 + 60, s = 0.9; faceTile(g, x, y, s, row * 31 + col * 7 + 3, { detail: t > tc, rim: '#ffb860' });
      const ra = t > tc ? prog(t, tc + (k % 17) * 0.05, tc + (k % 17) * 0.05 + 0.2) : 0; reticle(g, x, y, 62, ra, POWER, t + k); k++; } });
  if (t > te) { veil(g, '#ffffff', 0.12 * Math.abs(Math.sin(t * 20))); }
  label(g, 'CRYSTAL CLEAR', E.W / 2, 140, { size: 64, color: POWER, t, at: tc }); label(g, 'EK SAATH', E.W / 2, 940, { size: 70, color: '#fff6e6', t, at: te });
} });
// h07 — "Sar mein jaise drill chal rahi ho."  pain, hands on head, drill spirals
registerShot('h07', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => station(g, t, c), { who: ARJUN, expr: 'cry', side: -1, look: [0, 0], shake: 6, zoom: 1.1, mood: 'night', rim: '#ffd59a', y: E.H * 0.64,
    after: (g, x, y, r) => { for (const sd of [-1, 1]) hand(g, x + sd * r * 1.02, y - r * 0.15, 1.05, { rot: sd * 0.5, pose: 'open', sleeve: '#d64a33', rim: '#ffd59a', spread: 1 });
      g.save(); g.translate(x, y - r * 1.25); g.rotate(t * 9); g.strokeStyle = alpha('#ff6a5a', 0.85); g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.35, rr2 = 6 + i * 2.6; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.45); } g.stroke(); g.restore(); } });
  burst(g, t, { a: 0.3, inner: 0.62, color: '#3a0a0a' });
  label(g, 'DRRRRR', 1130, 130, { size: 54, color: '#ff6a5a', t, at: wl(info, 'drill', 0.5) });
} });
// h08 — "Aur iski ek keemat hai, jo koi nahi batata."  bench, head down, the crowd blurred
registerShot('h08', { draw(g, t, info) {
  const c = push(t, info.dur, 1.6, 1.7, 0, 0, 150, 160);
  blurLayer(g, 7, (g) => { const { GY, M } = station(g, t, c); walkers(g, t, c, GY, M, { n: 16 }); });
  const { GY, M } = { GY: E.H * 0.82, M: mood('night') };
  layer(g, c, 1, (g) => { rr(g, 520, GY - 100, 340, 18, 6); g.fillStyle = '#2a2433'; g.fill(); seg(g, [[540, GY - 82], [540, GY]], 8, '#2a2433'); seg(g, [[840, GY - 82], [840, GY]], 8, '#2a2433');
    fig(g, { x: 690, y: GY - 14, s: 1.05, outfit: ARJUN, pose: { ...POSES.sit, head: [18, -150], sh: [8, -140], eF: [30, -110], hF: [24, -144] }, t, M, expr: 'sleepy', rim: { color: '#ffd59a', dir: [0, -1] } }); });
  label(g, 'KEEMAT', E.W / 2, 140, { size: 64, color: CORAL, t, at: wl(info, 'keemat', 0.6) });
} });
