/** Dock, angler, rod, the line, and whatever is on the end of it. */

import { dipAmount } from './casting.js';
import { speciesById, zoneById } from './config.js';
import { NOSE, drawFish, fishLength } from './draw-fish.js';
import { fillRound } from './draw-util.js';
import { ANGLER, DOCK, rodPose } from './geom.js';
import { clamp } from './math.js';

export function lineTension(state) {
  if (state.fight) return state.fight.tension;
  if (state.phase === 'charge') return 0.04;
  if (state.phase === 'fly') return 0.22;
  if (state.phase === 'bite') return 0.55;
  if (state.phase === 'wait') return 0.08;
  return 0.02;
}

export function hookPoint(state) {
  const fight = state.fight;
  const zone = zoneById(fight.zoneId);
  const mid = (zone.x0 + zone.x1) / 2;
  const depth = fight.distance / Math.max(1, fight.maxDistance);
  const surge = fight.mode === 'surge' ? 1 : 0;
  const x = mid + Math.sin(state.t * 2.2) * 14 + surge * 28;
  const y = 408 + depth * 160 + Math.sin(state.t * (surge ? 18 : 8)) * (surge ? 6 : 2);
  return {
    x: clamp(x, zone.x0 + 20, zone.x1 - 20),
    y: clamp(y, 368, 590),
  };
}

export function lineEnd(state) {
  if (state.fight) return hookPoint(state);
  if (state.phase === 'fly' && state.cast) {
    const cast = state.cast;
    const u = clamp(cast.u, 0, 1);
    const arc = Math.sin(u * Math.PI) * 78 * (0.4 + cast.power * 0.6);
    return {
      x: cast.x0 + (cast.x1 - cast.x0) * u,
      y: cast.y0 + (cast.y1 - cast.y0) * u - arc,
    };
  }
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y + dipAmount(state) };
  return null;
}

export function drawDock(ctx, state) {
  const { x, y, w, h } = DOCK;
  ctx.fillStyle = '#4e3424';
  for (const post of [18, 78, 140, w - 28]) {
    ctx.fillRect(x + post, y + 8, 9, 168);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + post, y + 8, 2, 168);
    ctx.fillStyle = '#4e3424';
  }
  fillRound(ctx, x, y, w, h, 3, '#8d6242');
  ctx.strokeStyle = 'rgba(48, 28, 14, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 7; i += 1) {
    const px = x + (w / 7) * i;
    ctx.beginPath();
    ctx.moveTo(px, y + 3);
    ctx.lineTo(px, y + h - 3);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 214, 170, 0.2)';
  ctx.fillRect(x + 2, y + 2, w - 4, 5);
  drawBasket(ctx, state);
}

function drawBasket(ctx, state) {
  const count = state.creel.length;
  ctx.fillStyle = '#a97848';
  ctx.beginPath();
  ctx.moveTo(62, 278);
  ctx.lineTo(108, 278);
  ctx.lineTo(116, 308);
  ctx.lineTo(54, 308);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 32, 16, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(66 + i * 12, 280);
    ctx.lineTo(62 + i * 14, 306);
    ctx.stroke();
  }
  if (count > 0) {
    ctx.fillStyle = '#d7e2c8';
    ctx.beginPath();
    ctx.ellipse(88, 276, 8, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawAngler(ctx, state) {
  const x = ANGLER.x;
  const foot = ANGLER.foot + Math.sin(state.t * 1.2) * 0.5;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 2, foot + 2, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3a2c24';
  fillRound(ctx, x - 16, foot - 14, 13, 14, 2, '#3a2c24');
  fillRound(ctx, x + 4, foot - 14, 13, 14, 2, '#3a2c24');
  fillRound(ctx, x - 14, foot - 46, 12, 34, 3, '#3c342c');
  fillRound(ctx, x + 3, foot - 46, 12, 34, 3, '#3c342c');

  ctx.fillStyle = '#7a4e36';
  ctx.beginPath();
  ctx.moveTo(x - 22, foot - 96);
  ctx.quadraticCurveTo(x - 26, foot - 52, x - 16, foot - 42);
  ctx.lineTo(x + 20, foot - 42);
  ctx.quadraticCurveTo(x + 28, foot - 54, x + 22, foot - 96);
  ctx.quadraticCurveTo(x + 2, foot - 110, x - 22, foot - 96);
  ctx.fill();

  ctx.fillStyle = '#c4543c';
  ctx.beginPath();
  ctx.moveTo(x - 4, foot - 96);
  ctx.quadraticCurveTo(x + 10, foot - 74, x + 2, foot - 58);
  ctx.lineTo(x + 9, foot - 56);
  ctx.quadraticCurveTo(x + 18, foot - 78, x + 6, foot - 102);
  ctx.fill();

  ctx.fillStyle = '#e4b898';
  ctx.beginPath();
  ctx.ellipse(x + 2, foot - 114, 9, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e0a15a';
  ctx.beginPath();
  ctx.ellipse(x + 3, foot - 122, 22, 5.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  fillRound(ctx, x - 8, foot - 140, 22, 18, 5, '#c9843a');

  const pose = rodPose(lineTension(state));
  ctx.strokeStyle = '#6e4634';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 12, foot - 88);
  ctx.quadraticCurveTo(x + 36, foot - 70, pose.butt.x, pose.butt.y);
  ctx.stroke();
}

export function drawRod(ctx, state) {
  const pose = rodPose(lineTension(state));
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(pose.butt.x, pose.butt.y);
  ctx.quadraticCurveTo(pose.mid.x, pose.mid.y, pose.tip.x, pose.tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#b88858';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(pose.butt.x, pose.butt.y);
  ctx.quadraticCurveTo(pose.mid.x, pose.mid.y, pose.tip.x, pose.tip.y);
  ctx.stroke();
  for (const u of [0.35, 0.58, 0.8]) {
    const point = quad(pose.butt, pose.mid, pose.tip, u);
    ctx.strokeStyle = '#efe6d4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2.4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function quad(a, c, b, u) {
  const v = 1 - u;
  return {
    x: v * v * a.x + 2 * v * u * c.x + u * u * b.x,
    y: v * v * a.y + 2 * v * u * c.y + u * u * b.y,
  };
}

export function drawFishingLine(ctx, state) {
  const end = lineEnd(state);
  if (!end) return;
  const pose = rodPose(lineTension(state));
  const tension = lineTension(state);
  const sag = (1 - tension) * 64;
  const wobble = state.fight ? Math.sin(state.t * 21) * tension * 4 : 0;
  const cx = (pose.tip.x + end.x) / 2;
  const cy = (pose.tip.y + end.y) / 2 + sag + wobble;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pose.tip.x, pose.tip.y);
  ctx.quadraticCurveTo(cx, cy, end.x, end.y);
  ctx.strokeStyle = 'rgba(20, 14, 10, 0.55)';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pose.tip.x, pose.tip.y);
  ctx.quadraticCurveTo(cx, cy, end.x, end.y);
  ctx.strokeStyle = tension > 0.72 ? '#f0c2b4' : '#f6f3ec';
  ctx.lineWidth = 1.7;
  ctx.stroke();

  if (state.bobber && !state.fight && state.phase !== 'fly') drawBobber(ctx, state, end);
  if (state.phase === 'fly') drawBobber(ctx, state, end);
}

export function drawHookedFish(ctx, state) {
  const fight = state.fight;
  if (!fight) return null;
  const spec = speciesById(fight.specId);
  const hook = hookPoint(state);
  const pose = rodPose(fight.tension);
  let angle = Math.atan2(pose.tip.y - hook.y, pose.tip.x - hook.x);
  const thrash = Math.sin(state.t * (fight.mode === 'surge' ? 24 : 10)) * (fight.mode === 'surge' ? 0.28 : 0.1);
  angle += thrash;
  const len = fishLength(spec, fight.kg);
  const nose = len * NOSE;
  const cx = hook.x - Math.cos(angle) * nose;
  const cy = hook.y - Math.sin(angle) * nose;
  drawFish(ctx, spec, fight.kg, cx, cy, angle);
  ctx.strokeStyle = '#d9dde0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(hook.x, hook.y, 3.2, 0.2, Math.PI * 1.3);
  ctx.stroke();
  return hook;
}

function drawBobber(ctx, state, end) {
  const x = end.x;
  const y = end.y;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.2;
  const spread = state.phase === 'bite' ? 16 : 8;
  ctx.beginPath();
  ctx.ellipse(x, state.bobber ? state.bobber.y + 3 : y + 3, spread, spread * 0.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (state.phase === 'bite' && state.watch) {
    const u = clamp((state.watch.elapsed - state.watch.biteAt) / state.watch.window, 0, 1);
    ctx.strokeStyle = `rgba(255, 244, 230, ${1 - u})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 26 * (1 - u) + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(x - 1, y - 16, 2, 10);
  ctx.beginPath();
  ctx.arc(x, y, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#f7f4ef';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 7.5, Math.PI, 0);
  ctx.fillStyle = '#d23b32';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 7.5, y);
  ctx.lineTo(x + 7.5, y);
  ctx.strokeStyle = 'rgba(40, 16, 12, 0.35)';
  ctx.stroke();

  const lure = state.lure;
  ctx.strokeStyle = lure === 'fly' ? '#e7e2d4' : lure === 'spoon' ? '#e0b44a' : '#c4543c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x + 2, y + 16);
  ctx.stroke();
}
