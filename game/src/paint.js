/** Paint one frame of the river, the tackle and whichever panel is open. */

import { drawAngler, drawDock, drawFishingLine, drawHookedFish, drawRod } from './draw-angler.js';
import { drawFish } from './draw-fish.js';
import { drawSwimmer } from './draw-fish.js';
import { drawCatchCard, drawHud, drawLedger, drawTensionMeter, drawTitle, drawToast } from './draw-hud.js';
import { drawFarBank, drawHeron, drawSky, drawWillowOverhang } from './draw-sky.js';
import { drawSplashes, drawWater } from './draw-water.js';
import { speciesById } from './config.js';
import { SURFACE, VIEW_H, VIEW_W } from './geom.js';

export function paintGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (state.shake > 0.02) {
    const mag = state.shake * 5;
    ctx.translate(Math.sin(state.t * 46) * mag, Math.cos(state.t * 38) * mag * 0.6);
  }
  const palette = drawSky(ctx, state);
  drawFarBank(ctx, state, palette);
  drawWater(ctx, state, palette);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, SURFACE - 6, VIEW_W, VIEW_H - SURFACE + 6);
  ctx.clip();
  drawSwimmers(ctx, state);
  if (state.fight) drawHookedFish(ctx, state);
  ctx.restore();
  if (state.panel === 'catch' && state.pending) drawLandedOnDock(ctx, state);
  drawWillowOverhang(ctx, state, palette);
  drawHeron(ctx, state.t);
  drawDock(ctx, state);
  drawAngler(ctx, state);
  drawRod(ctx, state);
  drawFishingLine(ctx, state);
  drawSplashes(ctx, state);
  if (state.phase === 'fight' && state.panel === 'none') drawTensionMeter(ctx, state);
  drawHud(ctx, state);
  if (state.panel === 'title') drawTitle(ctx, state);
  if (state.panel === 'catch') drawCatchCard(ctx, state);
  if (state.panel === 'ledger' || state.panel === 'dayend') drawLedger(ctx, state);
  drawToast(ctx, state);
  ctx.restore();
}

function drawSwimmers(ctx, state) {
  const ordered = state.swimmers.slice().sort((a, b) => a.y - b.y);
  for (let i = 0; i < ordered.length; i += 1) {
    if (state.fight && ordered[i].interested) continue;
    drawSwimmer(ctx, ordered[i], state.t);
  }
}

function drawLandedOnDock(ctx, state) {
  const spec = speciesById(state.pending.id);
  if (!spec || spec.trash) return;
  drawFish(ctx, spec, state.pending.kg, 150, 300, -0.05, Math.min(120, spec.look.len * 0.55));
}
