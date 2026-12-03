// scenes/cast.js — "Roz Show Up Karo" cast. Hand-drawn storybook look (custom cartoon rig, scenes/lib/toon.js).
// One saturated signature item per recurring character; keep identical for the whole video.
export const HERO = {
  name: 'tum',
  skin: '#c98b5e', skinShade: '#a86e47', cheek: '#e2857a',
  hair: '#1f1a1c', brow: '#1f1a1c', eye: '#1f1a1c',
  top: 'hoodie', topColor: '#f2b33d', topShade: '#cf8f22',   // signature: mustard-yellow hoodie
  legs: '#3a3346', shoes: '#f4efe6', shoeAccent: '#d9534f',
  line: '#3b2a24',                                             // wobbly outline colour (dark brown)
};
export const DOUBT = {
  name: 'doubt',
  ink: '#16121a', inkSoft: 'rgba(22,18,26,0.55)',            // scribble mass
  eye: '#ffd54a', eyeGlow: 'rgba(255,213,74,0.55)',           // signature: glowing yellow eyes
};
export const FEED = { skin: '#d9a27a', top: '#8a8f9c', line: '#3b2a24' };   // background feed people: muted, no signature colour
export const PAL = {                                          // shared hand-drawn palette (mood colours still come from mood()/S())
  paper: '#f3e7d3', paperLine: '#c9d6e8', pencil: '#4a4048', redPen: '#d64a33', gold: '#f2b33d', sticky: '#ffe27a',
};
