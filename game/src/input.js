/** Pointer and keyboard. Positions are in the 1280×720 game, not the window. */

import { VIEW_H, VIEW_W } from './geom.js';

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const released = new Set();
  const pointer = {
    x: VIEW_W / 2,
    y: VIEW_H / 2,
    down: false,
    pressed: false,
    released: false,
    inside: false,
  };

  function locate(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    pointer.y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    pointer.inside = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= VIEW_W && pointer.y <= VIEW_H;
  }

  canvas.addEventListener('pointerdown', (event) => {
    locate(event);
    pointer.down = true;
    pointer.pressed = true;
    canvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  window.addEventListener('pointermove', (event) => {
    locate(event);
  });
  window.addEventListener('pointerup', (event) => {
    locate(event);
    if (pointer.down) pointer.released = true;
    pointer.down = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    released.add(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    pointer.down = false;
  });

  return {
    pointer,
    held(code) {
      return held.has(code);
    },
    pressed(code) {
      return pressed.has(code);
    },
    released(code) {
      return released.has(code);
    },
    endFrame() {
      pressed.clear();
      released.clear();
      pointer.pressed = false;
      pointer.released = false;
    },
  };
}
