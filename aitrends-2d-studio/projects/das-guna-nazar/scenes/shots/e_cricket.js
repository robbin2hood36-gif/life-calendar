// shots/e_cricket.js — the seam: everyone sees a red blur, Arjun reads the stitching and the swing.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, seg, circle, ring, rr, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { POSES, posesAt, walkPose, blendPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, zoomLines, blinkAt } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { cricket, stumps } from '../sets/world.js';
import { ARJUN, KABIR, BOWLER, POWER } from '../cast.js';

const stance = { ...POSES.ready, eF: [14, -128], hF: [-6, -118], eB: [-4, -130], hB: [-14, -120] };
const swing = { ...POSES.ready, eF: [40, -150], hF: [70, -160], eB: [30, -150], hB: [60, -164], head: [16, -180] };
const release = { ...POSES.stand, eF: [10, -220], hF: [30, -250], eB: [-30, -150], hB: [-50, -130], head: [10, -206] };
function bat(g, p, x, y, s, f = 1, ang) { const h = p.hF; const hx = x + h[0] * s * f, hy = y + h[1] * s, a = ang ?? (f > 0 ? Math.PI * 0.62 : Math.PI * 0.38); seg(g, [[hx, hy], [hx + Math.cos(a) * 34 * s, hy + Math.sin(a) * 34 * s]], 5 * s, '#2a1c14'); seg(g, [[hx + Math.cos(a) * 30 * s, hy + Math.sin(a) * 30 * s], [hx + Math.cos(a) * 110 * s, hy + Math.sin(a) * 110 * s]], 14 * s, '#e0c896'); }
function redBall(g, x, y, r, rot, o = {}) {
  glow(g, x, y, r * 1.8, '#ff3a2a', 0.25 * (o.glow ?? 1)); circle(g, x, y, r, '#b8231a');
  g.fillStyle = radGrad(g, x - r * 0.35, y - r * 0.35, r * 0.1, r, ['rgba(255,170,150,.55)', 'rgba(0,0,0,0)']); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  if (o.seam !== false) { g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip(); g.translate(x, y); g.rotate(rot); const sx = Math.cos(rot * 1.3) * r * 0.25;
    for (const dx of [-0.07, 0.07]) { g.strokeStyle = '#f2e6cc'; g.lineWidth = r * 0.035; g.beginPath(); g.ellipse(sx + dx * r, 0, r * 0.22, r * 1.05, 0, 0, Math.PI * 2); g.stroke(); }
    for (let i = -14; i <= 14; i++) { const yy = i / 14 * r * 0.98, xx = sx + Math.sqrt(Math.max(0, 1 - (yy / r) ** 2)) * r * 0.22; for (const sd of [-1, 1]) seg(g, [[sd * xx - r * 0.05, yy], [sd * xx + r * 0.05, yy - r * 0.03]], r * 0.02, '#fff8ea'); }
    g.restore(); }
  g.fillStyle = radGrad(g, x + r * 0.3, y + r * 0.4, r * 0.2, r * 1.1, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
// e01 — "Cricket ground."
registerShot('e01', { draw(g, t, info) {
  const c = push(t, info.dur, 1.0, 1.06, -60, 40, 0, 0);
  const { GY, M } = cricket(g, t, c);
  layer(g, c, 1, (g) => { stumps(g, 1080, GY + 120, 0.9); fig(g, { x: 1030, y: GY + 120, s: 0.8, outfit: ARJUN, pose: stance, t, M, facing: -1 }); bat(g, stance, 1030, GY + 120, 0.8, -1); stumps(g, 300, GY + 120, 0.9); fig(g, { x: 230, y: GY + 120, s: 0.8, outfit: BOWLER, pose: POSES.stand, t, M }); });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 }); FX.lensStreak(g, E.W * 0.2, E.H * 0.4, E.W * 1.2, '#ffe0b0', 0.16);
} });
// e02 — "Bowler ball chhodta hai."  run-up and release
registerShot('e02', { draw(g, t, info) {
  const dur = info.dur, tr = Math.max(0.6, dur - 0.5), run = clamp(t / tr);
  const c = cam(t, [[0, { z: 1.9, x: -380, y: 220 }], [tr, { z: 2.0, x: -150, y: 220 }], [dur, { z: 2.0, x: -120, y: 215 }]]);
  const { GY, M } = cricket(g, t, c);
  const bx = lerp(-60, 420, ease.inOut(run)), p = t < tr ? walkPose(t * 9.5, { run: true }) : release;
  layer(g, c, 1, (g) => { stumps(g, 470, GY + 120, 0.9); fig(g, { x: bx, y: GY + 120, s: 1, outfit: BOWLER, pose: p, still: t < tr, t, M, expr: 'determined', look: [1, 0] });
    if (t >= tr) { const k = prog(t, tr, tr + 0.3); circle(g, bx + 30 + k * 300, GY + 120 - 250 + k * 80, 7, '#c8231a'); FX.speedLines(g, t, { cx: bx + 30 + k * 300, cy: GY - 130, a: 0.2, count: 20, inner: 60 }); } });
} });
// e03 — "Baaki sab ko ek laal dhabba dikhta hai."  the red blur
registerShot('e03', { draw(g, t, info) {
  const dur = info.dur, c = cam(t, [[0, { z: 2.4, x: 0, y: 230 }], [dur, { z: 2.5, x: 20, y: 230 }]], 1.6);
  blurLayer(g, 2, (g) => cricket(g, t, c));
  g.save(); g.filter = 'none'; const ph = (t * 1.1) % 1, x = lerp(-200, E.W + 200, ph);
  g.fillStyle = linGrad(g, x - 600, 0, x, 0, ['rgba(200,35,26,0)', 'rgba(220,50,40,.9)']); g.beginPath(); g.ellipse(x - 280, E.H / 2 + 30, 320, 22, 0, 0, Math.PI * 2); g.fill(); glow(g, x, E.H / 2 + 30, 80, '#ff3a2a', 0.6); g.restore();
  veil(g, '#7a7a7a', 0.25, 'saturation');
  label(g, 'NORMAL NAZAR', E.W / 2, 180, { size: 50, color: '#d8d2c4', t, at: 0.2 }); label(g, '“laal dhabba”', E.W / 2, 860, { size: 44, color: '#ff8a7a', t, at: wl(info, 'laal', 1) });
} });
// e04 — "Tumhe? Seam. Silaai."  freeze: giant ball, crisp seam
registerShot('e04', { draw(g, t, info) {
  const dur = info.dur, ts = wl(info, 'seam', dur * 0.4), tsl = wl(info, 'silaai', dur * 0.7);
  g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 50, 900, ['#3a1c24', '#0b0910']); g.fillRect(0, 0, E.W, E.H);
  const z = lerp(0.85, 1.05, ease.out(prog(t, 0, dur)));
  redBall(g, E.W / 2, E.H / 2 + 20, 330 * z, t * 0.6);
  burst(g, t, { a: 0.75, inner: 0.52, wash: 0 });
  label(g, 'TUMHE?', 230, 140, { size: 50, color: POWER, t, at: 0.05 });
  if (t > ts) { label(g, 'SEAM', 250, 900, { size: 90, color: '#ffd47e', t, at: ts }); seg(g, [[330, 860], [560, 700]], 4, alpha('#ffd47e', prog(t, ts, ts + 0.3))); }
  if (t > tsl) { label(g, 'SILAAI', 1130, 900, { size: 90, color: '#fff6e6', t, at: tsl }); }
} });
// e05 — "Ball kis taraf ghoomegi..."  top-down pitch: the predicted swing curve, then the ball follows it
registerShot('e05', { draw(g, t, info) {
  const dur = info.dur, c = push(t, dur, 1.0, 1.08, 0, 0, 0, 0, 0.4);
  layer(g, c, 1, (g) => {
    g.fillStyle = linGrad(g, 0, 0, E.W, 0, ['#2e5a2a', '#3e7a36', '#2e5a2a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    g.fillStyle = '#c9a87a'; g.fillRect(140, 380, 1100, 320); g.strokeStyle = '#f2efe8'; g.lineWidth = 6; for (const x of [260, 1120]) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 720); g.stroke(); }
    for (const x of [200, 1180]) for (const dy of [-18, 0, 18]) circle(g, x, 540 + dy, 7, '#e8dcc0');
    const curve = (u) => [lerp(210, 1170, u), 540 - Math.sin(u * Math.PI * 0.9) * 120 * u + u * u * 90];
    const kp = ease.out(prog(t, 0.2, 1.2)); g.save(); g.setLineDash([22, 14]); g.beginPath(); for (let i = 0; i <= 60 * kp; i++) { const [x, y] = curve(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = alpha(POWER, 0.9); g.lineWidth = 7; g.shadowColor = POWER; g.shadowBlur = 20; g.stroke(); g.restore();
    const kb = prog(t, 1.3, Math.max(1.6, dur - 0.2)); if (kb > 0) { const [x, y] = curve(kb); for (let i = 1; i < 6; i++) { const [px, py] = curve(Math.max(0, kb - i * 0.025)); circle(g, px, py, 14, alpha('#c8231a', 0.4 - i * 0.07)); } redBall(g, x, y, 18, t * 8, { seam: false, glow: 0.6 }); }
  });
  label(g, 'PREDICTION', 1050, 200, { size: 44, color: POWER, t, at: 0.4 });
} });
// e06 — "...tum pehle hi jaante ho."  swing, CRACK, the ball flies
registerShot('e06', { draw(g, t, info) {
  const dur = info.dur, th = Math.min(0.55, dur * 0.35), hit = t > th;
  const c = cam(t, [[0, { z: 2.3, x: 330, y: 220 }], [th, { z: 2.4, x: 330, y: 220 }], [th + 0.15, { z: 2.0, x: 250, y: 160 }, 'out'], [dur, { z: 1.9, x: 230, y: 140 }]], hit ? 1.4 : 0.6);
  const { GY, M } = cricket(g, t, c), p = posesAt(t, [[0, stance], [th - 0.15, swing]], 0.15);
  layer(g, c, 1, (g) => { stumps(g, 1090, GY + 120, 0.9); fig(g, { x: 1030, y: GY + 120, s: 1, outfit: ARJUN, pose: p, still: true, t, M, facing: -1, expr: hit ? 'smirk' : 'determined', look: [-1, -0.2] }); bat(g, p, 1030, GY + 120, 1, -1, hit ? Math.PI * 1.25 : Math.PI * 0.4);
    if (!hit) { const k = t / th; circle(g, lerp(500, 980, k), GY + 120 - 120 + Math.sin(k * 3) * 10, 8, '#c8231a'); }
    else { const k = (t - th) * 1.6; const bx = 950 - k * 700, by = GY - 20 - k * 900 + k * k * 200; redBall(g, bx, by, 9, t * 10, { seam: false }); FX.speedLines(g, t, { cx: bx, cy: by, a: 0.25 * (1 - prog(t, th, th + 0.8)), count: 20, inner: 40 }); } });
  if (hit) { const [sx, sy] = shake(t, 10 * (1 - prog(t, th, th + 0.4)), 30); g.save(); g.translate(sx, sy); burst(g, t, { cx: 600, cy: 420, a: 0.5 * (1 - prog(t, th, th + 0.5)), inner: 0.3, wash: 0.2 }); label(g, 'CRACK!', 480, 260, { size: 110, color: '#ffd47e', t, at: th, out: th + 0.9 }); g.restore(); }
} });
// e07 — "Tumhara dost Kabir sar pakad leta hai."
registerShot('e07', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.2, x: -30, y: 220 }], [info.dur, { z: 2.35, x: -20, y: 220 }, 'sine']]);
  const { GY, M } = cricket(g, t, c);
  layer(g, c, 1, (g) => fig(g, { x: 660, y: GY + 120, s: 1, outfit: KABIR, pose: posesAt(t, [[0, POSES.stand], [0.35, POSES.handsOnHead]]), t, M, expr: 'shocked', look: [0.4, -0.6], rim: { dir: [0.7, -0.6] } }));
  tag(g, 'KABIR', 430, 300, { t, at: wl(info, 'kabir', 0.4), size: 42, bg: '#f2c21a' });
  if (t > 0.4) FX.rings(g, 690 + 0, 540 - 70, t, { count: 2, r0: 80, r1: 150, color: '#fff3e0', a: 0.25 });
} });
// e08 — Kabir: "Bhai. Tu insaan hai ya CCTV camera?"  + REC badge
registerShot('e08', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => cricket(g, t, c), { who: KABIR, expr: 'shocked', side: 1, look: [-0.3, 0], tilt: -0.06, mood: 'golden', x: E.W / 2 + 60 });
  const tc = wl(info, 'cctv', info.dur * 0.6);
  if (t > tc) { const a = prog(t, tc, tc + 0.2); g.save(); g.globalAlpha *= a; rr(g, 70, 70, 190, 64, 12); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); if (Math.floor(t * 2) % 2 === 0) circle(g, 110, 102, 14, '#ff3a2a'); text(g, 'REC', 180, 104, { size: 36, color: '#fff6e6', font: FONTS.ui, weight: 900 });
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; for (const [x, y, dx, dy] of [[50, 50, 1, 1], [E.W - 50, 50, -1, 1], [50, E.H - 50, 1, -1], [E.W - 50, E.H - 50, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 70); g.lineTo(x, y); g.lineTo(x + dx * 70, y); g.stroke(); } g.restore(); }
} });
