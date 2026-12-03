// scenes/lib/toon.js — hand-drawn storybook rig for "Roz Show Up Karo".
// Flat fills, soft wobbly dark-brown outlines that "boil" at 8 fps, rosy cheeks, dot eyes,
// a scribble Doubt monster with glowing eyes, handwritten text and a paper-grain overlay.
import { E, rng, noise, clamp, lerp, ease, prog, alpha, shade, mix, FONTS } from '/engine/core.js';
import { HERO, FRIEND, DOUBT, PAL } from '../cast.js';

export const LINE = '#3b2a24';
export const boil = (t) => Math.floor(t * 8);                  // hand-drawn line boil (8 drawings per second)

// ---------- wobbly shapes ----------
function wobble(pts, amp, seed) {
  return pts.map(([x, y], i) => [x + noise(i * 1.7 + seed * 3.1, 1) * amp, y + noise(i * 1.3 + seed * 2.3, 2) * amp]);
}
function smoothPath(g, pts, closed) {
  const n = pts.length; g.beginPath();
  if (!closed) { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } g.lineTo(pts[n - 1][0], pts[n - 1][1]); return; }
  const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2]; g.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.closePath();
}
// shape(g, pts, {fill, line, lw, closed, amp, seed, t})
export function shape(g, pts, o = {}) {
  const { fill = null, line = LINE, lw = 4, closed = true, amp = 1.6, seed = 1, t = 0 } = o;
  const p = amp ? wobble(pts, amp, seed + boil(t) * 0.37) : pts; smoothPath(g, p, closed);
  if (fill && closed) { g.fillStyle = fill; g.fill(); }
  if (line && lw > 0) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
export const ellPts = (x, y, rx, ry, n = 22, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const c = Math.cos(a) * rx, s = Math.sin(a) * ry; return [x + c * Math.cos(rot) - s * Math.sin(rot), y + c * Math.sin(rot) + s * Math.cos(rot)]; });
export function ell(g, x, y, rx, ry, fill, o = {}) { shape(g, ellPts(x, y, rx, ry, o.n || 22, o.rot || 0), { fill, ...o }); }
export function box(g, x, y, w, h, fill, o = {}) {
  const r = Math.min(o.r ?? 10, w / 2, h / 2), pts = []; const k = 4;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  shape(g, pts, { fill, ...o });
}
// tube limb: outline stroke then fill stroke along a wobbly polyline
export function tube(g, pts, w, fill, o = {}) {
  const { line = LINE, lw = 4, t = 0, seed = 1, amp = 1.2 } = o; const p = wobble(pts, amp, seed + boil(t) * 0.41);
  g.lineCap = 'round'; g.lineJoin = 'round';
  smoothPath(g, p, false); g.strokeStyle = line; g.lineWidth = w + lw * 2; g.stroke();
  smoothPath(g, p, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
}
export function stroke(g, pts, col = LINE, w = 4, o = {}) { const p = wobble(pts, o.amp ?? 1.2, (o.seed || 1) + boil(o.t || 0) * 0.5); smoothPath(g, p, false); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }

// ---------- face ----------
// expr: neutral smile big determined sleepy sad worried tired surprised smirk cry
export function face(g, x, y, r, o = {}) {
  const { expr = 'neutral', blink = false, talk = 0, look = [0, 0], t = 0, who = HERO, cheeks = true } = o; const k = r / 70;
  const ex = 26 * k, ey = 4 * k, lx = look[0] * 6 * k, ly = look[1] * 5 * k; const ink = who.eye || LINE;
  if (cheeks) { g.save(); g.globalAlpha *= expr === 'tired' ? 0.25 : 0.55; ell(g, x - 40 * k, y + 22 * k, 13 * k, 8 * k, who.cheek, { line: null, amp: 0.5, t }); ell(g, x + 40 * k, y + 22 * k, 13 * k, 8 * k, who.cheek, { line: null, amp: 0.5, t }); g.restore(); }
  const closed = blink || expr === 'sleepy' || expr === 'happyClosed';
  // brows
  const bw = 4.5 * k; const brow = (sx, tilt, dy = 0) => stroke(g, [[x + sx * ex - 11 * k, y - 26 * k + dy - tilt * sx * 5 * k], [x + sx * ex + 11 * k, y - 26 * k + dy + tilt * sx * 5 * k]].map(([a, b]) => [a, b]), who.brow || LINE, bw, { t, amp: 0.4 });
  const T = { determined: 1, angry: 1.4, sad: -1, worried: -1.1, tired: -0.6, cry: -1.2 }[expr] ?? 0; brow(-1, T * (1), expr === 'surprised' ? -8 * k : 0); brow(1, T * (1), expr === 'surprised' ? -8 * k : 0);
  // eyes
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex + lx, cy = y + ey + ly;
    if (closed) stroke(g, [[cx - 9 * k, cy], [cx, cy + (expr === 'sleepy' ? 2 : 4) * k], [cx + 9 * k, cy]], ink, 4 * k, { t, amp: 0.3 });
    else if (expr === 'big' || expr === 'happy') stroke(g, [[cx - 9 * k, cy + 3 * k], [cx, cy - 6 * k], [cx + 9 * k, cy + 3 * k]], ink, 4.5 * k, { t, amp: 0.3 });
    else if (expr === 'tired') { ell(g, cx, cy + 2 * k, 7 * k, 5 * k, ink, { line: null, amp: 0.3, t }); stroke(g, [[cx - 10 * k, cy - 4 * k], [cx + 10 * k, cy - 2 * k]], who.skinShade || LINE, 3 * k, { t, amp: 0.3 }); }
    else { const er = (expr === 'surprised' ? 10 : 7.5) * k; ell(g, cx, cy, er * 0.85, er, ink, { line: null, amp: 0.4, t }); ell(g, cx + 2.5 * k, cy - 3 * k, 2.4 * k, 2.4 * k, '#fff', { line: null, amp: 0, n: 8 }); }
  }
  if (expr === 'cry' || expr === 'sad') { g.save(); g.globalAlpha *= expr === 'cry' ? 0.9 : 0.0; ell(g, x - ex, y + 22 * k, 4 * k, 7 * k, '#9fd4ff', { line: null, t }); g.restore(); }
  // mouth
  const my = y + 34 * k;
  if (talk > 0.05) { ell(g, x, my, 9 * k, (4 + 10 * talk) * k, '#5a2a26', { lw: 3 * k, t, amp: 0.4 }); return; }
  const M = {
    neutral: () => stroke(g, [[x - 8 * k, my], [x + 8 * k, my]], LINE, 4 * k, { t, amp: 0.4 }),
    smile: () => stroke(g, [[x - 13 * k, my - 3 * k], [x, my + 6 * k], [x + 13 * k, my - 3 * k]], LINE, 4 * k, { t, amp: 0.4 }),
    smirk: () => stroke(g, [[x - 10 * k, my + 2 * k], [x + 4 * k, my + 3 * k], [x + 13 * k, my - 4 * k]], LINE, 4 * k, { t, amp: 0.4 }),
    big: () => shape(g, [[x - 17 * k, my - 5 * k], [x + 17 * k, my - 5 * k], [x + 9 * k, my + 12 * k], [x - 9 * k, my + 12 * k]], { fill: '#5a2a26', lw: 3.5 * k, t, amp: 0.6 }),
    determined: () => stroke(g, [[x - 11 * k, my + 2 * k], [x + 11 * k, my - 1 * k]], LINE, 4.5 * k, { t, amp: 0.4 }),
    sleepy: () => ell(g, x, my + 2 * k, 6 * k, 4 * k, '#5a2a26', { lw: 3 * k, t, amp: 0.3 }),
    sad: () => stroke(g, [[x - 11 * k, my + 5 * k], [x, my - 2 * k], [x + 11 * k, my + 5 * k]], LINE, 4 * k, { t, amp: 0.4 }),
    worried: () => stroke(g, [[x - 10 * k, my + 3 * k], [x - 3 * k, my - 1 * k], [x + 3 * k, my + 3 * k], [x + 10 * k, my - 1 * k]], LINE, 3.5 * k, { t, amp: 0.4 }),
    tired: () => stroke(g, [[x - 9 * k, my + 3 * k], [x + 9 * k, my + 2 * k]], LINE, 3.5 * k, { t, amp: 0.4 }),
    surprised: () => ell(g, x, my + 2 * k, 7 * k, 9 * k, '#5a2a26', { lw: 3 * k, t, amp: 0.3 }),
    cry: () => stroke(g, [[x - 12 * k, my + 6 * k], [x, my - 2 * k], [x + 12 * k, my + 6 * k]], LINE, 4 * k, { t, amp: 0.4 }),
  };
  (M[expr] || M[{ big: 'big', happy: 'big', happyClosed: 'smile', angry: 'determined' }[expr]] || M.neutral)();
}

// ---------- head (front 3/4) ----------
export function head(g, x, y, r, o = {}) {
  const { who = HERO, t = 0, tilt = 0, sweat = 0 } = o; const k = r / 70;
  g.save(); g.translate(x, y); g.rotate(tilt);
  // ears
  ell(g, -r * 0.98, 6 * k, 13 * k, 17 * k, who.skin, { t, seed: 3, lw: 4 * k });
  ell(g, r * 0.98, 6 * k, 13 * k, 17 * k, who.skin, { t, seed: 4, lw: 4 * k });
  // face (slightly wider jaw)
  shape(g, [[-r, -10 * k], [-r * 0.92, -r * 0.62], [-r * 0.55, -r * 0.95], [0, -r * 1.02], [r * 0.55, -r * 0.95], [r * 0.92, -r * 0.62], [r, -10 * k], [r * 0.9, r * 0.5], [r * 0.5, r * 0.88], [0, r * 0.98], [-r * 0.5, r * 0.88], [-r * 0.9, r * 0.5]], { fill: who.skin, t, seed: 5, lw: 4.5 * k, amp: 1.2 * k });
  // hair (messy cap + fringe spikes)
  if (who.hairStyle === 'cap') {
    shape(g, [[-r * 1.02, -r * 0.18], [-r * 0.98, -r * 0.7], [-r * 0.5, -r * 1.08], [r * 0.2, -r * 1.12], [r * 0.85, -r * 0.82], [r * 1.02, -r * 0.3], [r * 0.4, -r * 0.48], [-r * 0.3, -r * 0.5]], { fill: who.hat, t, seed: 6, lw: 4.5 * k });
    shape(g, [[r * 0.3, -r * 0.42], [r * 1.35, -r * 0.42], [r * 1.3, -r * 0.3], [r * 0.3, -r * 0.3]], { fill: shade(who.hat, -0.25), t, seed: 7, lw: 4 * k });
    shape(g, [[-r * 1.0, -r * 0.2], [-r * 0.95, r * 0.15], [-r * 0.85, -r * 0.25]], { fill: who.hair, t, seed: 8, lw: 3 * k });
  } else {
    const hp = [[-r * 1.04, r * 0.05], [-r * 1.08, -r * 0.5], [-r * 0.8, -r * 0.98], [-r * 0.3, -r * 1.18], [r * 0.3, -r * 1.2], [r * 0.85, -r * 0.98], [r * 1.1, -r * 0.5], [r * 1.04, r * 0.05], [r * 0.9, -r * 0.3],
      [r * 0.62, -r * 0.42], [r * 0.5, -r * 0.3], [r * 0.3, -r * 0.48], [r * 0.08, -r * 0.34], [-r * 0.12, -r * 0.52], [-r * 0.35, -r * 0.32], [-r * 0.55, -r * 0.5], [-r * 0.75, -r * 0.3], [-r * 0.9, -r * 0.35]];
    shape(g, hp, { fill: who.hair, t, seed: 9, lw: 4.5 * k, amp: 1.4 * k });
  }
  if (o.back) { ell(g, 0, -r * 0.08, r * 1.06, r * 1.04, who.hair, { t, seed: 15, lw: 4.5 * k }); g.restore(); return; }
  face(g, 0, 0, r, { ...o, who });
  if (sweat > 0) { g.save(); g.globalAlpha *= sweat; ell(g, r * 0.86, -r * 0.3, 7 * k, 11 * k, '#bfe6ff', { lw: 3 * k, t }); ell(g, -r * 0.8, -r * 0.1, 5 * k, 8 * k, '#bfe6ff', { lw: 3 * k, t, seed: 2 }); g.restore(); }
  g.restore();
}

// ---------- full figure, front view ----------
// person(g, {x, y (feet), s, who, expr, arms:{l:[a1,a2], r:[a1,a2]}, legs:'stand'|'sit'|'none', t, blink, talk, look, lean, bob, prop})
// arm angles in radians: a1 = shoulder (0 = straight down, + = outward/up), a2 = elbow bend (+ = forearm swings inward/up)
export const ARMS = {
  down: { l: [0.18, 0.1], r: [0.18, 0.1] }, hips: { l: [0.75, 1.9], r: [0.75, 1.9] }, thumbs: { l: [0.18, 0.1], r: [0.5, 2.5] },
  cheer: { l: [2.5, 0.3], r: [2.5, 0.3] }, wave: { l: [0.18, 0.1], r: [2.2, -0.6] }, front: { l: [0.35, 1.5], r: [0.35, 1.5] },
  phone: { l: [0.3, 1.7], r: [0.3, 1.9] }, shrug: { l: [0.9, -1.6], r: [0.9, -1.6] }, hug: { l: [0.2, 1.9], r: [0.2, 1.9] },
  point: { l: [0.18, 0.1], r: [1.45, 0.05] }, ten: { l: [2.0, -0.3], r: [2.0, -0.3] }, write: { l: [0.45, 1.6], r: [0.4, 1.3] },
};
export function person(g, o) {
  const { x, y, s = 1, who = HERO, t = 0, legs = 'stand', arms = ARMS.down, lean = 0, bob = true, prop = null, hood = true } = o;
  const by = bob ? Math.sin(t * 2.1 + (o.seed || 0)) * 3 : 0; // breathing
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(lean);
  const lw = 4.5;
  // legs + shoes
  if (legs === 'stand') {
    for (const sx of [-1, 1]) { tube(g, [[sx * 32, -150], [sx * 34, -80], [sx * 36, -22]], 46, who.legs, { t, seed: 10 + sx }); ell(g, sx * 44, -12, 34, 16, who.shoes, { t, seed: 12 + sx, lw }); stroke(g, [[sx * 30, -14], [sx * 58, -14]], who.shoeAccent, 4, { t }); }
  } else if (legs === 'sit') {
    for (const sx of [-1, 1]) { tube(g, [[sx * 32, -150], [sx * 40, -120], [sx * 44, -60], [sx * 46, -20]], 46, who.legs, { t, seed: 10 + sx }); ell(g, sx * 54, -12, 34, 16, who.shoes, { t, seed: 12 + sx, lw }); }
  }
  // arms behind torso? no: draw torso first, arms after
  const sh = -312 + by;
  // arms
  const armPts = (sx, [a1, a2]) => { const ox = sx * 76, oy = sh + 24; const L1 = 92, L2 = 86; const e = [ox + Math.sin(a1) * L1 * sx, oy + Math.cos(a1) * L1]; const a = a1 + a2; const h = [e[0] + Math.sin(a) * L2 * sx, e[1] + Math.cos(a) * L2]; return [[ox, oy], e, h]; };
  const L = armPts(-1, arms.l), R = armPts(1, arms.r);
  const drawArms = () => { for (const [sx, P] of [[-1, L], [1, R]]) { tube(g, P, 40, who.topColor, { t, seed: 20 + sx }); ell(g, P[2][0], P[2][1], 19, 19, who.skin, { t, seed: 22 + sx, lw }); } };
  if (o.back) drawArms();
  const torso = [[-78, sh + 8], [-88, -200], [-92, -150], [-70, -140], [0, -136], [70, -140], [92, -150], [88, -200], [78, sh + 8], [40, sh - 4], [0, sh - 2], [-40, sh - 4]];
  if (who.top === 'hoodie' && hood) shape(g, [[-70, sh - 4], [-60, sh - 40], [0, sh - 50], [60, sh - 40], [70, sh - 4]], { fill: who.topShade, t, seed: 13, lw });
  shape(g, torso, { fill: who.topColor, t, seed: 14, lw });
  if (who.top === 'hoodie' && !o.back) { stroke(g, [[-50, -175], [50, -175]], who.topShade, 4, { t }); stroke(g, [[-14, sh + 6], [-16, sh + 60]], LINE, 3, { t }); stroke(g, [[14, sh + 6], [16, sh + 60]], LINE, 3, { t }); ell(g, -16, sh + 64, 4, 4, who.shoes, { lw: 2, t }); ell(g, 16, sh + 64, 4, 4, who.shoes, { lw: 2, t }); }
  if (who.top === 'tee') { stroke(g, [[-24, sh + 4], [0, sh + 24], [24, sh + 4]], LINE, 4, { t }); }
  if (!o.back) drawArms();
  if (o.thumb) { const h = R[2]; tube(g, [[h[0] - 2, h[1] - 8], [h[0] - 2, h[1] - 34]], 13, who.skin, { t }); }
  if (prop) prop(g, L[2], R[2]);
  // neck + head
  shape(g, [[-18, sh - 10], [-16, sh - 34], [16, sh - 34], [18, sh - 10]], { fill: who.skinShade, t, seed: 30, lw: 3 });
  head(g, 0, sh - 100, 70, { ...o, who, t });
  g.restore();
  return { hands: [L[2], R[2]].map(([hx, hy]) => [x + hx * s, y + hy * s]), head: [x, y + (sh - 100) * s, 70 * s] };
}
// head + shoulders only (close-ups): cx, cy = head centre, r = head radius
export function bust(g, cx, cy, r, o = {}) {
  const s = r / 70; return person(g, { ...o, x: cx, y: cy + (312 + 100) * s - (o.bobFix || 0), s, legs: 'none' });
}

// ---------- side view (push-ups, walking) ----------
export function pushup(g, x, y, s, k, o = {}) {   // k: 0 = arms straight (up), 1 = chest down; facing right
  const { who = HERO, t = 0, expr = 'determined', sweat = 0 } = o; g.save(); g.translate(x, y); g.scale(s, s);
  const sh = lerp(-130, -62, k), hip = lerp(-92, -56, k), hx = 210;
  tube(g, [[-170, -18], [-40, hip], [hx * 0.55, sh + 6]], 52, who.legs, { t, seed: 40 });          // legs
  ell(g, -182, -16, 26, 14, who.shoes, { t, lw: 4 });
  shape(g, [[-60, hip - 34], [hx * 0.6, sh - 36], [hx * 0.72, sh + 26], [-56, hip + 26]], { fill: who.topColor, t, seed: 41, lw: 4.5 });   // torso
  const elbow = [hx * 0.62 + lerp(0, -40, k), lerp(sh + 70, -30, k)];
  tube(g, [[hx * 0.6, sh + 10], elbow, [hx * 0.62, -10]], 36, who.topColor, { t, seed: 42 }); ell(g, hx * 0.64, -10, 18, 12, who.skin, { t, lw: 4 });
  // head in profile
  const hcx = hx * 0.92, hcy = sh - 18; ell(g, hcx, hcy, 58, 56, who.skin, { t, lw: 4.5, seed: 43 });
  shape(g, [[hcx - 60, hcy + 8], [hcx - 56, hcy - 40], [hcx - 10, hcy - 64], [hcx + 40, hcy - 52], [hcx + 50, hcy - 30], [hcx + 10, hcy - 32], [hcx - 20, hcy - 20], [hcx - 34, hcy + 4]], { fill: who.hair, t, seed: 44, lw: 4.5 });
  ell(g, hcx + 26, hcy - 4, 5.5, 7, LINE, { line: null, t }); stroke(g, [[hcx + 16, hcy - 22], [hcx + 36, hcy - 18]], LINE, 4, { t });
  stroke(g, expr === 'big' ? [[hcx + 20, hcy + 24], [hcx + 34, hcy + 28], [hcx + 44, hcy + 20]] : [[hcx + 22, hcy + 26], [hcx + 42, hcy + 24]], LINE, 4, { t });
  g.save(); g.globalAlpha *= 0.5; ell(g, hcx + 14, hcy + 12, 10, 6, who.cheek, { line: null, t }); g.restore();
  if (sweat) { g.save(); g.globalAlpha *= sweat; ell(g, hcx - 20, hcy - 40, 6, 9, '#bfe6ff', { lw: 3, t }); ell(g, hcx + 50, hcy - 10, 5, 8, '#bfe6ff', { lw: 3, t, seed: 3 }); g.restore(); }
  g.restore();
}

// ---------- the Doubt: a scribble shadow with glowing eyes ----------
// doubt(g, x, y (bottom centre), R, t, {eyes:1, blink, lookX, mood:'sly'|'smug'|'confused'|'squeak', reach:[tx,ty], wisps})
export function doubt(g, x, y, R, t, o = {}) {
  const { eyes = 1, alpha: A = 1, look = [0, 0], moodE = 'sly', reach = null, seed = 7, density = 1 } = o;
  g.save(); g.globalAlpha *= A;
  const cy = y - R * 0.8, b = boil(t);
  // soft dark body
  g.save(); g.globalAlpha *= 0.7; ell(g, x, cy + R * 0.12, R * 0.98, R * 0.84, DOUBT.ink, { line: null, amp: R * 0.03, t, seed }); g.restore();
  // scribble strokes (re-drawn every boil frame)
  const N = Math.round((14 + R / 12) * density); const r = rng(seed * 101 + b * 7);
  g.strokeStyle = DOUBT.ink; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < N; i++) {
    g.lineWidth = Math.max(1.5, R * (0.012 + r() * 0.018)); g.beginPath();
    let a = r() * Math.PI * 2, rad = R * (0.3 + r() * 0.75); let px = x + Math.cos(a) * rad, py = cy + Math.sin(a) * rad * 0.86 + R * 0.1; g.moveTo(px, py);
    const loops = 5 + Math.floor(r() * 6);
    for (let j = 0; j < loops; j++) { a += (r() - 0.3) * 1.6; rad = clamp(rad + (r() - 0.5) * R * 0.35, R * 0.2, R * 1.08); const nx = x + Math.cos(a) * rad, ny = cy + Math.sin(a) * rad * 0.86 + R * 0.1; g.quadraticCurveTo((px + nx) / 2 + (r() - 0.5) * R * 0.5, (py + ny) / 2 + (r() - 0.5) * R * 0.5, nx, ny); px = nx; py = ny; }
    g.stroke();
  }
  // hairy fringe
  const rf = rng(seed * 33 + b); g.lineWidth = Math.max(1.5, R * 0.012);
  for (let i = 0; i < 40 * density; i++) { const a = rf() * Math.PI * 2; const r0 = R * 0.85; const sx = x + Math.cos(a) * r0, sy = cy + Math.sin(a) * r0 * 0.86 + R * 0.1; if (sy > y) continue; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * R * (0.08 + rf() * 0.16), sy + Math.sin(a) * R * (0.08 + rf() * 0.16)); g.stroke(); }
  // reaching tendril
  if (reach) { g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(x + Math.sign(reach[0] - x) * R * 0.6, cy); g.quadraticCurveTo((x + reach[0]) / 2, cy - R * 0.4 + Math.sin(t * 3) * 10, reach[0], reach[1]); g.stroke();
    const rr2 = rng(seed + b * 3); for (let i = 0; i < 5; i++) { g.lineWidth = R * 0.02; g.beginPath(); g.moveTo(reach[0], reach[1]); g.lineTo(reach[0] + (rr2() - 0.5) * R * 0.3, reach[1] + (rr2() - 0.5) * R * 0.3); g.stroke(); } }
  // eyes
  if (eyes > 0) {
    const blink = o.blink ?? ((t % 3.4) > 3.28);
    const ex = R * 0.26, ey = cy - R * 0.12, er = R * 0.11 * (moodE === 'squeak' ? 1.35 : 1), ox = look[0] * R * 0.06, oy = look[1] * R * 0.05;
    for (const sx of [-1, 1]) {
      const cx = x + sx * ex + ox, yy = ey + oy;
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, yy, 0, cx, yy, er * 3.2); gr.addColorStop(0, alpha(DOUBT.eye, 0.55 * eyes)); gr.addColorStop(1, alpha(DOUBT.eye, 0)); g.fillStyle = gr; g.beginPath(); g.arc(cx, yy, er * 3.2, 0, 7); g.fill(); g.restore();
      const hh = blink ? er * 0.12 : er * (moodE === 'sly' ? 0.62 : moodE === 'smug' ? 0.45 : 1);
      g.fillStyle = alpha(DOUBT.eye, eyes); g.beginPath(); g.ellipse(cx, yy, er * 0.9, Math.max(1, hh), sx * (moodE === 'sly' || moodE === 'smug' ? -0.25 : 0), 0, 7); g.fill();
      if (!blink && moodE !== 'smug') { g.fillStyle = alpha('#2a1a00', eyes * 0.8); g.beginPath(); g.arc(cx + ox * 0.5, yy + 1, er * 0.28, 0, 7); g.fill(); }
    }
    if (moodE === 'confused') { g.fillStyle = alpha(DOUBT.eye, eyes * 0.9); g.font = `700 ${R * 0.35}px "${FONTS.hand}"`; g.textAlign = 'center'; g.fillText('?', x + R * 0.55, cy - R * 0.6); }
  }
  g.restore();
}

// ---------- text ----------
export function hand(g, str, x, y, o = {}) {
  const { size = 60, color = LINE, weight = 700, align = 'center', rot = 0, a = 1, stroke: sw = 0, strokeColor = '#fff', t = 0, jitter = 0, glowC = null } = o;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.font = `${weight} ${size}px "${FONTS.hand}"`; g.textAlign = align; g.textBaseline = 'middle';
  if (jitter) { // letter-by-letter jitter (scribbly, boils)
    const w = g.measureText(str).width; let cx = align === 'center' ? -w / 2 : align === 'right' ? -w : 0; const r = rng(boil(t) * 13 + str.length); g.textAlign = 'left';
    for (const ch of str) { const cw = g.measureText(ch).width; g.save(); g.translate(cx + (r() - 0.5) * jitter, (r() - 0.5) * jitter); g.rotate((r() - 0.5) * jitter * 0.02);
      if (glowC) { g.shadowColor = glowC; g.shadowBlur = size * 0.4; } if (sw) { g.lineWidth = sw; g.strokeStyle = strokeColor; g.lineJoin = 'round'; g.strokeText(ch, 0, 0); } g.fillStyle = color; g.fillText(ch, 0, 0); g.restore(); cx += cw; }
  } else { if (glowC) { g.shadowColor = glowC; g.shadowBlur = size * 0.4; } if (sw) { g.lineWidth = sw; g.strokeStyle = strokeColor; g.lineJoin = 'round'; g.strokeText(str, 0, 0); } g.fillStyle = color; g.fillText(str, 0, 0); }
  g.restore();
}
// top label like the reference ("15 HOURS LEFT"): big orange number + caps word, pops in
export function dayLabel(g, t, n, word = 'DAY', o = {}) {
  const k = ease.outBack(prog(t, o.at ?? 0.15, (o.at ?? 0.15) + 0.4)); if (k <= 0) return; const y = o.y ?? 92, a = clamp(1 - prog(t, (o.dur ?? 99) - 0.3, o.dur ?? 99));
  g.save(); g.translate(E.W / 2, y); g.scale(k, k); g.globalAlpha *= a;
  const col = o.color || '#f28a3a'; hand(g, `${word} ${n}`, 0, 0, { size: o.size || 92, color: col, stroke: 10, strokeColor: alpha('#2a1d18', 0.25), glowC: alpha(col, 0.4) });
  g.restore();
}
// sticky note
export function sticky(g, x, y, w, str, o = {}) {
  const { t = 0, rot = 0, color = PAL.sticky, size = w * 0.2, a = 1, ink = LINE } = o; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  box(g, -w / 2 + 6, -w / 2 + 8, w, w, 'rgba(0,0,0,.18)', { line: null, r: 4, t }); box(g, -w / 2, -w / 2, w, w, color, { lw: 3, r: 4, t, seed: 61 });
  str.split('\n').forEach((ln, i, arr) => hand(g, ln, 0, (i - (arr.length - 1) / 2) * size * 1.1, { size, color: ink }));
  g.restore();
}

// ---------- paper grain overlay (the reference's textured look) ----------
let _paper = null;
export function paper(g, a = 0.13) {
  if (!_paper) { const W = 640, H = 360; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const id = x.createImageData(W, H); const r = rng(77);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 90; id.data[i] = v; id.data[i + 1] = v * 0.97; id.data[i + 2] = v * 0.92; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); x.globalAlpha = 0.25; for (let i = 0; i < 900; i++) { x.strokeStyle = r() < 0.5 ? '#000' : '#fff'; x.lineWidth = 0.6; x.beginPath(); const px = r() * W, py = r() * H; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 18, py + (r() - 0.5) * 3); x.stroke(); }
    _paper = c; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.imageSmoothingEnabled = true; g.drawImage(_paper, 0, 0, g.canvas.width, g.canvas.height); g.restore();
}
// camera helper: slow push / drift  cam(t, dur, {z0, z1, x0, x1, y0, y1})
export function cam(t, dur, o = {}) { const k = ease.inOut(clamp(t / dur)); return { z: lerp(o.z0 ?? 1, o.z1 ?? 1.05, k), x: lerp(o.x0 ?? 0, o.x1 ?? 0, k), y: lerp(o.y0 ?? 0, o.y1 ?? 0, k), r: o.r || 0 }; }
export const blinkAt = (t, per = 3.1, off = 0) => ((t + off) % per) > per - 0.12;
