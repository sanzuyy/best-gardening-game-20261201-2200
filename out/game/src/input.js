// Sprout Hollow — mouse and keyboard input, translated into garden actions.
// The renderer owns the pixel geometry; this module only asks it where the
// pointer landed and hands the world a decision.

import { CROP_ORDER } from './config.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_END_DAY = 'end-day';
export const ACTION_MUTE = 'mute';

export function createInput(canvas, hooks) {
  const listeners = [];
  function on(target, type, fn) {
    target.addEventListener(type, fn);
    listeners.push(() => target.removeEventListener(type, fn));
  }

  function pointerPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  on(canvas, 'mousemove', (event) => {
    hooks.hover(pointerPos(event));
  });
  on(canvas, 'mouseleave', () => hooks.hover(null));
  on(canvas, 'click', (event) => {
    hooks.click(pointerPos(event));
  });

  on(window, 'keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      hooks.action(ACTION_CONFIRM);
    } else if (key === 'p' || key === 'escape') {
      hooks.action(ACTION_PAUSE);
    } else if (key === 'e') {
      hooks.action(ACTION_END_DAY);
    } else if (key === 'm') {
      hooks.action(ACTION_MUTE);
    } else if (key === 'w') {
      hooks.tool('can');
    } else if (key === 's') {
      hooks.tool('seed');
    } else if (key === 'x') {
      hooks.tool('shovel');
    } else if (key >= '1' && key <= '5') {
      hooks.crop(CROP_ORDER[Number(key) - 1]);
    }
  });

  return { destroy() { listeners.forEach((off) => off()); } };
}
