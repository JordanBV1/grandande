import { stagger } from 'motion';
import { animate, prefersReducedMotion } from '../motion.js';
import { el, uid } from '../utils.js';
import { button } from './buttons.js';

export function openModal({
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false
} = {}) {
  return new Promise(resolve => {
    const titleId = uid('modal');
    const previousFocus = document.activeElement;
    const overlay = el('div', { class: 'modal-overlay' });
    const cancelBtn = button({
      label: cancelLabel,
      variant: 'ghost',
      onClick: () => close(false)
    });
    const confirmBtn = button({
      label: confirmLabel,
      variant: danger ? 'danger' : 'primary',
      onClick: () => close(true)
    });
    const titleNode = el('h2', { class: 'modal-title', id: titleId }, title);
    const messageNode = message ? el('p', { class: 'modal-message' }, message) : null;
    const actionsNode = el('div', { class: 'modal-actions' }, cancelBtn, confirmBtn);
    const dialog = el('div', {
      class: 'modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId
    }, titleNode, messageNode, actionsNode);

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    confirmBtn.focus();

    const onKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = [cancelBtn, confirmBtn];
      const index = focusables.indexOf(document.activeElement);
      event.preventDefault();
      focusables[(index + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length].focus();
    };
    overlay.addEventListener('click', event => {
      if (event.target === overlay) close(false);
    });
    document.addEventListener('keydown', onKey);

    function close(result) {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
      resolve(result);
      if (prefersReducedMotion() || document.hidden) {
        overlay.remove();
        return;
      }
      animate(overlay, { opacity: [1, 0] }, { duration: 0.16, easing: 'ease-in', onComplete: () => overlay.remove() });
      animate(dialog, {
        opacity: [1, 0],
        transform: ['scale(1) translateY(0)', 'scale(0.98) translateY(6px)']
      }, { duration: 0.16, easing: 'ease-in' });
    }

    if (!prefersReducedMotion() && !document.hidden) {
      animate(overlay, { opacity: [0, 1] }, { duration: 0.18, easing: 'ease-out' });
      animate(dialog, {
        opacity: [0, 1],
        transform: ['scale(0.97) translateY(8px)', 'scale(1) translateY(0)']
      }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
      animate([titleNode, messageNode, actionsNode].filter(Boolean), {
        opacity: [0, 1],
        transform: ['translateY(6px)', 'translateY(0)']
      }, { duration: 0.2, delay: stagger(0.05), easing: [0.22, 1, 0.36, 1] });
    }
  });
}
