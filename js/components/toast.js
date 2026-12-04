import { el } from '../utils.js';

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
