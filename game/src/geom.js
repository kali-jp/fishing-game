/** Screen geometry shared by casting, the fight and the drawings. */

import { clamp } from './math.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SURFACE = 318;
export const FISHABLE_X0 = 250;
export const FISHABLE_X1 = 1240;

export const DOCK = { x: 28, y: 286, w: 210, h: 40 };
export const ANGLER = { x: 124, foot: 286 };

/** Rod from the hands to the tip. Tension bends the tip down toward the water. */
export function rodPose(tension) {
  const bend = clamp(tension, 0, 1);
  const butt = { x: 176, y: 256 };
  // Rest tip sits high. A run pulls it down and forward; the shaft bows, it does not fold.
  const tip = { x: 308 + bend * 64, y: 148 + bend * 62 };
  const mid = {
    x: butt.x * 0.4 + tip.x * 0.6,
    y: butt.y * 0.4 + tip.y * 0.6 + bend * 26,
  };
  return { butt, mid, tip, bend };
}

/**
 * Where a cast lands. Aim picks a spot; power and the rod's reach decide
 * whether the line can actually get there.
 */
export function landingX(aimX, power, reach) {
  const span = FISHABLE_X1 - FISHABLE_X0;
  const wanted = clamp(aimX, FISHABLE_X0, FISHABLE_X1);
  const needed = (wanted - FISHABLE_X0) / span;
  const got = clamp(power, 0.04, 1) * reach;
  if (got + 0.015 >= needed) return wanted;
  return FISHABLE_X0 + got * span;
}

export function pointIn(rect, point) {
  if (!rect || !point) return false;
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
