// shots/i_fovea.js — why a blur is a gift: the fovea, the thumbnail, 2% vs 20%; nights without rest; sunglasses; the crowd.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, hand, blinkAt } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { eyeSection, brainIcon, bars, giftBox, bpFigure, card, BP, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { blueprintBg, street, home, voidBg, crowdBand, ravan } from '../sets/world.js';
import { ARJUN, ARJUN_SHADES, MAA, UNCLE, POWER } from '../cast.js';

// i01 — "Aam insaan ki aankh mein sirf beech ka ek chhota hissa sharp hota hai."  the fovea
registerShot('i01', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.15, 0, 120, 0, 0, 0.3), tf = wl(info, 'sharp', dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { eyeSection(g, 640, 540, 300, t, { fovea: 0.3 + 0.7 * prog(t, tf - 0.4, tf + 0.2) });
    if (t > tf - 0.3) { seg(g, [[940, 540], [1110, 380]], 3, alpha(GOLD, prog(t, tf - 0.3, tf))); label(g, 'FOVEA', 1150, 340, { size: 60, color: GOLD, t, at: tf - 0.3 }); label(g, 'sirf ye hissa SHARP', 1130, 420, { size: 32, color: CREAM, t, at: tf }); } });
  label(g, 'AAM AANKH', 300, 150, { size: 48, color: BP, t, at: 0.1 });
} });
// i02 — "Haath failaao. Angoothe jitna."  arm stretched, thumb = the sharp zone
registerShot('i02', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.05, 0, 0, 0, 0, 0.3), ta = wl(info, 'angoothe', dur * 0.5), k = ease.inOut(prog(t, 0.1, 0.8));
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { const p = { ...POSES.stand, eF: [lerp(9, 60, k), lerp(-137, -178, k)], hF: [lerp(13, 112, k), lerp(-101, -182, k)] };
    bpFigure(g, 330, 880, 2.2, p, BP, 1); const hx = 330 + 112 * 2.2 * k + 13 * (1 - k) * 2.2, hy = 880 - lerp(101, 182, k) * 2.2;
    seg(g, [[hx, hy - 20], [hx + 4, hy - 64]], 22, BP);
    if (t > ta) { const a = prog(t, ta, ta + 0.4); g.save(); g.globalAlpha *= a; g.fillStyle = alpha(GOLD, 0.18); g.beginPath(); g.moveTo(330 + 20, 880 - 205 * 2.2); g.lineTo(1340, hy - 160); g.lineTo(1340, hy + 80); g.closePath(); g.fill(); g.restore(); glow(g, hx + 4, hy - 60, 90, GOLD, 0.5 * a); ring(g, hx + 4, hy - 56, 42, 4, alpha(GOLD, a));
      label(g, 'SHARP ZONE', 1060, 300, { size: 50, color: GOLD, t, at: ta + 0.1 }); label(g, '= ANGOOTHA', 1060, 370, { size: 40, color: CREAM, t, at: ta + 0.25 }); } });
} });
// i03 — "Baaki sab thoda dhundhla."  a thumb-sized sharp circle in a blurred street
registerShot('i03', { draw(g, t, info) {
  const c = push(t, info.dur, 1.3, 1.36, -60, 60, 60, 60), M = mood('dusk');
  const scene = (g) => { const { GY } = street(g, t, c, { mood: 'dusk' }); layer(g, c, 1, (g) => { fig(g, { x: 560, y: GY, s: 1, outfit: MAA, pose: walkPose(t * 4), still: true, t, M, seed: 2 }); fig(g, { x: 860, y: GY, s: 1, outfit: UNCLE, facing: -1, pose: walkPose(t * 4 + 1), still: true, t, M, seed: 4 }); }); };
  blurLayer(g, 10, scene);
  const x = E.W / 2 + Math.sin(t * 0.9) * 160, y = E.H / 2 + Math.cos(t * 0.7) * 50; g.save(); g.beginPath(); g.arc(x, y, 120, 0, Math.PI * 2); g.clip(); scene(g); g.restore(); ring(g, x, y, 120, 4, alpha(GOLD, 0.9));
  label(g, 'SHARP', x, y - 160, { size: 38, color: GOLD, t, at: 0.1 }); label(g, 'BAAKI SAB: DHUNDHLA', E.W / 2, 950, { size: 50, color: CREAM, t, at: wl(info, 'dhundhla', 0.4) });
} });
// i04 — "Aur ye dhundhlapan ek tohfa hai."  a gift box opens
registerShot('i04', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.08, 0, 0, 0, 0, 0.3), to = wl(info, 'tohfa', dur * 0.6), k = prog(t, to - 0.2, to + 0.4);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { giftBox(g, E.W / 2, 700, 1.6, k, t); if (k > 0.3) { for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i / 6) % 1; circle(g, E.W / 2 + Math.sin(i * 2.4) * 160 * ph, 500 - ph * 300, 30 * (1 - ph), alpha('#dfe8ff', 0.35 * (1 - ph))); } } });
  card(g, t, [['DHUNDHLAPAN = TOHFA', GOLD]], { at: to, y: 190, size: 62, w: 900 });
} });
// i05 — "Dimaag ko aaraam milta hai."  the calm brain
registerShot('i05', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.06, 0, 0, 0, 0, 0.3), b = 1 + 0.05 * Math.sin(t * 2);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { glow(g, E.W / 2, 480, 420, '#7fd0f6', 0.18 + 0.08 * Math.sin(t * 2)); brainIcon(g, E.W / 2, 480, 1.8 * b, { color: '#7fd0f6', fill: 'rgba(127,208,246,.08)' });
    for (let k = 0; k < 3; k++) { g.strokeStyle = alpha('#7fd0f6', 0.5 - k * 0.12); g.lineWidth = 4; g.beginPath(); for (let x = 100; x < E.W - 100; x += 10) { const y = 860 + k * 40 + Math.sin(x * 0.012 - t * 1.6 + k) * 18; x === 100 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } });
  label(g, 'AARAAM', E.W / 2, 140, { size: 72, color: '#7fd0f6', t, at: wl(info, 'aaraam', 0.6) });
} });
// i06 — "Dimaag sharir ka sirf two percent wazan hai... par lagbhag twenty percent energy kha jaata hai."
registerShot('i06', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.04, 0, 0, 0, 0, 0.3), t2 = wl(info, 'two', 0.6), t20 = wl(info, 'twenty', dur * 0.6);
  blueprintBg(g, t, c);
  layer(g, c, 1, (g) => { brainIcon(g, 220, 220, 0.6, { color: CORAL });
    const k1 = prog(t, t2, t2 + 0.6), k2 = prog(t, t20, t20 + 0.8);
    bars(g, 430, 840, [['WAZAN', 0.06 * ease.out(k1), BP, k1 > 0 ? '2%' : ''], ['ENERGY', 0.62 * ease.out(k2), CORAL, k2 > 0 ? '20%' : '']], { bw: 200, gap: 160, h: 900, vs: 84, ls: 40 }); });
  label(g, 'DIMAAG', 220, 360, { size: 40, color: CORAL, t, at: 0.1 });
} });
// i07 — "Tumhare dimaag ko aaraam kabhi nahi milta."  3 AM, awake
registerShot('i07', { draw(g, t, info) {
  const c = push(t, info.dur, 1.7, 1.85, 80, 100, 170, 180);
  const { GY, M } = home(g, t, c, { night: true });
  layer(g, c, 1, (g) => { fig(g, { x: 740, y: GY - 18, s: 1, outfit: ARJUN, pose: POSES.lie, rot: -Math.PI / 2, t, M, expr: 'worried', look: [0.6, -1], blink: false, shadow: false, rim: { color: '#9fb0ff', dir: [0, -1] } });
    g.fillStyle = '#5a4a8a'; rr(g, 720, GY - 142, 300, 56, 22); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(720, GY - 142, 300, 6); });
  veil(g, '#0a0c22', 0.3);
  label(g, '3:00 AM', 1120, 140, { size: 60, color: '#ff6a5a', t, at: 0.2 });
  g.strokeStyle = alpha('#c8c0e0', 0.5); g.lineWidth = 3; g.beginPath(); g.moveTo(300, 40); g.lineTo(360, 90); g.lineTo(340, 140); g.lineTo(420, 190); g.moveTo(360, 90); g.lineTo(430, 100); g.stroke();
  glow(g, 380, 130, 80, POWER, 0.25 + 0.1 * Math.sin(t * 3));
} });
// i08 — "Roz sar dard."  sitting on the bed edge holding his head
registerShot('i08', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.0, x: -90, y: 180 }], [info.dur, { z: 2.1, x: -80, y: 180 }, 'sine']]);
  const { GY, M } = home(g, t, c, { night: true });
  layer(g, c, 1, (g) => { fig(g, { x: 560, y: GY - 30, s: 1, outfit: ARJUN, pose: { ...POSES.sit, head: [14, -166], eF: [30, -150], hF: [24, -188], eB: [-14, -150], hB: [-6, -186] }, t, M, expr: 'cry', rim: { color: '#ffcf8a', dir: [0.7, -0.6] } });
    rr(g, 760, GY - 180, 110, 50, 10); g.fillStyle = '#d8dde6'; g.fill(); for (let i = 0; i < 4; i++) circle(g, 782 + i * 22, GY - 155, 7, i < 3 ? '#9aa2b0' : '#f2efe8'); });
  label(g, 'ROZ SAR DARD', E.W / 2, 140, { size: 60, color: CORAL, t, at: 0.15 });
} });
// i09 — "Tum kaala chashma pehen ke ghoomte ho."  tracking walk in black shades
registerShot('i09', { draw(g, t, info) {
  const x = 500 + t * 120, c = cam(t, [[0, { z: 2.0, x: x - 690, y: 200 }], [info.dur, { z: 2.0, x: x - 690, y: 200 }]]);
  const { GY, M } = street(g, t, c, { mood: 'golden' });
  layer(g, c, 1, (g) => fig(g, { x, y: GY, s: 1, outfit: ARJUN_SHADES, pose: walkPose(t * 4.4, { lean: 4 }), still: true, t, M, expr: 'determined', rim: { dir: [-0.7, -0.6] } }));
  tag(g, 'KAALA CHASHMA', 330, 160, { t, at: wl(info, 'kaala', 0.3), size: 40, bg: '#14101a', color: '#fff6e6' });
} });
// i10 — "Logon ki aankhon mein nahi dekhte."  a neighbour waves, he walks past looking down
registerShot('i10', { draw(g, t, info) {
  const x = 380 + t * 140, c = push(t, info.dur, 1.6, 1.65, 0, 40, 160, 160);
  const { GY, M } = street(g, t, c, { mood: 'golden' });
  layer(g, c, 1, (g) => { fig(g, { x: 880, y: GY, s: 1, outfit: UNCLE, facing: -1, pose: posesAt(t, [[0, POSES.wave], [Math.max(0.8, info.dur - 0.8), POSES.shrug]]), t, M, expr: t < info.dur - 0.8 ? 'happy' : 'confused', look: [-1, 0] });
    fig(g, { x, y: GY, s: 1, outfit: ARJUN_SHADES, pose: walkPose(t * 4.4), still: true, t, M, expr: 'sad', look: [0.3, 1], rim: { dir: [-0.7, -0.6] } }); });
} });
// i11 — "Log tumhe ghamandi samajhte hain."  whispering aunties
registerShot('i11', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.9, x: 120, y: 170 }], [info.dur, { z: 2.0, x: 140, y: 170 }, 'sine']]);
  const { GY, M } = street(g, t, c, { mood: 'golden' });
  layer(g, c, 1, (g) => { fig(g, { x: 380, y: GY, s: 1, outfit: ARJUN_SHADES, pose: walkPose(t * 4), still: true, t, M, expr: 'sad', look: [0.2, 0.8] });
    fig(g, { x: 900, y: GY, s: 1, outfit: { top: 'dress', color: '#c24a3a', head: 'bun' }, facing: -1, pose: POSES.point, t, M, expr: 'angry', talk: 0.5 * Math.abs(Math.sin(t * 9)), look: [-1, 0] });
    fig(g, { x: 1010, y: GY, s: 1, outfit: { top: 'dress', color: '#3a7a6a', head: 'ponytail' }, facing: -1, pose: { ...POSES.stand, head: [12, -204], eF: [16, -160], hF: [20, -196] }, t, M, expr: 'smirk', look: [-1, 0] }); });
  label(g, 'GHAMANDI?', 940, 170, { size: 66, color: CORAL, t, at: wl(info, 'ghamandi', 0.6) });
} });
// i12 — "Aur sabse bada dushman? Bheed."  a sea of silhouettes
registerShot('i12', { draw(g, t, info) {
  const dur = info.dur, tb = wl(info, 'bheed', dur * 0.65), k = ease.out(prog(t, tb - 0.2, tb + 0.6)), c = push(t, dur, 1.0, 1.1, 0, 0, 0, 0, 0.6);
  const { M } = voidBg(g, t, c);
  for (let i = 0; i < 6; i++) crowdBand(g, t, c, 0.5 + i * 0.1, lerp(1500, 520 + i * 110, k), { seed: 3 + i, s: 0.8 + i * 0.18, color: shade('#120e16', -i * 0.05), rim: alpha('#ff6a5a', 0.35 + i * 0.05), gap: 70 });
  label(g, 'DUSHMAN?', E.W / 2, 180, { size: 60, color: '#d8d2c4', t, at: 0.2, out: tb }); label(g, 'BHEED', E.W / 2, 200, { size: 140, color: CORAL, t, at: tb, glowC: 'rgba(255,80,60,.6)' });
} });
// i13 — "Agle hafte Dussehra ka mela hai. Fifty thousand log."  a poster + counter
registerShot('i13', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.1, 0, 0, 0, 0, 0.4), tf = wl(info, 'fifty', dur * 0.6), M = mood('dusk');
  layer(g, c, 1, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a4a3a', '#3a2a24']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); for (let i = 0; i < 30; i++) seg(g, [[-E.W, i * 40], [E.W * 2, i * 40]], 2, 'rgba(0,0,0,.12)');
    g.save(); g.translate(E.W / 2, 520); g.rotate(-0.03); g.fillStyle = '#f2c21a'; g.fillRect(-330, -430, 660, 860); g.fillStyle = '#c24a3a'; g.fillRect(-310, -410, 620, 160);
    text(g, 'DUSSEHRA', 0, -360, { size: 86, color: '#fff6e6', font: FONTS.ui, weight: 900 }); text(g, 'MELA', 0, -280, { size: 60, color: '#fff6e6', font: FONTS.ui, weight: 900 });
    ravan(g, 0, 300, 0.75, t, M, {}); text(g, 'SHAAM 6 BAJE', 0, 380, { size: 44, color: '#3a1c14', font: FONTS.ui, weight: 900 }); g.restore(); });
  if (t > tf) { const n = Math.floor(lerp(0, 50000, ease.out(prog(t, tf, tf + 1.0)))); label(g, n.toLocaleString('en-IN'), E.W / 2, 940, { size: 120, color: CORAL, t, at: tf }); label(g, 'LOG', E.W / 2 + 330, 940, { size: 50, color: CREAM, t, at: tf + 0.3 }); }
} });
