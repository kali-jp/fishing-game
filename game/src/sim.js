/** One frame of Willowbend: cast, bite, fight, keep, sell. */

import {
  beginCharge,
  chargePower,
  freshNibble,
  releaseCast,
  retrieveLine,
  stepCast,
  stepWatch,
  trySetHook,
} from './casting.js';
import { DUSK, DAY_START, MINUTE_SECONDS, clockLabel, dayPart } from './clock.js';
import { CREEL_LIMIT, LURE_ORDER, LURES, gearOf, speciesById } from './config.js';
import {
  buyOrEquip,
  catalog,
  dayWorth,
  keepPending,
  makeFish,
  releaseKept,
  releasePending,
  sellCreel,
} from './economy.js';
import { fightPrompt, startFight, stepFight } from './fighting.js';
import { aimClamp, saveMeta, toast } from './state.js';
import { pointIn } from './geom.js';
import { clearInterest, spawnSwimmers, stepSwimmers } from './river.js';
import {
  BACK_BTN,
  BEGIN_BTN,
  BTN_HOUSE,
  BTN_HOUR,
  KEEP_BTN,
  LURE_PILL,
  RELEASE_BTN,
  SELL_BTN,
  SLEEP_BTN,
  keptHit,
  shopHitRows,
} from './ui-layout.js';

export function stepGame(state, dt, input, audio) {
  if (state.frozen) return;
  const step = Math.min(Math.max(dt, 0), 0.05);
  state.t += step;
  if (state.toast) {
    state.toast.ttl -= step;
    if (state.toast.ttl <= 0) state.toast = null;
  }
  state.shake = Math.max(0, state.shake - step * 1.4);
  stepSplashes(state, step);

  const pointer = input.pointer;

  if (state.panel === 'title') {
    if ((pointer.pressed && pointIn(BEGIN_BTN, pointer)) || input.pressed('Enter') || input.pressed('Space')) {
      audio.unlock();
      state.panel = 'none';
      audio.blip();
    }
    return;
  }
  if (state.panel === 'catch') {
    handleCatch(state, input, audio);
    return;
  }
  if (state.panel === 'ledger' || state.panel === 'dayend') {
    handleLedger(state, input, audio);
    return;
  }

  const idle = state.phase === 'aim' || state.phase === 'wait' || state.phase === 'bite';
  if (idle && (input.pressed('KeyB') || (pointer.pressed && pointIn(BTN_HOUSE, pointer)))) {
    audio.unlock();
    state.panel = 'ledger';
    audio.blip();
    return;
  }
  if (state.phase === 'aim' && (input.pressed('KeyH') || (pointer.pressed && pointIn(BTN_HOUR, pointer)))) {
    audio.unlock();
    sitHour(state);
    audio.blip();
    return;
  }
  if (state.phase === 'aim' && pointer.pressed && pointIn(LURE_PILL, pointer)) {
    cycleLure(state, 1);
    audio.blip();
    return;
  }
  if (state.phase === 'aim') selectLureKey(state, input, audio);

  if (pointer.inside && state.phase !== 'fight') {
    state.aimX = aimClamp(pointer.x);
  }
  if (state.phase !== 'fight') {
    if (input.held('ArrowLeft') || input.held('KeyA')) state.aimX = aimClamp(state.aimX - step * 360);
    if (input.held('ArrowRight') || input.held('KeyD')) state.aimX = aimClamp(state.aimX + step * 360);
  }

  if (state.phase === 'aim') stepAim(state, input, audio, pointer);
  else if (state.phase === 'charge') stepCharge(state, input, audio, step);
  else if (state.phase === 'fly') stepFly(state, audio, step);
  else if (state.phase === 'wait' || state.phase === 'bite') stepWait(state, input, audio, step);
  else if (state.phase === 'fight') stepBattle(state, input, audio, step);

  const timeScale = state.phase === 'fight' ? 0.22 : state.phase === 'bite' ? 0.4 : 1;
  if (state.panel === 'none') state.minute += (step / MINUTE_SECONDS) * timeScale;
  if (state.minute >= DUSK && state.phase === 'aim' && state.panel === 'none') openDayEnd(state);
  stepSwimmers(state, step);
}

function stepAim(state, input, audio, pointer) {
  const onUi = pointIn(BTN_HOUSE, pointer) || pointIn(BTN_HOUR, pointer) || pointIn(LURE_PILL, pointer);
  const start = (pointer.pressed && pointer.inside && !onUi && pointer.y > 96) || input.pressed('Space');
  if (!start) return;
  audio.unlock();
  beginCharge(state);
}

function stepCharge(state, input, audio, step) {
  state.charge += step;
  const release = input.pointer.released || input.released('Space');
  if (!release && state.charge <= 4) return;
  if (!release) return;
  releaseCast(state);
  audio.cast();
}

function stepFly(state, audio, step) {
  const result = stepCast(state, step);
  if (result !== 'settled') return;
  audio.splash();
  spawnSplash(state, state.bobber.x, state.bobber.y, 10);
  const watch = state.watch;
  if (watch.short) toast(state, `Short of the ${watch.wanted}. It lands in the ${watch.zoneName}.`);
  else if (watch.quiet) toast(state, `Quiet water in the ${watch.zoneName}.`);
  else toast(state, `${watch.zoneName}. Wait for the take.`);
}

function stepWait(state, input, audio, step) {
  if (input.pressed('KeyR')) {
    retrieveLine(state);
    toast(state, 'Line in.');
    return;
  }
  const phase = stepWatch(state, step);
  const watch = state.watch;
  if (watch && !watch.biteHeard && phase === 'bite') {
    watch.biteHeard = true;
    audio.bite();
    state.shake = 0.4;
    if (state.bobber) spawnSplash(state, state.bobber.x, state.bobber.y, 14);
  }
  if (watch) {
    const nibble = freshNibble(watch);
    if (nibble >= 0) {
      watch.nibbleHeard = nibble + 1;
      audio.nibble();
      if (state.bobber) spawnSplash(state, state.bobber.x, state.bobber.y, 4);
    }
  }
  const strike = input.pointer.pressed || input.pressed('Space');
  if (strike && state.watch) {
    const outcome = trySetHook(state);
    if (outcome === 'set') {
      hookSet(state, audio);
      return;
    }
    if (outcome === 'early') {
      audio.miss();
      clearInterest(state);
      retrieveLine(state);
      toast(state, 'Too soon. That was only a nip.');
      return;
    }
    if (outcome === 'miss') {
      audio.miss();
      retrieveLine(state);
      toast(state, 'You struck at bare water.');
      return;
    }
  }
  if (phase === 'missed') {
    audio.miss();
    toast(state, 'Missed the take.');
    clearInterest(state);
    retrieveLine(state);
  } else if (phase === 'quiet') {
    toast(state, 'Nothing takes it. Another spot, lure, or hour.');
    retrieveLine(state);
  }
}

function hookSet(state, audio) {
  const watch = state.watch;
  const spec = watch.spec;
  audio.bite();
  state.shake = 0.5;
  if (state.bobber) spawnSplash(state, state.bobber.x, state.bobber.y, 16);
  const fish = makeFish(spec, watch.kg || spec.minKg, watch.zoneName, watch.when, watch.lure);
  clearInterest(state);
  state.bobber = null;
  state.watch = null;
  if (spec.trash) {
    state.pending = fish;
    state.catchCount += 1;
    state.panel = 'catch';
    state.phase = 'aim';
    return;
  }
  state.fight = startFight(spec, fish, gearOf(state), watch.zoneId, state.rng);
  state.phase = 'fight';
}

function stepBattle(state, input, audio, step) {
  const reeling = input.pointer.down || input.held('Space');
  audio.reel(step, reeling);
  if (state.fight.mode === 'surge' && state.rng() < step * 5) {
    const hookX = 640;
    spawnSplash(state, hookX, 460, 2);
  }
  const result = stepFight(state.fight, reeling, step, state.rng);
  if (result === 'fight') return;
  const fight = state.fight;
  state.fight = null;
  state.phase = 'aim';
  clearInterest(state);
  if (result === 'land') {
    audio.land();
    state.shake = 0.45;
    const spec = speciesById(fight.specId);
    state.pending = makeFish(spec, fight.kg, fight.where, fight.when, fight.lure);
    state.catchCount += 1;
    state.panel = 'catch';
    spawnSplash(state, 420, 330, 12);
    return;
  }
  audio.snap();
  if (result === 'snap') toast(state, 'The line parted.');
  else if (result === 'throw') toast(state, 'It threw the hook.');
  else toast(state, 'It ran every metre of line.');
}

function handleCatch(state, input, audio) {
  const keep = (input.pointer.pressed && pointIn(KEEP_BTN, input.pointer)) || input.pressed('Enter') || input.pressed('KeyK');
  const release = (input.pointer.pressed && pointIn(RELEASE_BTN, input.pointer)) || input.pressed('Backspace') || input.pressed('KeyJ');
  if (keep) {
    const result = keepPending(state);
    state.panel = 'none';
    audio.blip();
    if (result?.dropped) toast(state, `Creel was full. Let the ${result.dropped.name} go.`);
    else if (result?.kept?.trash) toast(state, 'Logged. The river keeps its jokes.');
    else toast(state, 'In the creel.');
    saveMeta(state);
    return;
  }
  if (release) {
    const fish = releasePending(state);
    state.panel = 'none';
    audio.blip();
    if (fish && !fish.trash && fish.kg >= 0.4) toast(state, 'Released. The river owes a favor.');
    else toast(state, 'Returned to the bend.');
  }
}

function handleLedger(state, input, audio) {
  if (input.pressed('Escape') && state.panel === 'ledger') {
    state.panel = 'none';
    return;
  }
  if (!input.pointer.pressed) return;
  const pointer = input.pointer;
  const rows = shopHitRows();
  const items = catalog();
  for (let i = 0; i < rows.length; i += 1) {
    if (!pointIn(rows[i], pointer)) continue;
    const row = items[i];
    const outcome = buyOrEquip(state, row.kind, row.item.id);
    if (outcome === 'poor') toast(state, `Not enough reeds for the ${row.item.name}.`);
    else {
      audio.blip();
      toast(state, `${row.item.name} is on the rod.`);
      saveMeta(state);
    }
    return;
  }
  for (let i = 0; i < state.creel.length && i < CREEL_LIMIT; i += 1) {
    if (!pointIn(keptHit(i), pointer)) continue;
    const fish = releaseKept(state, i);
    audio.blip();
    toast(state, fish ? `Released the ${fish.name}.` : 'Nothing there.');
    return;
  }
  if (pointIn(SELL_BTN, pointer)) {
    const paid = sellCreel(state);
    if (paid > 0) {
      audio.land();
      toast(state, `The boathouse pays ${paid} reeds.`);
      saveMeta(state);
    } else toast(state, 'Nothing in the creel to sell.');
    return;
  }
  if (state.panel === 'dayend' && pointIn(SLEEP_BTN, pointer)) {
    sleep(state, audio);
    return;
  }
  if (state.panel === 'ledger' && pointIn(BACK_BTN, pointer)) {
    state.panel = 'none';
    audio.blip();
  }
}

function sitHour(state) {
  state.minute = Math.min(DUSK, state.minute + 60);
  spawnSwimmers(state);
  toast(state, `${dayPart(state.minute)} · ${clockLabel(state.minute)}`);
  if (state.minute >= DUSK) openDayEnd(state);
}

function openDayEnd(state) {
  state.panel = 'dayend';
  state.phase = 'aim';
  state.bobber = null;
  state.watch = null;
  state.cast = null;
  clearInterest(state);
  toast(state, 'The light is gone. The ledger is open.');
}

function sleep(state, audio) {
  const worth = dayWorth(state);
  if (worth > state.bestWorth) state.bestWorth = worth;
  sellCreel(state);
  state.banked = 0;
  state.favor = 0;
  state.creel = [];
  state.released = [];
  state.catchCount = 0;
  state.minute = DAY_START;
  state.day += 1;
  state.panel = 'none';
  state.phase = 'aim';
  state.pending = null;
  spawnSwimmers(state);
  saveMeta(state);
  audio.land();
  toast(state, worth > 0 ? `That day was worth ${worth} reeds.` : 'A new morning on the bend.');
}

export function spawnSplash(state, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI * (0.15 + Math.random() * 0.7);
    const speed = 40 + Math.random() * 150;
    const side = Math.random() < 0.5 ? -1 : 1;
    state.splashes.push({
      x,
      y,
      vx: Math.cos(angle) * speed * side * 0.4,
      vy: -Math.abs(Math.sin(angle) * speed),
      life: 0.32 + Math.random() * 0.35,
      max: 0.7,
      r: 1.3 + Math.random() * 2.1,
    });
  }
  if (state.splashes.length > 90) state.splashes.splice(0, state.splashes.length - 90);
}

function stepSplashes(state, step) {
  for (let i = state.splashes.length - 1; i >= 0; i -= 1) {
    const drop = state.splashes[i];
    drop.life -= step;
    drop.vy += 460 * step;
    drop.x += drop.vx * step;
    drop.y += drop.vy * step;
    if (drop.life <= 0) state.splashes.splice(i, 1);
  }
}

export function statusLine(state) {
  if (state.panel === 'title') return 'Willowbend. Begin the day.';
  if (state.panel === 'catch' && state.pending) {
    return `Landed ${state.pending.name}, ${state.pending.kg.toFixed(2)} kilograms, ${state.pending.reeds} reeds.`;
  }
  if (state.panel === 'ledger' || state.panel === 'dayend') {
    return `Ledger. The day is worth ${dayWorth(state)} reeds. In hand ${state.money}.`;
  }
  if (state.phase === 'fight' && state.fight) {
    return `${state.fight.name} on the line. ${fightPrompt(state.fight)}.`;
  }
  if (state.phase === 'bite') return 'The float is under. Set the hook.';
  if (state.phase === 'wait' && state.watch) return `Waiting in the ${state.watch.zoneName}.`;
  if (state.phase === 'charge') return 'Casting.';
  return `${dayPart(state.minute)} ${clockLabel(state.minute)}. ${state.money} reeds. Creel ${state.creel.length} of ${CREEL_LIMIT}.`;
}

export function lureName(id) {
  return LURES[id] ? LURES[id].name : id;
}

function cycleLure(state, direction) {
  const owned = LURE_ORDER.filter((id) => state.owned.lures.includes(id));
  if (owned.length === 0) return;
  const index = Math.max(0, owned.indexOf(state.lure));
  state.lure = owned[(index + direction + owned.length) % owned.length];
}

function selectLureKey(state, input, audio) {
  const codes = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
  for (let i = 0; i < codes.length; i += 1) {
    if (!input.pressed(codes[i])) continue;
    const id = LURE_ORDER[i];
    if (!state.owned.lures.includes(id)) {
      toast(state, `The boathouse sells the ${LURES[id].name}.`);
      return;
    }
    state.lure = id;
    audio.blip();
  }
}

export { chargePower };
