import './hamesh.js';

const rootGlobal = typeof window !== 'undefined' ? window : globalThis;

/** @type {import('./hamesh.d.ts').HameshAPI} */
export const Hamesh = rootGlobal.Hamesh;

export function initHamesh(options) {
  return Hamesh.init(options);
}

export function destroyHamesh() {
  Hamesh.destroy();
}

export function setHameshPage(pageContext) {
  Hamesh.setPage(pageContext);
}

export function refreshHameshHighlights() {
  Hamesh.refreshHighlights();
}

export function setHameshLanguage(lang) {
  Hamesh.setLanguage(lang);
}

export function getHameshInstance() {
  return Hamesh.instance;
}

export default Hamesh;
