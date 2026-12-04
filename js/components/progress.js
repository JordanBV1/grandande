import { clamp, el } from '../utils.js';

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
