/** Sky, light, the far bank, the willow and the heron. The hour changes the colour. */

import { VIEW_H, VIEW_W, SURFACE } from './geom.js';
import { hexToRgb, mixRgb, rgb } from './math.js';

const KEYS = [
  {
    h: 5.5,
    top: '#221833', mid: '#d86b58', horizon: '#f6c49a', sun: '#ffd0aa',
    hill: '#24322c', hill2: '#31483c', canopy: '#243828',
    waterTop: '#e0a088', water: '#3c6470', deep: '#10242c', sand: '#c4a068', reed: '#2c5438',
  },
  {
    h: 8.2,
    top: '#5aa0cc', mid: '#d7eef6', horizon: '#f8efd2', sun: '#fff6d6',
    hill: '#3a6048', hill2: '#4c7454', canopy: '#2e4c34',
    waterTop: '#c5ddc8', water: '#5a9a94', deep: '#153840', sand: '#d2b46c', reed: '#3a663c',
  },
  {
    h: 13,
    top: '#3d84b6', mid: '#b9d8ea', horizon: '#f7e6be', sun: '#fff8e2',
    hill: '#385c44', hill2: '#487050', canopy: '#2c4a32',
    waterTop: '#d5e4c4', water: '#4c908a', deep: '#13343c', sand: '#d4b56a', reed: '#38643c',
  },
  {
    h: 17.3,
    top: '#3a527c', mid: '#e3926a', horizon: '#f6bc88', sun: '#ffb07a',
    hill: '#3a4636', hill2: '#46543e', canopy: '#2a3c2c',
    waterTop: '#e4a888', water: '#467e84', deep: '#122e36', sand: '#c9a864', reed: '#32583a',
  },
  {
    h: 20.5,
    top: '#1a122c', mid: '#7c3048', horizon: '#d88058', sun: '#ffc098',
    hill: '#24222c', hill2: '#32303a', canopy: '#1e2c24',
    waterTop: '#c08070', water: '#2a4856', deep: '#0e1c24', sand: '#a08858', reed: '#24382e',
  },
];

const CLOUDS = [
  { x: 620, y: 86, s: 1.05, speed: 4 },
  { x: 250, y: 132, s: 0.62, speed: 6 },
  { x: 470, y: 146, s: 0.5, speed: 5 },
  { x: 900, y: 138, s: 0.7, speed: 4.2 },
];

export function skyPalette(minute) {
  const hour = minute / 60;
  let a = KEYS[0];
  let b = KEYS[KEYS.length - 1];
  let t = 0;
  for (let i = 0; i < KEYS.length - 1; i += 1) {
    if (hour >= KEYS[i].h && hour <= KEYS[i + 1].h) {
      a = KEYS[i];
      b = KEYS[i + 1];
      t = (hour - a.h) / (b.h - a.h);
      break;
    }
  }
  if (hour < KEYS[0].h) return paintOf(KEYS[0]);
  if (hour > KEYS[KEYS.length - 1].h) return paintOf(KEYS[KEYS.length - 1]);
  const mix = (key) => mixRgb(hexToRgb(a[key]), hexToRgb(b[key]), t);
  return {
    top: rgb(mix('top')),
    mid: rgb(mix('mid')),
    horizon: rgb(mix('horizon')),
    sun: rgb(mix('sun')),
    hill: rgb(mix('hill')),
    hill2: rgb(mix('hill2')),
    canopy: rgb(mix('canopy')),
    waterTop: rgb(mix('waterTop')),
    water: rgb(mix('water')),
    deep: rgb(mix('deep')),
    sand: rgb(mix('sand')),
    reed: rgb(mix('reed')),
  };
}

function paintOf(key) {
  return {
    top: key.top, mid: key.mid, horizon: key.horizon, sun: key.sun,
    hill: key.hill, hill2: key.hill2, canopy: key.canopy,
    waterTop: key.waterTop, water: key.water, deep: key.deep, sand: key.sand, reed: key.reed,
  };
}

export function sunPosition(minute) {
  const hour = minute / 60;
  const t = Math.max(0, Math.min(1, (hour - 5.6) / (20.4 - 5.6)));
  return {
    x: 150 + t * 1000,
    y: 168 - Math.sin(t * Math.PI) * 108,
  };
}

export function drawSky(ctx, state) {
  const palette = skyPalette(state.minute);
  const sun = sunPosition(state.minute);
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE);
  sky.addColorStop(0, palette.top);
  sky.addColorStop(0.55, palette.mid);
  sky.addColorStop(1, palette.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SURFACE + 8);

  const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 160);
  glow.addColorStop(0, palette.sun);
  glow.addColorStop(0.35, hexAlpha(palette.sun, 0.45));
  glow.addColorStop(1, hexAlpha(palette.sun, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 180, sun.y - 180, 360, 360);

  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 16, 0, Math.PI * 2);
  ctx.fillStyle = palette.sun;
  ctx.fill();

  for (let i = 0; i < CLOUDS.length; i += 1) {
    const cloud = CLOUDS[i];
    const x = (cloud.x + state.t * cloud.speed) % (VIEW_W + 220) - 80;
    drawCloud(ctx, x, cloud.y, cloud.s, state.minute);
  }

  drawBirds(ctx, state.t);
  return palette;
}

function hexAlpha(color, alpha) {
  const channels = hexToRgb(color);
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
}

function drawCloud(ctx, x, y, scale, minute) {
  const hour = minute / 60;
  const dusk = hour > 17 || hour < 7;
  ctx.fillStyle = dusk ? 'rgba(255, 214, 196, 0.28)' : 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * scale, y + 4 * scale, 32 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 26 * scale, y + 6 * scale, 28 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirds(ctx, time) {
  ctx.strokeStyle = 'rgba(40, 28, 24, 0.45)';
  ctx.lineWidth = 1.4;
  const flocks = [
    { x: 380, y: 120, p: 0 },
    { x: 410, y: 132, p: 0.8 },
    { x: 900, y: 96, p: 1.4 },
  ];
  for (let i = 0; i < flocks.length; i += 1) {
    const bird = flocks[i];
    const x = bird.x + Math.sin(time * 0.4 + bird.p) * 18;
    const y = bird.y + Math.sin(time * 0.8 + bird.p) * 3;
    const flap = Math.sin(time * 6 + bird.p) * 3;
    ctx.beginPath();
    ctx.moveTo(x - 7, y + flap);
    ctx.quadraticCurveTo(x - 3, y - 4, x, y);
    ctx.quadraticCurveTo(x + 3, y - 4, x + 7, y + flap);
    ctx.stroke();
  }
}

export function drawFarBank(ctx, state, palette) {
  ctx.fillStyle = palette.hill;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE + 2);
  for (let x = 0; x <= VIEW_W; x += 12) {
    const y = 252
      + Math.sin(x * 0.008) * 10
      + Math.sin(x * 0.021 + 1.2) * 6
      + (x > 980 ? (x - 980) * 0.04 : 0);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, SURFACE + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.hill2;
  for (let i = 0; i < 14; i += 1) {
    const x = 48 + i * 66;
    if (x > 1000) continue;
    const h = 26 + ((i * 3) % 5) * 9;
    const base = 274 + Math.sin(x * 0.02) * 5;
    const canopy = 11 + (i % 3) * 4;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + 8, base - h * 0.72);
    ctx.lineTo(x + 16, base);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 8, base - h * 0.62, canopy, canopy * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.ellipse(x + 18, base - h * 0.4, canopy * 0.7, canopy * 0.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBoathouse(ctx, palette);
  drawWillow(ctx, palette, state.t, false);
}

export function drawWillowOverhang(ctx, state, palette) {
  drawWillow(ctx, palette, state.t, true);
}

function drawWillow(ctx, palette, time, front) {
  const rootX = 1148;
  const rootY = 268;
  if (!front) {
    ctx.fillStyle = '#3a3228';
    ctx.beginPath();
    ctx.moveTo(rootX, rootY + 20);
    ctx.quadraticCurveTo(rootX + 8, 300, rootX + 14, 250);
    ctx.lineTo(rootX + 24, 250);
    ctx.quadraticCurveTo(rootX + 18, 310, rootX + 28, rootY + 24);
    ctx.fill();
    ctx.fillStyle = palette.canopy;
    ctx.beginPath();
    ctx.ellipse(rootX - 10, 210, 78, 36, -0.3, 0, Math.PI * 2);
    ctx.ellipse(rootX + 40, 196, 54, 28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = palette.canopy;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i += 1) {
    const x = rootX - 70 + i * 16;
    const drop = 46 + (i % 3) * 18;
    ctx.beginPath();
    ctx.moveTo(x, 214);
    ctx.quadraticCurveTo(x + 8, 240, x - 4 + Math.sin(time * 0.8 + i) * 3, 214 + drop);
    ctx.stroke();
    ctx.fillStyle = palette.reed;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(x - 2, 214 + drop, 7, 3.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawBoathouse(ctx, palette) {
  ctx.fillStyle = '#6a4634';
  ctx.fillRect(78, 246, 46, 28);
  ctx.fillStyle = '#8d5a3c';
  ctx.beginPath();
  ctx.moveTo(70, 248);
  ctx.lineTo(101, 226);
  ctx.lineTo(132, 248);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.horizon;
  ctx.globalAlpha = 0.8;
  ctx.fillRect(92, 256, 10, 12);
  ctx.globalAlpha = 1;
}

export function drawHeron(ctx, time) {
  // Stands off the dock, clear of a cast into the reeds.
  const x = 268;
  const y = SURFACE + 8;
  const bob = Math.sin(time * 0.7) * 1.2;
  ctx.strokeStyle = '#2a2624';
  ctx.fillStyle = '#3c4248';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + bob);
  ctx.lineTo(x - 4, y + 28);
  ctx.moveTo(x + 2, y + bob);
  ctx.lineTo(x + 8, y + 28);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 16 + bob, 7, 16, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 28 + bob);
  ctx.lineTo(x + 26, y - 24 + bob);
  ctx.lineTo(x + 4, y - 22 + bob);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 32 + bob, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function skyBottom() {
  return SURFACE;
}
