/** Deterministic scenes for the four screenshots. They use the real drawings. */

import { dayPart } from './clock.js';
import { gearOf, speciesById } from './config.js';
import { makeFish } from './economy.js';
import { FISHABLE_X0 } from './geom.js';

export function stageShot(name, state) {
  state.frozen = true;
  state.panel = 'none';
  state.toast = null;
  state.shake = 0;
  state.splashes = [];
  state.cast = null;
  state.fight = null;
  state.watch = null;
  state.bobber = null;
  state.pending = null;
  if (name === 'cast' || name === 'wait' || name === 'start') stageCast(state);
  else if (name === 'catch') stageCatch(state);
  else if (name === 'ledger' || name === 'end') stageLedger(state);
  else stageFight(state);
}

function stageFight(state) {
  state.t = 6.4;
  state.minute = 14 * 60 + 12;
  state.money = 54;
  state.banked = 0;
  state.favor = 0;
  state.day = 1;
  state.rod = 'hazel';
  state.line = 'hair';
  state.lure = 'spoon';
  state.owned = { rods: ['hazel'], lines: ['hair'], lures: ['worm', 'fly', 'spoon'] };
  state.catchCount = 2;
  state.creel = [
    makeFish(speciesById('shiner'), 0.11, 'Shallows', 'Morning', 'Red Worm'),
    makeFish(speciesById('amber'), 0.58, 'Reed margin', 'Morning', 'Red Worm'),
  ];
  state.phase = 'fight';
  const gear = gearOf(state);
  state.fight = {
    specId: 'pike',
    name: 'Reed Pike',
    kg: 2.8,
    zoneId: 'reeds',
    distance: 21,
    startDistance: 34,
    maxDistance: 56,
    stamina: 0.74,
    tension: 0.81,
    strain: 0.36,
    slack: 0.04,
    mode: 'surge',
    modeTime: 0.28,
    elapsed: 4.4,
    pull: 0.86,
    surge: 0.78,
    run: 0.82,
    tire: 0.7,
    control: gear.control,
    reelRate: gear.reelRate,
    strength: gear.strength,
    where: 'Reed margin',
    when: 'Afternoon',
    lure: 'Brass Spoon',
    trash: false,
  };
  state.swimmers = [
    swimmer('shiner', 'shallows', 340, 400, 1, 0.09),
    swimmer('amber', 'reeds', 520, 500, -1, 0.5),
    swimmer('silver', 'current', 780, 470, 1, 1.1),
    swimmer('lantern', 'deep', 990, 600, -1, 4.2),
  ];
  state.splashes = droplets(600, 470);
}

function stageCast(state) {
  state.t = 9.2;
  state.minute = 15 * 60 + 8;
  state.money = 86;
  state.banked = 40;
  state.favor = 1;
  state.day = 1;
  state.rod = 'ash';
  state.line = 'silk';
  state.lure = 'spoon';
  state.owned = { rods: ['hazel', 'ash'], lines: ['hair', 'silk'], lures: ['worm', 'fly', 'spoon'] };
  state.catchCount = 3;
  state.creel = [
    makeFish(speciesById('shiner'), 0.1, 'Shallows', 'Morning', 'Red Worm'),
    makeFish(speciesById('amber'), 0.6, 'Reed margin', 'Morning', 'Red Worm'),
    makeFish(speciesById('silver'), 1.15, 'Current', 'Afternoon', 'Brass Spoon'),
  ];
  state.phase = 'wait';
  state.aimX = 830;
  state.bobber = { x: 824, y: 318 };
  state.watch = {
    elapsed: 1.15,
    spec: speciesById('silver'),
    kg: 1.2,
    zoneId: 'current',
    zoneName: 'Current',
    nibbles: [2.4],
    biteAt: 3.6,
    window: 0.58,
    giveup: 4.2,
    trash: false,
    quiet: false,
    when: dayPart(state.minute),
    lure: 'Brass Spoon',
    nibbleHeard: 0,
    biteHeard: false,
    short: false,
    wanted: 'Current',
  };
  state.swimmers = [
    swimmer('shiner', 'shallows', 320, 395, 1, 0.08),
    swimmer('amber', 'reeds', 560, 510, 1, 0.55),
    swimmer('pike', 'reeds', 640, 470, -1, 2.2),
    swimmer('silver', 'current', 760, 450, 1, 1.05, true),
    swimmer('lantern', 'deep', 1000, 610, -1, 5.1),
    swimmer('ghost', 'willow', 1160, 480, -1, 1.4),
  ];
}

function stageCatch(state) {
  state.t = 11;
  state.minute = 16 * 60 + 5;
  state.money = 48;
  state.banked = 80;
  state.favor = 1;
  state.day = 1;
  state.rod = 'ash';
  state.line = 'silk';
  state.lure = 'dough';
  state.owned = { rods: ['hazel', 'ash'], lines: ['hair', 'silk'], lures: ['worm', 'fly', 'spoon', 'dough'] };
  state.phase = 'aim';
  state.creel = [
    makeFish(speciesById('amber'), 0.62, 'Reed margin', 'Morning', 'Red Worm'),
    makeFish(speciesById('pike'), 2.2, 'Reed margin', 'Afternoon', 'Brass Spoon'),
  ];
  const fish = makeFish(speciesById('lantern'), 4.6, 'Deep pool', 'Afternoon', 'Honey Dough');
  state.pending = fish;
  state.catchCount = 3;
  state.panel = 'catch';
  state.swimmers = [
    swimmer('shiner', 'shallows', 360, 410, 1, 0.1),
    swimmer('silver', 'current', 800, 480, -1, 0.9),
    swimmer('bellmud', 'deep', 980, 620, 1, 3.4),
  ];
}

function stageLedger(state) {
  state.t = 18;
  state.minute = 19 * 60 + 40;
  state.day = 1;
  state.favor = 2;
  state.rod = 'ash';
  state.line = 'silk';
  state.lure = 'dough';
  state.owned = {
    rods: ['hazel', 'ash'],
    lines: ['hair', 'silk'],
    lures: ['worm', 'fly', 'spoon', 'dough'],
  };
  state.banked = 140;
  state.money = 48;
  state.creel = [
    makeFish(speciesById('shiner'), 0.12, 'Shallows', 'Dawn', 'Red Worm'),
    makeFish(speciesById('amber'), 0.66, 'Reed margin', 'Morning', 'Red Worm'),
    makeFish(speciesById('pike'), 2.5, 'Reed margin', 'Afternoon', 'Brass Spoon'),
    makeFish(speciesById('lantern'), 4.8, 'Deep pool', 'Afternoon', 'Honey Dough'),
  ];
  state.released = [
    makeFish(speciesById('dace'), 0.16, 'Shallows', 'Dawn', 'Willow Fly'),
  ];
  state.catchCount = 5;
  state.phase = 'aim';
  state.panel = 'ledger';
  state.swimmers = [
    swimmer('ribbon', 'reeds', 600, 600, 1, 0.8),
    swimmer('bellmud', 'deep', 1000, 630, -1, 4),
  ];
}

function swimmer(specId, zone, x, y, dir, kg, interested = false) {
  return {
    specId,
    zone,
    x,
    y,
    dir,
    phase: 1.1 + x * 0.01,
    freq: 1.4,
    amp: 6,
    speed: 22,
    kg,
    interested,
  };
}

function droplets(x, y) {
  const drops = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI * (0.2 + (i % 5) * 0.12);
    const speed = 50 + i * 12;
    const side = i % 2 === 0 ? -1 : 1;
    drops.push({
      x: x + side * (8 + i * 3),
      y: y - i * 4,
      vx: Math.cos(angle) * speed * side * 0.35,
      vy: -Math.abs(Math.sin(angle) * speed) * 0.5,
      life: 0.45,
      max: 0.7,
      r: 2 + (i % 3),
    });
  }
  return drops;
}

export function fishableStart() {
  return FISHABLE_X0;
}
