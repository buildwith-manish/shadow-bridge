/* Fixall: difficulty added to existing levels by ADDING screens (copies of screens the level already taught), never by nudging
 * the cliff screens. `ins` puts copies before the last screen (the finale stays last), `app` appends screens after the original
 * ones (a level whose tests pin its first screens) and moves the door to the new last screen. A copy of a last screen loses its door. */
const strip = (scr) => { const o = { ...scr }; delete o.exitX; delete o.runner; return o; };

export const ins = (...idx) => (s) => [...s.slice(0, -1), ...idx.map((i) => (i === s.length - 1 ? strip(s[i]) : s[i])), s[s.length - 1]];

export const app = (...extra) => (s) => {
  const last = s[s.length - 1];
  const mid = extra.map(strip);
  mid[mid.length - 1] = { ...mid[mid.length - 1], exitX: last.exitX };
  return [...s.slice(0, -1), strip(last), ...mid];
};

/** Levels 25-35 (see docs/progress/fixall.md for the probe numbers behind each choice). */
export const ADDED = {
  26: ins(3, 3, 3), // 26.1 keeps its no-trap rule: three more copies of the "controls return halfway" screen
  28: ins(4), // a second turning-mirror screen
  34: ins(3, 3, 3), // three more plain-shadow Biter screens
  35: ins(2) // a second "teeth close left to right" screen
};
