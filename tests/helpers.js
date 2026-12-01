/** Preparación común de las pruebas: un DOM mínimo, un localStorage en memoria y jsPDF. */

import { createRequire } from 'node:module';

/** Sustituye document por un objeto que guarda lo que se escribe en cada selector. */
export function installDom() {
  const nodes = {};
  globalThis.document = {
    querySelector: (selector) => (nodes[selector] ??= { innerHTML: '', textContent: '', value: '' }),
    querySelectorAll: () => [],
  };
  return nodes;
}

/** localStorage en memoria. Devuelve el Map para poder inspeccionarlo. */
export function installStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  return store;
}

/** Carga jsPDF como lo hace el navegador: queda en globalThis.jspdf. */
export function installJsPdf() {
  const require = createRequire(import.meta.url);
  globalThis.jspdf = require('../vendor/jspdf.umd.min.js');
}
