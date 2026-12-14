/** What a fish is worth, what the day is worth, and the boathouse trade. */

import { CREEL_LIMIT, LINES, LURES, RODS, gearOf, shopRows, speciesById } from './config.js';
import { clamp } from './math.js';

export function priceFish(spec, kg) {
  if (!spec || spec.perKg <= 0) return 0;
  const span = spec.maxKg - spec.minKg;
  const heft = span > 0 ? clamp((kg - spec.minKg) / span, 0, 1) : 0.5;
  const multiplier = 0.75 + heft * 0.7;
  return Math.max(1, Math.round(spec.perKg * kg * multiplier));
}

export function lengthCm(spec, kg) {
  if (!spec || !spec.cm) return 0;
  const mid = (spec.minKg + spec.maxKg) / 2 || spec.minKg || 1;
  return Math.max(1, Math.round(spec.cm * Math.pow(Math.max(kg, 0.01) / mid, 0.33)));
}

export function creelValue(state) {
  let sum = 0;
  for (let i = 0; i < state.creel.length; i += 1) sum += state.creel[i].reeds;
  return sum;
}

/** Kept fish plus what the boathouse already paid today. */
export function dayWorth(state) {
  return state.banked + creelValue(state);
}

export function formatKg(kg) {
  return `${kg.toFixed(2)} kg`;
}

export function formatReeds(amount) {
  return `${Math.round(amount)} reeds`;
}

export function sellCreel(state) {
  const sum = creelValue(state);
  if (sum <= 0 || state.creel.length === 0) return 0;
  state.money += sum;
  state.banked += sum;
  state.creel = [];
  return sum;
}

export function ownedList(state, kind) {
  if (kind === 'rod') return state.owned.rods;
  if (kind === 'line') return state.owned.lines;
  return state.owned.lures;
}

export function equippedId(state, kind) {
  if (kind === 'rod') return state.rod;
  if (kind === 'line') return state.line;
  return state.lure;
}

export function catalog() {
  return shopRows();
}

/**
 * Buy a piece of tackle if it is not owned, then equip it.
 * Returns 'equipped', 'bought' or 'poor'.
 */
export function buyOrEquip(state, kind, id) {
  const table = kind === 'rod' ? RODS : kind === 'line' ? LINES : LURES;
  const item = table[id];
  if (!item) return 'poor';
  const owned = ownedList(state, kind);
  if (!owned.includes(id)) {
    if (state.money < item.price) return 'poor';
    state.money -= item.price;
    owned.push(id);
  }
  if (kind === 'rod') state.rod = id;
  else if (kind === 'line') state.line = id;
  else state.lure = id;
  return owned.includes(id) && item.price > 0 && state.money >= 0 ? (item.price > 0 ? 'ok' : 'equipped') : 'equipped';
}

export function makeFish(spec, kg, where, when, lureName) {
  const reeds = priceFish(spec, kg);
  return {
    id: spec.id,
    name: spec.name,
    kg: Math.round(kg * 100) / 100,
    cm: lengthCm(spec, kg),
    reeds,
    where,
    when,
    lure: lureName,
    trash: Boolean(spec.trash),
  };
}

/** Release a kept fish. A real fish returned to the river raises favor. */
export function releaseKept(state, index) {
  if (index < 0 || index >= state.creel.length) return null;
  const fish = state.creel.splice(index, 1)[0];
  state.released.push(fish);
  if (!fish.trash && fish.kg >= 0.4) state.favor = Math.min(8, state.favor + 1);
  return fish;
}

export function keepPending(state) {
  const fish = state.pending;
  if (!fish) return null;
  let dropped = null;
  if (!fish.trash && state.creel.length >= CREEL_LIMIT) {
    let low = 0;
    for (let i = 1; i < state.creel.length; i += 1) {
      if (state.creel[i].reeds < state.creel[low].reeds) low = i;
    }
    dropped = releaseKept(state, low);
  }
  if (!fish.trash) state.creel.push(fish);
  else state.released.push(fish);
  state.pending = null;
  return { kept: fish, dropped };
}

export function releasePending(state) {
  const fish = state.pending;
  if (!fish) return null;
  state.released.push(fish);
  if (!fish.trash && fish.kg >= 0.4) state.favor = Math.min(8, state.favor + 1);
  state.pending = null;
  return fish;
}

export function describeGear(state) {
  const gear = gearOf(state);
  return `${gear.rod.name} · ${gear.line.name} · ${gear.lure.name}`;
}

export function fishRecord(id) {
  return speciesById(id);
}
