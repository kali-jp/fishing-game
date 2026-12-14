/** The river: colour by the hour, shallows, reeds, current, the deep pool and the surface. */

import { ZONES } from './config.js';
import { FISHABLE_X0, SURFACE, VIEW_H, VIEW_W } from './geom.js';

export function traceSurface(ctx, time, y = SURFACE) {
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= VIEW_W; x += 14) {
    const wave = Math.sin(x * 0.02 + time * 1.3) * 2.4 + Math.sin(x * 0.007 - time * 0.6) * 1.5;
    ctx.lineTo(x, y + wave);
  }
}

export function drawWater(ctx, state, palette) {
  ctx.save();
  traceSurface(ctx, state.t);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.clip();

  const body = ctx.createLinearGradient(0, SURFACE, 0, VIEW_H);
  body.addColorStop(0, palette.waterTop);
  body.addColorStop(0.22, palette.water);
  body.addColorStop(1, palette.deep);
  ctx.fillStyle = body;
  ctx.fillRect(0, SURFACE - 8, VIEW_W, VIEW_H - SURFACE + 16);

  drawZoneWashes(ctx, state, palette);
  drawCaustics(ctx, state.t, palette);
  drawCurrent(ctx, state.t);
  ctx.restore();

  drawReeds(ctx, state.t, palette);
  drawLeaves(ctx, state.t);
  drawSurfaceLine(ctx, state.t, palette);
  drawZoneAim(ctx, state);
}

function drawZoneWashes(ctx, state, palette) {
  const shallows = ZONES[0];
  ctx.fillStyle = palette.sand;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse((shallows.x0 + shallows.x1) / 2, 640, 150, 70, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 5; i += 1) {
    const x = shallows.x0 + 30 + i * 36;
    ctx.beginPath();
    ctx.ellipse(x, 600 + (i % 2) * 30, 16, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft discs, not a clipped rectangle, so the deep pool has no vertical seam.
  const pool = ctx.createRadialGradient(1000, 560, 8, 1000, 560, 230);
  pool.addColorStop(0, 'rgba(6, 16, 22, 0.32)');
  pool.addColorStop(0.62, 'rgba(6, 16, 22, 0.1)');
  pool.addColorStop(1, 'rgba(6, 16, 22, 0)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(1000, 560, 230, 0, Math.PI * 2);
  ctx.fill();

  const shade = ctx.createRadialGradient(1160, 500, 10, 1160, 510, 150);
  shade.addColorStop(0, 'rgba(12, 28, 24, 0.3)');
  shade.addColorStop(1, 'rgba(12, 28, 24, 0)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(1160, 510, 150, 0, Math.PI * 2);
  ctx.fill();
}

function drawCaustics(ctx, time, palette) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = palette.horizon;
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    const y0 = 360 + i * 28;
    ctx.moveTo(FISHABLE_X0, y0);
    for (let x = FISHABLE_X0; x < 1100; x += 20) {
      const y = y0 + Math.sin(x * 0.03 + time * 1.6 + i) * 6;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawCurrent(ctx, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  const zone = ZONES[2];
  for (let i = 0; i < 6; i += 1) {
    const y = 380 + i * 42;
    const shift = (time * 36 + i * 30) % 80;
    ctx.beginPath();
    ctx.moveTo(zone.x0 + shift, y);
    ctx.lineTo(zone.x0 + shift + 28, y + 8);
    ctx.moveTo(zone.x0 + shift + 40, y + 4);
    ctx.lineTo(zone.x0 + shift + 70, y + 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReeds(ctx, time, palette) {
  const zone = ZONES[1];
  ctx.strokeStyle = palette.reed;
  ctx.fillStyle = palette.reed;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i += 1) {
    const x = zone.x0 + 16 + i * 13;
    const lean = Math.sin(time * 0.9 + i * 0.6) * 6;
    const top = SURFACE - 28 - (i % 4) * 8;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE + 70);
    ctx.quadraticCurveTo(x + lean, SURFACE + 10, x + lean * 1.4, top);
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.ellipse(x + lean * 1.4, top, 3.5, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLeaves(ctx, time) {
  ctx.fillStyle = 'rgba(86, 110, 48, 0.8)';
  for (let i = 0; i < 4; i += 1) {
    const x = 300 + ((i * 220 + time * (8 + i)) % 900);
    const y = SURFACE + 6 + Math.sin(time + i) * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5 + i * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSurfaceLine(ctx, time, palette) {
  ctx.save();
  traceSurface(ctx, time);
  ctx.strokeStyle = 'rgba(255, 252, 245, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  traceSurface(ctx, time, SURFACE + 5);
  ctx.strokeStyle = palette.horizon;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 97 + time * 12) % VIEW_W;
    const y = SURFACE + Math.sin(x * 0.05 + time) * 2;
    ctx.fillRect(x, y, 10 + (i % 3) * 6, 1.4);
  }
  ctx.restore();
}

function drawZoneAim(ctx, state) {
  if (state.panel !== 'none') return;
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const x = state.phase === 'wait' || state.phase === 'bite' ? state.bobber?.x : state.aimX;
  if (x == null) return;
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#fff6d8';
  ctx.fillRect(x - 18, SURFACE, 36, VIEW_H - SURFACE);
  ctx.restore();
}

export function drawSplashes(ctx, state) {
  for (let i = 0; i < state.splashes.length; i += 1) {
    const drop = state.splashes[i];
    const alpha = Math.max(0, drop.life / drop.max);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f7fbff';
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
