/** Editor: módulos desplegables con sus campos, y acciones para añadir, mover y quitar. */

import { MODULES, MODULE_IDS, blankItem } from '../config/modules.js';
import { saveState } from '../core/state.js';
import { $, $$, esc, hasContent, swap } from '../utils.js';
import { icon } from '../ui/icons.js';

const NEW_ITEM_LABEL = 'Nuevo elemento';

/* ---------- Plantillas HTML ---------- */

function fieldHtml(moduleId, index, field, value) {
  const id = `f-${moduleId}-${index ?? 's'}-${field.k}`;
  const attrs =
    `id="${id}" data-m="${moduleId}"${index == null ? '' : ` data-i="${index}"`} ` +
    `data-k="${field.k}" placeholder="${esc(field.ph || '')}" autocomplete="off"`;

  let control;
  if (field.ta) {
    control = `<textarea rows="${field.ta}" ${attrs}>${esc(value)}</textarea>`;
  } else {
    const type = field.inp || 'text';
    const mode = type === 'tel' || type === 'email' ? ` inputmode="${type}"` : '';
    control = `<input type="${type}"${mode} value="${esc(value)}" ${attrs}>`;
  }
  return `<div${field.full ? ' class="full"' : ''}><label for="${id}">${field.l}</label>${control}</div>`;
}

function iconButton(action, moduleId, label, iconName, { index, disabled } = {}) {
  return (
    `<button class="ibtn" type="button" data-act="${action}" data-m="${moduleId}"` +
    `${index == null ? '' : ` data-i="${index}"`} aria-label="${label}"${disabled ? ' disabled' : ''}>` +
    `${icon(iconName)}</button>`
  );
}

function itemHtml(moduleId, item, index, total) {
  const module = MODULES[moduleId];
  return (
    '<div class="it"><div class="ith">' +
    `<span class="ithl">${esc(item[module.label] || NEW_ITEM_LABEL)}</span>` +
    '<span class="ctl">' +
    iconButton('iup', moduleId, 'Subir elemento', 'up', { index, disabled: index === 0 }) +
    iconButton('idown', moduleId, 'Bajar elemento', 'down', { index, disabled: index === total - 1 }) +
    iconButton('idel', moduleId, 'Eliminar elemento', 'trash', { index }) +
    '</span></div>' +
    `<div class="grid">${module.fields.map((f) => fieldHtml(moduleId, index, f, item[f.k])).join('')}</div></div>`
  );
}

function moduleHtml(state, moduleId, position) {
  const module = MODULES[moduleId];
  const value = state.data[moduleId];
  const isOpen = Boolean(state.open[moduleId]);
  const last = state.order.length - 1;

  const count = module.kind === 'list' ? `<span class="cnt">${value.filter(hasContent).length}</span>` : '';
  const controls = module.fixed
    ? ''
    : iconButton('mup', moduleId, `Subir módulo ${module.title}`, 'up', { disabled: position <= 1 }) +
      iconButton('mdown', moduleId, `Bajar módulo ${module.title}`, 'down', { disabled: position >= last }) +
      iconButton('mdel', moduleId, `Quitar módulo ${module.title}`, 'trash');

  let body;
  if (module.kind === 'single') {
    body = `<div class="grid">${module.fields.map((f) => fieldHtml(moduleId, null, f, value[f.k])).join('')}</div>`;
  } else {
    body =
      value.map((item, index) => itemHtml(moduleId, item, index, value.length)).join('') +
      `<button class="btn ghost" type="button" data-act="iadd" data-m="${moduleId}">${module.add}</button>`;
  }

  return (
    `<section class="mod" data-mod="${moduleId}"><div class="mh">` +
    `<button class="mt" type="button" data-act="toggle" data-m="${moduleId}" aria-expanded="${isOpen}">` +
    `${icon('chev')}<span>${module.title}</span>${count}</button>${controls}</div>` +
    `<div class="mb"${isOpen ? '' : ' hidden'}>` +
    `<p class="tip">${module.tip}</p>` +
    '<details class="ex"><summary>Ver ejemplo</summary>' +
    `<p class="good"><b>Bien:</b> ${esc(module.good)}</p>` +
    `<p class="bad"><b>Evita:</b> ${esc(module.bad)}</p></details>` +
    `${body}</div></section>`
  );
}

/** Dibuja todos los módulos y la lista de módulos que se pueden añadir. */
export function renderEditor(state) {
  const available = MODULE_IDS.filter((id) => !state.order.includes(id));

  const addBar = available.length
    ? '<div class="addbar"><h2>Añadir módulo</h2><div class="chips">' +
      available
        .map((id) => `<button class="chipbtn" type="button" data-act="madd" data-m="${id}">+ ${MODULES[id].title}</button>`)
        .join('') +
      '</div></div>'
    : '';

  $('#paneEdit').innerHTML = state.order.map((id, i) => moduleHtml(state, id, i)).join('') + addBar;
}

/* ---------- Acciones ---------- */

/** Cada acción modifica el estado y devuelve true si el cambio requiere volver a dibujar. */
const ACTIONS = {
  mup: (state, id) => {
    const at = state.order.indexOf(id);
    if (at <= 1) return false;
    swap(state.order, at, at - 1);
    return true;
  },
  mdown: (state, id) => {
    const at = state.order.indexOf(id);
    if (at >= state.order.length - 1) return false;
    swap(state.order, at, at + 1);
    return true;
  },
  mdel: (state, id) => {
    state.order.splice(state.order.indexOf(id), 1);
    return true;
  },
  madd: (state, id) => {
    state.order.push(id);
    state.open[id] = true;
    if (MODULES[id].kind === 'list' && !state.data[id].length) state.data[id].push(blankItem(id));
    return true;
  },
  iadd: (state, id) => {
    state.data[id].push(blankItem(id));
    state.open[id] = true;
    return true;
  },
  idel: (state, id, index) => {
    state.data[id].splice(index, 1);
    return true;
  },
  iup: (state, id, index) => {
    if (index <= 0) return false;
    swap(state.data[id], index, index - 1);
    return true;
  },
  idown: (state, id, index) => {
    if (index >= state.data[id].length - 1) return false;
    swap(state.data[id], index, index + 1);
    return true;
  },
};

function toggleModule(state, button, id) {
  state.open[id] = !state.open[id];
  button.setAttribute('aria-expanded', String(state.open[id]));
  button.closest('.mod').querySelector('.mb').hidden = !state.open[id];
  saveState();
}

/** Lleva el foco o la vista al elemento recién añadido. */
function focusNew(action, id) {
  const card = $(`.mod[data-mod="${id}"]`);
  if (!card) return;

  if (action === 'iadd') {
    const items = $$('.it', card);
    const field = items[items.length - 1]?.querySelector('input, textarea');
    field?.scrollIntoView({ block: 'center' });
    field?.focus();
  } else {
    card.scrollIntoView({ block: 'center' });
  }
}

/**
 * Conecta los eventos del editor.
 * @param {{getState: () => object, onChange: (rerenderEditor: boolean) => void}} options
 */
export function initEditor({ getState, onChange }) {
  const pane = $('#paneEdit');

  pane.addEventListener('input', (event) => {
    const field = event.target;
    const { m: id, i, k: key } = field.dataset;
    if (!key) return;

    const state = getState();
    if (i === undefined) state.data[id][key] = field.value;
    else state.data[id][Number(i)][key] = field.value;

    // Mantiene al día el título del elemento sin volver a dibujar (y sin perder el foco).
    if (MODULES[id].label === key) {
      const title = field.closest('.it')?.querySelector('.ithl');
      if (title) title.textContent = field.value.trim() || NEW_ITEM_LABEL;
    }
    onChange(false);
  });

  pane.addEventListener('click', (event) => {
    const button = event.target.closest('[data-act]');
    if (!button) return;

    const state = getState();
    const { act, m: id } = button.dataset;
    const index = Number(button.dataset.i);

    if (act === 'toggle') {
      toggleModule(state, button, id);
      return;
    }

    const changed = ACTIONS[act]?.(state, id, index);
    if (!changed) return;

    onChange(true);
    if (act === 'iadd' || act === 'madd') focusNew(act, id);
  });
}
