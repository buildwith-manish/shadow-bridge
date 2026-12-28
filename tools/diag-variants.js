// Temporary: easing variants, round 2 (final). Edits on the raw screens of a level; screens are numbered from 0.
const w = (s, i, v) => { s[i].blocks[0].w = v; };
const sp = (s, i, v) => { s[i].moths.forEach((m) => { m.speed = v; }); };
export const VARIANTS = {
  '21f': (s) => { w(s, 3, 275); },
  '21g': (s) => { w(s, 3, 270); sp(s, 2, 40); },
  '21h': (s) => { w(s, 3, 270); w(s, 2, 170); },
  '21i': (s) => { w(s, 3, 275); w(s, 2, 170); },
  '21j': (s) => { w(s, 3, 270); s[2].moths[0].stay = 1.3; },
  '21k': (s) => { w(s, 3, 270); w(s, 2, 170); w(s, 1, 156); },
  '25p': (s) => { w(s, 0, 164); w(s, 3, 284); },
  '25q': (s) => { w(s, 0, 168); w(s, 3, 284); },
  '25r': (s) => { w(s, 0, 172); w(s, 3, 284); },
  '25s': (s) => { w(s, 0, 164); sp(s, 3, 78); },
  '25t': (s) => { w(s, 0, 168); sp(s, 3, 78); },
  '25u': (s) => { w(s, 0, 168); w(s, 3, 278); }
};
