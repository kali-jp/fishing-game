/** The fight on the line: reel inside the band, ease off when the fish runs. */

import { clamp, clamp01 } from './math.js';

/**
 * @param spec species
 * @param fish landed-record fields (kg, name, id)
 * @param gear from gearOf
 * @param zoneId water the hook sits in
 * @param rng seeded random
 */
export function startFight(spec, fish, gear, zoneId, rng) {
  const heft = clamp((fish.kg - spec.minKg) / Math.max(0.01, spec.maxKg - spec.minKg), 0, 1);
  const distance = spec.distance * (0.82 + heft * 0.36);
  const opensWithRun = spec.surge > 0.6 && rng() < 0.85;
  return {
    specId: spec.id,
    name: spec.name,
    kg: fish.kg,
    zoneId,
    distance,
    startDistance: distance,
    maxDistance: distance * 1.72,
    stamina: 1,
    tension: opensWithRun ? 0.7 : 0.4,
    strain: 0,
    slack: 0,
    mode: opensWithRun ? 'surge' : 'steady',
    modeTime: opensWithRun ? 0.48 + rng() * 0.2 : 0.7 + rng() * 0.45,
    elapsed: 0,
    pull: spec.pull,
    surge: spec.surge,
    run: spec.run,
    tire: spec.tire,
    control: gear.control,
    reelRate: gear.reelRate,
    strength: gear.strength,
    where: fish.where,
    when: fish.when,
    lure: fish.lure,
    trash: Boolean(spec.trash),
  };
}

/** Green band. It drops when the fish surges, so reeling through a run loads the line. */
export function tensionBand(fight) {
  const center = fight.mode === 'surge' ? 0.38 : fight.mode === 'tire' ? 0.6 : 0.52;
  const half = fight.control;
  return { low: center - half, high: center + half, center };
}

function livePull(fight) {
  return fight.pull * (0.42 + 0.58 * fight.stamina);
}

function tensionTarget(fight, reeling) {
  const pull = livePull(fight);
  const fishBase = fight.mode === 'surge' ? 0.64 : fight.mode === 'tire' ? 0.34 : 0.46;
  const fishWant = fishBase * (0.72 + 0.28 * pull);
  return clamp01(fishWant + (reeling ? 0.2 : -0.18));
}

/**
 * Advance the fight. Returns 'fight', 'land', 'snap', 'throw' or 'spool'.
 * Reeling inside the band brings the fish in. Reeling through a surge strains the line.
 * Giving line on a run keeps the hook, and giving line when the fish is quiet lets it throw it.
 */
export function stepFight(fight, reeling, dt, rng) {
  const step = Math.min(dt, 0.05);
  fight.elapsed += step;
  fight.modeTime -= step;
  if (fight.modeTime <= 0) {
    const roll = rng();
    const surgeP = fight.surge * (0.22 + fight.stamina * 0.78);
    if (fight.stamina < 0.28 && roll < 0.55) {
      fight.mode = 'tire';
      fight.modeTime = 0.85 + rng() * 0.7;
    } else if (roll < surgeP) {
      fight.mode = 'surge';
      fight.modeTime = 0.36 + rng() * 0.32;
    } else {
      fight.mode = 'steady';
      fight.modeTime = 0.5 + rng() * 0.75;
    }
  }

  const target = tensionTarget(fight, reeling);
  const spring = fight.mode === 'surge' ? 8.5 : 4.2;
  fight.tension += (target - fight.tension) * Math.min(1, step * spring);

  const band = tensionBand(fight);
  const inBand = fight.tension >= band.low && fight.tension <= band.high;
  const pull = livePull(fight);

  if (reeling && fight.tension < 0.93) {
    const efficiency = fight.tension <= band.high + 0.04 ? 1 : 0.28;
    const tired = fight.mode === 'tire' ? 1.45 : 1;
    fight.distance -= step * fight.reelRate * 6.2 * efficiency * tired;
    fight.stamina -= step * fight.tire * (inBand ? 0.06 : 0.02);
  }
  if (!reeling) {
    // A run takes line, but easing through it is cheaper than reeling through it.
    const give = fight.mode === 'surge' ? 0.85 : 0.28;
    fight.distance += step * fight.run * (0.35 + pull * 0.65) * 2.4 * give;
    fight.stamina = Math.min(1, fight.stamina + step * 0.02);
  }

  const hot = band.high + 0.035;
  if (fight.tension > hot) {
    const over = fight.tension - hot;
    fight.strain += step * over * (reeling ? 2.15 : 0.45) / fight.strength;
  } else {
    fight.strain = Math.max(0, fight.strain - step * 0.2);
  }

  const cold = band.low - 0.02;
  if (fight.tension < cold) {
    fight.slack += step * (cold - fight.tension) * 1.55;
  } else {
    fight.slack = Math.max(0, fight.slack - step * 0.42);
  }

  fight.distance = clamp(fight.distance, 0, fight.maxDistance);
  fight.stamina = clamp01(fight.stamina);
  fight.strain = clamp01(fight.strain);
  fight.slack = clamp01(fight.slack);

  if (fight.strain >= 1) return 'snap';
  if (fight.slack >= 1) return 'throw';
  if (fight.distance <= 0.2) return 'land';
  if (fight.distance >= fight.maxDistance - 0.05) return 'spool';
  return 'fight';
}

/** Word the player should read while the fish is on. */
export function fightPrompt(fight) {
  const band = tensionBand(fight);
  if (fight.mode === 'surge' && fight.tension > band.center) return 'EASE OFF';
  if (fight.tension > band.high) return 'EASE';
  if (fight.tension < band.low) return 'REEL';
  if (fight.mode === 'tire') return 'BRING IT IN';
  return 'HOLD';
}
