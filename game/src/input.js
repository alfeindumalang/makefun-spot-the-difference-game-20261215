// Mouse and keyboard input. Pointer positions are converted into the
// 560x420 picture space so hit-testing never cares how big the canvas is
// on screen; keys are translated into named actions for the game logic.

import { PICTURE_W, PICTURE_H } from './render.js';

/** Where a pointer event lands inside the picture, in picture coordinates. */
export function picturePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PICTURE_W,
    y: ((event.clientY - rect.top) / rect.height) * PICTURE_H,
  };
}

/**
 * Clicks (and taps) on either picture mark a spot. `onMark(x, y, side)`
 * receives picture coordinates and which picture was clicked ('left' or
 * 'right') — the game treats both pictures the same.
 */
export function attachPointer(canvas, side, onMark, onHover) {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = picturePoint(canvas, event);
    onMark(point.x, point.y, side);
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = picturePoint(canvas, event);
    onHover(point.x, point.y, side);
  });
}

const KEY_ACTIONS = {
  h: 'hint',
  r: 'restart',
  p: 'pause',
  m: 'mute',
  escape: 'menu',
  enter: 'mark',
  ' ': 'mark',
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  tab: 'next-level-focus',
};

/**
 * Keyboard play: arrows/WASD move the magnifier (Shift for big steps),
 * Enter/Space marks, H hint, R restart, P pause, M mute, Esc menu,
 * 1-6 pick a level. `onAction(action, event)` decides what each means
 * in the current screen; held movement keys repeat through keydown.
 */
export function attachKeyboard(onAction) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      onAction(`level-${key}`, event);
      return;
    }
    const action = KEY_ACTIONS[key];
    if (!action) return;
    if (['up', 'down', 'left', 'right', 'mark', 'next-level-focus'].includes(action)) {
      event.preventDefault();
    }
    onAction(action, event);
  });
}
