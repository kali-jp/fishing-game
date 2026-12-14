/** Species, tackle and water of Willowbend. Nothing here is taken from another game. */

export const CREEL_LIMIT = 6;
export const SAVE_KEY = 'willowbend-v1';

export const ZONES = [
  { id: 'shallows', name: 'Shallows', x0: 250, x1: 470 },
  { id: 'reeds', name: 'Reed margin', x0: 470, x1: 690 },
  { id: 'current', name: 'Current', x0: 690, x1: 900 },
  { id: 'deep', name: 'Deep pool', x0: 900, x1: 1090 },
  { id: 'willow', name: 'Willow shade', x0: 1090, x1: 1240 },
];

export const RODS = {
  hazel: {
    id: 'hazel', name: 'Hazel Wand', price: 0, reach: 0.55, control: 0.175, reel: 0.92,
    blurb: 'Short and forgiving. The pool is out of reach.',
  },
  ash: {
    id: 'ash', name: 'Ash River', price: 90, reach: 0.84, control: 0.145, reel: 1.05,
    blurb: 'Reaches the deep pool.',
  },
  yew: {
    id: 'yew', name: 'Yew Spine', price: 240, reach: 1, control: 0.112, reel: 1.2,
    blurb: 'The willow shade. The run is yours to hold.',
  },
};

export const LINES = {
  hair: {
    id: 'hair', name: 'Horsehair', price: 0, strength: 0.68, bite: 1.24,
    blurb: 'Quiet in the water. Parts on a brute.',
  },
  silk: {
    id: 'silk', name: 'River Silk', price: 60, strength: 1.05, bite: 1,
    blurb: 'The balanced line.',
  },
  braid: {
    id: 'braid', name: 'Wire Braid', price: 150, strength: 1.55, bite: 0.78,
    blurb: 'Holds a king. Shy fish turn away.',
  },
};

export const LURES = {
  worm: { id: 'worm', name: 'Red Worm', price: 0, blurb: 'Perch, bellmud, ribbon eels.' },
  fly: { id: 'fly', name: 'Willow Fly', price: 0, blurb: 'Dawn risers and the willow ghost.' },
  spoon: { id: 'spoon', name: 'Brass Spoon', price: 32, blurb: 'Flash for pike and riffle silver.' },
  spinner: { id: 'spinner', name: 'Tin Spinner', price: 36, blurb: 'Works the current.' },
  dough: { id: 'dough', name: 'Honey Dough', price: 24, blurb: 'Lantern bellies and bellmud.' },
  crank: { id: 'crank', name: 'Green Crank', price: 68, blurb: 'Deep divers. Sometimes a king.' },
};

export const LURE_ORDER = ['worm', 'fly', 'spoon', 'spinner', 'dough', 'crank'];

/**
 * Hours are ranges on a 24-hour clock. `bold` fish ignore a visible line.
 * `rare` fish grow more willing when you release something worth keeping.
 * Fight numbers: surge (how often it runs), pull, run (line it takes), tire, distance in metres.
 */
export const SPECIES = [
  {
    id: 'shiner', name: 'Copper Shiner', minKg: 0.05, maxKg: 0.18, perKg: 52, cm: 14,
    zones: ['shallows', 'reeds'], hours: [[5, 21]], lures: ['worm', 'fly', 'spinner', 'dough'],
    chance: 5, bold: false, rare: false, nibbles: 2, window: 0.7,
    surge: 0.15, pull: 0.32, run: 0.35, tire: 1.35, distance: 18, depth: 'top',
    look: { len: 72, h: 0.16, tail: 'fork', snout: 'point', color: '#e08a45', belly: '#f6d7b0', mark: '#a85a28', pattern: 'none', dorsal: 'short' },
  },
  {
    id: 'amber', name: 'Barred Amber', minKg: 0.25, maxKg: 0.95, perKg: 38, cm: 28,
    zones: ['reeds', 'shallows'], hours: [[6, 12]], lures: ['worm', 'spinner'],
    chance: 3.2, bold: false, rare: false, nibbles: 1, window: 0.64,
    surge: 0.38, pull: 0.5, run: 0.5, tire: 1.05, distance: 18, depth: 'mid',
    look: { len: 118, h: 0.28, tail: 'fan', snout: 'blunt', color: '#e0a04a', belly: '#f6e6c4', mark: '#6a3418', pattern: 'bars', dorsal: 'long' },
  },
  {
    id: 'pike', name: 'Reed Pike', minKg: 1.2, maxKg: 4.2, perKg: 28, cm: 72,
    zones: ['reeds', 'current'], hours: [[7, 19]], lures: ['spoon', 'spinner', 'crank'],
    chance: 2.1, bold: true, rare: false, nibbles: 0, window: 0.5,
    surge: 0.64, pull: 0.88, run: 0.7, tire: 0.75, distance: 26, depth: 'mid',
    look: { len: 230, h: 0.12, tail: 'fork', snout: 'pike', color: '#6d9464', belly: '#e4ecd4', mark: '#2f4a32', pattern: 'speck', dorsal: 'back' },
  },
  {
    id: 'dace', name: 'Glass Dace', minKg: 0.08, maxKg: 0.28, perKg: 130, cm: 16,
    zones: ['shallows', 'willow'], hours: [[5, 8.5]], lures: ['fly'],
    chance: 2.4, bold: false, rare: false, nibbles: 2, window: 0.72,
    surge: 0.48, pull: 0.36, run: 0.72, tire: 1.25, distance: 15, depth: 'top',
    look: { len: 68, h: 0.15, tail: 'fork', snout: 'point', color: '#d5e6ee', belly: '#f7fbfd', mark: '#8aa8b8', pattern: 'none', dorsal: 'short' },
  },
  {
    id: 'bellmud', name: 'Bellmud', minKg: 1.8, maxKg: 7.5, perKg: 16, cm: 62,
    zones: ['deep'], hours: [[16, 21]], lures: ['worm', 'dough'],
    chance: 2, bold: true, rare: false, nibbles: 1, window: 0.7,
    surge: 0.22, pull: 0.96, run: 0.38, tire: 0.48, distance: 42, depth: 'bottom',
    look: { len: 190, h: 0.22, tail: 'fan', snout: 'whisker', color: '#7a5a3a', belly: '#c4a27a', mark: '#3a2a1c', pattern: 'speck', dorsal: 'short' },
  },
  {
    id: 'silver', name: 'Riffle Silver', minKg: 0.5, maxKg: 2.05, perKg: 30, cm: 42,
    zones: ['current'], hours: [[9, 16]], lures: ['spinner', 'spoon'],
    chance: 2.5, bold: false, rare: false, nibbles: 1, window: 0.58,
    surge: 0.58, pull: 0.62, run: 0.78, tire: 0.9, distance: 26, depth: 'mid',
    look: { len: 140, h: 0.16, tail: 'fork', snout: 'point', color: '#d5dde3', belly: '#f7f8f8', mark: '#3d4c5a', pattern: 'spots', dorsal: 'short' },
  },
  {
    id: 'ghost', name: 'Willow Ghost', minKg: 0.7, maxKg: 2.6, perKg: 40, cm: 46,
    zones: ['willow'], hours: [[5, 9], [17, 20.6]], lures: ['fly'],
    chance: 1.7, bold: false, rare: false, nibbles: 2, window: 0.6,
    surge: 0.52, pull: 0.64, run: 0.68, tire: 0.85, distance: 28, depth: 'mid',
    look: { len: 156, h: 0.18, tail: 'fan', snout: 'point', color: '#8aa06a', belly: '#f3ead8', mark: '#e7b7c4', pattern: 'spots', dorsal: 'short' },
  },
  {
    id: 'lantern', name: 'Lantern Belly', minKg: 2.5, maxKg: 9, perKg: 24, cm: 64,
    zones: ['deep'], hours: [[11, 18]], lures: ['dough', 'worm'],
    chance: 1.85, bold: true, rare: false, nibbles: 1, window: 0.68,
    surge: 0.32, pull: 0.84, run: 0.46, tire: 0.55, distance: 48, depth: 'bottom',
    look: { len: 210, h: 0.32, tail: 'fork', snout: 'blunt', color: '#8d6232', belly: '#f0a04a', mark: '#f6d38a', pattern: 'scales', dorsal: 'long' },
  },
  {
    id: 'ribbon', name: 'Night Ribbon', minKg: 0.35, maxKg: 1.45, perKg: 48, cm: 58,
    zones: ['reeds', 'deep'], hours: [[18, 21]], lures: ['worm'],
    chance: 2.2, bold: true, rare: false, nibbles: 0, window: 0.55,
    surge: 0.66, pull: 0.5, run: 0.9, tire: 1, distance: 22, depth: 'bottom',
    look: { len: 180, h: 0.07, tail: 'eel', snout: 'point', color: '#243032', belly: '#6a7874', mark: '#d5d8c8', pattern: 'speck', dorsal: 'long' },
  },
  {
    id: 'king', name: 'King of the Bend', minKg: 5, maxKg: 14, perKg: 36, cm: 98,
    zones: ['deep', 'current'], hours: [[8, 20]], lures: ['crank', 'spoon'],
    chance: 0.28, bold: true, rare: true, nibbles: 0, window: 0.48,
    surge: 0.72, pull: 1, run: 0.74, tire: 0.42, distance: 60, depth: 'bottom',
    look: { len: 300, h: 0.2, tail: 'fork', snout: 'whisker', color: '#c4a15a', belly: '#f3e6c0', mark: '#5a3e1c', pattern: 'scales', dorsal: 'short' },
  },
  {
    id: 'moon', name: 'Moonscale', minKg: 0.4, maxKg: 1.35, perKg: 150, cm: 28,
    zones: ['willow', 'shallows'], hours: [[18.5, 21]], lures: ['fly'],
    chance: 0.42, bold: false, rare: true, nibbles: 2, window: 0.66,
    surge: 0.42, pull: 0.55, run: 0.6, tire: 0.95, distance: 22, depth: 'top',
    look: { len: 108, h: 0.36, tail: 'round', snout: 'blunt', color: '#c5d5e4', belly: '#f7f9fb', mark: '#f4f0d8', pattern: 'scales', dorsal: 'short' },
  },
];

export const TRASH = [
  {
    id: 'boot', name: 'Sodden Boot', minKg: 0.7, maxKg: 1.1, perKg: 0, cm: 32,
    zones: [], hours: [[0, 24]], lures: [], chance: 0, bold: true, rare: false,
    nibbles: 0, window: 0.6, surge: 0, pull: 0.2, run: 0.1, tire: 2, distance: 6, depth: 'bottom',
    trash: true,
    look: { len: 90, h: 0.34, tail: 'none', snout: 'blunt', color: '#6b4a32', belly: '#3e2c22', mark: '#8a9a62', pattern: 'boot', dorsal: 'short', kind: 'boot' },
  },
  {
    id: 'tin', name: 'Tin Cup', minKg: 0.12, maxKg: 0.22, perKg: 0, cm: 10,
    zones: [], hours: [[0, 24]], lures: [], chance: 0, bold: true, rare: false,
    nibbles: 0, window: 0.6, surge: 0, pull: 0.1, run: 0.1, tire: 2, distance: 4, depth: 'bottom',
    trash: true,
    look: { len: 54, h: 0.4, tail: 'none', snout: 'blunt', color: '#b7c2c6', belly: '#8d989c', mark: '#eef2f2', pattern: 'tin', dorsal: 'short', kind: 'tin' },
  },
];

const BY_ID = new Map();
for (const spec of SPECIES) BY_ID.set(spec.id, spec);
for (const spec of TRASH) BY_ID.set(spec.id, spec);

export function speciesById(id) {
  return BY_ID.get(id) ?? null;
}

export function zoneById(id) {
  for (let i = 0; i < ZONES.length; i += 1) {
    if (ZONES[i].id === id) return ZONES[i];
  }
  return ZONES[0];
}

export function zoneAt(x) {
  for (let i = 0; i < ZONES.length; i += 1) {
    const zone = ZONES[i];
    if (x >= zone.x0 && x < zone.x1) return zone;
  }
  if (x >= ZONES[ZONES.length - 1].x1) return ZONES[ZONES.length - 1];
  return ZONES[0];
}

export function gearOf(state) {
  const rod = RODS[state.rod] ?? RODS.hazel;
  const line = LINES[state.line] ?? LINES.hair;
  const lure = LURES[state.lure] ?? LURES.worm;
  return {
    reach: rod.reach,
    control: rod.control,
    reelRate: rod.reel,
    strength: line.strength,
    bite: line.bite,
    rod,
    line,
    lure,
  };
}

export function shopRows() {
  const rows = [];
  for (const id of ['ash', 'yew']) rows.push({ kind: 'rod', item: RODS[id] });
  for (const id of ['silk', 'braid']) rows.push({ kind: 'line', item: LINES[id] });
  for (const id of ['spoon', 'spinner', 'dough', 'crank']) rows.push({ kind: 'lure', item: LURES[id] });
  return rows;
}
