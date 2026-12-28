// Temporary: easing variants, edits on the raw screens of a level.
const w = (s, i, v) => { s[i].blocks[0].w = v; };
const sp = (s, i, v) => { s[i].moths.forEach((m) => { m.speed = v; }); };
export const VARIANTS = {
  '21a': (s) => sp(s, 3, 76),
  '21b': (s) => sp(s, 3, 72),
  '21c': (s) => w(s, 3, 270),
  '21d': (s) => w(s, 3, 280),
  '21e': (s) => { s[3].moths[0].at = 450; },
  '25k': (s) => { sp(s, 3, 82); w(s, 0, 156); },
  '25l': (s) => { sp(s, 3, 78); w(s, 0, 160); },
  '25m': (s) => { w(s, 3, 284); w(s, 0, 158); },
  '25n': (s) => { sp(s, 3, 80); sp(s, 0, 34); },
  '25o': (s) => { s[3].moths[0].at = 470; w(s, 0, 158); }
};
