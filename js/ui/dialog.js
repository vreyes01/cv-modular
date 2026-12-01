/** Diálogo con texto seleccionable. Se usa cuando el navegador no deja copiar al portapapeles. */

import { $ } from '../utils.js';

export function closeDialog() {
  $('#dlg').hidden = true;
}

export function openDialog(text) {
  const area = $('#dlgText');
  $('#dlg').hidden = false;
  area.value = text;
  area.focus();
  area.select();
}

export function initDialog() {
  $('#dlgClose').addEventListener('click', closeDialog);
  $('#dlg').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeDialog();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDialog();
  });
}
