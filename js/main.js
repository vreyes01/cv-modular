/** Punto de entrada: carga el estado, conecta los módulos y dibuja la interfaz. */

import { EXAMPLES } from './data/examples.js';
import { createFromExample, getState, loadState, saveState, setState } from './core/state.js';
import { initAtsPanel, renderAtsPanel, syncAtsInputs } from './features/ats-panel.js';
import { initEditor, renderEditor } from './features/editor.js';
import { computeKeywords } from './features/keywords.js';
import { PDF_LIBRARY_MISSING, downloadPdf } from './features/pdf.js';
import { renderPreview } from './features/preview.js';
import { resumeToText } from './features/resume-text.js';
import { initDialog, openDialog } from './ui/dialog.js';
import { initTabs, setView } from './ui/tabs.js';
import { showToast } from './ui/toast.js';
import { $, esc } from './utils.js';

/** Guarda y vuelve a dibujar lo que depende de los datos. El editor solo cuando cambia su estructura. */
function refresh({ editor = false } = {}) {
  saveState();
  const state = getState();
  computeKeywords(state);
  renderPreview(state);
  renderAtsPanel(state);
  if (editor) renderEditor(state);
}

function initExamples() {
  const select = $('#exampleSel');
  select.innerHTML =
    '<option value="">Cargar un ejemplo…</option>' +
    Object.entries(EXAMPLES)
      .map(([id, example]) => {
        const prefix = id === 'blank' ? '' : 'Ejemplo: ';
        return `<option value="${esc(id)}">${prefix}${esc(example.name)}</option>`;
      })
      .join('');

  select.addEventListener('change', () => {
    const id = select.value;
    if (!id) return;

    const snapshot = JSON.stringify(getState());
    setState(createFromExample(id, getState()));
    select.value = '';
    refresh({ editor: true });
    setView('edit');

    const message =
      id === 'blank' ? 'Plantilla en blanco cargada' : `Ejemplo cargado: ${EXAMPLES[id].name}`;
    showToast(message, 'Deshacer', () => {
      setState(JSON.parse(snapshot));
      syncAtsInputs(getState());
      refresh({ editor: true });
    });
  });
}

function initActions() {
  $('#btnPdf').addEventListener('click', () => {
    try {
      downloadPdf(getState());
    } catch (error) {
      showToast(
        error.message === PDF_LIBRARY_MISSING
          ? 'No se pudo cargar el generador de PDF. Recarga la página.'
          : 'No se pudo generar el PDF.',
      );
    }
  });

  $('#btnCopy').addEventListener('click', async () => {
    const text = resumeToText(getState());
    try {
      await navigator.clipboard.writeText(text);
      showToast('Texto copiado');
    } catch {
      openDialog(text); // portapapeles bloqueado: se muestra el texto para copiarlo a mano
    }
  });

  $('#btnPrint').addEventListener('click', () => window.print());
}

function init() {
  setState(loadState() ?? createFromExample('blank'));

  initTabs();
  initDialog();
  initExamples();
  initActions();
  initEditor({ getState, onChange: (editor) => refresh({ editor }) });
  initAtsPanel({ getState, onChange: () => refresh() });

  syncAtsInputs(getState());
  refresh({ editor: true });
}

init();
