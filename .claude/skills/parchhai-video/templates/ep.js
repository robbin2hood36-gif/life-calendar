// __SLUG__: the shots of this episode. One registerShot per id in story/shots.json. t = seconds since the shot started.
// Shared series library (do not copy it, import it): /projects/mkm/scenes/lib/
//   toon.js      Arjun/Rohan rig: person(), bust(), pushup(), hand() text, box/ell/shape/stroke (hand-drawn, boiling lines)
//   parchhai.js  the shadow forms pKal, pScrollu, pAdhoora, pDhundh, pChatora, pLkk (+ { night: true } for the rim glow),
//                and shadowFigure() to turn ANY pose of Arjun into his hand-drawn shadow
//   night.js     Night Ink set pieces: nightBg, floorLine, nightWindow, sideTable, nightBed, scoreStrip, stamp, kalReach, nightKal
//   monsters.js  props: clockObj (KAL alarm), chhotu (habit plant), heart
import { E, registerShot, clamp, lerp, ease, prog, alpha, glow } from '/engine/core.js';
import { LINE, shape, ell, box, stroke, hand, person, bust, pushup, blinkAt } from '/projects/mkm/scenes/lib/toon.js';
import { pKal, pScrollu, pAdhoora, pDhundh, pChatora, pLkk, shadowFigure, figure, headOf, eyes } from '/projects/mkm/scenes/lib/parchhai.js';
import { CHALK, NIGHT, ch, nightBg, floorLine, nightWindow, sideTable, nightBed, scoreStrip, stamp, kalReach, nightKal, L169, L916 } from '/projects/mkm/scenes/lib/night.js';
import { clockObj, chhotu, heart } from '/projects/mkm/scenes/lib/monsters.js';
import { HERO, FRIEND, SHADOW } from '/projects/mkm/scenes/cast.js';

// starter shot: the tested 8-second "Kal snoozes the alarm" beat. Replace it with this episode's own shots.
registerShot('s01', { draw(g, t) {
  nightKal(g, Math.min(t, 8), __LAYOUT__);
} });
