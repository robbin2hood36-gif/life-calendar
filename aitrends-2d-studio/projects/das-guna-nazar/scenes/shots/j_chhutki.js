// shots/j_chhutki.js — Chhutki: the blue smiley, "chor", the rule (stop, hand up, wave twice), Drona and the bird's eye.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose, blendPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, hand, smiley, blinkAt } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { GOLD, CREAM } from '../lib/icons.js';
import { home, bowStick, arrow } from '../sets/world.js';
import { ARJUN, CHHUTKI, DRONA, PUPIL, POWER } from '../cast.js';

const BLUE = '#4fb0ff';
const hug = { ...POSES.stand, eF: [30, -150], hF: [50, -140], eB: [24, -150], hB: [44, -142], head: [10, -204] };
const hips = { ...POSES.stand, eF: [28, -132], hF: [14, -104], eB: [-24, -132], hB: [-12, -104] };
const handUp = { ...POSES.stand, eF: [18, -200], hF: [22, -246] };
const waveL = { ...POSES.stand, eF: [24, -198], hF: [6, -240] }, waveR = { ...POSES.stand, eF: [24, -198], hF: [44, -236] };
const kneelUp = { ...POSES.kneel, eF: [26, -150], hF: [34, -190] };
const kneelPoint = { ...POSES.kneel, eF: [34, -134], hF: [66, -146] };
const sitBed = { ...POSES.sit, eF: [18, -114], hF: [34, -96] };

// j01 — "Bas ek insaan hai jo tumhe ajeeb nahi samajhta."  Chhutki runs in and hugs him
registerShot('j01', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.9, x: 150, y: 190 }], [info.dur, { z: 2.2, x: 20, y: 210 }, 'sine']]);
  const { GY, M } = home(g, t, c, { bed: false });
  const k = ease.inOut(prog(t, 0.1, 1.2)), cx = lerp(1250, 660, k), arrived = k >= 1;
  layer(g, c, 1, (g) => { fig(g, { x: 560, y: GY, s: 1.05, outfit: ARJUN, pose: arrived ? hug : POSES.stand, t, M, expr: arrived ? 'smile' : 'neutral', look: [1, 0.4], rim: { dir: [0.7, -0.6] } });
    fig(g, { x: cx, y: GY, s: 1.05, facing: -1, outfit: CHHUTKI, pose: arrived ? hug : walkPose(t * 8, { run: true }), still: !arrived, t, M, expr: 'joy', look: [-1, -0.6], rim: { dir: [0.7, -0.6] } }); });
  if (arrived) label(g, '♥', 640, 330 - (t - 1.2) * 30, { size: 60, color: '#ff7a9a', t, at: 1.25, shadow: false });
} });
// j02 — "Chhutki. Tumhari saat saal ki behen."
registerShot('j02', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 3.1, x: 70, y: 275 }], [info.dur, { z: 3.3, x: 70, y: 272 }, 'sine']]);
  const { GY, M } = home(g, t, c, { bed: false });
  layer(g, c, 1, (g) => fig(g, { x: 760, y: GY, s: 1.05, facing: -1, outfit: CHHUTKI, pose: posesAt(t, [[0, POSES.stand], [0.5, POSES.wave], [1.4, POSES.stand]]), t, M, expr: 'happy', look: [-0.3, -0.2], rim: { dir: [0.7, -0.6] } }));
  tag(g, 'CHHUTKI', 360, 300, { t, at: 0.1, size: 52, bg: '#f29ac0', color: '#2a0c1a' });
  label(g, '7 SAAL', 360, 400, { size: 46, color: '#fff6e6', t, at: wl(info, 'saat', 0.8) });
} });
// j03 — "Har subah woh blue pen se apne haath pe ek smiley banaati hai."  palm + pen
registerShot('j03', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.08, 0, 0, 0, 0, 0.3), p = prog(t, 0.4, dur - 0.3);
  blurLayer(g, 10, (g) => home(g, t, { z: 1.6, x: 200, y: 100 }));
  veil(g, '#1a0e10', 0.25); glow(g, E.W / 2, 420, 600, '#ffcf8a', 0.25);
  layer(g, c, 1, (g) => { hand(g, E.W / 2, 520, 2.3, { pose: 'open', sleeve: '#f29ac0', rim: '#ffcf8a', smiley: p, spread: 1 });
    const a = -Math.PI / 2 + Math.PI * 2 * clamp(p / 0.55), r = 30 * 2.3, px = p < 0.55 ? E.W / 2 + Math.cos(a) * r : E.W / 2 + 20, py = p < 0.55 ? 520 + 8 * 2.3 + Math.sin(a) * r : 560;
    g.save(); g.translate(px, py); g.rotate(-0.6); rr(g, -10, -260, 20, 230, 8); g.fillStyle = '#2a5ac0'; g.fill(); poly(g, [[-10, -30], [10, -30], [0, 0]], '#e8e4dc'); circle(g, 0, -2, 3, BLUE); rr(g, -12, -270, 24, 40, 6); g.fillStyle = '#1a3a8a'; g.fill(); g.restore(); });
  label(g, 'HAR SUBAH', 300, 130, { size: 46, color: '#fff6e6', t, at: 0.1 }); label(g, 'BLUE PEN', 1100, 130, { size: 46, color: BLUE, t, at: wl(info, 'blue', 0.6) });
} });
// j04 — Chhutki: "Ye lucky hai, bhaiya."  shows her palm
registerShot('j04', { draw(g, t, info) {
  const up = ease.outBack(prog(t, 0.05, 0.5));
  faceShot(g, t, info, (g, t, c) => home(g, t, c), { who: CHHUTKI, expr: 'happy', side: -1, look: [0.2, -0.1], x: E.W / 2 - 170, mood: 'interiorWarm', r: 270,
    after: (g, x, y, r) => hand(g, x + r * 1.45, y + 80 + (1 - up) * 500, 1.6, { pose: 'open', sleeve: '#f29ac0', rim: '#ffcf8a', smiley: 1, spread: 1, rot: 0.08 }) });
  label(g, 'LUCKY!', 1060, 160, { size: 60, color: BLUE, t, at: wl(info, 'lucky', 0.5) });
} });
// j05 — "Ek din woh poochhti hai."  siblings on the bed by the window
registerShot('j05', { draw(g, t, info) {
  const c = push(t, info.dur, 2.2, 2.35, 50, 60, 200, 205);
  const { GY, M } = home(g, t, c);
  layer(g, c, 1, (g) => { fig(g, { x: 660, y: GY - 60, s: 1, outfit: ARJUN, pose: sitBed, t, M, expr: 'neutral', look: [1, 0.3], rim: { dir: [-0.7, -0.6] } });
    fig(g, { x: 820, y: GY - 60, s: 1, facing: -1, outfit: CHHUTKI, pose: { ...sitBed, head: [10, -182] }, t, M, expr: 'thinking', look: [-0.6, -0.8], rim: { dir: [0.7, -0.6] } }); });
} });
// j06 — Chhutki: "Bhaiya, tum meri aankhon mein kya dekhte ho?"
registerShot('j06', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => home(g, t, c), { who: CHHUTKI, expr: 'neutral', face: { brows: 'raised' }, side: 1, look: [-0.25, -0.5], tilt: 0.1, mood: 'interiorWarm', r: 280 });
} });
// j07 — "Tum muskuraate ho."  slow smile
registerShot('j07', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => home(g, t, { ...c, x: c.x - 200 }), { who: ARJUN, expr: t > 0.5 ? 'smile' : 'neutral', side: -1, look: [0.25, 0.4], tilt: -0.05, zoom: 1.12, mood: 'interiorWarm', talk: 0 });
} });
// j08 — Arjun: "Ek bahut chhota sa... chor."  teasing, pointing at her nose; she gasps
registerShot('j08', { draw(g, t, info) {
  const dur = info.dur, tc = wl(info, 'chor', dur * 0.7), c = cam(t, [[0, { z: 2.5, x: -30, y: 230 }], [dur, { z: 2.75, x: -20, y: 240 }, 'sine']]);
  const { GY, M } = home(g, t, c, { bed: false });
  layer(g, c, 1, (g) => { fig(g, { x: 560, y: GY, s: 1.05, outfit: ARJUN, pose: kneelPoint, talk: say(info), t, M, expr: 'smirk', look: [1, 0], rim: { dir: [-0.7, -0.6] } });
    fig(g, { x: 760, y: GY, s: 1.05, facing: -1, outfit: CHHUTKI, pose: t > tc ? { ...POSES.stand, eF: [20, -150], hF: [18, -178] } : POSES.stand, t, M, expr: t > tc ? 'shocked' : 'happy', look: [-0.8, 0], rim: { dir: [0.7, -0.6] } }); });
  label(g, 'CHOR!', 760, 250, { size: 80, color: '#ff7a9a', t, at: tc });
} });
// j09 — "Aur tum use ek cheez sikhaate ho."  kneeling, one finger up
registerShot('j09', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.4, x: -10, y: 230 }], [info.dur, { z: 2.6, x: -10, y: 235 }, 'sine']]);
  const { GY, M } = home(g, t, c, { bed: false });
  layer(g, c, 1, (g) => { fig(g, { x: 580, y: GY, s: 1.05, outfit: ARJUN, pose: posesAt(t, [[0, POSES.kneel], [0.4, kneelUp]]), t, M, expr: 'smile', look: [1, 0], rim: { dir: [-0.7, -0.6] } });
    fig(g, { x: 780, y: GY, s: 1.05, facing: -1, outfit: CHHUTKI, pose: POSES.stand, t, M, expr: 'neutral', look: [-0.6, -0.2], rim: { dir: [0.7, -0.6] } }); });
  label(g, '1 CHEEZ', 640, 230, { size: 56, color: GOLD, t, at: wl(info, 'cheez', 0.6) });
} });
// j10 — Arjun: "Kabhi bheed mein kho jaao, toh bhaagna mat."
registerShot('j10', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => home(g, t, c), { who: ARJUN, expr: 'determined', side: -1, look: [0.2, 0.3], mood: 'interiorWarm', zoom: 1.08 });
  card(g, t, ['BHAAGNA MAT'], { at: wl(info, 'bhaagna', info.dur * 0.6), y: 150 });
} });
function card(g, t, lines, o) { const k = ease.outBack(prog(t, o.at, o.at + 0.4)); if (k <= 0) return; g.save(); g.translate(E.W / 2, o.y); g.scale(k, k); rr(g, -330, -55, 660, 110, 55); g.fillStyle = '#e04a3a'; g.fill(); g.restore(); label(g, lines[0], E.W / 2, o.y + 2, { size: 64, color: '#fff6e6', a: Math.min(1, k) }); }
// j11 — Arjun: "Wahin ruk jaana. Haath upar. Do baar hilaana."  Chhutki demonstrates
registerShot('j11', { draw(g, t, info) {
  const dur = info.dur, tr = wl(info, 'ruk', 0.4), th = wl(info, 'haath', dur * 0.4), td = wl(info, 'do', dur * 0.7);
  const c = cam(t, [[0, { z: 2.9, x: 20, y: 265 }], [dur, { z: 3.05, x: 20, y: 262 }, 'sine']]);
  const { GY, M } = home(g, t, c, { bed: false });
  const wv = t > td ? Math.floor((t - td) * 4) : -1, p = t < th ? POSES.stand : t < td || wv > 3 ? handUp : (wv % 2 ? waveR : waveL);
  layer(g, c, 1, (g) => fig(g, { x: 710, y: GY, s: 1.1, outfit: CHHUTKI, pose: posesAt(0, [[0, p]]), t, M, expr: 'determined', look: [0, -0.1], rim: { dir: [0.7, -0.6] } }));
  label(g, '1. RUKO', 300, 200, { size: 50, color: '#fff6e6', t, at: tr }); label(g, '2. HAATH UPAR', 300, 290, { size: 50, color: '#fff6e6', t, at: th }); label(g, '3. DO BAAR', 300, 380, { size: 50, color: BLUE, t, at: td });
} });
// j12 — "Woh hasti hai."
registerShot('j12', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 3.1, x: 30, y: 275 }], [info.dur, { z: 3.25, x: 30, y: 272 }, 'sine']]), b = Math.abs(Math.sin(t * 10)) * 6;
  const { GY, M } = home(g, t, c, { bed: false });
  layer(g, c, 1, (g) => fig(g, { x: 720, y: GY - b, s: 1.1, outfit: CHHUTKI, pose: { ...POSES.stand, head: [6, -204 - b * 0.4], eF: [22, -140], hF: [12, -112] }, t, M, expr: 'joy', talk: 0.6, look: [0, -0.3], rim: { dir: [0.7, -0.6] } }));
  label(g, 'HA HA', 1000, 300, { size: 50, color: '#ff9ab8', t, at: 0.15, out: info.dur });
} });
// j13 — Chhutki: "Main kabhi nahi khoungi."  hands on hips
registerShot('j13', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 3.1, x: 30, y: 275 }], [info.dur, { z: 3.3, x: 30, y: 272 }, 'sine']], 0.4);
  const { GY, M } = home(g, t, c, { bed: false });
  layer(g, c, 1, (g) => fig(g, { x: 720, y: GY, s: 1.1, outfit: CHHUTKI, pose: hips, talk: say(info), t, M, expr: 'determined', look: [-0.2, 0], rim: { dir: [0.7, -0.6] } }));
} });
// j14 — "Phir tum use dadi wali kahani sunaate ho."  bedtime story
function book(g, x, y, s, open = 1) { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[0, 0], [-70, -16], [-70, -96], [0, -80]], '#f2e6cc'); poly(g, [[0, 0], [70, -16], [70, -96], [0, -80]], '#e8dcc0'); seg(g, [[0, 0], [0, -80]], 3, '#8a5a3a'); g.fillStyle = 'rgba(80,50,30,.4)'; for (let i = 0; i < 5; i++) { g.fillRect(-60, -82 + i * 12, 46, 3); g.fillRect(12, -82 + i * 12, 46, 3); } g.restore(); }
registerShot('j14', { draw(g, t, info) {
  const c = push(t, info.dur, 1.7, 1.85, 120, 140, 170, 180);
  const { GY, M } = home(g, t, c, { night: true });
  layer(g, c, 1, (g) => { fig(g, { x: 740, y: GY - 18, s: 1, outfit: CHHUTKI, pose: POSES.lie, rot: -Math.PI / 2, t, M, expr: 'happy', look: [0.5, -0.5], shadow: false, rim: { color: '#ffcf8a', dir: [0, -1] } });
    g.fillStyle = '#5a4a8a'; rr(g, 690, GY - 142, 330, 56, 22); g.fill();
    fig(g, { x: 960, y: GY - 60, s: 1, facing: -1, outfit: ARJUN, pose: { ...sitBed, eF: [24, -132], hF: [44, -140], eB: [16, -132], hB: [40, -142] }, talk: 0.3 * Math.abs(Math.sin(t * 7)), t, M, expr: 'smile', look: [-0.3, 0.6], rim: { color: '#ffcf8a', dir: [0.8, -0.5] } });
    book(g, 960 - 46, GY - 196, 0.7); });
  label(g, 'DADI WALI KAHANI', E.W / 2, 140, { size: 54, color: GOLD, t, at: wl(info, 'dadi', 0.5) });
} });
// ---------- storybook (Drona) ----------
const INKS = '#3a2414';
export function storyBg(g, t, c) {
  layer(g, c, 0.4, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#f2dfb4', '#e2c08a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, 900, 300, 600, '#fff2c8', 0.4);
    g.fillStyle = 'rgba(120,80,40,.18)'; g.beginPath(); g.moveTo(-E.W, 720); for (let x = -E.W; x < E.W * 2; x += 40) g.lineTo(x, 640 + Math.sin(x * 0.006) * 60); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.fill(); });
  layer(g, c, 0.9, (g) => { g.fillStyle = '#c9a26a'; g.fillRect(-E.W, 860, E.W * 3, E.H); g.fillStyle = 'rgba(90,60,30,.25)'; for (let i = 0; i < 40; i++) g.fillRect(-E.W + i * 97, 870 + (i % 3) * 30, 40, 3);
    seg(g, [[1180, 880], [1170, 300], [1150, 120]], 44, INKS); seg(g, [[1172, 380], [980, 330], [900, 300]], 16, INKS); for (const [x, y, r] of [[1150, 120, 140], [1060, 220, 110], [1260, 230, 120], [960, 300, 70]]) circle(g, x, y, r, alpha('#5a6a2a', 0.85)); });
}
export function woodBird(g, x, y, s, eye = 0) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(0, 0, 40, 24, -0.1, 0, Math.PI * 2); g.fill(); circle(g, -34, -16, 18, '#9a6a3a'); poly(g, [[-50, -18], [-66, -12], [-50, -10]], '#e8a83a'); poly(g, [[34, -4], [70, -24], [64, 10]], '#6a4420'); seg(g, [[-6, 22], [-6, 34]], 3, INKS); seg(g, [[8, 22], [8, 34]], 3, INKS);
  circle(g, -38, -20, 4.5, '#140c08'); if (eye > 0) { glow(g, -38, -20, 40, POWER, 0.8 * eye); ring(g, -38, -20, 10, 2.5, alpha(POWER, eye)); } g.restore(); }
export function storyFrame(g) { g.save(); g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 10; g.strokeRect(24, 24, E.W - 48, E.H - 48); g.lineWidth = 2; g.strokeRect(44, 44, E.W - 88, E.H - 88); g.restore(); g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 300, 900, ['rgba(0,0,0,0)', 'rgba(60,30,10,.45)']); g.fillRect(0, 0, E.W, E.H); }
const drawBow = { ...POSES.stand, eF: [36, -176], hF: [74, -180], eB: [10, -170], hB: [14, -186] };
// j15 — Arjun: "Guru Drona ne Arjun se poochha, kya dikh raha hai?"
registerShot('j15', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.08, -40, 0, 0, 0, 0.3), M = { ...mood('golden'), rim: '#ffe2a0' };
  storyBg(g, t, c);
  layer(g, c, 1, (g) => { fig(g, { x: 250, y: 870, s: 1.3, outfit: DRONA, pose: POSES.explain, talk: 0.4 * Math.abs(Math.sin(t * 6)), t, M, expr: 'neutral', look: [1, -0.2], rim: { color: '#ffe2a0', dir: [-0.7, -0.6] } });
    fig(g, { x: 480, y: 870, s: 1.2, outfit: PUPIL, pose: drawBow, t, M, expr: 'determined', look: [1, -0.6], rim: { color: '#ffe2a0', dir: [-0.7, -0.6] } }); g.save(); g.translate(480 + 74 * 1.2, 870 - 180 * 1.2); g.rotate(-0.3); bowStick(g, 0, 0, 0.9, 0.7, INKS); arrow(g, 22, 0, 0, 90, 0.9); g.restore();
    woodBird(g, 930, 278, 1.1); });
  storyFrame(g);
  label(g, 'KYA DIKH RAHA HAI?', E.W / 2, 140, { size: 54, color: '#5a2a10', t, at: wl(info, 'kya', info.dur * 0.6), shadow: false });
} });
// j16 — Arjun: "Arjun bola, sirf chidiya ki aankh."  lens on the bird's eye, everything else goes dark
registerShot('j16', { draw(g, t, info) {
  const dur = info.dur, k = ease.inOut(prog(t, 0.2, dur * 0.7)), M = mood('golden');
  const c = { z: lerp(1.1, 1.5, k), x: lerp(0, 230, k), y: lerp(0, -200, k) };
  storyBg(g, t, c); layer(g, c, 1, (g) => woodBird(g, 930, 278, 1.1, prog(t, dur * 0.5, dur * 0.8)));
  g.save(); g.fillStyle = alpha('#000', 0.88 * k); g.beginPath(); g.rect(0, 0, E.W, E.H); g.arc(E.W / 2 + 40, E.H / 2 - 30, lerp(700, 170, k), 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
  label(g, 'SIRF CHIDIYA KI AANKH', E.W / 2, 900, { size: 54, color: GOLD, t, at: wl(info, 'sirf', dur * 0.5) });
} });
// j17 — Arjun: "Sab kuch mat dekho, Chhutki."
registerShot('j17', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.3, x: 160, y: 220 }], [info.dur, { z: 2.45, x: 160, y: 225 }, 'sine']]);
  const { GY, M } = home(g, t, c, { night: true });
  layer(g, c, 1, (g) => { fig(g, { x: 740, y: GY - 18, s: 1, outfit: CHHUTKI, pose: POSES.lie, rot: -Math.PI / 2, t, M, expr: 'sleepy', shadow: false, rim: { color: '#ffcf8a', dir: [0, -1] } }); g.fillStyle = '#5a4a8a'; rr(g, 690, GY - 142, 330, 56, 22); g.fill();
    fig(g, { x: 930, y: GY - 60, s: 1, facing: -1, outfit: ARJUN, pose: { ...sitBed, head: [12, -196] }, talk: say(info), t, M, expr: 'smile', look: [-0.5, 0.6], rim: { color: '#ffcf8a', dir: [0.8, -0.5] } }); });
  label(g, 'z', 600, 380 - (t * 20) % 60, { size: 40, color: '#dfe6ff', t, at: 0.3, shadow: false });
} });
// j18 — Arjun: "Bas ek cheez dekho."  her palm and the smiley under the lamp
registerShot('j18', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.1, 0, 0, 0, 0, 0.3);
  blurLayer(g, 12, (g) => home(g, t, { z: 1.8, x: 300, y: 120 }, { night: true }));
  veil(g, '#0c0816', 0.4); glow(g, E.W / 2 + 60, 420, 500, '#ffcf8a', 0.3);
  layer(g, c, 1, (g) => hand(g, E.W / 2, 560, 2.1, { pose: 'open', sleeve: '#f29ac0', rim: '#ffcf8a', smiley: 1, spread: 1, rot: -0.1 }));
  glow(g, E.W / 2, 560, 140, BLUE, 0.2 + 0.1 * Math.sin(t * 3));
  label(g, 'BAS EK CHEEZ', E.W / 2, 140, { size: 60, color: GOLD, t, at: wl(info, 'bas', 0.4) });
} });
