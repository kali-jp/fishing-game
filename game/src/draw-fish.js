/** Each species is drawn from its own shape, not from a shared sprite. */

import { speciesById } from './config.js';
import { clamp } from './math.js';

const NOSE = 0.46;

export function fishLength(spec, kg) {
  const mid = (spec.minKg + spec.maxKg) / 2 || 0.2;
  const scale = Math.pow(Math.max(kg, spec.minKg * 0.8) / mid, 0.38);
  return spec.look.len * clamp(scale, 0.7, 1.38);
}

export function drawFish(ctx, spec, kg, x, y, angle, lengthOverride) {
  if (!spec) return;
  const look = spec.look;
  if (look.kind === 'boot') {
    drawBoot(ctx, x, y, angle);
    return;
  }
  if (look.kind === 'tin') {
    drawTin(ctx, x, y, angle);
    return;
  }
  const len = lengthOverride || fishLength(spec, kg);
  const hh = len * look.h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (look.tail !== 'eel' && look.tail !== 'none') drawTail(ctx, len, hh, look);
  drawFins(ctx, len, hh, look);

  ctx.fillStyle = look.color;
  if (look.tail === 'eel') eelPath(ctx, len, hh, y * 0.02);
  else bodyPath(ctx, len, hh, look.snout);
  ctx.fill();

  ctx.save();
  if (look.tail === 'eel') eelPath(ctx, len, hh, y * 0.02);
  else bodyPath(ctx, len, hh, look.snout);
  ctx.clip();
  ctx.fillStyle = look.belly;
  ctx.beginPath();
  ctx.ellipse(-len * 0.02, hh * 0.45, len * 0.38, hh * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPattern(ctx, len, hh, look);
  ctx.restore();

  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.35)';
  if (look.tail === 'eel') eelPath(ctx, len, hh, y * 0.02);
  else bodyPath(ctx, len, hh, look.snout);
  ctx.stroke();

  const eyeX = len * (look.snout === 'pike' ? 0.28 : 0.3);
  ctx.fillStyle = '#f7f4ee';
  ctx.beginPath();
  ctx.arc(eyeX, -hh * 0.15, Math.max(2.2, hh * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1814';
  ctx.beginPath();
  ctx.arc(eyeX + 0.6, -hh * 0.15, Math.max(1.2, hh * 0.12), 0, Math.PI * 2);
  ctx.fill();

  if (look.snout === 'pike') {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(len * 0.42, hh * 0.05);
    ctx.lineTo(len * 0.34, hh * 0.16);
    ctx.moveTo(len * 0.38, hh * 0.08);
    ctx.lineTo(len * 0.3, hh * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSwimmer(ctx, fish, time) {
  const spec = speciesById(fish.specId);
  if (!spec) return;
  const y = fish.y + Math.sin(fish.phase) * fish.amp;
  const wiggle = Math.sin(time * fish.freq + fish.phase) * 0.08;
  const angle = (fish.dir < 0 ? Math.PI : 0) + wiggle;
  drawFish(ctx, spec, fish.kg, fish.x, y, angle);
}

function bodyPath(ctx, len, hh, snout) {
  const nose = snout === 'pike' ? len * 0.62 : snout === 'blunt' || snout === 'whisker' ? len * 0.4 : len * NOSE;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(len * 0.28, -hh * 1.15, -len * 0.02, -hh * 1.05, -len * 0.26, -hh * 0.5);
  ctx.bezierCurveTo(-len * 0.46, -hh * 0.15, -len * 0.46, hh * 0.18, -len * 0.26, hh * 0.62);
  ctx.bezierCurveTo(-len * 0.02, hh * 1.12, len * 0.26, hh * 1.05, nose, 0);
  ctx.closePath();
  if (snout === 'whisker') {
    ctx.moveTo(nose * 0.7, hh * 0.35);
    ctx.quadraticCurveTo(nose * 0.9, hh * 0.8, nose * 0.45, hh * 0.95);
    ctx.moveTo(nose * 0.55, hh * 0.4);
    ctx.quadraticCurveTo(nose * 0.2, hh * 0.9, len * 0.05, hh * 0.7);
  }
}

function eelPath(ctx, len, hh, phase) {
  ctx.beginPath();
  const steps = 14;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = len * 0.42 - t * len * 0.9;
    const y = Math.sin(t * 7 + phase) * hh * 2.4 - hh;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i -= 1) {
    const t = i / steps;
    const x = len * 0.42 - t * len * 0.9;
    const y = Math.sin(t * 7 + phase) * hh * 2.4 + hh * 0.8;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawTail(ctx, len, hh, look) {
  ctx.fillStyle = look.mark;
  ctx.beginPath();
  if (look.tail === 'fork') {
    ctx.moveTo(-len * 0.28, 0);
    ctx.lineTo(-len * 0.58, -hh * 1.15);
    ctx.lineTo(-len * 0.4, 0);
    ctx.lineTo(-len * 0.58, hh * 1.2);
    ctx.closePath();
  } else if (look.tail === 'round') {
    ctx.ellipse(-len * 0.4, 0, len * 0.12, hh * 0.85, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-len * 0.28, -hh * 0.2);
    ctx.quadraticCurveTo(-len * 0.55, -hh * 0.1, -len * 0.48, hh * 0.9);
    ctx.quadraticCurveTo(-len * 0.32, hh * 0.3, -len * 0.26, hh * 0.2);
    ctx.closePath();
  }
  ctx.fill();
}

function drawFins(ctx, len, hh, look) {
  ctx.fillStyle = look.mark;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  if (look.dorsal === 'back') {
    ctx.moveTo(-len * 0.05, -hh * 0.4);
    ctx.quadraticCurveTo(-len * 0.02, -hh * 1.5, len * 0.12, -hh * 0.35);
  } else if (look.dorsal === 'long') {
    ctx.moveTo(-len * 0.15, -hh * 0.45);
    ctx.quadraticCurveTo(len * 0.05, -hh * 1.7, len * 0.22, -hh * 0.4);
  } else {
    ctx.moveTo(len * 0.02, -hh * 0.55);
    ctx.quadraticCurveTo(len * 0.12, -hh * 1.45, len * 0.2, -hh * 0.4);
  }
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, hh * 0.45);
  ctx.quadraticCurveTo(-len * 0.12, hh * 1.2, len * 0.05, hh * 0.4);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawPattern(ctx, len, hh, look) {
  ctx.fillStyle = look.mark;
  if (look.pattern === 'bars') {
    for (let i = 0; i < 5; i += 1) {
      const x = -len * 0.18 + i * len * 0.1;
      ctx.fillRect(x, -hh * 0.85, len * 0.035, hh * 1.7);
    }
  } else if (look.pattern === 'spots') {
    const spots = [[0.05, -0.2], [-0.08, 0.15], [0.12, 0.25], [-0.02, -0.45], [0.18, -0.1], [-0.16, -0.1]];
    for (let i = 0; i < spots.length; i += 1) {
      ctx.beginPath();
      ctx.ellipse(spots[i][0] * len, spots[i][1] * hh * 2, len * 0.035, hh * 0.22, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (look.pattern === 'speck') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 10; i += 1) {
      const x = -len * 0.2 + (i % 5) * len * 0.09;
      const y = -hh * 0.4 + Math.floor(i / 5) * hh * 0.55;
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (look.pattern === 'scales') {
    ctx.strokeStyle = look.mark;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const x = -len * 0.12 + col * len * 0.09;
        const y = -hh * 0.35 + row * hh * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, len * 0.045, 0.1, Math.PI - 0.1);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
}

function drawBoot(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#5c4030';
  ctx.beginPath();
  ctx.moveTo(-28, 8);
  ctx.lineTo(30, 10);
  ctx.lineTo(26, 22);
  ctx.lineTo(-36, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4e38';
  ctx.fillRect(-8, -28, 22, 40);
  ctx.fillStyle = '#3e2c22';
  ctx.fillRect(-8, -28, 22, 8);
  ctx.fillStyle = '#7d8a58';
  ctx.fillRect(-2, -8, 8, 14);
  ctx.restore();
}

function drawTin(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#b7c2c6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eef2f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -6, 10, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(16, 0, 8, -1.2, 1.2);
  ctx.stroke();
  ctx.restore();
}

export { NOSE };
