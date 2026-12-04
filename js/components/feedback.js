import { el } from '../utils.js';

export function emptyState({ icon = '📚', title, text, action }) {
  return el('div', { class: 'empty' },
    el('div', { class: 'empty-icon', 'aria-hidden': 'true' }, icon),
    el('h3', null, title),
    text ? el('p', null, text) : null,
    action || null
  );
}

export function loadingLine(text = 'Cargando…') {
  return el('div', { class: 'loading-line' }, el('span', { class: 'spinner', 'aria-hidden': 'true' }), text);
}

export function confirmAction(message) {
  return typeof window !== 'undefined' && window.confirm(message);
}
