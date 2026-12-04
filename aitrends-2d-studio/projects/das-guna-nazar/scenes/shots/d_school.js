// shots/d_school.js — the last bench: board text as headline, PLUS no glasses, MINUS the teacher's nose.
import { E, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, alpha, shade, seg, circle, ring, rr, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { POSES, posesAt } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cam, push, fig, say, wl, lens, burst, label, tag, blinkAt } from '../lib/kit.js';
import { faceShot } from '../lib/shots.js';
import { classroom, desk } from '../sets/world.js';
import { ARJUN, TEACHER, KIDS, POWER } from '../cast.js';

const sitW = { ...POSES.sit, eF: [22, -118], hF: [44, -122], eB: [12, -116], hB: [36, -124] };     // seated, hands on the desk
const ROWS = [[480, KIDS[0]], [720, KIDS[1]], [960, KIDS[2]]];
function room(g, t, c, o = {}) {
  const { GY, M } = classroom(g, t, c);
  layer(g, c, 1, (g) => {
    fig(g, { x: 230, y: GY, s: 1.1, outfit: TEACHER, pose: posesAt(t, [[0, POSES.explain], [1.6, POSES.point]]), prop: 'pointer', t, M, facing: -1, talk: o.teacherTalk || 0, rim: { dir: [0.7, -0.6] } });
    ROWS.forEach(([x, k], i) => { desk(g, x + 40, GY, 1); fig(g, { x, y: GY - 4, s: 1, outfit: k, pose: sitW, facing: -1, t, M, seed: i + 2, expr: o.squint ? 'confused' : 'neutral', look: [-0.6, -0.2] }); });
    desk(g, 1230, GY, 1); fig(g, { x: 1190, y: GY - 4, s: 1, outfit: ARJUN, pose: o.arjunPose || { ...POSES.sitBack, eF: [8, -140], hF: [-14, -170] }, facing: -1, t, M, expr: o.arjunExpr || 'smirk', look: [-0.8, -0.2], rim: { dir: [0.7, -0.6] } });
  });
  return { GY, M };
}
// d01 — "School. Tum last bench pe ho."
registerShot('d01', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 1.0, x: 0, y: 0 }], [info.dur, { z: 1.35, x: 330, y: 110 }, 'inOut']]);
  room(g, t, c); FX.dust(g, t, { count: 40, color: '#ffe2bd', a: 0.3 });
  label(g, 'LAST BENCH', 1180, 330, { size: 42, color: '#ffd47e', t, at: wl(info, 'last', 1.2) });
} });
// d02 — "Board ki likhaawat tumhare liye newspaper ki headline hai."
registerShot('d02', { draw(g, t, info) {
  const c = { z: 1.5, x: -330, y: -110 }; blurLayer(g, 6, (g) => room(g, t, c)); veil(g, '#120a14', 0.25);
  lens(g, t, { x: E.W / 2, y: E.H / 2, r: 420, at: 0.15 }, (g) => {
    g.fillStyle = '#4a3020'; g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#223a2e'; g.fillRect(E.W / 2 - 520, 150, 1040, 780);
    const k = ease.out(prog(t, 0.3, 1.2)), sz = lerp(30, 104, k);
    ['Photosynthesis', '6CO₂ + 6H₂O', 'Chapter 7'].forEach((s2, i) => text(g, s2, E.W / 2, 400 + i * sz * 1.3, { size: sz, color: 'rgba(240,240,230,.9)', font: FONTS.hand, weight: 400 }));
  });
  label(g, 'HEADLINE', E.W / 2, 110, { size: 50, color: '#ffd47e', t, at: wl(info, 'headline', info.dur * 0.7) });
} });
// d03 — "Plus: chashma kabhi nahi lagega."  smug Arjun, squinting classmates
registerShot('d03', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.0, x: 330, y: 160 }], [info.dur, { z: 2.1, x: 300, y: 160 }, 'sine']]);
  room(g, t, c, { squint: true, arjunPose: { ...POSES.sitBack, eB: [-14, -112], hB: [-2, -128] } });
  tag(g, '+ PLUS', 300, 170, { t, at: wl(info, 'plus', 0.1), size: 48, bg: '#3fb950', color: '#0c1410' });
  label(g, 'NO CHASHMA', 300, 270, { size: 44, color: '#fff6e6', t, at: wl(info, 'chashma', 0.6) });
} });
// d04 — "Minus: teacher ki naak ke baal bhi dikhte hain."  lens on the teacher's nose
registerShot('d04', { draw(g, t, info) {
  faceShot(g, t, info, (g, t, c) => room(g, t, { ...c, x: -400 }), { who: TEACHER, expr: 'neutral', talk: 0.4 + 0.4 * Math.abs(Math.sin(t * 9)), rings: false, side: 1, look: [-0.3, 0], x: E.W / 2 - 120, mood: 'interiorWarm',
    after: (g, x, y, r) => { const tl = wl(info, 'naak', info.dur * 0.4);
      lens(g, t, { x: x + 300, y: y - 40, r: 230, at: tl, color: '#ff6a5a' }, (g) => {
        g.fillStyle = '#16121a'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); const cx = x + 300, cy = y - 40;
        g.fillStyle = '#0a080c'; for (const dx of [-70, 70]) { g.beginPath(); g.ellipse(cx + dx, cy + 40, 52, 34, 0, 0, Math.PI * 2); g.fill(); }
        for (const dx of [-70, 70]) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.3, L = 50 + (i % 3) * 14 + Math.sin(t * 3 + i) * 3; seg(g, [[cx + dx + Math.cos(a) * 18, cy + 50], [cx + dx + Math.cos(a) * 40, cy + 50 - L * 0.9]], 4, '#2e2832'); }
        g.strokeStyle = 'rgba(255,198,138,.35)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy - 40, 160, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); });
    } });
  tag(g, '− MINUS', 300, 150, { t, at: wl(info, 'minus', 0.1), size: 48, bg: '#e04a3a', color: '#fff6e6' });
} });
// d05 — "Roz."  facepalm
registerShot('d05', { draw(g, t, info) {
  const c = cam(t, [[0, { z: 2.2, x: 400, y: 170 }], [info.dur, { z: 2.35, x: 410, y: 170 }, 'sine']]);
  room(g, t, c, { arjunPose: posesAt(t, [[0, POSES.sit], [0.15, { ...POSES.sit, eF: [28, -160], hF: [26, -200], head: [8, -176] }]]), arjunExpr: 'sleepy' });
  label(g, 'ROZ.', 330, 200, { size: 110, color: '#ffd47e', t, at: 0.15 });
} });
