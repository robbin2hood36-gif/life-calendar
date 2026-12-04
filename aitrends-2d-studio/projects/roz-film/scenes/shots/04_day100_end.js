// shots/04_day100_end.js — H: Day 100 (mirror, tiny Doubt, "Ho raha hai. Roz."), Z: end cards.
import { E, registerShot, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, alpha, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { shotCam, toScreen, darkness, lightPool, castShadow, texture } from '../lib/cine.js';
import { LINE, shape, ell, box, stroke, tube, hand, person, head, ARMS, doubt, dayLabel, paper, cam, blinkAt, boil, armsTo, walkArms } from '../lib/toon.js';
import { room, deskFront, TIMES, GY, calendar, sneakers, notebook } from '../lib/sets.js';
import { talkFor, speaking, partial, sparkles } from '../lib/common.js';
import { emote, pow } from '../lib/comic.js';
import { HERO, DOUBT, PAL } from '../cast.js';

const confetti = (g, t, t0) => { const r = rng(4); for (let i = 0; i < 60; i++) { const k = t - t0; if (k < 0) return; const x = 960 + (r() - 0.5) * 300 + (r() - 0.5) * 1400 * Math.min(1, k * 1.5), y = 500 - 500 * k + 900 * k * k * (0.5 + r()) ; g.save(); g.translate(x, y); g.rotate(k * 8 * (r() - 0.5)); g.fillStyle = ['#f2b33d', '#d64a33', '#2f9e8f', '#6f7bc9', '#ffb3c1'][i % 5]; g.fillRect(-8, -12, 16, 24); g.restore(); } };

// h01 — the gold DAY 100 sticker slaps onto the calendar
registerShot('h01', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.1, z1: 1.0 }); const sh = t < 0.4 ? shake(t, 8, 20) : [0, 0];
  layer(g, { ...c, x: sh[0], y: sh[1] }, 1, (g) => { g.fillStyle = TIMES.golden.wall; g.fillRect(-300, -300, 2600, 1800); calendar(g, 560, 170, 800, 820, t, { ticks: 28, total: 28, title: 'APRIL', gold: prog(t, 0.0, 0.35) }); });
  confetti(g, t, 0.2); glow(g, 960, 600, 700, '#ffe9a8', 0.25 * (1 - prog(t, 0.2, 1.5)));
  paper(g);
}});

// h02 — the mirror: calm, confident
registerShot('h02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.08, x0: 30, x1: -10 });
  layer(g, c, 0.8, (g) => { g.fillStyle = '#cfe0e0'; g.fillRect(-300, -300, 2600, 1800); for (let x = -200; x < 2200; x += 120) stroke(g, [[x, -200], [x, 1400]], alpha('#8aa', 0.5), 2, { t, amp: 0.3 }); for (let y = -200; y < 1400; y += 120) stroke(g, [[-200, y], [2200, y]], alpha('#8aa', 0.5), 2, { t, amp: 0.3 });
    glow(g, 960, 60, 500, '#fff1c0', 0.5); box(g, 860, 30, 200, 40, '#f4f0d8', { r: 20, t }); });
  layer(g, c, 1, (g) => {
    box(g, 520, 120, 880, 900, '#b0875f', { r: 60, t, seed: 3, lw: 6 });
    g.save(); g.beginPath(); g.roundRect(560, 160, 800, 820, 40); g.clip(); g.fillStyle = '#bcd6d8'; g.fillRect(500, 100, 900, 900);
    person(g, { x: 960, y: 1500, s: 1.9, t, expr: t > 0.8 ? 'smirk' : 'neutral', arms: armsTo(t, 1.15, ARMS.down, ARMS.thumbs), thumb: t > 1.3, blink: blinkAt(t, 3), legs: 'none' });
    g.globalAlpha = 0.25; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(600, 160); g.lineTo(760, 160); g.lineTo(560, 520); g.lineTo(560, 300); g.fill(); g.restore();
    box(g, 520, 1000, 880, 120, '#f0ece4', { r: 12, t, seed: 4 });
  });
  dayLabel(g, t, 100, 'DAY', { at: 0.2, color: '#f2b33d' }); paper(g);
}});

// h03 — the same corner: a TINY Doubt squeaks "Tumse... nahi hoga..."
registerShot('h03', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.6, z1: 1.7, x0: -580, x1: -570, y0: 230, y1: 240 }); const sp = speaking(info.globalT, 'd20');
  room(g, t, c, { time: 'golden', notes: [], doubt: { x: -60, R: 48, moodE: 'squeak', look: [1, -0.8] } });
  blurLayer(g, 9, (g) => { for (const sx of [-1, 1]) { tube(g, [[1560 + sx * 40, -100], [1570 + sx * 44, 860]], 90, HERO.legs, { t }); ell(g, 1580 + sx * 60, 900, 80, 36, HERO.shoes, { t }); } }, null);
  if (sp) { hand(g, 'tumse... nahi hoga...', E.W * 0.33, E.H * 0.42, { size: 40, color: DOUBT.ink, jitter: 3, t }); }
  paper(g);
}});

// h04 — close-up: he slowly smiles
registerShot('h04', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.18, y0: 10, y1: -30 });
  deskFront(g, t, c, { time: 'golden', heroS: 2.4, heroX: 960, turn: 0.45 * (1 - ease.inOut(prog(t, 0.15, 0.85))), expr: t < 0.7 ? 'neutral' : t < 1.4 ? 'smile' : 'smirk', arms: ARMS.down, window: false, notes: [], look: [0, 0.6], blink: blinkAt(t, 3, 0.5) });
  glow(g, 1600, 150, 600, '#fff1c0', 0.3); emote(g, 'sparkle', 1240, 260, 1.2, t, 1.0); paper(g);
}});

// h05 — he crouches to the tiny Doubt: "Ho raha hai. Roz."
registerShot('h05', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.5, z1: 1.58, x0: -470, x1: -440, y0: 180, y1: 170 }); const tk = talkFor(info.globalT, 'd21');
  room(g, t, c, { time: 'golden', notes: [], extra: (g) => {
    doubt(g, -40, GY, 48, t, { moodE: 'squeak', look: [1, -1] });
    const reach = ease.out(prog(t, 0.3, 1.0));
    person(g, { x: 150, y: GY + 80, s: 0.8, t, lean: -0.1, expr: 'smile', talk: tk, shortHem: true, arms: { l: [0.9 + 0.5 * reach, 0.5 - 0.3 * reach], r: [0.6, 1.5] }, legs: 'none', look: [-1, 0.7] });
    for (const sx of [1, -1]) { tube(g, [[150 + sx * 24, GY - 40], [150 + sx * 62, GY - 125], [150 + sx * 52, GY + 2]], 38, HERO.legs, { t, seed: 50 + sx }); ell(g, 150 + sx * 62, GY + 10, 36, 16, HERO.shoes, { t, seed: 52 + sx }); }
  } });
  if (t > 1.0) emote(g, 'sparkle', 440, 320, 1.3, t, 1.0); paper(g);
}});

// h06 — the Doubt unravels into pencil dust and sparkles
registerShot('h06', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.12 }); const k = ease.inOut(prog(t, 0.15, 1.4));
  layer(g, c, 1, (g) => { g.fillStyle = TIMES.golden.wall; g.fillRect(-300, -300, 2600, 1800); g.fillStyle = TIMES.golden.floor; g.fillRect(-300, 820, 2600, 800);
    doubt(g, 960, 820, 220 * (1 - k * 0.3), t, { alpha: 1 - k, density: 1 - k * 0.8, moodE: 'surprised', eyes: 1 - k });
    const r = rng(8); for (let i = 0; i < 70; i++) { const a = r() * 7, d = k * (120 + r() * 600); g.strokeStyle = alpha(DOUBT.ink, 0.8 * (1 - k)); g.lineWidth = 3; const x = 960 + Math.cos(a) * d, y = 640 + Math.sin(a) * d * 0.6 - k * 120 * r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 10, x + 30 * Math.cos(a), y + 30 * Math.sin(a)); g.stroke(); }
    sparkles(g, t, 960, 600, 360, { n: 30, k: 0.4 + k, a: k, rise: 200 * k }); });
  paper(g);
}});

// h07 — sunrise through the open door: he walks out, sneakers on
registerShot('h07', { draw(g, t, info) {
  const k = ease.inOut(prog(t, 0.2, info.dur)); const c = cam(t, info.dur, { z0: 1.0, z1: 1.12 });
  layer(g, c, 1, (g) => {
    g.fillStyle = TIMES.golden.wall; g.fillRect(-300, -300, 2600, 1800); g.fillStyle = TIMES.golden.floor; g.fillRect(-300, 900, 2600, 600);
    box(g, 700, 160, 520, 760, '#fff3d0', { r: 6, t, seed: 3, lw: 6 }); glow(g, 960, 520, 900, '#fff1c0', 0.55);
    g.fillStyle = alpha('#fff3d0', 0.35); g.beginPath(); g.moveTo(700, 920); g.lineTo(1220, 920); g.lineTo(1700, 1300); g.lineTo(220, 1300); g.fill();
    box(g, 1210, 160, 70, 760, '#8a5a3c', { r: 4, t, seed: 4 });
    const s = lerp(1.25, 0.55, k), x = lerp(1150, 960, k), y = lerp(1250, 900, k), ph = t * 6.5;
    castShadow(g, (gg) => person(gg, { x, y, s, t, back: true, arms: walkArms(ph), legs: 'walk', walkPh: ph, noShadow: true }), { anchor: [x, y], sy: -0.35, skewX: 0.6, a: 0.3 });   // long shadow thrown back by the sunrise
    person(g, { x, y, s, t, back: true, arms: walkArms(ph), legs: 'walk', walkPh: ph });
  });
  FX.dust(g, t, { count: 60, color: '#fff3d0', a: 0.45 }); FX.lensStreak(g, 960, 520, 1800, '#fff0c8', 0.25);
  paper(g);
}});

// z01 — the line, like the reference's "START ANYWAY."
registerShot('z01', { draw(g, t, info) {
  g.fillStyle = '#141018'; g.fillRect(0, 0, E.W, E.H); const wk = prog(t, 0.3, 1.5);
  if (E.cfg.stage) { ['ROZ', 'SHOW UP', 'KARO.'].forEach((w, i) => { const k = ease.outBack(prog(t, 0.3 + i * 0.35, 0.75 + i * 0.35)); g.save(); g.translate(960, 380 + i * 140); g.scale(k, k); hand(g, w, 0, 0, { size: 122, color: i === 1 ? '#f2b33d' : '#f3e7d3', t }); g.restore(); }); }
  else { g.save(); g.beginPath(); g.rect(0, 0, 360 + 1200 * wk, E.H); g.clip(); hand(g, 'ROZ SHOW UP KARO.', 960, 520, { size: 120, color: '#f3e7d3', t }); g.restore(); }
  sparkles(g, t, 960, 520, 500, { n: 14, a: 0.3 * prog(t, 1.4, 2.2) });
  paper(g, 0.18);
}});

// z02 — comment prompt on notebook paper + hero waving
registerShot('z02', { draw(g, t, info) {
  const c = cam(t, info.dur, { z0: 1.0, z1: 1.04 });
  layer(g, c, 1, (g) => { notebook(g, t);
    hand(g, 'Comment mein likho:', 980, 330, { size: 80, color: '#3b2a24' });
    const k = ease.outBack(prog(t, 0.4, 0.8)); g.save(); g.translate(980, 540); g.scale(k, k); g.rotate(-0.05); box(g, -260, -100, 520, 200, '#f2b33d', { r: 30, t, lw: 6 }); hand(g, 'DAY 1', 0, 4, { size: 130, color: '#3b2a24' }); g.restore();
    const s2 = ease.outBack(prog(t, 1.0, 1.3)); g.save(); g.translate(980, 790); g.scale(s2, s2); box(g, -190, -46, 380, 92, '#d64a33', { r: 46, t, lw: 5 }); hand(g, 'SUBSCRIBE', 0, 2, { size: 56, color: '#fff' }); g.restore();
    person(g, { x: 1620, y: 1220, s: 1.05, t, expr: 'big', arms: { l: [0.18, 0.1], r: [2.4, 0.55 + Math.sin(t * 9) * 0.4] }, legs: 'none', blink: blinkAt(t, 3) });
  });
  paper(g);
}});
