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

export function progressRing(percent, label = 'Progreso', size = 112, stroke = 6) {
  const value = clamp(Math.round(Number(percent) || 0), 0, 100);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');

  const track = document.createElementNS(ns, 'circle');
  track.setAttribute('cx', String(size / 2));
  track.setAttribute('cy', String(size / 2));
  track.setAttribute('r', String(radius));
  track.style.fill = 'none';
  track.style.stroke = 'var(--border)';
  track.style.strokeWidth = String(stroke);

  const fill = document.createElementNS(ns, 'circle');
  fill.setAttribute('cx', String(size / 2));
  fill.setAttribute('cy', String(size / 2));
  fill.setAttribute('r', String(radius));
  fill.setAttribute('transform', `rotate(-90 ${size / 2} ${size / 2})`);
  fill.style.fill = 'none';
  fill.style.stroke = 'var(--accent-solid)';
  fill.style.strokeWidth = String(stroke);
  fill.style.strokeLinecap = 'round';
  fill.style.strokeDasharray = String(circumference);
  fill.style.strokeDashoffset = String(circumference);
  svg.append(track, fill);

  const wrapper = el('div', {
    class: 'ring',
    style: { width: `${size}px`, height: `${size}px` }
  },
    svg,
    el('div', { class: 'ring-center' },
      el('span', { class: 'ring-value' }, `${value} %`),
      el('span', { class: 'ring-label' }, label)
    )
  );

  const targetOffset = String(circumference * (1 - value / 100));
  if (typeof document !== 'undefined' && document.hidden) {
    fill.style.strokeDashoffset = targetOffset;
  } else if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      fill.style.transition = 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
      fill.style.strokeDashoffset = targetOffset;
    });
  } else {
    fill.style.strokeDashoffset = targetOffset;
  }
  return wrapper;
}
