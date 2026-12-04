// shots/k_mela2.js — Dussehra, part 2: "bas ek cheez", only hands, 300 m, the blue smiley, the run, the hug, the trial missed.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, dim, hand, smiley, zoomLines, eyeGlint } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { reticle, phoneUI, watchFace, card, GOLD, CREAM, CORAL } from '../lib/icons.js';
import { melaScene, fgCrowd, fireworks, stadium } from '../lib/mela.js';
import { crowdBand, balloons, ferris } from '../sets/world.js';
import { storyBg, woodBird, storyFrame } from './j_chhutki.js';
import { ARJUN, CHHUTKI, COACH, CHACHA, POWER } from '../cast.js';

const BLUE = '#4fb0ff';
const waveA = { ...POSES.stand, eF: [24, -198], hF: [6, -240] }, waveB = { ...POSES.stand, eF: [24, -198], hF: [44, -236] };
const holdKid = { ...POSES.stand, eF: [30, -150], hF: [40, -170], eB: [22, -146], hB: [34, -168] };
const clap = (t, i) => ({ ...POSES.stand, eF: [24, -150], hF: [Math.sin(t * 14 + i) > 0 ? 30 : 46, -168], eB: [16, -150], hB: [Math.sin(t * 14 + i) > 0 ? 26 : 10, -168] });
const kurta = { ...POSES.stand, eF: [26, -140], hF: [46, -128] };
// k24 — inner voice: "Sab kuch mat dekho. Bas ek cheez dekho."  memory: the bird's eye, then her smiley
registerShot('k24', { draw(g, t, info) {
  const dur = info.dur, tb = wl(info, 'bas', dur * 0.5), x = prog(t, tb - 0.3, tb + 0.3);
  const c = push(t, dur, 1.3, 1.5, 230, 240, -200, -210, 0.3);
  if (x < 1) { g.save(); g.globalAlpha *= 1 - x; storyBg(g, t, c); layer(g, c, 1, (g) => woodBird(g, 930, 278, 1.1, 1)); storyFrame(g); veil(g, '#1a0c04', 0.3); g.restore(); }
  if (x > 0) { g.save(); g.globalAlpha *= x; g.fillStyle = '#0c0816'; g.fillRect(0, 0, E.W, E.H); glow(g, E.W / 2, 500, 500, '#ffcf8a', 0.25); hand(g, E.W / 2, 560, 2.0, { pose: 'open', sleeve: '#f29ac0', rim: '#ffcf8a', smiley: 1, spread: 1 }); glow(g, E.W / 2, 580, 150, BLUE, 0.3); g.restore(); }
  label(g, 'BAS EK CHEEZ', E.W / 2, 130, { size: 60, color: GOLD, t, at: tb });
} });
// k25 — "Aankhein kholte ho."  eyes snap open, teal focus
registerShot('k25', { draw(g, t, info) {
  const k = prog(t, 0.15, 0.35);
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 1 }), { who: ARJUN, expr: k < 1 ? 'sleepy' : 'determined', side: 1, look: [0, 0], zoom: 1.12, mood: 'dusk', rim: POWER, glintA: k, talk: 0 });
  if (k >= 1) { zoomLines(g, t, { a: 0.5 * (1 - prog(t, 0.35, 1.2)), color: POWER }); burst(g, t, { a: 0.3 * (1 - prog(t, 0.35, 0.9)), inner: 0.6 }); }
} });
// the "only hands" filter view: crowd desaturated & blurred, small raised hands glowing
function handsField(g, t, c, o = {}) {
  blurLayer(g, 8, (g) => { const { GY } = melaScene(g, t, c, { burn: 1 }); fgCrowd(g, t, c, GY); }); veil(g, '#808080', 0.9, 'saturation'); veil(g, '#06060c', o.dark ?? 0.45);
  const r = rng(6); for (let i = 0; i < (o.n ?? 16); i++) { const x = 80 + r() * 1220, y = 260 + r() * 520, keep = i === 3; if (o.only && !keep) continue; const a = o.only ? 1 : (o.fade != null && !keep ? 1 - o.fade : 1); if (a <= 0) continue;
    const wave = keep && o.wave ? Math.sin(Math.min(o.wave, 2) * Math.PI * 2) * 0.35 : 0; g.save(); g.globalAlpha *= a; glow(g, x, y, 70, keep ? BLUE : POWER, 0.4); hand(g, keep ? 760 : x, keep ? 470 : y, keep ? 0.42 : 0.3, { pose: 'open', sleeve: keep ? '#f29ac0' : '#3a3046', rim: keep ? BLUE : POWER, rot: wave, spread: 1 }); g.restore(); }
}
// k26 — "Ab tum chehre nahi dekh rahe. Sirf haath."
registerShot('k26', { draw(g, t, info) {
  const c = push(t, info.dur, 1.4, 1.5, 0, 40, 80, 80, 0.4);
  handsField(g, t, c, { n: 16, dark: lerp(0.2, 0.5, prog(t, 0, 1)) });
  label(g, 'SIRF HAATH', E.W / 2, 140, { size: 66, color: POWER, t, at: wl(info, 'sirf', info.dur * 0.6) });
} });
// k27 — "Chhote haath. Upar uthe hue. Do baar hilte hue."
registerShot('k27', { draw(g, t, info) {
  const dur = info.dur, td = wl(info, 'do', dur * 0.6), c = push(t, dur, 1.5, 1.7, 40, 70, 80, 70, 0.3);
  handsField(g, t, c, { n: 16, fade: prog(t, 0.2, td), wave: t > td ? (t - td) * 1.6 : 0, dark: 0.6 });
  label(g, 'CHHOTE HAATH', E.W / 2, 140, { size: 60, color: BLUE, t, at: 0.1 }); if (t > td) label(g, 'x2', 900, 330, { size: 70, color: BLUE, t, at: td });
} });
// k28 — "Three hundred meter door. Jhoole ke paas."  300 M, reticle locks
registerShot('k28', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.08, -120, -160, 0, 20), tj = wl(info, 'jhoole', dur * 0.6);
  const { GY, M } = melaScene(g, t, c, { burn: 0.6 });
  layer(g, c, 1, (g) => fig(g, { x: 1120, y: GY + 40, s: 1.1, facing: -1, outfit: ARJUN, pose: POSES.stand, t, M, expr: 'determined', look: [-1, -0.2], rim: { color: POWER, dir: [0.7, -0.6], w: 5 } }));
  fgCrowd(g, t, c, GY);
  dim(g, t, 1000, 420, 330, 560, '300 M', { at: 0.2, color: POWER, size: 56 });
  const tx = 300, ty = 560; reticle(g, tx, ty, lerp(160, 40, ease.out(prog(t, tj - 0.2, tj + 0.4))), prog(t, 0.6, 0.9), POWER, t);
  label(g, 'JHOOLA', 300, 300, { size: 50, color: GOLD, t, at: tj });
} });
// k29 — "Ek haath. Us pe... ek blue smiley."  lens: her palm waving
registerShot('k29', { draw(g, t, info) {
  const dur = info.dur, ts = wl(info, 'blue', dur * 0.6);
  blurLayer(g, 7, (g) => melaScene(g, t, { z: 2.2, x: -480, y: 20 }, { burn: 0.6 })); veil(g, '#0c0812', 0.35);
  lens(g, t, { x: E.W / 2, y: E.H / 2 + 20, r: 420, at: 0, color: BLUE }, (g) => { g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 50, 500, ['#3a2a3a', '#140c14']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    hand(g, E.W / 2, E.H / 2 + 80, 2.0, { pose: 'open', sleeve: '#f29ac0', rim: '#ff9ab8', smiley: t > ts ? 1 : 0.0001, spread: 1, rot: Math.sin(t * 6) * 0.25 }); if (t > ts) glow(g, E.W / 2, E.H / 2 + 100, 200, BLUE, 0.35 * prog(t, ts, ts + 0.3)); });
  label(g, 'BLUE SMILEY', E.W / 2, 90, { size: 60, color: BLUE, t, at: ts });
} });
// k30 — "Tum bhaagte ho."  sprint with afterimages
registerShot('k30', { draw(g, t, info) {
  const x = 300 + t * 480, c = cam(t, [[0, { z: 1.8, x: x - 690, y: 170 }], [info.dur, { z: 1.8, x: x - 690, y: 170 }]], 1.4);
  const { GY, M } = melaScene(g, t, c, { burn: 0.6 });
  layer(g, c, 1, (g) => fig(g, { x, y: GY, s: 1.05, outfit: ARJUN, pose: walkPose(t * 11, { run: true }), still: true, t, M, expr: 'determined', look: [1, 0], trail: { count: 4, dx: -50, a: 0.25 }, rim: { color: POWER, dir: [-0.7, -0.6], w: 5 } }));
  fgCrowd(g, t, c, GY); FX.speedLines(g, t, { a: 0.25, count: 40, inner: 300 });
} });
// k31 — "Woh wahin khadi hai. Gubbaare wale chacha ka kurta pakde."
registerShot('k31', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.7, x: -380, y: 110 }], [info.dur, { z: 1.85, x: -360, y: 130 }, 'sine']]);
  const { GY, M } = melaScene(g, t, c, { burn: 0.4, wheelX: -380 });
  layer(g, c, 1, (g) => { fig(g, { x: 420, y: GY, s: 1.1, facing: -1, outfit: CHACHA, pose: { ...POSES.stand, eB: [-14, -170], hB: [-20, -210] }, t, M, expr: 'smile', look: [-0.5, 0.6], rim: { color: '#ffb070', dir: [0.7, -0.6] } }); balloons(g, 400, GY - 220, t, 1, 9);
    fig(g, { x: 260, y: GY, s: 1.1, outfit: CHHUTKI, pose: { ...kurta, eB: [-18, -196], hB: [-22, -238] }, t, M, expr: 'determined', look: [-0.2, -0.3], rim: { color: '#ffb070', dir: [0.7, -0.6] } }); });
  label(g, 'WAHIN KHADI', 340, 170, { size: 54, color: BLUE, t, at: wl(info, 'wahin', 0.3) });
} });
// k32 — Chhutki: "Bhaiya! Main ruki rahi! Do baar hilaaya!"  tears + smile
registerShot('k32', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 0.4 }), { who: CHHUTKI, expr: 'joy', face: { tears: true }, side: 1, look: [0.3, -0.4], tilt: 0.08, mood: 'dusk', rim: '#ffb070', r: 280,
    after: (g, x, y, r) => hand(g, x - r * 1.35, y - 20, 1.3, { pose: 'open', sleeve: '#f29ac0', rim: '#ff9ab8', smiley: 1, spread: 1, rot: Math.sin(t * 8) * 0.3 }) });
} });
// k33 — "Tum use utha lete ho."  lift + spin
registerShot('k33', { draw(g, t, info) {
  const dur = info.dur, up = ease.out(prog(t, 0.1, 0.6)), spin = t * 1.4;
  const c = { z: 2.1, x: Math.sin(spin) * 120, y: 160, r: Math.sin(spin) * 0.05 };
  const { GY, M } = melaScene(g, t, c, { burn: 0.4 });
  layer(g, c, 1, (g) => { fig(g, { x: 660, y: GY, s: 1.1, outfit: ARJUN, pose: holdKid, t, M, expr: 'joy', look: [0.6, -0.5], rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    fig(g, { x: 730, y: GY - up * 120, s: 1.1, facing: -1, outfit: CHHUTKI, pose: { ...POSES.cheer }, t, M, expr: 'joy', look: [-0.5, 0], shadow: false, rim: { color: '#ffb070', dir: [0.7, -0.6] } }); });
  for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1; label(g, '♥', 500 + i * 70, 400 - ph * 200, { size: 40, color: alpha('#ff7a9a', 1 - ph), shadow: false }); }
} });
// k34 — "Aas paas log taali bajaate hain."
registerShot('k34', { draw(g, t, info) {
  const c = push(t, info.dur, 1.35, 1.45, 0, 20, 90, 90);
  const { GY, M } = melaScene(g, t, c, { burn: 0.4 });
  const OUT = [{ top: 'tshirt', color: '#5a5a7a' }, { top: 'dress', color: '#9c2f55', head: 'bun' }, { top: 'suit', color: '#2a2833' }, { top: 'tshirt', color: '#3a7a6a', head: 'cap', headColor: '#e8a83a' }, { top: 'dress', color: '#c9772e', head: 'ponytail' }];
  layer(g, c, 1, (g) => { [[300, 1], [450, 1], [930, -1], [1080, -1], [1200, -1]].forEach(([x, f], i) => fig(g, { x, y: GY, s: 1, facing: f, outfit: OUT[i], pose: clap(t, i), still: true, t, M, expr: 'happy', seed: i, look: [f * 0.8, 0] }));
    fig(g, { x: 660, y: GY, s: 1.05, outfit: ARJUN, pose: holdKid, t, M, expr: 'smile' }); fig(g, { x: 720, y: GY - 120, s: 1.05, facing: -1, outfit: CHHUTKI, pose: POSES.relaxed, t, M, expr: 'joy', shadow: false }); });
  label(g, 'CLAP CLAP', 300, 200, { size: 54, color: GOLD, t, at: 0.2 }); label(g, 'TAALI!', 1080, 260, { size: 60, color: CREAM, t, at: wl(info, 'taali', 0.8) });
} });
// k35 — "Chacha ek gubbaara free mein de dete hain."
registerShot('k35', { draw(g, t, info) {
  const dur = info.dur, c = cam(t, [[0, { z: 2.0, x: -80, y: 160 }], [dur, { z: 2.1, x: -70, y: 165 }, 'sine']]), k = ease.inOut(prog(t, 0.3, 1.3));
  const { GY, M } = melaScene(g, t, c, { burn: 0.4 });
  layer(g, c, 1, (g) => { fig(g, { x: 470, y: GY, s: 1.1, outfit: CHACHA, pose: posesAt(t, [[0, POSES.stand], [0.3, { ...POSES.reach, eF: [34, -170], hF: [62, -190] }]]), t, M, expr: 'happy', look: [1, 0.4], rim: { color: '#ffb070', dir: [-0.7, -0.6] } });
    const bx = lerp(470 + 62 * 1.1, 730, k), by = lerp(GY - 190 * 1.1, GY - 160, k); seg(g, [[bx, by], [bx + 6, by - 120]], 1.5, 'rgba(240,240,240,.7)'); g.fillStyle = '#e04a3a'; g.beginPath(); g.ellipse(bx + 6, by - 150, 34, 42, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(bx - 6, by - 164, 8, 13, -0.4, 0, Math.PI * 2); g.fill();
    fig(g, { x: 760, y: GY, s: 1.1, facing: -1, outfit: CHHUTKI, pose: k > 0.9 ? { ...POSES.stand, eF: [22, -150], hF: [30, -170] } : POSES.wave, t, M, expr: 'joy', look: [-0.6, -0.6], rim: { color: '#ffb070', dir: [0.7, -0.6] } }); });
  tag(g, 'FREE!', 1000, 250, { t, at: wl(info, 'free', dur * 0.6), size: 50, bg: '#e04a3a', color: '#fff6e6' });
} });
// k36 — "Saat bajkar paanch minute. Trial... nikal gaya."
registerShot('k36', { draw(g, t, info) {
  const dur = info.dur, tn = wl(info, 'nikal', dur * 0.6), off = 1 - prog(t, tn, tn + 0.6);
  const c = push(t, dur, 1.6, 1.8, 1100, 1200, -120, -140, 0.3);
  blurLayer(g, 3, (g) => melaScene(g, t, c, { stadiumX: 760, stadiumOn: 0.3 + 0.7 * off, burn: 0.3 }));
  veil(g, '#06060c', 0.3); watchFace(g, 260, 760, 130, 7, 5);
  label(g, '7:05 PM', 260, 520, { size: 54, color: CORAL, t, at: 0.1 }); label(g, 'TRIAL NIKAL GAYA', 900, 820, { size: 54, color: CREAM, t, at: tn });
} });
// k37 — "Phone phir bajta hai."
registerShot('k37', { draw(g, t, info) {
  blurLayer(g, 12, (g) => melaScene(g, t, { z: 1.6, x: 0, y: 60 }, { burn: 0.3 })); veil(g, '#0c0812', 0.45);
  const [sx] = shake(t, 5, 40); phoneUI(g, E.W / 2 + sx, E.H / 2 + 20, 1.35, t, { name: 'COACH MEHRA', state: 'ring' });
  label(g, 'PHIR SE...', E.W / 2, 110, { size: 50, color: '#3fb950', t, at: 0.1 });
} });
// k38 — Coach (phone): "Trial miss kar diya?"  the empty floodlit stadium
registerShot('k38', { draw(g, t, info) {
  const c = push(t, info.dur, 1.9, 2.05, -110, -120, 190, 195);
  const { GY, M } = stadium(g, t, c, { empty: true, clock: '7:05' });
  layer(g, c, 1, (g) => fig(g, { x: 560, y: GY, s: 1.05, outfit: COACH, pose: POSES.phone, prop: 'phone', talk: say(info), t, M, expr: 'sad', look: [0.4, 0.2], rim: { color: '#e8f0ff', dir: [-0.7, -0.6], w: 5 } }));
  label(g, 'EMPTY', 1000, 230, { size: 40, color: alpha(CREAM, 0.7), t, at: 0.3 });
} });
// k39 — Arjun: "Haan, sir."  on the phone, Chhutki on his hip with the balloon
registerShot('k39', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.2, x: 0, y: 190 }], [info.dur, { z: 2.3, x: 0, y: 190 }, 'sine']]);
  const { GY, M } = melaScene(g, t, c, { burn: 0.3 });
  layer(g, c, 1, (g) => { fig(g, { x: 650, y: GY, s: 1.1, outfit: ARJUN, pose: { ...POSES.phone, eB: [20, -146], hB: [36, -150] }, prop: 'phone', talk: say(info), t, M, expr: 'sad', look: [-0.2, 0.3], rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    fig(g, { x: 720, y: GY - 110, s: 1.1, facing: -1, outfit: CHHUTKI, pose: { ...POSES.relaxed, eB: [-10, -190], hB: [-14, -232] }, t, M, expr: 'happy', look: [-0.5, -0.3], shadow: false, rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    const bx = 720 + 14 * 0.79, by = GY - 110 - 232 * 0.79; seg(g, [[bx, by], [bx + 10, by - 110]], 1.5, 'rgba(240,240,240,.7)'); g.fillStyle = '#e04a3a'; g.beginPath(); g.ellipse(bx + 10, by - 140, 32, 40, 0, 0, Math.PI * 2); g.fill(); });
} });
// k40 — "Lambi khamoshi."  the coach, eyes closing
registerShot('k40', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => stadium(g, t, c, { empty: true }), { who: COACH, expr: t > info.dur * 0.4 ? 'sleepy' : 'sad', side: -1, look: [0, 0.2], mood: 'night', rim: '#e8f0ff', talk: 0, zoom: 1.12 });
  label(g, '...', E.W / 2, 140, { size: 110, color: CREAM, t, at: 0.4 });
} });
// k41 — Coach (phone): "Trials har saal aate hain, Arjun. Behen... ek hi hai."
registerShot('k41', { draw(g, t, info) {
  const tb = wl(info, 'behen', info.dur * 0.55);
  faceShot(g, t, info, (g, t, c) => stadium(g, t, c, { empty: true }), { who: COACH, expr: t > tb ? 'smile' : 'neutral', side: -1, look: [0.2, 0.1], mood: 'night', rim: '#e8f0ff', zoom: 1.08 });
  if (t > tb) label(g, 'BEHEN... EK HI HAI', E.W / 2, 140, { size: 54, color: GOLD, t, at: tb + 0.3 });
} });
// k42 — "Tum Chhutki ki taraf dekhte ho."
registerShot('k42', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.4, x: 20, y: 160 }], [info.dur, { z: 2.6, x: 30, y: 150 }, 'sine']]);
  const { GY, M } = melaScene(g, t, c, { burn: 0.2 });
  layer(g, c, 1, (g) => { fig(g, { x: 640, y: GY, s: 1.1, outfit: ARJUN, pose: holdKid, t, M, expr: 'smile', look: [0.6, -0.4], rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    fig(g, { x: 710, y: GY - 110, s: 1.1, facing: -1, outfit: CHHUTKI, pose: { ...POSES.relaxed, eB: [-10, -190], hB: [-14, -232] }, t, M, expr: 'joy', look: [-0.6, -0.4], shadow: false, rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    const bx = 710 + 14 * 0.79, by = GY - 110 - 232 * 0.79; seg(g, [[bx, by], [bx + 10, by - 110]], 1.5, 'rgba(240,240,240,.7)'); g.fillStyle = '#e04a3a'; g.beginPath(); g.ellipse(bx + 10, by - 140, 32, 40, 0, 0, Math.PI * 2); g.fill(); });
} });
// bokeh helper
function bokeh(g, t, n = 24, seed = 3) { const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = r() * E.W, y = r() * E.H + Math.sin(t * 0.5 + i) * 10, rad = 30 + r() * 60; g.fillStyle = radGrad(g, x, y, rad * 0.6, rad, [alpha(['#ffd27a', '#ff8aa8', '#8ad6ff'][i % 3], 0.25), alpha('#ffd27a', 0)]); g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); } g.restore(); }
// k43 — "Aur pehli baar... tumhe koi pore nahi dikhta."  soft warm focus
registerShot('k43', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 0.2 }), { who: CHHUTKI, expr: 'happy', side: 1, look: [0.1, -0.3], mood: 'dusk', rim: '#ffd27a', blur: 20, veil: 0.2, r: 290, talk: 0 });
  glow(g, E.W / 2, E.H * 0.6, 520, '#ffcf8a', 0.25); bokeh(g, t, 14, 5);
  label(g, 'KOI PORE NAHI', E.W / 2, 130, { size: 54, color: CREAM, t, at: wl(info, 'pore', info.dur * 0.7) });
} });
// k44 — "Koi daag nahi. Bas uski muskaan."
registerShot('k44', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 0.2 }), { who: CHHUTKI, expr: 'joy', side: -1, look: [-0.1, -0.2], tilt: -0.06, mood: 'dusk', rim: '#ffd27a', blur: 22, veil: 0.15, r: 300, zoom: 1.12, talk: 0 });
  bokeh(g, t, 22, 8); glow(g, E.W / 2, E.H * 0.66, 360, '#ffcf8a', 0.2);
  label(g, 'BAS MUSKAAN', E.W / 2, 130, { size: 60, color: GOLD, t, at: wl(info, 'muskaan', info.dur * 0.7) });
} });
// k45 — "Kyunki tumne seekh liya."  calm smile, the glow warms
registerShot('k45', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => melaScene(g, t, c, { burn: 0.2 }), { who: ARJUN, expr: 'smile', side: 1, look: [0.3, 0.3], mood: 'dusk', rim: '#ffd27a', zoom: 1.08, talk: 0,
    after: (g, x, y, r) => eyeGlint(g, x, y, r, 0.5, 1, true) });
  bokeh(g, t, 12, 2); label(g, 'SEEKH LIYA', E.W / 2, 130, { size: 56, color: GOLD, t, at: wl(info, 'seekh', 0.5) });
} });
// k46 — "Sab kuch mat dekho. Bas ek cheez."  walking away into the lights
registerShot('k46', { draw(g, t, info) {
  const c = push(t, info.dur, 1.3, 1.1, 0, -60, 80, 20, 0.3), x = 640 - t * 30;
  const { GY, M } = melaScene(g, t, c, { burn: 0.2 });
  layer(g, c, 1, (g) => { fig(g, { x: x + 80, y: GY, s: 1, facing: -1, outfit: CHHUTKI, pose: { ...walkPose(t * 3.6 + 0.5), eB: [-14, -150], hB: [-30, -172] }, still: true, t, M, expr: 'happy', rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    fig(g, { x, y: GY, s: 1, facing: -1, outfit: ARJUN, pose: { ...walkPose(t * 3.6), eF: [18, -136], hF: [34, -116] }, still: true, t, M, expr: 'smile', rim: { color: '#ffb070', dir: [0.7, -0.6] } });
    const bx = x + 80 + 30 * 0.72, by = GY - 172 * 0.72; seg(g, [[bx, by], [bx - 10, by - 120]], 1.5, 'rgba(240,240,240,.7)'); g.fillStyle = '#e04a3a'; g.beginPath(); g.ellipse(bx - 10, by - 150, 32, 40, 0, 0, Math.PI * 2); g.fill(); });
  fireworks(g, t, 9, { n: 6, y0: 60, h: 260 });
  label(g, 'BAS EK CHEEZ', E.W / 2, 150, { size: 64, color: GOLD, t, at: wl(info, 'bas', info.dur * 0.6) });
} });
