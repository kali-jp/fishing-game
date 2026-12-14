/** The interface: sky instruments, the tension bar, the catch card and the ledger. */

import { clockLabel, dayPart } from './clock.js';
import { CREEL_LIMIT, LURES, gearOf, shopRows, speciesById } from './config.js';
import { drawFish, fishLength } from './draw-fish.js';
import { fightPrompt, tensionBand } from './fighting.js';
import { SANS, SERIF, fillRound, font, roundRect, text } from './draw-util.js';
import { chargePower } from './casting.js';
import { dayWorth, describeGear, formatKg } from './economy.js';
import { zoneAt } from './config.js';
import {
  BACK_BTN,
  BEGIN_BTN,
  BTN_HOUSE,
  BTN_HOUR,
  CAST_METER,
  CATCH_CARD,
  KEEP_BTN,
  LEDGER,
  LURE_PILL,
  RELEASE_BTN,
  SELL_BTN,
  SLEEP_BTN,
  TENSION_PLATE,
  TITLE_CARD,
  keptHit,
  shopHitRows,
} from './ui-layout.js';
import { lineEnd } from './draw-angler.js';

const INK = '#241910';
const PAPER = '#f3ead7';
const RULE = '#e4d3b4';
const MOSS = '#1f6b45';
const OX = '#8d2e24';

export function drawHud(ctx, state) {
  if (state.panel === 'title' || state.panel === 'ledger' || state.panel === 'dayend') return;
  const part = dayPart(state.minute);
  text(ctx, `${part}  ${clockLabel(state.minute)}`, 28, 36, {
    family: SERIF, weight: 560, size: 26, color: '#fffaf2',
  });
  text(ctx, `Day ${state.day}`, 28, 108, {
    family: SANS, weight: 500, size: 15, color: 'rgba(255,250,242,0.8)',
  });

  const reeds = `${state.money} reeds`;
  text(ctx, reeds, 1252, 36, {
    family: SERIF, weight: 600, size: 26, color: '#fffaf2', align: 'right',
  });
  text(ctx, `Creel ${state.creel.length}/${CREEL_LIMIT}`, 1252, 108, {
    family: SANS, weight: 600, size: 16, color: '#fffaf2', align: 'right',
  });

  const lure = LURES[state.lure];
  fillRound(ctx, LURE_PILL.x, LURE_PILL.y, LURE_PILL.w, LURE_PILL.h, 8, 'rgba(20, 16, 12, 0.38)');
  text(ctx, lure.name, LURE_PILL.x + 14, LURE_PILL.y + 24, {
    weight: 650, size: 16, color: '#fffaf2', shadow: false,
  });

  drawPill(ctx, BTN_HOUR, 'Sit an hour');
  drawPill(ctx, BTN_HOUSE, 'Boathouse');

  if (state.panel === 'none') drawHint(ctx, state);
  if (state.phase === 'charge') drawCastMeter(ctx, state);
  if (state.phase === 'bite') drawSetHook(ctx, state);
}

function drawPill(ctx, rect, label) {
  fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, 'rgba(20, 16, 12, 0.38)');
  text(ctx, label, rect.x + rect.w / 2, rect.y + 24, {
    weight: 650, size: 15, color: '#fffaf2', align: 'center', shadow: false,
  });
}

function drawHint(ctx, state) {
  let hint = '';
  if (state.phase === 'aim') hint = 'Hold to cast toward a spot';
  else if (state.phase === 'charge') hint = 'Release at the top of the cast';
  else if (state.phase === 'wait' && state.watch) {
    hint = state.watch.quiet
      ? `${state.watch.zoneName} is quiet`
      : `${state.watch.zoneName}  ·  a nip is not a bite`;
  } else if (state.phase === 'fly') hint = 'The line is out';
  if (!hint) return;
  text(ctx, hint, 28, 148, {
    family: SERIF, weight: 500, size: 18, color: '#fffaf2',
  });
}

function drawCastMeter(ctx, state) {
  const power = chargePower(state.charge);
  const rect = CAST_METER;
  fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 6, 'rgba(20,16,12,0.45)');
  const fill = rect.h - 8;
  ctx.fillStyle = power > 0.82 ? '#e7f0c8' : '#f0c14a';
  ctx.fillRect(rect.x + 4, rect.y + 4 + fill * (1 - power), rect.w - 8, fill * power);
  text(ctx, 'CAST', rect.x + rect.w / 2, rect.y - 8, {
    size: 12, weight: 700, align: 'center', color: '#fffaf2',
  });
}

function drawSetHook(ctx, state) {
  const end = lineEnd(state);
  if (!end) return;
  text(ctx, 'SET THE HOOK', end.x, end.y - 36, {
    family: SERIF, weight: 650, size: 28, color: '#fffaf2', align: 'center',
  });
}

export function drawTensionMeter(ctx, state) {
  const fight = state.fight;
  if (!fight) return;
  const plate = TENSION_PLATE;
  fillRound(ctx, plate.x, plate.y, plate.w, plate.h, 12, 'rgba(16, 14, 12, 0.82)');
  const prompt = fightPrompt(fight);
  text(ctx, `${fight.name} on the line`, plate.x + 18, plate.y + 24, {
    family: SERIF, weight: 600, size: 18, color: '#f6f1e6', shadow: false,
  });
  const promptColor = prompt === 'EASE OFF' || prompt === 'EASE' ? '#f0a090' : prompt === 'REEL' ? '#f0d48a' : '#cfe6b0';
  text(ctx, prompt, plate.x + plate.w - 18, plate.y + 24, {
    family: SERIF, weight: 700, size: 20, color: promptColor, align: 'right', shadow: false,
  });

  const bar = { x: plate.x + 18, y: plate.y + 36, w: plate.w - 36, h: 18 };
  fillRound(ctx, bar.x, bar.y, bar.w, bar.h, 6, '#2a241e');
  const band = tensionBand(fight);
  const gx = bar.x + band.low * bar.w;
  const gw = (band.high - band.low) * bar.w;
  fillRound(ctx, gx, bar.y + 2, gw, bar.h - 4, 4, '#7dba6a');
  const nx = bar.x + fight.tension * bar.w;
  ctx.fillStyle = '#fffaf2';
  ctx.fillRect(nx - 2, bar.y - 3, 4, bar.h + 6);

  const close = 1 - fight.distance / fight.maxDistance;
  fillRound(ctx, bar.x, bar.y + 24, bar.w, 6, 3, '#2a241e');
  ctx.fillStyle = '#f0d48a';
  ctx.fillRect(bar.x, bar.y + 24, Math.max(0, bar.w * close), 6);
}

export function drawCatchCard(ctx, state) {
  const fish = state.pending;
  if (!fish) return;
  dim(ctx, 0.38);
  const card = CATCH_CARD;
  paper(ctx, card);
  const spec = speciesById(fish.id);
  plaque(ctx, card.x + 36, card.y + 78, 360, 340);
  if (spec) {
    const len = Math.min(300, fishLength(spec, fish.kg) * 1.15);
    drawFish(ctx, spec, fish.kg, card.x + 210, card.y + 250, -0.15, len);
  }

  text(ctx, fish.trash ? 'BROUGHT UP' : `CATCH ${state.catchCount}`, card.x + 430, card.y + 78, {
    family: SANS, weight: 700, size: 16, color: OX, shadow: false,
  });
  text(ctx, fish.name, card.x + 430, card.y + 128, {
    family: SERIF, weight: 650, size: 42, color: INK, shadow: false,
  });
  text(ctx, formatKg(fish.kg), card.x + 430, card.y + 200, {
    family: SERIF, weight: 650, size: 64, color: OX, shadow: false,
  });
  text(ctx, fish.cm ? `${fish.cm} cm` : '', card.x + 430, card.y + 236, {
    family: SANS, weight: 600, size: 18, color: '#5c5146', shadow: false,
  });
  text(ctx, fish.trash ? '0 reeds' : `${fish.reeds} reeds`, card.x + 430, card.y + 290, {
    family: SERIF, weight: 650, size: 36, color: MOSS, shadow: false,
  });
  const where = [fish.when, fish.where, fish.lure].filter(Boolean).join('  ·  ');
  text(ctx, where, card.x + 430, card.y + 332, {
    family: SANS, weight: 500, size: 16, color: '#5c5146', shadow: false,
  });
  const ifKept = dayWorth(state) + (fish.trash ? 0 : fish.reeds);
  text(ctx, `Day worth  ${ifKept} reeds`, card.x + 430, card.y + 372, {
    family: SERIF, weight: 600, size: 22, color: INK, shadow: false,
  });
  const note = fish.trash
    ? 'Worth nothing. It still goes in the log.'
    : state.creel.length >= CREEL_LIMIT
      ? 'Creel is full. Keeping this releases the smallest.'
      : 'Release a good fish and the river favors you.';
  wrap(ctx, note, card.x + 430, card.y + 410, 440, 16, '#5c5146');

  drawPaperButton(ctx, KEEP_BTN, fish.trash ? 'Log it' : 'Keep');
  drawPaperButton(ctx, RELEASE_BTN, 'Release');
}

export function drawLedger(ctx, state) {
  dim(ctx, 0.5);
  const card = LEDGER;
  paper(ctx, card);
  const worth = dayWorth(state);
  text(ctx, 'WILLOWBEND LEDGER', card.x + 36, card.y + 48, {
    family: SERIF, weight: 650, size: 28, color: INK, shadow: false,
  });
  text(ctx, state.panel === 'dayend' ? 'The light has left the bend' : 'What the day is worth', card.x + 36, card.y + 78, {
    family: SERIF, weight: 500, size: 18, color: '#6a5b4c', shadow: false,
  });
  text(ctx, `${worth} reeds`, card.x + card.w - 36, card.y + 58, {
    family: SERIF, weight: 700, size: 48, color: OX, align: 'right', shadow: false,
  });
  text(ctx, `in hand ${state.money}   ·   ${dayPart(state.minute)} ${clockLabel(state.minute)}   ·   favor ${state.favor}`, card.x + card.w - 36, card.y + 92, {
    family: SANS, weight: 600, size: 15, color: '#5c5146', align: 'right', shadow: false,
  });

  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(card.x + 28, card.y + 112);
  ctx.lineTo(card.x + card.w - 28, card.y + 112);
  ctx.moveTo(card.x + 590, card.y + 128);
  ctx.lineTo(card.x + 590, card.y + 580);
  ctx.stroke();

  text(ctx, 'KEPT', card.x + 36, card.y + 146, {
    family: SANS, weight: 700, size: 13, color: OX, shadow: false,
  });
  if (state.creel.length === 0) {
    text(ctx, 'The creel is empty.', card.x + 36, card.y + 180, {
      family: SERIF, size: 18, color: '#6a5b4c', shadow: false,
    });
  }
  for (let i = 0; i < state.creel.length; i += 1) {
    const row = keptHit(i);
    const fish = state.creel[i];
    text(ctx, fish.name, row.x + 8, row.y + 28, {
      family: SERIF, weight: 600, size: 22, color: INK, shadow: false,
    });
    text(ctx, formatKg(fish.kg), row.x + 300, row.y + 28, {
      family: SANS, weight: 600, size: 16, color: '#5c5146', shadow: false,
    });
    text(ctx, `${fish.reeds}`, row.x + row.w - 12, row.y + 28, {
      family: SERIF, weight: 650, size: 22, color: MOSS, align: 'right', shadow: false,
    });
  }

  const releasedTop = card.y + 176 + Math.max(1, state.creel.length) * 46;
  if (releasedTop < card.y + 540) {
    text(ctx, 'RELEASED', card.x + 36, releasedTop, {
      family: SANS, weight: 700, size: 13, color: '#6a5b4c', shadow: false,
    });
    const shown = state.released.slice(-3);
    for (let i = 0; i < shown.length; i += 1) {
      const fish = shown[i];
      text(ctx, `${fish.name}   ${formatKg(fish.kg)}`, card.x + 36, releasedTop + 28 + i * 24, {
        family: SANS, weight: 500, size: 15, color: '#6a5b4c', shadow: false,
      });
    }
  }

  text(ctx, 'BOATHOUSE', card.x + 620, card.y + 146, {
    family: SANS, weight: 700, size: 13, color: OX, shadow: false,
  });
  const rows = shopRows();
  const hits = shopHitRows();
  const gear = gearOf(state);
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const hit = hits[i];
    const owned = owns(state, row.kind, row.item.id);
    const using = (row.kind === 'rod' && gear.rod.id === row.item.id)
      || (row.kind === 'line' && gear.line.id === row.item.id)
      || (row.kind === 'lure' && gear.lure.id === row.item.id);
    ctx.fillStyle = using ? '#e7f0dc' : 'rgba(255,255,255,0.28)';
    roundRect(ctx, hit.x, hit.y, hit.w, hit.h, 8);
    ctx.fill();
    text(ctx, row.item.name, hit.x + 12, hit.y + 20, {
      family: SERIF, weight: 620, size: 18, color: INK, shadow: false,
    });
    text(ctx, row.item.blurb, hit.x + 12, hit.y + 38, {
      family: SANS, weight: 500, size: 12, color: '#6a5b4c', shadow: false,
    });
    const price = using ? 'Using' : owned ? 'Equip' : `${row.item.price} reeds`;
    const affordable = owned || state.money >= row.item.price;
    text(ctx, price, hit.x + hit.w - 12, hit.y + 28, {
      family: SANS, weight: 700, size: 15, align: 'right',
      color: using ? MOSS : affordable ? INK : '#a89888', shadow: false,
    });
  }

  text(ctx, describeGear(state), card.x + 36, card.y + 584, {
    family: SANS, weight: 500, size: 14, color: '#6a5b4c', shadow: false,
  });
  drawPaperButton(ctx, SELL_BTN, state.creel.length ? `Sell creel  ${creelSum(state)}` : 'Creel empty');
  if (state.panel === 'dayend') drawPaperButton(ctx, SLEEP_BTN, 'Sleep');
  else drawPaperButton(ctx, BACK_BTN, 'Back to the river');
}

export function drawTitle(ctx, state) {
  dim(ctx, 0.28);
  paper(ctx, TITLE_CARD);
  text(ctx, 'WILLOWBEND', TITLE_CARD.x + TITLE_CARD.w / 2, TITLE_CARD.y + 92, {
    family: SERIF, weight: 650, size: 64, color: INK, align: 'center', shadow: false,
  });
  text(ctx, 'One day on the river.', TITLE_CARD.x + TITLE_CARD.w / 2, TITLE_CARD.y + 136, {
    family: SERIF, weight: 500, size: 22, color: '#6a5b4c', align: 'center', shadow: false,
  });
  const lines = [
    'Hold on the water, then release to cast.',
    'Strike when the float goes under.',
    'Reel while the bar is green. Ease off on a run.',
    'The hour, the lure and the spot choose the fish.',
  ];
  for (let i = 0; i < lines.length; i += 1) {
    text(ctx, lines[i], TITLE_CARD.x + TITLE_CARD.w / 2, TITLE_CARD.y + 190 + i * 32, {
      family: SANS, weight: 500, size: 18, color: INK, align: 'center', shadow: false,
    });
  }
  text(ctx, '1–6 lure     B boathouse     H sit an hour     R retrieve', TITLE_CARD.x + TITLE_CARD.w / 2, TITLE_CARD.y + 340, {
    family: SANS, weight: 600, size: 14, color: '#6a5b4c', align: 'center', shadow: false,
  });
  if (state.bestWorth > 0) {
    text(ctx, `Best day  ${state.bestWorth} reeds`, TITLE_CARD.x + TITLE_CARD.w / 2, TITLE_CARD.y + 378, {
      family: SERIF, weight: 600, size: 20, color: MOSS, align: 'center', shadow: false,
    });
  }
  drawPaperButton(ctx, BEGIN_BTN, 'Begin the day');
}

export function drawToast(ctx, state) {
  if (!state.toast || state.panel === 'catch' || state.panel === 'title') return;
  const width = Math.min(760, ctx.measureText ? 640 : 640);
  font(ctx, 600, 20, SERIF);
  const measured = ctx.measureText(state.toast.text).width + 48;
  const w = Math.min(900, Math.max(280, measured));
  const x = (1280 - w) / 2;
  const y = state.panel === 'ledger' || state.panel === 'dayend' ? 8 : 168;
  fillRound(ctx, x, y, w, 40, 10, 'rgba(20, 16, 12, 0.78)');
  text(ctx, state.toast.text, 640, y + 26, {
    family: SERIF, weight: 600, size: 18, color: '#fffaf2', align: 'center', shadow: false,
  });
}

function drawPaperButton(ctx, rect, label) {
  fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 10, INK);
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 7, {
    family: SANS, weight: 700, size: 18, color: PAPER, align: 'center', shadow: false,
  });
}

function paper(ctx, rect) {
  ctx.save();
  ctx.shadowColor = 'rgba(20, 12, 8, 0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 16, PAPER);
  ctx.restore();
  ctx.strokeStyle = '#d7c4a4';
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x + 8, rect.y + 8, rect.w - 16, rect.h - 16, 12);
  ctx.stroke();
}

function plaque(ctx, x, y, w, h) {
  fillRound(ctx, x, y, w, h, 12, '#1d3a44');
  ctx.strokeStyle = '#d7c4a4';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 8);
  ctx.stroke();
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(14, 12, 10, ${alpha})`;
  ctx.fillRect(0, 0, 1280, 720);
}

function owns(state, kind, id) {
  if (kind === 'rod') return state.owned.rods.includes(id);
  if (kind === 'line') return state.owned.lines.includes(id);
  return state.owned.lures.includes(id);
}

function creelSum(state) {
  let sum = 0;
  for (let i = 0; i < state.creel.length; i += 1) sum += state.creel[i].reeds;
  return sum;
}

function wrap(ctx, value, x, y, width, size, color) {
  font(ctx, 500, size, SANS);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = value.split(' ');
  let line = '';
  let yy = y;
  for (let i = 0; i < words.length; i += 1) {
    const trial = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(trial).width > width && line) {
      ctx.fillText(line, x, yy);
      line = words[i];
      yy += size + 6;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
}

export function aimZoneName(state) {
  return zoneAt(state.aimX).name;
}
