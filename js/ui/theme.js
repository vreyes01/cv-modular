/**
 * Tema de color: automático (sigue al sistema), claro u oscuro.
 * La elección se guarda en el navegador. El atributo data-theme de <html> lo aplica
 * (css/tokens.css); en automático se quita para que mande prefers-color-scheme.
 */

const STORAGE_KEY = 'cv-modular-theme';
const MODES = ['auto', 'light', 'dark'];
const LABELS = { auto: 'Tema: automático', light: 'Tema: claro', dark: 'Tema: oscuro' };

function readMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return MODES.includes(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
}

function writeMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* sin almacenamiento: el tema vale solo para esta visita */
  }
}

function applyMode(mode, button) {
  if (mode === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = mode;

  button.textContent = LABELS[mode];
  button.setAttribute('aria-label', `${LABELS[mode]}. Pulsa para cambiar.`);
}

export function initTheme(button) {
  let mode = readMode();
  applyMode(mode, button);

  button.addEventListener('click', () => {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    writeMode(mode);
    applyMode(mode, button);
  });
}
