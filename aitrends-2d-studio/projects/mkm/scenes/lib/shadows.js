// scenes/lib/shadows.js — the "Mann Ke Monster" villains as hand-drawn shadow monsters.
// Every monster is the same material: a see-through charcoal core, pencil hatching inside the silhouette, a furry scribbled
// edge and a soft smoke aura, all redrawn at 8 fps so the drawing boils. What makes each one its own character is its
// silhouette, its eye glow colour and the one real (ink-drawn) object it carries.
// All functions draw at (x, y) = the floor point under the monster; R = size (R 100 ≈ 250-340 units tall).
import { rng, clamp, lerp, alpha, glow, noise, FONTS } from '/engine/core.js';
import { LINE, shape, ell, ellPts, box, tube, stroke, hand, boil } from './toon.js';
import { clockObj, heart } from './monsters.js';
import { SHADOW } from '../cast.js';

// ---------- geometry ----------
// limb outline: a closed polygon around a polyline, width w0 -> w1, with rounded-ish caps
export function limb(pts, w0, w1 = w0) {
  const n = pts.length, Lft = [], Rgt = []; const dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), w = lerp(w0, w1, i / (n - 1)) / 2, p = pts[i]; Lft.push([p[0] - dy * w, p[1] + dx * w]); Rgt.push([p[0] + dy * w, p[1] - dx * w]); }
  const [ex, ey] = dir(n - 1), [sx, sy] = dir(0), e = pts[n - 1], s = pts[0];
  return [...Lft, [e[0] + ex * w1 * 0.55, e[1] + ey * w1 * 0.55], ...Rgt.reverse(), [s[0] - sx * w0 * 0.55, s[1] - sy * w0 * 0.55]];
}
function trace(g, polys, t, seed, amp) {
  const b = boil(t); g.beginPath();
  polys.forEach((P, pi) => { const p = P.map(([x, y], i) => [x + noise(i * 1.7 + seed + pi * 9 + b * 0.37, 1) * amp, y + noise(i * 1.3 + seed + pi * 9 + b * 0.41, 2) * amp]), n = p.length;
    g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); } g.closePath(); });
}
function dense(P, step) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d / step)); for (let j = 0; j < m; j++) out.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m), Math.atan2(b[1] - a[1], b[0] - a[0])]); } return out; }

// ---------- the shadow material ----------
// o: seed, a (opacity), aura, density, hatch (stroke angle), spread, core, coreA, fur (edge scribble amount), wisps
export function shadowBody(g, polys, t, o = {}) {
  const { seed = 1, a: A = 1, aura = 0.28, density = 1.3, hatch = -Math.PI / 2, spread = 0.45, core = '#1d1922', coreA = 0.88, fur = 1, wisps = 1, amp = 3, flow = hatch + Math.PI } = o;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const P of polys) for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const w = x1 - x0, h = y1 - y0, R = Math.max(w, h) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  g.save(); g.globalAlpha *= A;
  if (aura) { const ar = rng(seed * 13); g.save(); g.globalAlpha *= aura;
    for (let i = 0; i < 9; i++) { const px = lerp(x0, x1, ar()), py = lerp(y0, y1, ar()), rr = R * (0.28 + ar() * 0.24) * (1 + 0.08 * Math.sin(t * 1.7 + i)); const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, alpha(core, 0.22)); gr.addColorStop(1, alpha(core, 0)); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); }
    if (wisps) for (let i = 0; i < 6; i++) { const ph = (t * 0.35 + i / 6) % 1, px = lerp(x0 + w * 0.2, x1 - w * 0.2, ar()) + Math.sin(t * 1.3 + i * 2) * R * 0.06 * ph, py = lerp(y0 + h * 0.15, y0 - h * 0.35, ph), rr = R * (0.05 + 0.09 * ph);
      const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, alpha(core, 0.3 * (1 - ph))); gr.addColorStop(1, alpha(core, 0)); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, 7); g.fill(); }
    g.restore(); }
  // see-through core, darker toward the middle
  trace(g, polys, t, seed, amp); g.fillStyle = alpha(core, coreA); g.fill();
  g.save(); trace(g, polys, t, seed, amp); g.clip();
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, alpha(SHADOW.ink, 0.32)); gr.addColorStop(1, alpha(SHADOW.ink, 0)); g.fillStyle = gr; g.fillRect(x0 - 10, y0 - 10, w + 20, h + 20);
  // pencil hatching, clipped to the body
  const r = rng(seed * 7 + boil(t) * 31); const N = Math.round((120 + (w * h) / 260) * density); g.lineCap = 'round';
  for (let i = 0; i < N; i++) { const lite = r() < 0.28, px = x0 + r() * w, py = y0 + r() * h, an = hatch + (r() - 0.5) * spread, L = R * (0.06 + r() * 0.26) * (lite ? 0.45 : 1);
    g.strokeStyle = lite ? '#6a6078' : SHADOW.ink; g.globalAlpha = A * (lite ? 0.3 : 0.24 + r() * 0.34); g.lineWidth = Math.max(1, R * (0.004 + r() * 0.009));
    g.beginPath(); g.moveTo(px - Math.cos(an) * L / 2, py - Math.sin(an) * L / 2); g.lineTo(px + Math.cos(an) * L / 2 + (r() - 0.5) * R * 0.02, py + Math.sin(an) * L / 2); g.stroke(); }
  g.restore();
  // furry scribbled edge: long charcoal strokes across the outline, most of them streaking one way (the 'flow'), the rest poking out like hair
  if (fur) { const rf = rng(seed * 3 + boil(t) * 17); g.lineCap = 'round';
    for (const P of polys) for (const [px, py, ta] of dense(P, R * 0.022)) for (let j = 0; j < 2; j++) {
      const out = ta + Math.PI / 2 * (rf() < 0.5 ? 1 : -1), streak = rf() < 0.55, nrm = streak ? flow + (rf() - 0.5) * 0.5 : out + (rf() - 0.5) * 1.1;
      const L = R * (streak ? 0.06 + rf() * 0.16 : 0.03 + rf() * 0.08) * fur, back = L * (streak ? 0.55 : 0.4);
      g.strokeStyle = rf() < 0.2 ? '#4a4252' : SHADOW.ink; g.globalAlpha = A * (0.35 + rf() * 0.5); g.lineWidth = Math.max(1.2, R * (0.005 + rf() * 0.008));
      g.beginPath(); g.moveTo(px - Math.cos(nrm) * back, py - Math.sin(nrm) * back); g.quadraticCurveTo(px + Math.cos(nrm + 0.15) * L * 0.5, py + Math.sin(nrm + 0.15) * L * 0.5, px + Math.cos(nrm) * L, py + Math.sin(nrm) * L); g.stroke(); } }
  g.restore();
}

// ---------- glowing eyes ----------
// shape: round | sleepy (lower half, lids heavy) | greedy (upper arc) | slit | ring (empty) | spiral; o.pupil [dx, dy] for eyes with pupils
export function glowEye(g, x, y, r, col, o = {}) {
  const { shape: sh = 'round', rot = 0, a: A = 1, t = 0, blink = false } = o;
  g.save(); g.globalAlpha *= A;
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.6); gr.addColorStop(0, alpha(col, 0.5)); gr.addColorStop(1, alpha(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); g.restore();
  g.translate(x, y); g.rotate(rot); g.beginPath();
  if (blink) g.ellipse(0, 0, r, r * 0.12, 0, 0, 7);
  else if (sh === 'sleepy') g.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI);
  else if (sh === 'greedy') { g.ellipse(0, r * 0.3, r, r * 0.75, 0, Math.PI, Math.PI * 2); g.ellipse(0, r * 0.3, r * 0.62, r * 0.32, 0, Math.PI * 2, Math.PI, true); }
  else if (sh === 'slit') g.ellipse(0, 0, r, r * 0.38, 0, 0, 7);
  else g.ellipse(0, 0, r * 0.86, r, 0, 0, 7);
  if (sh === 'ring') { g.setLineDash([5, 5]); g.strokeStyle = alpha(col, 0.9); g.lineWidth = 3; g.stroke(); g.restore(); return; }
  g.fillStyle = '#fffaf0'; g.fill(); g.fillStyle = alpha(col, 0.45); g.fill();
  if (sh === 'spiral') { const pts = []; for (let i = 0; i <= 30; i++) { const an = i / 30 * Math.PI * 4.5 + t * 6, rr = 1 + i / 30 * r * 0.75; pts.push([Math.cos(an) * rr, Math.sin(an) * rr]); } g.strokeStyle = alpha('#0f3a44', 0.85); g.lineWidth = Math.max(1.5, r * 0.12); g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }
  if (o.pupil) { g.fillStyle = '#1a1622'; g.beginPath(); g.arc(o.pupil[0] * r * 0.45, o.pupil[1] * r * 0.45, r * 0.32, 0, 7); g.fill(); }
  g.restore();
}
const zzz = (g, x, y, k, t, col) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.85; hand(g, 'z', x + (ph * 60 + i * 6) * k, y - ph * 90 * k, { size: (26 + i * 10) * k, color: col, stroke: 5 * k, strokeColor: alpha('#15111a', 0.35) }); g.restore(); } };
const whisper = (g, s, x, y, size, col, t, i = 0) => { g.save(); hand(g, s, x + Math.sin(t * 1.5 + i) * 4, y + Math.cos(t * 1.2 + i) * 3, { size, color: col, jitter: size * 0.12, t }); g.restore(); };

// ---------------- KAL (procrastination): a heavy, melting shadow that spreads over the floor like a blanket; sleepy lavender eyes; it hugs the alarm clock ----------------
export function shKal(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.kal, br = Math.sin(t * 1.5) * 0.025, { clock = true, z = true } = o;
  g.save(); g.translate(x, y); g.scale(k * (1 + br + (o.fat || 0) * 0.3), k * (1 - br));
  const body = [[-165, 2], [-130, -6], [-112, -34], [-114, -80], [-104, -128], [-80, -172], [-36, -200], [14, -206], [60, -190], [92, -156], [106, -110], [110, -60], [118, -24], [140, -6], [170, 2], [120, 10], [0, 12], [-120, 10]];
  const armL = limb([[-96, -128], [-140, -96], [-154, -46], [-162, -8]], 34, 24);
  shadowBody(g, [body, armL], t, { seed: 11, hatch: -Math.PI / 2 + 0.15, flow: Math.PI - 0.15 });
  if (clock) clockObj(g, 92, -84, 30, t, { rot: 0.35, ring: o.ring || 0 });
  shadowBody(g, [limb([[96, -134], [134, -104], [124, -64], [84, -50]], 30, 24)], t, { seed: 12, aura: 0, wisps: 0, flow: Math.PI - 0.15 });
  const bl = o.blink ?? ((t % 3.8) > 3.68);
  glowEye(g, -38, -150, 18, col, { shape: 'sleepy', t, blink: bl }); glowEye(g, 24, -152, 18, col, { shape: 'sleepy', t, blink: bl });
  g.restore();
  if (z) zzz(g, x + 70 * k, y - 250 * k, k, t, col);
}

// ---------------- SCROLLU (phone addiction): tall, thin, hunched over a phone; the screen lights its face from below; spiral cyan eyes ----------------
export function shScrollu(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.scrollu, sw = Math.sin(t * 1.2) * 0.02;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(sw);
  const legs = [limb([[-14, -100], [-18, -50], [-24, 0]], 28, 16), limb([[14, -100], [18, -50], [26, 0]], 28, 16)];
  const torso = limb([[0, -96], [6, -170], [24, -238]], 74, 58), neck = limb([[24, -236], [44, -266]], 40, 32), head = ellPts(56, -296, 48, 42, 20, -0.3);
  const armB = limb([[-8, -222], [36, -176], [94, -214]], 20, 14), armF = limb([[34, -226], [74, -186], [112, -226]], 20, 14);
  shadowBody(g, [...legs, torso, neck, head, armB], t, { seed: 21, hatch: -Math.PI / 2, spread: 0.12, density: 1.3, flow: Math.PI / 2 + 0.2 });
  // the phone, ink-drawn, screen glowing
  g.save(); g.translate(110, -252); g.rotate(-0.5); box(g, -20, -34, 40, 68, '#1a1a24', { r: 8, t, lw: 3.5 }); const sg = g.createLinearGradient(0, -28, 0, 28); sg.addColorStop(0, '#bff9ff'); sg.addColorStop(1, col); box(g, -15, -28, 30, 56, sg, { r: 5, t, line: null });
  g.globalAlpha *= 0.5; for (let i = 0; i < 3; i++) box(g, -11, -22 + i * 18 - (t * 30) % 18, 22, 12, '#fff', { r: 3, line: null, t }); g.restore();
  shadowBody(g, [armF], t, { seed: 22, aura: 0, wisps: 0 });
  glow(g, 92, -270, 70, col, 0.22);
  glowEye(g, 42, -300, 13, col, { shape: 'spiral', t }); glowEye(g, 74, -306, 13, col, { shape: 'spiral', t });
  g.restore();
  for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(ph * Math.PI) * 0.7; g.globalCompositeOperation = 'lighter'; heart(g, x + (150 + i * 26) * k, y - (300 + ph * 90 + i * 14) * k, (9 + i * 2) * k, t, alpha(col, 0.9)); g.restore(); }
}

// ---------------- ADHOORA (starts and quits): only half of the shadow is drawn; the other half is a dashed pencil outline. One eye glows, the other is empty ----------------
export function shAdhoora(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.adhoora, { pct = 12 } = o, hop = Math.abs(Math.sin(t * 3)) * 5;
  g.save(); g.translate(x, y - hop * k); g.scale(k, k);
  const body = ellPts(0, -132, 84, 118, 26), legR = limb([[34, -30], [38, 0]], 24, 18), legL = limb([[-34, -30], [-38, 0]], 24, 18);
  const armR = limb([[66, -160], [112, -170], [128, -206]], 24, 18), armL = limb([[-66, -150], [-118, -116], [-128, -96]], 24, 18);
  // the board he holds up (ink-drawn)
  g.save(); g.translate(150, -252); g.rotate(0.08); stroke(g, [[-8, 40], [-8, 92]], '#8a5a3c', 8, { t });
  box(g, -60, -40, 120, 80, '#fffaf0', { r: 6, t, lw: 3.5 }); box(g, -48, 6, 96, 18, alpha(LINE, 0.12), { r: 5, t, lw: 2.5 }); box(g, -48, 6, 96 * pct / 100, 18, '#6cc070', { r: 5, line: null, t }); hand(g, `${pct}%`, 0, -16, { size: 34, color: '#e2574c' }); g.restore();
  g.save(); g.beginPath(); g.rect(0, -600, 600, 800); g.clip(); shadowBody(g, [body, legR, armR, legL, armL], t, { seed: 31, hatch: -Math.PI / 2 + 0.3 }); g.restore();
  g.save(); g.beginPath(); g.rect(-600, -600, 600, 800); g.clip(); g.setLineDash([10, 8]); g.strokeStyle = alpha('#5a5262', 0.75); g.lineWidth = 3; trace(g, [body, legL, armL], t, 31, 3); g.stroke(); g.setLineDash([]);
  const r = rng(boil(t) + 5); g.strokeStyle = alpha(SHADOW.ink, 0.35); g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const yy = -232 + i * 22; g.beginPath(); g.moveTo(-14 - r() * 20, yy); g.lineTo(-50 - r() * 22, yy + 26); g.stroke(); }   // hatching he gave up on
  stroke(g, [[-84, -170], [0, -170]], alpha('#5a5262', 0.4), 2, { t }); stroke(g, [[-42, -250], [-42, -30]], alpha('#5a5262', 0.3), 2, { t }); g.restore();
  { const pts = []; for (let i = 0; i <= 16; i++) pts.push([(i % 2 ? 6 : -6), -250 + i * 15.4]); stroke(g, pts, alpha(SHADOW.ink, 0.6), 2.5, { t, amp: 1 }); }
  glowEye(g, 32, -172, 16, col, { t }); glowEye(g, -32, -172, 16, col, { shape: 'ring', t });
  g.restore();
  g.save(); g.translate(x - 110 * k, y - 8 * k); g.rotate(-0.12); g.scale(k, k); box(g, -46, -7, 80, 14, '#f2c14b', { r: 3, t, lw: 3 }); shape(g, [[34, -7], [52, 0], [34, 7]], { fill: '#f1d9b5', t, lw: 3 }); ell(g, 50, 0, 3, 3, LINE, { line: null }); box(g, -54, -7, 10, 14, '#f08aa0', { r: 2, t, lw: 3 }); g.restore();
}

// ---------------- DHUNDH (no clarity, overthinking): a fog of shadow with no edges; pale eyes look two ways; scribbled arrows point everywhere ----------------
export function shDhundh(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.dhundh, fl = Math.sin(t * 1.3) * 6, { labels = ['UPSC?', 'MBA?', 'CODING?', 'JOB?'] } = o, PT = '#fffaf0';
  g.save(); g.translate(x, y + fl * k); g.scale(k, k);
  const P = [[-110, -120, 62], [-50, -180, 78], [30, -195, 82], [105, -150, 66], [128, -92, 50], [60, -70, 70], [-20, -66, 74], [-96, -72, 56]].map(([px, py, r], i) => ellPts(px, py, r, r * 0.92, 18, i));
  const tails = [limb([[-50, -40], [-58, -14], [-44, 8]], 34, 8), limb([[10, -36], [4, -8], [16, 14]], 30, 8), limb([[64, -40], [72, -16], [60, 6]], 26, 6)];
  shadowBody(g, [...P, ...tails], t, { seed: 41, core: '#2c3040', coreA: 0.72, aura: 0.7, fur: 1.3, hatch: 0.2, spread: 1.6, density: 1.1, flow: Math.PI / 2 });
  // scribbled arrows in every direction
  const ang = [-2.45, -1.85, -1.2, -0.6];
  labels.forEach((s, i) => { const a = ang[i % ang.length] + Math.sin(t * 0.8 + i) * 0.05, r0 = 60, r1 = 150, cx = 0, cy = -150, ex = cx + Math.cos(a) * r1, ey = cy + Math.sin(a) * r1 * 0.85;
    stroke(g, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.85], [ex, ey]], alpha('#f3ecdf', 0.85), 4, { t, seed: 50 + i });
    stroke(g, [[ex - Math.cos(a - 0.5) * 18, ey - Math.sin(a - 0.5) * 18], [ex, ey], [ex - Math.cos(a + 0.5) * 18, ey - Math.sin(a + 0.5) * 18]], alpha('#efe6d6', 0.8), 4, { t, seed: 60 + i });
    { const tx = ex + Math.cos(a) * 40, ty = ey + Math.sin(a) * 28; g.save(); g.font = `700 24px "${FONTS.hand}"`; const tw = g.measureText(s).width + 20; g.restore(); box(g, tx - tw / 2, ty - 18, tw, 36, PT, { r: 6, t, lw: 3, seed: 80 + i }); hand(g, s, tx, ty + 1, { size: 24, color: '#2c3040' }); } });
  glowEye(g, -34, -142, 20, col, { t, pupil: [-0.9, -0.1] }); glowEye(g, 34, -142, 20, col, { t, pupil: [0.9, 0.3] });
  g.restore();
}

// ---------------- CHATORA (junk food, late nights): a round greedy shadow with a huge glowing grin, a samosa in one hand and a chips packet in the other ----------------
export function shChatora(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.chatora, wig = Math.sin(t * 2.4) * 0.03;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(wig);
  const body = ellPts(0, -122, 104, 112, 26), head = ellPts(-6, -228, 54, 46, 18), legs = [limb([[-40, -24], [-44, 0]], 30, 24), limb([[40, -24], [44, 0]], 30, 24)];
  const armL = limb([[-96, -150], [-138, -170], [-150, -214]], 26, 20), armR = limb([[96, -140], [136, -124], [154, -156]], 26, 20);
  // snacks (ink-drawn), held behind the mitts
  g.save(); g.translate(-160, -246); g.rotate(-0.2); shape(g, [[-30, -40], [30, -40], [26, 34], [-26, 34]], { fill: '#e2574c', t, lw: 3.5 }); box(g, -32, -46, 64, 12, '#c43d33', { r: 3, t, lw: 3 }); hand(g, 'CHIPS', 0, -6, { size: 18, color: '#fff3c2', rot: -0.05 }); g.restore();
  g.save(); g.translate(170, -170); g.rotate(-0.3); shape(g, [[0, -40], [36, 28], [-36, 28]], { fill: '#e0a74f', t, lw: 3.5 }); for (let i = 0; i < 5; i++) stroke(g, [[-30 + i * 15, 28], [-27 + i * 15, 21]], '#9a6420', 3, { t }); g.restore();
  shadowBody(g, [body, head, ...legs, armL, armR], t, { seed: 51, hatch: -Math.PI / 2 - 0.3 });
  glowEye(g, -26, -236, 13, col, { shape: 'greedy', t }); glowEye(g, 16, -238, 13, col, { shape: 'greedy', t });
  // the grin: a glowing crescent with jagged teeth
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -146, 0, 0, -146, 80); gr.addColorStop(0, alpha(col, 0.35)); gr.addColorStop(1, alpha(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, -146, 80, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.moveTo(-50, -164); for (let i = 0; i <= 10; i++) g.lineTo(-50 + i * 10, -164 + (i % 2 ? 10 : 0)); g.quadraticCurveTo(32, -118, 0, -116); g.quadraticCurveTo(-32, -118, -50, -164); g.closePath();
  g.fillStyle = '#fff3dc'; g.fill(); g.fillStyle = alpha(col, 0.55); g.fill();
  g.restore();
  const r = rng(Math.floor(t * 4)); for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1; ell(g, x + (r() - 0.5) * 120 * k, y - (110 - ph * 110) * k, 4 * k, 3 * k, '#c9913f', { line: null, t }); }
}

// ---------------- LKK (Log Kya Kahenge): a crowd of shadow heads melted into one mass; every head has narrow pink eyes, the whispers float up ----------------
export function shLkk(g, x, y, R, t, o = {}) {
  const k = R / 100, col = SHADOW.lkk, { whispers = ['log kya kahenge...', 'Sharma ji ka beta...', 'abhi tak job nahi?'], point = true } = o;
  g.save(); g.translate(x, y); g.scale(k, k);
  const H = [[-104, -186, 42], [-44, -232, 50], [24, -246, 52], [88, -214, 46], [132, -160, 36], [-142, -134, 34]];
  const heads = H.map(([px, py, r], i) => ellPts(px, py + Math.sin(t * 1.4 + i) * 3, r, r * 1.04, 18, i));
  const base = ellPts(0, -92, 160, 100, 28), arm = point ? [limb([[118, -120], [170, -138], [214, -150]], 26, 14)] : [];
  shadowBody(g, [base, ...heads, ...arm], t, { seed: 61, hatch: -Math.PI / 2 + 0.25 });
  H.forEach(([px, py, r], i) => { const yy = py + Math.sin(t * 1.4 + i) * 3, er = r * 0.2; glowEye(g, px - r * 0.36, yy, er, col, { shape: 'slit', rot: 0.15, t }); glowEye(g, px + r * 0.36, yy, er, col, { shape: 'slit', rot: -0.15, t }); });
  g.restore();
  whispers.forEach((s, i) => whisper(g, s, x + [-40, 60, 0][i % 3] * k, y - [318, 362, 404][i % 3] * k, 30 * k, '#8e2a5a', t, i));
}
