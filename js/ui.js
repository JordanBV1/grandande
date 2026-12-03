/* Componentes de interfaz reutilizables. */
import { clamp, el } from './utils.js';

let toastRegion = null;

function ensureToastRegion() {
  if (!toastRegion) {
    toastRegion = el('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(toastRegion);
  }
  return toastRegion;
}

export function toast(message, kind = '') {
  const region = ensureToastRegion();
  const node = el('div', { class: `toast ${kind ? 'toast-' + kind : ''}` }, message);
  region.appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => node.remove(), 220);
  }, 3200);
}

export function pageHead(title, subtitle) {
  return el('header', { class: 'page-head' },
    el('h2', null, title),
    subtitle ? el('p', null, subtitle) : null
  );
}

export function statTile(label, value, hint) {
  return el('div', { class: 'stat' },
    el('div', { class: 'stat-value' }, value),
    el('div', { class: 'stat-label' }, label),
    hint ? el('div', { class: 'stat-label small muted' }, hint) : null
  );
}

export function progressBar(percent, label = 'Progreso') {
  const value = clamp(Math.round(Number(percent) || 0), 0, 100);
  const bar = el('div', {
    class: 'progress',
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': String(value),
    'aria-label': label
  });
  const fill = el('span');
  fill.style.width = '0%';
  bar.appendChild(fill);
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => { fill.style.width = value + '%'; });
  } else {
    fill.style.width = value + '%';
  }
  return bar;
}

export function progressRow(label, percent, suffix) {
  return el('div', null,
    el('div', { class: 'progress-row' },
      el('strong', null, label),
      el('span', null, suffix ?? `${Math.round(percent)} %`)
    ),
    progressBar(percent, label)
  );
}

export function emptyState({ icon = '📚', title, text, action }) {
  return el('div', { class: 'empty' },
    el('div', { class: 'empty-icon', 'aria-hidden': 'true' }, icon),
    el('h3', null, title),
    text ? el('p', null, text) : null,
    action || null
  );
}

export function chip(label, pressed, onClick) {
  return el('button', {
    type: 'button',
    class: 'chip',
    'aria-pressed': String(Boolean(pressed)),
    onclick: onClick
  }, label);
}

export function loadingLine(text = 'Cargando…') {
  return el('div', { class: 'loading-line' }, el('span', { class: 'spinner', 'aria-hidden': 'true' }), text);
}

export function subjectButton(subject, name, description, onClick) {
  return el('button', { type: 'button', class: 'subject-link', onclick: onClick },
    el('span', { class: 'ico', 'aria-hidden': 'true' }, subject.icon),
    el('span', { class: 'txt' },
      el('strong', null, name),
      description ? el('span', null, description) : null
    ),
    el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')
  );
}

export function confirmAction(message) {
  return typeof window !== 'undefined' && window.confirm(message);
}
