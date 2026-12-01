/** Panel "Análisis ATS": puntaje, comprobaciones y comparación con una oferta. */

import { SAMPLE_JOB } from '../data/examples.js';
import { $, esc } from '../utils.js';
import { icon } from '../ui/icons.js';
import { analyzeResume } from './ats-checks.js';
import { getKeywords } from './keywords.js';

function verdictFor(score) {
  if (score >= 85) return 'Listo para enviar';
  if (score >= 65) return 'Casi listo';
  return 'Necesita ajustes';
}

function keywordsHtml(keywords) {
  if (!keywords.active) return '';

  const found = keywords.found.map((word) => `<mark class="chip">${esc(word)}</mark>`).join('')
    || '<span class="tip">Ninguna todavía.</span>';
  const missing = keywords.missing.map((word) => `<span class="chip miss">${esc(word)}</span>`).join('')
    || '<span class="tip">Cubres todas.</span>';

  return (
    '<p class="tip tip--spaced">Palabras clave más repetidas en la oferta. Añade las que falten solo si de verdad las dominas.</p>' +
    `<div class="kwgrp"><h3>En tu currículum (${keywords.found.length})</h3><div class="chips">${found}</div></div>` +
    `<div class="kwgrp"><h3>Te faltan (${keywords.missing.length})</h3><div class="chips">${missing}</div></div>`
  );
}

/** Dibuja el puntaje, la lista de comprobaciones y las palabras clave. */
export function renderAtsPanel(state) {
  const keywords = getKeywords();
  const { checks, score } = analyzeResume(state, keywords);

  $('#atsScore').innerHTML =
    `<div class="scorebox"><div class="scorenum">${score}</div><div><strong>${verdictFor(score)}</strong>` +
    `<div class="meter" role="img" aria-label="Puntaje ${score} de 100"><i style="width:${score}%"></i></div></div></div>`;

  $('#atsChecks').innerHTML = checks
    .map(
      (check) =>
        `<li class="lv-${check.level}">${icon(check.level, 20)}<div><strong>${esc(check.title)}</strong>` +
        `${check.detail ? `<span>${esc(check.detail)}</span>` : ''}</div></li>`,
    )
    .join('');

  $('#tabScore').textContent = score;
  $('#kwOut').innerHTML = keywordsHtml(keywords);
}

/** Muestra en los controles el valor guardado en el estado. */
export function syncAtsInputs(state) {
  $('#job').value = state.job;
  $('#hl').checked = state.highlight;
}

/**
 * Conecta los controles de la oferta.
 * @param {{getState: () => object, onChange: () => void}} options
 */
export function initAtsPanel({ getState, onChange }) {
  $('#job').addEventListener('input', (event) => {
    getState().job = event.target.value;
    onChange();
  });

  $('#hl').addEventListener('change', (event) => {
    getState().highlight = event.target.checked;
    onChange();
  });

  $('#btnSampleJob').addEventListener('click', () => {
    getState().job = SAMPLE_JOB;
    syncAtsInputs(getState());
    onChange();
  });
}
