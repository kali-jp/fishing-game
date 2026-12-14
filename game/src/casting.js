/** Charging a cast, the flight of the line, and the moment the hook must be set. */

import { gearOf, zoneAt } from './config.js';
import { FISHABLE_X0, FISHABLE_X1, landingX, rodPose } from './geom.js';
import { clamp } from './math.js';
import { bobberY, clearInterest, markInterested, planBite } from './river.js';

/** Power rises and falls so the release is a decision, not a held button. */
export function chargePower(chargeTime) {
  const wave = Math.sin(Math.min(chargeTime, 3.2) * 2.15);
  return wave * wave;
}

export function beginCharge(state) {
  state.phase = 'charge';
  state.charge = 0;
  state.bobber = null;
  state.watch = null;
  state.fight = null;
}

export function releaseCast(state) {
  const gear = gearOf(state);
  const power = chargePower(state.charge);
  const aim = clamp(state.aimX, FISHABLE_X0, FISHABLE_X1);
  const x = landingX(aim, power, gear.reach);
  const pose = rodPose(0.15);
  const wanted = zoneAt(aim);
  const landed = zoneAt(x);
  state.cast = {
    x0: pose.tip.x,
    y0: pose.tip.y,
    x1: x,
    y1: bobberY(),
    u: 0,
    duration: 0.46,
    power,
    short: wanted.id !== landed.id,
    wanted: wanted.name,
    landed: landed.name,
  };
  state.phase = 'fly';
  state.bobber = null;
  state.watch = null;
  return state.cast;
}

export function castPoint(cast) {
  const u = clamp(cast.u, 0, 1);
  const arc = Math.sin(u * Math.PI) * 70 * (0.45 + cast.power * 0.55);
  return {
    x: cast.x0 + (cast.x1 - cast.x0) * u,
    y: cast.y0 + (cast.y1 - cast.y0) * u - arc,
  };
}

/** Fly the cast. Returns 'fly' or 'settled'. */
export function stepCast(state, dt) {
  if (state.phase !== 'fly' || !state.cast) return 'idle';
  state.cast.u += dt / state.cast.duration;
  if (state.cast.u < 1) return 'fly';
  state.cast.u = 1;
  const x = state.cast.x1;
  state.bobber = { x, y: bobberY() };
  const plan = planBite(state, x);
  state.watch = {
    elapsed: 0,
    spec: plan.spec,
    kg: plan.kg ?? 0,
    zoneId: plan.zone.id,
    zoneName: plan.zone.name,
    nibbles: plan.nibbles,
    biteAt: plan.biteAt,
    window: plan.window,
    giveup: plan.giveup,
    trash: plan.trash,
    quiet: plan.quiet,
    when: plan.when ?? '',
    lure: plan.lure ?? '',
    nibbleHeard: 0,
    biteHeard: false,
    short: state.cast.short,
    wanted: state.cast.wanted,
  };
  markInterested(state, plan, x);
  state.phase = 'wait';
  state.cast = null;
  return 'settled';
}

/**
 * The player strikes. 'set' hooks the fish, 'early' spooks it,
 * 'miss' is a strike with nothing there, 'ignore' otherwise.
 */
export function trySetHook(state) {
  if (state.phase === 'bite') return 'set';
  if (state.phase === 'wait') {
    if (state.watch && state.watch.quiet) return 'miss';
    return 'early';
  }
  return 'ignore';
}

export function retrieveLine(state) {
  state.phase = 'aim';
  state.bobber = null;
  state.watch = null;
  state.cast = null;
  state.fight = null;
  clearInterest(state);
}

/** Move the wait forward. Returns 'wait', 'bite', 'missed', 'quiet' or 'idle'. */
export function stepWatch(state, dt) {
  if (!state.watch || (state.phase !== 'wait' && state.phase !== 'bite')) return 'idle';
  const watch = state.watch;
  const before = watch.elapsed;
  watch.elapsed += dt;
  if (watch.spec && before < watch.biteAt && watch.elapsed >= watch.biteAt) {
    state.phase = 'bite';
  }
  if (state.phase === 'bite' && watch.elapsed >= watch.biteAt + watch.window) {
    return 'missed';
  }
  if (!watch.spec && watch.elapsed >= watch.giveup) return 'quiet';
  return state.phase === 'bite' ? 'bite' : 'wait';
}

export function dipAmount(state) {
  if (!state.watch) return Math.sin(state.t * 2.1) * 1.1;
  const elapsed = state.watch.elapsed;
  if (state.phase === 'bite') return 18 + Math.sin(state.t * 28) * 1.4;
  const nibbles = state.watch.nibbles;
  for (let i = 0; i < nibbles.length; i += 1) {
    const d = elapsed - nibbles[i];
    if (d >= 0 && d < 0.28) return Math.sin((d / 0.28) * Math.PI) * 8;
  }
  return Math.sin(state.t * 2.1) * 1.3;
}

/** Index of a nibble that just began, or -1. */
export function freshNibble(watch) {
  if (!watch) return -1;
  for (let i = watch.nibbleHeard; i < watch.nibbles.length; i += 1) {
    if (watch.elapsed >= watch.nibbles[i]) return i;
  }
  return -1;
}
