/** Aviso breve en la parte inferior, con una acción opcional (por ejemplo, "Deshacer"). */

import { $ } from '../utils.js';

const DURATION_MS = 6000;
let timer;

export function showToast(message, actionLabel, onAction) {
  const toast = $('#toast');
  toast.replaceChildren();

  const text = document.createElement('span');
  text.textContent = message;
  toast.append(text);

  if (actionLabel && onAction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = actionLabel;
    button.addEventListener('click', () => {
      toast.hidden = true;
      onAction();
    });
    toast.append(button);
  }

  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    toast.hidden = true;
  }, DURATION_MS);
}
