/** Boot Willowbend, then keep the river moving. */

import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { paintGame } from './paint.js';
import { stageShot } from './shots.js';
import { statusLine, stepGame } from './sim.js';
import { createState } from './state.js';
import { VIEW_H, VIEW_W } from './geom.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState(seed, { fresh: Boolean(shot), shot: Boolean(shot) });
if (shot) stageShot(shot, state);

const ctx = canvas.getContext('2d');
const audio = createAudio();
const input = createInput(canvas);

let lastStatus = '';
let lastTime = performance.now();

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const cssW = Math.max(1, Math.round(VIEW_W * scale));
  const cssH = Math.max(1, Math.round(VIEW_H * scale));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function announce() {
  const line = statusLine(state);
  if (line === lastStatus) return;
  lastStatus = line;
  status.textContent = line;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shot) stepGame(state, dt, input, audio);
  paintGame(ctx, state);
  announce();
  input.endFrame();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}

window.__willow = state;

resize();
window.addEventListener('resize', resize);

const fonts = Promise.race([
  Promise.all([
    document.fonts.load('600 64px Fraunces'),
    document.fonts.load('600 28px Outfit'),
  ]),
  new Promise((resolve) => { setTimeout(resolve, 1200); }),
]);

fonts.then(() => {
  requestAnimationFrame(frame);
});
