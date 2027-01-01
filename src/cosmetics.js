/* Cosmetics: colour and texture only. Nothing here reaches the simulation, hitboxes or hazard tells.
 * `price` = sold for coins. `level` = a reward for clearing that level, never sold. No red or rose lamp: red marks a gap. */
export const SLOTS = [
  { id: 'lamp', name: 'Lamp' },
  { id: 'walker', name: 'Walker' },
  { id: 'stones', name: 'Stones' },
  { id: 'trail', name: 'Trails' }
];

export const ITEMS = [
  { slot: 'lamp', id: 'gold', name: 'Gold flame', free: true, core: '#fbbf24', heart: '#fffbeb', bloom: ['254, 243, 199', '251, 191, 36', '245, 158, 11'] },
  { slot: 'lamp', id: 'green', name: 'Green lantern', level: 20, core: '#34d399', heart: '#ecfdf5', bloom: ['209, 250, 229', '52, 211, 153', '16, 185, 129'] },
  { slot: 'lamp', id: 'frost', name: 'Blue flame', price: 100, core: '#38bdf8', heart: '#f0f9ff', bloom: ['224, 242, 254', '56, 189, 248', '14, 165, 233'] },
  { slot: 'lamp', id: 'violet', name: 'Violet flame', price: 150, core: '#a78bfa', heart: '#f5f3ff', bloom: ['237, 233, 254', '167, 139, 250', '139, 92, 246'] },
  { slot: 'lamp', id: 'moon', name: 'Moon pearl', price: 200, core: '#e2e8f0', heart: '#ffffff', bloom: ['248, 250, 252', '203, 213, 225', '148, 163, 184'] },

  { slot: 'walker', id: 'blue', name: 'Blue cloak', free: true, cloak: '#38bdf8', scarf: '#fbbf24' },
  { slot: 'walker', id: 'stone', name: 'Cracked-stone cloak', level: 10, cloak: '#94a3b8', scarf: '#fbbf24', crack: '#334155' },
  { slot: 'walker', id: 'mirror', name: 'Mirror cloak', level: 30, cloak: '#cbd5e1', scarf: '#fbbf24', sheen: true },
  { slot: 'walker', id: 'teal', name: 'Teal cloak', price: 120, cloak: '#2dd4bf', scarf: '#f8fafc' },
  { slot: 'walker', id: 'dusk', name: 'Dusk cloak', price: 180, cloak: '#a78bfa', scarf: '#fde68a' },

  { slot: 'stones', id: 'slate', name: 'Slate', free: true },
  { slot: 'stones', id: 'brick', name: 'Brickwork', price: 150 },
  { slot: 'stones', id: 'moss', name: 'Mossy', price: 200 },
  { slot: 'stones', id: 'carved', name: 'Carved', price: 250 },

  { slot: 'trail', id: 'dust', name: 'Dust', free: true, colors: ['203, 213, 225'], shape: 'dot' },
  { slot: 'trail', id: 'sparks', name: 'Gold sparks', price: 100, colors: ['251, 191, 36', '253, 230, 138'], shape: 'spark' },
  { slot: 'trail', id: 'stardust', name: 'Stardust', price: 150, colors: ['56, 189, 248', '224, 242, 254'], shape: 'star' },
  { slot: 'trail', id: 'fireflies', name: 'Fireflies', price: 200, colors: ['52, 211, 153', '253, 230, 138'], shape: 'glow' }
];

export const itemOf = (slot, id) => ITEMS.find((i) => i.slot === slot && i.id === id);
export const defaultOf = (slot) => ITEMS.find((i) => i.slot === slot && i.free);
