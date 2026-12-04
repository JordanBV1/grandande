import { el } from '../utils.js';

export function statTile(label, value, hint) {
  return el('div', { class: 'stat' },
    el('div', { class: 'stat-value' }, value),
    el('div', { class: 'stat-label' }, label),
    hint ? el('div', { class: 'stat-label small muted' }, hint) : null
  );
}
