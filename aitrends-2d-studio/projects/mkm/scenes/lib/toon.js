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
  if (cheeks) { g.save(); g.globalAlpha *= expr === 'tired' ? 0.15 : 0.3; ell(g, x - 40 * k, y + 22 * k, 13 * k, 8 * k, who.cheek, { line: null, amp: 0.5, t }); ell(g, x + 40 * k, y + 22 * k, 13 * k, 8 * k, who.cheek, { line: null, amp: 0.5, t }); g.restore(); }
  const closed = blink || expr === 'sleepy' || expr === 'happyClosed';
  // brows
  const bw = 6 * k; const brow = (sx, tilt, dy = 0) => stroke(g, [[x + sx * ex - 11 * k, y - 26 * k + dy - tilt * sx * 5 * k], [x + sx * ex + 11 * k, y - 26 * k + dy + tilt * sx * 5 * k]].map(([a, b]) => [a, b]), who.brow || LINE, bw, { t, amp: 0.4 });
  const T = { determined: 1, angry: 1.4, grit: 1.5, confident: 0.7, sad: -1, worried: -1.1, tired: -0.6, cry: -1.2 }[expr] ?? 0; brow(-1, -T, expr === 'surprised' ? -8 * k : 0); brow(1, -T, expr === 'surprised' ? -8 * k : 0);   // T > 0: inner ends down (angry / determined); T < 0: inner ends up (sad / worried)
  // eyes
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex + lx, cy = y + ey + ly;
    if (closed) stroke(g, [[cx - 9 * k, cy], [cx, cy + (expr === 'sleepy' ? 2 : 4) * k], [cx + 9 * k, cy]], ink, 4 * k, { t, amp: 0.3 });
    else if (expr === 'big' || expr === 'happy') stroke(g, [[cx - 9 * k, cy + 3 * k], [cx, cy - 6 * k], [cx + 9 * k, cy + 3 * k]], ink, 4.5 * k, { t, amp: 0.3 });
    else if (expr === 'tired') { ell(g, cx, cy + 2 * k, 7 * k, 5 * k, ink, { line: null, amp: 0.3, t }); stroke(g, [[cx - 10 * k, cy - 4 * k], [cx + 10 * k, cy - 2 * k]], who.skinShade || LINE, 3 * k, { t, amp: 0.3 }); }
    else { const er = (expr === 'surprised' ? 10 : 7.5) * k, fw = 1 - Math.max(0, sx * clamp(o.turn || 0, -1, 1)) * 0.3; ell(g, cx, cy, er * 0.85 * fw, er, ink, { line: null, amp: 0.4, t }); ell(g, cx + 2.5 * k, cy - 3 * k, 2.4 * k, 2.4 * k, '#fff', { line: null, amp: 0, n: 8 }); }
  }
  if (expr === 'cry' || expr === 'sad') { g.save(); g.globalAlpha *= expr === 'cry' ? 0.9 : 0.0; ell(g, x - ex, y + 22 * k, 4 * k, 7 * k, '#9fd4ff', { line: null, t }); g.restore(); }
  // nose
  stroke(g, [[x + 2 * k, y + 8 * k], [x + 7 * k, y + 22 * k], [x - 1 * k, y + 25 * k]], who.skinShade || LINE, 3.6 * k, { t, amp: 0.3 });
  // mouth
  const my = y + 44 * k;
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
    grit: () => { shape(g, [[x - 19 * k, my - 6 * k], [x + 19 * k, my - 7 * k], [x + 17 * k, my + 8 * k], [x - 17 * k, my + 9 * k]], { fill: '#fbf6ee', lw: 3.5 * k, t, amp: 0.4 });   // clenched teeth
      stroke(g, [[x - 17 * k, my + 1 * k], [x + 17 * k, my]], LINE, 2.4 * k, { t, amp: 0.2 }); for (const tx of [-9, 0, 9]) stroke(g, [[x + tx * k, my - 6 * k], [x + tx * k, my + 8 * k]], LINE, 2 * k, { t, amp: 0.2 }); },
  };
  (M[expr] || M[{ big: 'big', happy: 'big', happyClosed: 'smile', angry: 'determined', confident: 'smirk' }[expr]] || M.neutral)();
}

// ---------- head (front 3/4) — adult proportions: longer jaw, nose, light stubble ----------
export function head(g, x, y, r, o = {}) {
  const { who = HERO, t = 0, tilt = 0, sweat = 0 } = o; const k = r / 70, tn = clamp(o.turn || 0, -1, 1);
  g.save(); g.translate(x, y); g.rotate(tilt);
  // ears (a head turn hides the far ear and shows more of the near one)
  // turning toward screen-right (tn > 0) brings the screen-left ear round and hides the screen-right one behind the head
  if (tn > -0.7) ell(g, -r * (0.96 - Math.max(0, -tn) * 0.12) - Math.max(0, tn) * r * 0.04, 8 * k, 12 * k * (1 + Math.max(0, tn) * 0.4), 17 * k, who.skin, { t, seed: 3, lw: 4 * k });
  if (tn < 0.7) ell(g, r * (0.96 - Math.max(0, tn) * 0.12) + Math.max(0, -tn) * r * 0.04, 8 * k, 12 * k * (1 + Math.max(0, -tn) * 0.4), 17 * k, who.skin, { t, seed: 4, lw: 4 * k });
  stroke(g, [[-r * 0.98, 2 * k], [-r * 0.9, 12 * k]], who.skinShade, 3 * k, { t }); stroke(g, [[r * 0.98, 2 * k], [r * 0.9, 12 * k]], who.skinShade, 3 * k, { t });
  // face: longer, defined jaw + chin
  const F = [[-r * 0.97, -12 * k], [-r * 0.9, -r * 0.62], [-r * 0.55, -r * 0.95], [0, -r * 1.02], [r * 0.55, -r * 0.95], [r * 0.9, -r * 0.62], [r * 0.97, -12 * k], [r * 0.9, r * 0.55], [r * 0.62, r * 0.95], [r * 0.25, r * 1.14], [0, r * 1.17], [-r * 0.25, r * 1.14], [-r * 0.62, r * 0.95], [-r * 0.9, r * 0.55]];
  shape(g, F, { fill: who.skin, t, seed: 5, lw: 4.5 * k, amp: 1.1 * k });
  if (who.stubble && !o.back) { g.save(); g.globalAlpha *= 0.16; shape(g, [[-r * 0.86, r * 0.42], [-r * 0.5, r * 0.62], [-r * 0.2, r * 0.5], [r * 0.2, r * 0.5], [r * 0.5, r * 0.62], [r * 0.86, r * 0.42], [r * 0.6, r * 0.93], [r * 0.24, r * 1.12], [0, r * 1.15], [-r * 0.24, r * 1.12], [-r * 0.6, r * 0.93]], { fill: who.stubble, line: null, t, seed: 17, amp: 0.8 * k }); g.restore(); }
  // hair
  if (who.hairStyle === 'cap') {
    shape(g, [[-r * 1.02, -r * 0.18], [-r * 0.98, -r * 0.7], [-r * 0.5, -r * 1.08], [r * 0.2, -r * 1.12], [r * 0.85, -r * 0.82], [r * 1.02, -r * 0.3], [r * 0.4, -r * 0.48], [-r * 0.3, -r * 0.5]], { fill: who.hat, t, seed: 6, lw: 4.5 * k });
    shape(g, [[r * 0.3, -r * 0.42], [r * 1.35, -r * 0.42], [r * 1.3, -r * 0.3], [r * 0.3, -r * 0.3]], { fill: shade(who.hat, -0.25), t, seed: 7, lw: 4 * k });
    shape(g, [[-r * 1.0, -r * 0.2], [-r * 0.95, r * 0.18], [-r * 0.85, -r * 0.25]], { fill: who.hair, t, seed: 8, lw: 3 * k });
  } else {
    // side-parted textured quiff (reads older than a fringe)
    const hp = [[-r * 1.0, r * 0.02], [-r * 1.06, -r * 0.52], [-r * 0.86, -r * 1.0], [-r * 0.4, -r * 1.26], [r * 0.2, -r * 1.36], [r * 0.72, -r * 1.22], [r * 1.06, -r * 0.86], [r * 1.08, -r * 0.4], [r * 1.0, r * 0.02], [r * 0.9, -r * 0.42],
      [r * 0.7, -r * 0.6], [r * 0.3, -r * 0.66], [-r * 0.1, -r * 0.62], [-r * 0.45, -r * 0.7], [-r * 0.62, -r * 0.58], [-r * 0.82, -r * 0.5], [-r * 0.9, -r * 0.3]];
    shape(g, hp, { fill: who.hair, t, seed: 9, lw: 4.5 * k, amp: 1.3 * k });
    if (!o.back) { stroke(g, [[-r * 0.3, -r * 1.12], [r * 0.25, -r * 0.82]], alpha('#ffffff', 0.18), 5 * k, { t }); stroke(g, [[r * 0.1, -r * 1.22], [r * 0.6, -r * 0.92]], alpha('#ffffff', 0.12), 4 * k, { t }); }
  }
  if (o.back) { ell(g, 0, -r * 0.1, r * 1.04, r * 1.08, who.hair, { t, seed: 15, lw: 4.5 * k }); g.restore(); return; }
  face(g, tn * r * 0.3, 0, r, { ...o, who, look: [(o.look?.[0] || 0) + tn * 0.5, o.look?.[1] || 0] });
  if (sweat > 0) { g.save(); g.globalAlpha *= sweat; ell(g, r * 0.86, -r * 0.3, 7 * k, 11 * k, '#bfe6ff', { lw: 3 * k, t }); ell(g, -r * 0.8, -r * 0.1, 5 * k, 8 * k, '#bfe6ff', { lw: 3 * k, t, seed: 2 }); g.restore(); }
  g.restore();
}

// ---------- hands with fingers ----------
// drawHand(g, x, y (wrist), ang (direction wrist->fingers, radians), pose, side (-1 screen-left hand, 1 screen-right), who, t, k (scale))
// poses: relax, open, wave, fist, point, thumb, grip
export function drawHand(g, x, y, ang, pose = 'relax', side = 1, who = HERO, t = 0, k = 1) {
  const sk = who.skin, sd = who.skinShade, lw = 3.6; const fp = { t, lw, amp: 0.6 };
  const th = ang - Math.PI / 2; let m = -side; if (Math.abs(Math.cos(ang)) > 0.6) m = Math.sin(th) > 0 ? -1 : 1;   // thumb toward the body; on a level arm, thumb up
  g.save(); g.translate(x, y); g.rotate(th); g.scale(m * k, k);   // local +y = toward the fingertips, +x = thumb side
  const finger = (x0, y0, a, L, w = 10, curl = 0) => { const x1 = x0 + Math.sin(a) * L * 0.55, y1 = y0 + Math.cos(a) * L * 0.55; const a2 = a + curl; tube(g, [[x0, y0], [x1, y1], [x1 + Math.sin(a2) * L * 0.45, y1 + Math.cos(a2) * L * 0.45]], w, sk, { ...fp, seed: 60 + x0 }); };
  if (pose === 'fist' || pose === 'point' || pose === 'thumb' || pose === 'grip') {
    if (pose === 'point') finger(9, 30, 0.05, 38, 10);
    shape(g, [[-17, 2], [17, 2], [21, 18], [19, 36], [8, 42], [-8, 42], [-19, 36], [-20, 16]], { fill: sk, t, seed: 61, lw: 4 });
    for (const fx of [-11, -3, 5, pose === 'point' ? null : 13].filter(v => v !== null)) stroke(g, [[fx, 30], [fx + 1, 41]], sd, 2.6, { t, amp: 0.3 });
    stroke(g, [[-16, 30], [16, 30]], alpha(sd, 0.7), 2.4, { t, amp: 0.4 });
    if (pose !== 'thumb') tube(g, [[18, 8], [12, 22], [0, 27]], 10, sk, { ...fp, seed: 62 });
  } else if (pose !== 'use' && pose !== 'spread') {
    // not using anything: simple cartoon mitten (no separate fingers), thumb only
    const wv = pose === 'wave' || pose === 'open' ? 1.12 : 1;
    shape(g, [[-17, 0], [16, 0], [19 * wv, 18], [18 * wv, 40], [12 * wv, 53], [0, 57], [-12 * wv, 54], [-18 * wv, 41], [-19, 18]], { fill: sk, t, seed: 65, lw: 4 });
    const ta = pose === 'relax' ? 0.45 : 0.95; tube(g, [[14, 8], [14 + Math.sin(ta) * 13, 8 + Math.cos(ta) * 13], [14 + Math.sin(ta + 0.3) * 24, 8 + Math.cos(ta + 0.3) * 24]], 11, sk, { ...fp, seed: 64 });
  } else {
    const spread = pose === 'spread' ? 0.2 : 0.07, curl = 0.12;
    const F = [[11, 1.1, 30], [3.5, 1.0, 34], [-4, 0.95, 32], [-11.5, 0.85, 25]];
    F.forEach(([fx, , L], i) => finger(fx, 26, (1.5 - i) * spread * 0.9 + (pose === 'relax' ? 0 : 0), L, i === 3 ? 8.5 : 10, curl * (i === 3 ? 1.2 : 1)));
    shape(g, [[-17, 0], [16, 0], [19, 16], [17, 32], [-15, 32], [-19, 16]], { fill: sk, t, seed: 63, lw: 4 });
    stroke(g, [[-8, 14], [6, 22]], alpha(sd, 0.6), 2.2, { t, amp: 0.3 });
    const ta = pose === 'relax' ? 0.55 : 0.9; tube(g, [[15, 8], [15 + Math.sin(ta) * 14, 8 + Math.cos(ta) * 14], [15 + Math.sin(ta + 0.25) * 26, 8 + Math.cos(ta + 0.25) * 26]], 10.5, sk, { ...fp, seed: 64 });
  }
  g.restore();
  if (pose === 'thumb') { const ux = Math.cos(ang) * 20 * k, uy = Math.sin(ang) * 20 * k; const bx = x + ux, by = y + uy - 14 * k; tube(g, [[bx, by], [bx + 1 * k, by - 18 * k], [bx + 2 * k, by - 32 * k]], 11 * k, sk, { t, lw: 3.6 * k, amp: 0.5 }); }
}

// ---------- full figure, front view (young adult, ~4.6 heads tall) ----------
// person(g, {x, y (feet), s, who, expr, arms:{l:[a1,a2], r:[a1,a2], lh, rh}, legs:'stand'|'sit'|'none', t, blink, talk, look, lean, bob, prop})
// arm angles in radians: a1 = shoulder (0 = straight down, + = outward/up), a2 = elbow bend (+ = forearm swings inward/up); lh/rh = hand pose
export const ARMS = {
  down: { l: [0.14, 0.12], r: [0.14, 0.12] }, hips: { l: [0.75, 1.9], r: [0.75, 1.9], lh: 'fist', rh: 'fist' }, thumbs: { l: [0.14, 0.12], r: [0.5, 2.5], rh: 'thumb' },
  cheer: { l: [2.5, 0.3], r: [2.5, 0.3], lh: 'fist', rh: 'fist' }, wave: { l: [0.14, 0.12], r: [2.4, 0.55], rh: 'wave' }, front: { l: [0.35, 1.5], r: [0.35, 1.5], lh: 'open', rh: 'open' },
  phone: { l: [0.3, 1.7], r: [0.3, 1.9], lh: 'grip', rh: 'grip' }, shrug: { l: [0.9, -1.6], r: [0.9, -1.6], lh: 'open', rh: 'open' }, hug: { l: [0.2, 1.9], r: [0.2, 1.9], lh: 'open', rh: 'open' },
  point: { l: [0.14, 0.12], r: [1.45, 0.05], rh: 'point' }, ten: { l: [2.0, -0.3], r: [2.0, -0.3], lh: 'wave', rh: 'wave' }, write: { l: [0.45, 1.6], r: [0.4, 1.3], lh: 'open', rh: 'grip' },
};
export const RIG = { HEAD_R: 58, SH: -400, HIP: -243, LIFT: 94 };   // LIFT: sit/none figures are lowered so the shoulders stay where scenes framed them
export function person(g, o) {
  const { x, y, s = 1, who = HERO, t = 0, legs = 'stand', arms = ARMS.down, lean = 0, bob = true, prop = null, hood = true } = o;
  const by = bob ? Math.sin(t * 2.1 + (o.seed || 0)) * 3 : 0; // breathing
  const sq = o.squash || 0; g.save(); g.translate(x, y - (legs === 'walk' ? Math.abs(Math.cos(o.walkPh ?? t * 7)) * 10 * s : 0)); g.scale(s * (1 + sq * 0.14), s * (1 - sq * 0.14)); g.rotate(lean);
  const lw = 4.5, up = legs === 'stand' ? 0 : RIG.LIFT, HIP = RIG.HIP + up;
  const sd = (o.seed || 0) + (who.name === 'rohan' ? 1.7 : 0), tk = o.talk || 0, still = o.still ? 0 : 1;   // "life": idle weight shift + talk energy
  // legs + sneakers (knee joint, trouser crease)
  const shoe = (sx, cx, cy) => { shape(g, [[cx - sx * 30, cy - 22], [cx + sx * 14, cy - 26], [cx + sx * 40, cy - 14], [cx + sx * 44, cy + 2], [cx - sx * 34, cy + 4], [cx - sx * 38, cy - 10]], { fill: who.shoes, t, seed: 12 + sx, lw });
    stroke(g, [[cx - sx * 36, cy], [cx + sx * 42, cy - 1]], who.shoeAccent, 5, { t }); stroke(g, [[cx - sx * 8, cy - 22], [cx + sx * 4, cy - 15]], alpha(LINE, 0.6), 2.5, { t }); stroke(g, [[cx - sx * 14, cy - 18], [cx - sx * 2, cy - 11]], alpha(LINE, 0.6), 2.5, { t }); };
  if (legs === 'stand' && !o.noShadow) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 130); gr.addColorStop(0, 'rgba(12,10,24,.32)'); gr.addColorStop(1, 'rgba(12,10,24,0)'); g.save(); g.scale(1, 0.16); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill(); g.restore(); }
  if (legs === 'stand') {
    for (const sx of [-1, 1]) { const K = [sx * 42, -136];   // thigh (wider) + shin (tapered), knee hint, jeans hem
      tube(g, [[sx * 38, -246], [sx * 41, -190], K], 56, who.legs, { t, seed: 10 + sx }); tube(g, [K, [sx * 42, -80], [sx * 43, -36]], 46, who.legs, { t, seed: 16 + sx });
      stroke(g, [[sx * 30, -146], [sx * 40, -140], [sx * 52, -144]], alpha('#000', 0.22), 3, { t }); stroke(g, [[sx * 48, -228], [sx * 48, -160]], alpha('#000', 0.16), 3, { t }); stroke(g, [[sx * 22, -44], [sx * 64, -44]], alpha('#ffffff', 0.18), 5, { t }); shoe(sx, sx * 46, -14); }
  } else if (legs === 'walk') {
    const ph = o.walkPh ?? t * 7;
    for (const sx of [-1, 1]) { const lift = Math.max(0, Math.sin(ph + (sx > 0 ? Math.PI : 0))), K = [sx * (42 + lift * 6), -136 - lift * 34], F = [sx * 44, -lift * 42];
      tube(g, [[sx * 38, -246], [sx * 41, -190], K], 56, who.legs, { t, seed: 10 + sx }); tube(g, [K, [lerp(K[0], F[0], 0.5), lerp(K[1], F[1] - 36, 0.5)], [F[0], F[1] - 36]], 46, who.legs, { t, seed: 16 + sx });
      stroke(g, [[sx * 22, F[1] - 44], [sx * 64, F[1] - 44]], alpha('#ffffff', 0.18), 5, { t }); shoe(sx, sx * 46, F[1] - 14); }
  } else if (legs === 'sit') {
    for (const sx of [-1, 1]) { tube(g, [[sx * 36, HIP], [sx * 48, HIP + 36], [sx * 50, -100], [sx * 50, -34]], 50, who.legs, { t, seed: 10 + sx }); shoe(sx, sx * 54, -14); }
  }
  g.save(); const sway = still * (Math.sin(t * 1.15 + sd) * 0.016 + Math.sin(t * 0.43 + sd * 2) * 0.01 + tk * Math.sin(t * 5.2 + sd) * 0.022);
  g.translate(0, HIP); g.rotate(sway); g.translate(0, -HIP);                                   // upper body sways over planted legs
  const sh = RIG.SH + up + by;
  // arms: upper arm + forearm (sleeve with cuff), then the hand with fingers
  const armPts = (sx, [a1, a2]) => { const ox = sx * 86, oy = sh + 26; const L1 = 108, L2 = 98; const e = [ox + Math.sin(a1) * L1 * sx, oy + Math.cos(a1) * L1]; const a = a1 + a2; const h = [e[0] + Math.sin(a) * L2 * sx, e[1] + Math.cos(a) * L2]; return [[ox, oy], e, h, Math.atan2(h[1] - e[1], h[0] - e[0])]; };
  const live = (sx, [a1, a2]) => [a1 + still * (Math.sin(t * 1.6 + sx + sd) * 0.035 + tk * Math.sin(t * 4.3 + sx * 1.3 + sd) * 0.09), a2 + still * (Math.sin(t * 1.9 + sx * 2 + sd) * 0.045 + tk * Math.sin(t * 3.7 + sx + sd) * 0.12)];   // overlapping action + beat gestures
  const L = armPts(-1, live(-1, arms.l)), R = armPts(1, live(1, arms.r));
  const hp = { l: arms.lh || 'relax', r: o.thumb ? 'thumb' : (arms.rh || 'relax') };
  const drawArms = () => { for (const [sx, P, pose] of [[-1, L, hp.l], [1, R, hp.r]]) {
    const [S, El, H, ang] = P; const cuff = [H[0] - Math.cos(ang) * 14, H[1] - Math.sin(ang) * 14];
    if (who.top === 'tee') { const mid = [lerp(S[0], El[0], 0.5), lerp(S[1], El[1], 0.5)]; tube(g, [mid, El, H], 30, who.skin, { t, seed: 20 + sx }); tube(g, [S, mid], 44, who.topColor, { t, seed: 24 + sx }); }
    else { tube(g, [S, El, cuff], 38, who.topColor, { t, seed: 20 + sx }); tube(g, [[cuff[0] - Math.cos(ang) * 6, cuff[1] - Math.sin(ang) * 6], cuff], 40, who.topShade, { t, seed: 26 + sx, amp: 0.5 }); }
    drawHand(g, H[0] - Math.cos(ang) * 4, H[1] - Math.sin(ang) * 4, ang, pose, sx, who, t, who.handK ?? 0.78);
  } };
  if (o.back) drawArms();
  const hem = legs === 'none' && !o.shortHem ? HIP + 200 : HIP + 14, pk = HIP + 14;
  const torso = [[-84, sh + 10], [-96, sh + 64], [-92, pk - 70], [-86, hem], [0, hem + 4], [86, hem], [92, pk - 70], [96, sh + 64], [84, sh + 10], [44, sh - 6], [0, sh - 2], [-44, sh - 6]];
  if (who.top === 'hoodie' && hood) shape(g, [[-74, sh - 2], [-64, sh - 40], [0, sh - 52], [64, sh - 40], [74, sh - 2]], { fill: who.topShade, t, seed: 13, lw });
  shape(g, torso, { fill: who.topColor, t, seed: 14, lw });
  if (who.top === 'hoodie' && !o.back) {
    if (legs !== 'none' || o.shortHem) shape(g, [[-86, hem - 22], [86, hem - 22], [86, hem], [0, hem + 4], [-86, hem]], { fill: who.topShade, t, seed: 15, lw: 3.5 });                       // ribbed hem
    shape(g, [[-56, pk - 24], [-44, pk - 86], [44, pk - 86], [56, pk - 24]], { fill: null, line: who.topShade, lw: 5, t, seed: 16 });              // kangaroo pocket
    stroke(g, [[-16, sh + 6], [-18, sh + 70]], LINE, 3, { t }); stroke(g, [[16, sh + 6], [18, sh + 70]], LINE, 3, { t }); ell(g, -18, sh + 74, 4.5, 4.5, who.shoes, { lw: 2, t }); ell(g, 18, sh + 74, 4.5, 4.5, who.shoes, { lw: 2, t });
    stroke(g, [[-60, sh + 40], [-66, sh + 120]], alpha(who.topShade, 0.8), 4, { t }); stroke(g, [[62, sh + 44], [68, sh + 118]], alpha(who.topShade, 0.8), 4, { t });   // fabric folds
  }
  if (who.top === 'tee' && !o.back) { stroke(g, [[-26, sh + 2], [0, sh + 26], [26, sh + 2]], LINE, 4, { t }); stroke(g, [[-60, hem - 4], [60, hem - 4]], alpha(who.topShade, 0.9), 4, { t }); }
  if (!o.back) drawArms();
  if (prop) prop(g, L[2], R[2]);
  // neck + head
  shape(g, [[-19, sh - 4], [-17, sh - 36], [17, sh - 36], [19, sh - 4]], { fill: who.skinShade, t, seed: 30, lw: 3 });
  const hy = sh - 30 - RIG.HEAD_R * 0.86, tilt = still * (Math.sin(t * 0.8 + sd) * 0.035 + tk * Math.sin(t * 6.1 + sd) * 0.05) + (o.tilt || 0), nod = still * tk * Math.sin(t * 7.3 + sd) * 5;
  g.save(); g.translate(0, sh - 20); g.rotate(tilt); g.translate(0, -(sh - 20) + nod); head(g, 0, hy, RIG.HEAD_R, { ...o, who, t }); g.restore();
  g.restore(); g.restore();
  // handsW / handAng: wrists in world space with the body lean applied, and the wrist->fingers angle (for props held in the hand)
  const cl = Math.cos(lean), sl = Math.sin(lean);
  return { hands: [L[2], R[2]].map(([hx, hy2]) => [x + hx * s, y + hy2 * s]), head: [x, y + hy * s, RIG.HEAD_R * s],
    handsW: [L[2], R[2]].map(([hx, hy2]) => [x + (hx * cl - hy2 * sl) * s, y + (hx * sl + hy2 * cl) * s]), handAng: [L[3] + lean, R[3] + lean] };
}
// head + shoulders only (close-ups): cx, cy = head centre, r = head radius
export function bust(g, cx, cy, r, o = {}) {
  const s = r / RIG.HEAD_R; const hy = RIG.SH + RIG.LIFT - 30 - RIG.HEAD_R * 0.86;
  return person(g, { ...o, x: cx, y: cy - hy * s - (o.bobFix || 0), s, legs: 'none' });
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
  const hcx = hx * 0.86, hcy = sh - 14; g.save(); g.translate(hcx, hcy); g.scale(0.82, 0.86); g.translate(-hcx, -hcy); ell(g, hcx, hcy, 58, 60, who.skin, { t, lw: 4.5, seed: 43 });
  shape(g, [[hcx - 60, hcy + 8], [hcx - 56, hcy - 40], [hcx - 10, hcy - 64], [hcx + 40, hcy - 52], [hcx + 50, hcy - 30], [hcx + 10, hcy - 32], [hcx - 20, hcy - 20], [hcx - 34, hcy + 4]], { fill: who.hair, t, seed: 44, lw: 4.5 });
  ell(g, hcx + 26, hcy - 4, 5.5, 7, LINE, { line: null, t }); stroke(g, [[hcx + 16, hcy - 22], [hcx + 36, hcy - 18]], LINE, 4, { t });
  stroke(g, expr === 'big' ? [[hcx + 20, hcy + 24], [hcx + 34, hcy + 28], [hcx + 44, hcy + 20]] : [[hcx + 22, hcy + 26], [hcx + 42, hcy + 24]], LINE, 4, { t });
  g.save(); g.globalAlpha *= 0.5; ell(g, hcx + 14, hcy + 12, 10, 6, who.cheek, { line: null, t }); g.restore();
  if (sweat) { g.save(); g.globalAlpha *= sweat; ell(g, hcx - 20, hcy - 40, 6, 9, '#bfe6ff', { lw: 3, t }); ell(g, hcx + 50, hcy - 10, 5, 8, '#bfe6ff', { lw: 3, t, seed: 3 }); g.restore(); }
  g.restore();
  for (let i = 0; i < 4; i++) tube(g, [[hx * 0.64 + 8 + i * 2, -14 + i * 3], [hx * 0.64 + 30 + i * 3, -8 + i * 3]], 7, who.skin, { t, lw: 3, seed: 70 + i });
  g.restore();
}

// ---------- the Doubt: a human-shaped scribble shadow with glowing eyes (like the reference) ----------
// doubt(g, x, y (feet / floor point), R (size: standing height ≈ 2.05 R), t, {eyes, blink, look:[x,y], moodE:'sly'|'smug'|'confused'|'squeak'|'surprised',
//        reach:[tx,ty], pose:'stand'|'crouch'|'lurk', alpha, density, seed})
const SH_CORE = '#2a2432', SH_A = 0.62;    // lighter, see-through shadow
export function doubt(g, x, y, R, t, o = {}) {
  const { eyes = 1, alpha: A = 1, look = [0, 0], moodE = 'sly', reach = null, seed = 7, density = 1 } = o;
  const pose = o.pose || (R < 90 ? 'crouch' : 'stand'); const b = boil(t); const sway = Math.sin(t * 1.4 + seed) * R * 0.025;
  g.save(); g.globalAlpha *= A; g.translate(x, y); g.rotate((look[0] || 0) * 0.05 + Math.sin(t * 1.1 + seed) * 0.012); g.translate(-x, -y);
  // --- skeleton (absolute coords) ---
  let H, hr, sh, shw, bw, hip = null, hw = 0;              // head centre y, head radius, shoulder y, shoulder half-width, bottom half-width, hip y / half-width (legs below)
  if (pose === 'crouch') { H = y - 1.0 * R; hr = 0.34 * R; sh = y - 0.72 * R; shw = 0.48 * R; bw = 0.58 * R; }
  else if (pose === 'lurk') { H = y - 1.52 * R; hr = 0.26 * R; sh = y - 1.24 * R; shw = 0.36 * R; hip = y - 0.64 * R; hw = 0.26 * R; bw = hw; }
  else { H = y - 1.74 * R; hr = 0.24 * R; sh = y - 1.45 * R; shw = 0.31 * R; hip = y - 0.76 * R; hw = 0.23 * R; bw = hw; }
  const hx = x + sway + look[0] * R * 0.06, hy = H + Math.sin(t * 1.4 + seed + 1) * R * 0.012;
  const nx = (hx - x) * 0.6, low = hip ?? y;
  const body = [[x + nx - hr * 0.7, hy + hr * 0.55], [x + nx * 0.5 - shw * 0.74, sh - R * 0.02], [x - shw, sh + R * 0.15], [x - shw * 0.94, sh + R * 0.5], [x - bw * 1.02, low - R * 0.12], [x - bw * 1.05, low + (hip ? R * 0.05 : 0)], [x + bw * 1.05, low + (hip ? R * 0.05 : 0)], [x + bw * 1.02, low - R * 0.12], [x + shw * 0.94, sh + R * 0.5], [x + shw, sh + R * 0.15], [x + nx * 0.5 + shw * 0.74, sh - R * 0.02], [x + nx + hr * 0.7, hy + hr * 0.55]];
  const step = Math.sin(t * 1.4 + seed) * R * 0.015;
  const legs = hip ? [-1, 1].map(sx => [[x + sx * R * 0.02, hip - R * 0.04], [x + sx * hw * 1.02, hip - R * 0.04], [x + sx * R * 0.18 + step * sx, y - R * 0.38], [x + sx * R * 0.165, y - R * 0.03], [x + sx * R * 0.075, y - R * 0.03], [x + sx * R * 0.055 + step * sx, y - R * 0.38]]) : [];
  const area = (P) => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const orient = (P) => area(P) < 0 ? P.slice().reverse() : P;
  const poly = (P0) => { const pts = orient(P0); g.moveTo((pts[0][0] + pts[pts.length - 1][0]) / 2, (pts[0][1] + pts[pts.length - 1][1]) / 2); for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); };
  const parts = [() => g.ellipse(hx, hy, hr * 1.02, hr * 1.12, 0, 0, Math.PI * 2), () => poly(body), ...legs.map(L => () => poly(L)),
    ...(hip ? [-1, 1].map(sx => () => g.ellipse(x + sx * R * 0.15, y - R * 0.035, R * 0.1, R * 0.045, 0, 0, Math.PI * 2)) : [])];
  const sil = () => { g.beginPath(); for (const P of parts) P(); g.fill(); };
  const clipSil = () => { g.beginPath(); for (const P of parts) P(); g.clip(); };
  const M = g.getTransform(); const inside = (px, py) => { const p = M.transformPoint({ x: px, y: py }); for (const P of parts) { g.beginPath(); P(); if (g.isPointInPath(p.x, p.y)) return true; } return false; };
  // --- arms (behind the body edge, long and thin, with claw fingers) ---
  const r = rng(seed * 101 + b * 7);
  const arm = (sx, target) => {
    const S = [x + sx * shw * 0.9, sh + R * 0.12]; const Hd = target || [x + sx * (shw + R * 0.07) + Math.sin(t * 1.3 + sx) * R * 0.03, y - R * (pose === 'crouch' ? 0.04 : 0.62)];
    const E2 = [lerp(S[0], Hd[0], 0.5) + sx * R * (target ? 0.16 : 0.1), lerp(S[1], Hd[1], 0.5) - (target ? R * 0.2 : 0)];
    const aw = R * 0.062; g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = alpha(SH_CORE, SH_A); g.lineWidth = aw; g.beginPath(); g.moveTo(S[0], S[1]); g.quadraticCurveTo(E2[0], E2[1], Hd[0], Hd[1]); g.stroke();
    for (let i = 0; i < 4; i++) { const j = () => (r() - 0.5) * aw * 0.4; g.strokeStyle = alpha(DOUBT.ink, 0.35 + r() * 0.25); g.lineWidth = Math.max(1, aw * 0.14); g.beginPath(); g.moveTo(S[0] + j(), S[1] + j()); g.quadraticCurveTo(E2[0] + j(), E2[1] + j(), Hd[0] + j(), Hd[1] + j()); g.stroke(); }
    g.strokeStyle = alpha(SH_CORE, Math.min(1, SH_A + 0.15));
    const ang = Math.atan2(Hd[1] - E2[1], Hd[0] - E2[0]);
    for (let f = -2; f <= 2; f++) { const a = ang + f * 0.28 + (r() - 0.5) * 0.1, L = R * (0.16 + r() * 0.08) * (f === -2 || f === 2 ? 0.7 : 1); g.lineWidth = R * 0.016; g.beginPath(); g.moveTo(Hd[0], Hd[1]); g.quadraticCurveTo(Hd[0] + Math.cos(a) * L * 0.6, Hd[1] + Math.sin(a) * L * 0.6, Hd[0] + Math.cos(a + 0.25 * Math.sign(f || 1)) * L, Hd[1] + Math.sin(a + 0.25 * Math.sign(f || 1)) * L); g.stroke(); }
  };
  const reachL = reach && reach[0] < x, reachR = reach && reach[0] >= x;
  arm(-1, reachL ? reach : null); arm(1, reachR ? reach : null);
  // --- soft smoke aura (no lines outside the body: only soft, low-alpha haze) + wisps rising off head and shoulders ---
  const aura = o.aura ?? 0.45; if (aura) { g.save(); g.globalAlpha = A * aura; const ar = rng(seed * 13);
    for (let i = 0; i < 9; i++) { const px = x + (ar() - 0.5) * shw * 2.2, py = lerp(hy, low, ar()), rr = R * (0.28 + ar() * 0.22) * (1 + 0.08 * Math.sin(t * 1.7 + i)); const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, alpha(SH_CORE, 0.22)); gr.addColorStop(1, alpha(SH_CORE, 0)); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const ph = (t * 0.35 + i / 7) % 1, sx = (ar() - 0.5) * shw * 1.6, px = x + sx + Math.sin(t * 1.3 + i * 2) * R * 0.06 * ph, py = lerp(sh, hy - hr * 2.6, ph), rr = R * (0.06 + 0.1 * ph);
      const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, alpha(SH_CORE, 0.32 * (1 - ph))); gr.addColorStop(1, alpha(SH_CORE, 0)); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); }
    g.restore(); }
  // --- light, slightly see-through core (all texture stays INSIDE the silhouette) ---
  g.save(); g.fillStyle = alpha(SH_CORE, SH_A); sil();
  clipSil();
  // soft inner shading: darker toward the centre line, lighter at the edges
  const gr0 = g.createLinearGradient(x - shw * 1.2, 0, x + shw * 1.2, 0); gr0.addColorStop(0, alpha(DOUBT.ink, 0)); gr0.addColorStop(0.5, alpha(DOUBT.ink, 0.22)); gr0.addColorStop(1, alpha(DOUBT.ink, 0)); g.fillStyle = gr0; g.fillRect(x - R * 2, y - R * 3, R * 4, R * 3.2);
  // pencil hatching (mostly vertical), redrawn each boil frame, clipped to the body
  g.lineCap = 'round';
  const N = Math.round((200 + R * 1.3) * density); const top = H - hr * 1.2;
  for (let i = 0, n = 0; i < N * 3 && n < N; i++) {
    const px = x + (r() - 0.5) * 2.3 * Math.max(shw, bw) * 1.15, py = top + r() * (y - top); if (!inside(px, py)) continue; n++;
    const onLeg = hip && py > hip + R * 0.04; const a = -Math.PI / 2 + (r() - 0.5) * (onLeg ? 0.15 : 0.4) + (onLeg ? 0 : (px - x) / R * 0.4), L = R * (onLeg ? 0.05 + r() * 0.16 : 0.1 + r() * 0.35);
    const lite = r() < 0.3; g.strokeStyle = lite ? '#6a6078' : DOUBT.ink; g.globalAlpha = A * (lite ? 0.3 : 0.28 + r() * 0.32); g.lineWidth = Math.max(1, R * (0.004 + r() * 0.008));
    g.beginPath(); g.moveTo(px - Math.cos(a) * L * 0.5, py - Math.sin(a) * L * 0.5); g.lineTo(px + Math.cos(a) * L * 0.5 + (r() - 0.5) * R * 0.02, py + Math.sin(a) * L * 0.5); g.stroke();
  }
  g.restore(); g.globalAlpha = A;
  // --- eyes ---
  if (eyes > 0) {
    const blink = o.blink ?? ((t % 3.4) > 3.28);
    const ex = hr * 0.44, ey = hy - hr * 0.02, er = hr * 0.19 * (moodE === 'squeak' ? 1.3 : 1), ox = look[0] * hr * 0.12, oy = look[1] * hr * 0.1;
    for (const sx of [-1, 1]) {
      const cx = hx + sx * ex + ox, yy = ey + oy;
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, yy, 0, cx, yy, er * 4); gr.addColorStop(0, alpha(DOUBT.eye, 0.6 * eyes)); gr.addColorStop(1, alpha(DOUBT.eye, 0)); g.fillStyle = gr; g.beginPath(); g.arc(cx, yy, er * 4, 0, 7); g.fill(); g.restore();
      const hh = blink ? er * 0.12 : er * (moodE === 'sly' ? 0.7 : moodE === 'smug' ? 0.5 : moodE === 'surprised' ? 1.15 : 0.95) * clamp(o.lid ?? 1, 0.08, 1);
      g.fillStyle = alpha('#fff6d0', eyes); g.beginPath(); g.ellipse(cx, yy, er * 0.9, Math.max(1, hh), sx * (moodE === 'sly' || moodE === 'smug' ? -0.22 : 0), 0, 7); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha(DOUBT.eye, 0.5 * eyes); g.beginPath(); g.ellipse(cx, yy, er * 1.1, Math.max(1, hh * 1.2), 0, 0, 7); g.fill(); g.restore();
    }
    if (moodE === 'confused') { g.fillStyle = alpha(DOUBT.eye, eyes * 0.9); g.font = `700 ${hr * 1.1}px "${FONTS.hand}"`; g.textAlign = 'center'; g.fillText('?', hx + hr * 1.5, hy - hr * 1.2); }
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
export function cam(t, dur, o = {}) { const k = ease.inOut(clamp(t / dur)), hh = o.handheld ?? 1;
  return { z: lerp(o.z0 ?? 1, o.z1 ?? 1.05, k), x: lerp(o.x0 ?? 0, o.x1 ?? 0, k) + hh * (Math.sin(t * 0.73 + 1.3) * 7 + Math.sin(t * 1.91) * 3), y: lerp(o.y0 ?? 0, o.y1 ?? 0, k) + hh * (Math.sin(t * 0.61) * 5 + Math.sin(t * 2.3 + 0.7) * 2), r: (o.r || 0) + hh * Math.sin(t * 0.47 + 0.4) * 0.004 }; }
// tween between two arm poses at t0 with a little overshoot (follow-through); hand pose flips mid-move
export function armsTo(t, t0, A, B, dur = 0.32) { const k = prog(t, t0, t0 + dur); if (k <= 0) return A; if (k >= 1 && t > t0 + dur + 0.25) return B;
  const e = k >= 1 ? 1 + Math.sin((t - t0 - dur) * 25) * 0.06 * (1 - (t - t0 - dur) / 0.25) : ease.outBack(k);
  const m = (a, b) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; return { l: m(A.l, B.l), r: m(A.r, B.r), lh: k > 0.45 ? B.lh : A.lh, rh: k > 0.45 ? B.rh : A.rh }; }
export const walkArms = (ph, a = 0.32) => ({ l: [0.16 + a * Math.sin(ph), 0.18 + 0.1 * Math.max(0, Math.sin(ph))], r: [0.16 - a * Math.sin(ph), 0.18 + 0.1 * Math.max(0, -Math.sin(ph))] });
export const blinkAt = (t, per = 3.1, off = 0) => ((t + off) % per) > per - 0.12;
