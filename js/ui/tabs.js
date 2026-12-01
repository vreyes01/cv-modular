/** Pestañas Editar / Vista previa / Análisis ATS. La vista activa vive en body[data-view]. */

import { $$ } from '../utils.js';

export function setView(view) {
  document.body.dataset.view = view;
  $$('.tabs button').forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.view === view));
  });
  window.scrollTo(0, 0);
}

export function initTabs() {
  $$('.tabs button').forEach((tab) => {
    tab.addEventListener('click', () => setView(tab.dataset.view));
  });
}
