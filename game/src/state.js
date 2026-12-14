/** A day on Willowbend: tackle, creel, money and the phase of the cast. */

import { DAY_START } from './clock.js';
import { SAVE_KEY } from './config.js';
import { FISHABLE_X0 } from './geom.js';
import { createRng } from './rng.js';
import { spawnSwimmers } from './river.js';

export function createState(seed, options = {}) {
  const state = {
    seed,
    rng: createRng(seed),
    t: 0,
    minute: DAY_START,
    day: 1,
    money: 24,
    banked: 0,
    favor: 0,
    bestWorth: 0,
    creel: [],
    released: [],
    catchCount: 0,
    rod: 'hazel',
    line: 'hair',
    lure: 'worm',
    owned: { rods: ['hazel'], lines: ['hair'], lures: ['worm', 'fly'] },
    phase: 'aim',
    panel: 'title',
    aimX: 760,
    charge: 0,
    cast: null,
    bobber: null,
    watch: null,
    fight: null,
    pending: null,
    toast: null,
    swimmers: [],
    splashes: [],
    shake: 0,
    frozen: false,
    endOfDay: false,
  };
  if (!options.fresh && !options.shot) loadMeta(state);
  spawnSwimmers(state);
  if (options.shot) state.panel = 'none';
  return state;
}

export function toast(state, text) {
  state.toast = { text, ttl: 2.6 };
}

export function saveMeta(state) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      money: state.money,
      owned: state.owned,
      rod: state.rod,
      line: state.line,
      lure: state.lure,
      bestWorth: state.bestWorth,
      day: state.day,
    }));
  } catch {
    // Private windows can refuse storage. The day still plays.
  }
}

export function loadMeta(state) {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data || typeof data.money !== 'number' || !data.owned) return;
    const rods = Array.isArray(data.owned.rods) ? data.owned.rods : ['hazel'];
    const lines = Array.isArray(data.owned.lines) ? data.owned.lines : ['hair'];
    const lures = Array.isArray(data.owned.lures) ? data.owned.lures : ['worm', 'fly'];
    if (!rods.includes('hazel')) rods.unshift('hazel');
    if (!lines.includes('hair')) lines.unshift('hair');
    if (!lures.includes('worm')) lures.unshift('worm');
    state.owned = { rods, lines, lures };
    state.money = Math.max(0, data.money);
    state.bestWorth = Math.max(0, data.bestWorth || 0);
    state.day = Math.max(1, data.day || 1);
    if (rods.includes(data.rod)) state.rod = data.rod;
    if (lines.includes(data.line)) state.line = data.line;
    if (lures.includes(data.lure)) state.lure = data.lure;
  } catch {
    // A bad save is ignored. The starter kit is still in the creel.
  }
}

export function aimClamp(x) {
  return Math.max(FISHABLE_X0, Math.min(1240, x));
}
