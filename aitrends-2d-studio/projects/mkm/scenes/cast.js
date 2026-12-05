// scenes/cast.js — "Roz Show Up Karo" (dialogue film, no narrator). One saturated signature item each.
export const HERO = {
  name: 'hero', skin: '#c98b5e', skinShade: '#a86e47', cheek: '#e2857a', hair: '#231c20', brow: '#231c20', eye: '#231c20', stubble: '#231c20',
  top: 'hoodie', topColor: '#f2b33d', topShade: '#cf8f22',      // signature: mustard-yellow hoodie
  legs: '#3a3346', shoes: '#f4efe6', shoeAccent: '#d9534f',
};
export const FRIEND = {
  name: 'rohan', skin: '#b97b52', skinShade: '#9a6240', cheek: '#dc7f72', hair: '#1a1416', brow: '#1a1416', eye: '#1a1416', stubble: '#1a1416',
  hairStyle: 'cap', hat: '#2f9e8f',                              // signature: teal cap
  top: 'tee', topColor: '#e9e4dc', topShade: '#c9c2b8', legs: '#3a4a5a', shoes: '#f4efe6', shoeAccent: '#2f9e8f',
};
export const DOUBT = { ink: '#15111a', eye: '#ffd54a' };       // signature: glowing yellow eyes
export const PAL = { paper: '#f3e7d3', paperLine: '#b9cbe3', pencil: '#4a4048', redPen: '#d64a33', gold: '#f2b33d', sticky: '#ffe27a', stickyPink: '#ffb3c1' };

// ---- "Mann Ke Monster" series: Arjun (= HERO) vs the monsters of his own habits. One signature colour per monster. ----
export const MON = {
  kal:     { body: '#a48ad8', shade: '#7d64b5', belly: '#cdbcf0', cheek: '#f29ab0' },                 // procrastination: lavender
  scrollu: { body: '#1f2546', shade: '#141831', scrA: '#5ee7f0', scrB: '#7b61ff', glow: '#3fd0e0' },  // phone addiction: cyan screen
  adhoora: { body: '#f2735a', shade: '#c9533e', sketch: '#8a8296' },                                  // starts and quits: half-drawn coral
  dhundh:  { body: '#bcc5d3', shade: '#939fb3', hi: '#e6ebf2' },                                      // no clarity: fog grey-blue
  chatora: { body: '#f39a2b', shade: '#c86f12', hi: '#ffd27a', syrup: '#ffb847' },                    // junk food / health: jalebi orange
  lkk:     { body: '#9c4a6a', shade: '#74304c', hi: '#c27896' },                                       // Log Kya Kahenge: comparison, judgement (the boss)
  chhotu:  { pot: '#c96a3f', potShade: '#a3502c', leaf: '#7cc35a', leafShade: '#4f9a3a', flower: '#ffd23f' },   // Aadat, the habit sprout (ally)
};

// Shadow monsters: hand-drawn charcoal scribble shadows. Each problem has its own silhouette and its own eye glow.
export const SHADOW = {
  core: '#2a2432', ink: '#15111a',
  kal: '#c9a8ff', scrollu: '#5ee7f0', adhoora: '#ff8a6a', dhundh: '#dfe8ff', chatora: '#ffb347', lkk: '#ff7ab6',
  tab: { kal: '#7d5fc4', scrollu: '#1f8fb0', adhoora: '#d9573f', dhundh: '#6b7890', chatora: '#d9822b', lkk: '#b8467f' },
};
