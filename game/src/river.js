/** Zones, the fish already in the river, and what will take the bait. */

import { dayPart, hourIn } from './clock.js';
import { SPECIES, TRASH, ZONES, gearOf, speciesById, zoneAt, zoneById } from './config.js';
import { lengthCm, priceFish } from './economy.js';
import { SURFACE } from './geom.js';
import { clamp } from './math.js';

export { zoneAt, zoneById };

const DEPTH_Y = { top: 390, mid: 490, bottom: 590 };

export function spawnSwimmers(state) {
  const hour = state.minute / 60;
  const list = [];
  let guard = 0;
  while (list.length < 8 && guard < 40) {
    guard += 1;
    const spec = SPECIES[Math.floor(state.rng() * SPECIES.length)];
    if (!hourIn(spec.hours, hour)) continue;
    const zone = zoneById(spec.zones[Math.floor(state.rng() * spec.zones.length)]);
    const span = spec.maxKg - spec.minKg;
    const kg = spec.minKg + span * (0.25 + state.rng() * 0.6);
    list.push(makeSwimmer(state, spec, zone, kg, false));
  }
  state.swimmers = list;
}

function makeSwimmer(state, spec, zone, kg, interested) {
  const pad = 24;
  const x = zone.x0 + pad + state.rng() * Math.max(10, zone.x1 - zone.x0 - pad * 2);
  const base = DEPTH_Y[spec.depth] ?? 480;
  return {
    specId: spec.id,
    zone: zone.id,
    x,
    y: base + (state.rng() - 0.5) * 36,
    dir: state.rng() < 0.5 ? -1 : 1,
    phase: state.rng() * Math.PI * 2,
    freq: 1.2 + state.rng() * 1.4,
    amp: 5 + state.rng() * 7,
    speed: 18 + state.rng() * 28,
    kg,
    interested,
  };
}

export function stepSwimmers(state, dt) {
  const bobber = state.bobber;
  for (let i = 0; i < state.swimmers.length; i += 1) {
    const fish = state.swimmers[i];
    const zone = zoneById(fish.zone);
    if (fish.interested && bobber && (state.phase === 'wait' || state.phase === 'bite' || state.phase === 'fly')) {
      const dx = bobber.x - fish.x;
      fish.dir = dx < 0 ? -1 : 1;
      fish.x += clamp(dx, -1, 1) * fish.speed * 1.6 * dt;
      fish.y += (bobber.y + 42 - fish.y) * Math.min(1, dt * 0.7);
    } else {
      fish.x += fish.dir * fish.speed * dt;
      if (fish.x < zone.x0 + 16) fish.dir = 1;
      if (fish.x > zone.x1 - 16) fish.dir = -1;
    }
    fish.phase += dt * fish.freq;
  }
}

export function swimmerPoint(fish, time) {
  return {
    x: fish.x,
    y: fish.y + Math.sin(fish.phase + time * 0.4) * fish.amp * 0.35,
  };
}

/**
 * Decide what this cast can catch. A lure, a spot and an hour either agree
 * or they don't — the float then sits quiet, or it brings up a boot.
 */
export function planBite(state, x) {
  const zone = zoneAt(x);
  const hour = state.minute / 60;
  const gear = gearOf(state);
  const matches = [];
  for (let i = 0; i < SPECIES.length; i += 1) {
    const spec = SPECIES[i];
    if (!spec.zones.includes(zone.id)) continue;
    if (!hourIn(spec.hours, hour)) continue;
    if (!spec.lures.includes(state.lure)) continue;
    let weight = spec.chance * gear.bite;
    if (state.line === 'braid' && !spec.bold) weight *= 0.72;
    if (spec.rare) weight *= 1 + state.favor * 0.28;
    else weight *= 1 + state.favor * 0.04;
    matches.push({ spec, weight });
  }

  const emptyChance = matches.length === 0 ? 0.55 : 0.04;
  const trashChance = matches.length === 0 ? 0.4 : 0.055;
  const roll = state.rng();
  if (roll < emptyChance) {
    return {
      spec: null,
      zone,
      nibbles: [],
      biteAt: 5.4,
      window: 0,
      giveup: 5.4,
      trash: false,
      quiet: true,
    };
  }
  if (roll < emptyChance + trashChance || matches.length === 0) {
    const spec = TRASH[Math.floor(state.rng() * TRASH.length)];
    return schedule(state, spec, zone, true);
  }

  let total = 0;
  for (let i = 0; i < matches.length; i += 1) total += matches[i].weight;
  let pick = state.rng() * total;
  let chosen = matches[matches.length - 1].spec;
  for (let i = 0; i < matches.length; i += 1) {
    pick -= matches[i].weight;
    if (pick <= 0) {
      chosen = matches[i].spec;
      break;
    }
  }
  return schedule(state, chosen, zone, false);
}

function schedule(state, spec, zone, trash) {
  const span = spec.maxKg - spec.minKg;
  let skew = spec.rare ? state.rng() ** 1.35 : 0.2 + state.rng() * 0.75;
  let kg = spec.minKg + span * skew;
  kg *= 1 + state.favor * 0.012;
  kg = clamp(kg, spec.minKg, spec.maxKg);
  const nibbles = [];
  const nibbleCount = trash ? 0 : spec.nibbles;
  let cursor = 0.85 + state.rng() * 0.7;
  for (let i = 0; i < nibbleCount; i += 1) {
    nibbles.push(cursor);
    cursor += 0.55 + state.rng() * 0.45;
  }
  const biteAt = cursor + (nibbleCount === 0 ? 0.35 + state.rng() * 0.9 : 0.42 + state.rng() * 0.35);
  const speed = 0.82 + (1.15 - Math.min(gearBitePace(state), 1.2)) * 0.25;
  const scale = speed;
  return {
    spec,
    kg: Math.round(kg * 100) / 100,
    cm: lengthCm(spec, kg),
    reeds: priceFish(spec, kg),
    zone,
    nibbles: nibbles.map((t) => t * scale),
    biteAt: biteAt * scale,
    window: spec.window,
    giveup: biteAt * scale + spec.window,
    trash,
    quiet: false,
    when: dayPart(state.minute),
    lure: gearOf(state).lure.name,
  };
}

function gearBitePace(state) {
  return gearOf(state).bite;
}

/** Steer one swimmer of the biting species toward the float, or invent one. */
export function markInterested(state, plan, x) {
  if (!plan.spec) return;
  let found = null;
  for (let i = 0; i < state.swimmers.length; i += 1) {
    const fish = state.swimmers[i];
    if (fish.specId === plan.spec.id && fish.zone === plan.zone.id) {
      found = fish;
      break;
    }
  }
  if (!found) {
    found = makeSwimmer(state, plan.spec, plan.zone, plan.kg, true);
    found.x = clamp(x + 80, plan.zone.x0 + 10, plan.zone.x1 - 10);
    state.swimmers.push(found);
  }
  found.interested = true;
  found.kg = plan.kg;
  for (let i = 0; i < state.swimmers.length; i += 1) {
    if (state.swimmers[i] !== found) state.swimmers[i].interested = false;
  }
}

export function clearInterest(state) {
  for (let i = 0; i < state.swimmers.length; i += 1) state.swimmers[i].interested = false;
}

export function bobberY() {
  return SURFACE;
}

export function specOfSwimmer(fish) {
  return speciesById(fish.specId);
}
