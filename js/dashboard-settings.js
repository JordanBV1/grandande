/* Configuración del dashboard: muestra u oculta widgets de Inicio. */
import { animate, prefersReducedMotion } from './motion.js';
import { toast } from './ui.js';
import { el } from './utils.js';

const WIDGETS = [
  { id: 'stats', label: 'Estadísticas', desc: 'Ejercicios, acierto, racha y minutos.' },
  { id: 'plan', label: 'Grandande Intelligence', desc: 'Siguiente mejor paso y recomendación.' },
  { id: 'continue', label: 'Continuar donde lo dejaste', desc: 'Acceso rápido al último tema.' },
  { id: 'weak', label: 'Puntos a reforzar', desc: 'Temas con menor acierto.' },
  { id: 'subjects', label: 'Tus asignaturas', desc: 'Acceso a todas las materias.' },
  { id: 'exam', label: 'Simulacro EBAU', desc: 'Acceso al examen cronometrado.' },
  { id: 'focus', label: 'Modo concentración', desc: 'Temporizador Pomodoro.' }
];

export function openDashboardSettings(ctx) {
  const state = ctx.store.getState();
  const draft = { ...state.settings.widgets };
  const previousFocus = document.activeElement;
  let keyHandler = null;
  let overlay = null;

  const close = (save) => {
    if (save) {
      ctx.store.updateSettings({ widgets: draft });
      ctx.rerender?.();
      toast('Inicio personalizado.', 'ok');
    }
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    const node = overlay;
    overlay = null;
    document.body.style.overflow = '';
    const restore = () => {
      node?.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
    if (!node) return;
    if (prefersReducedMotion() || document.hidden) {
      restore();
      return;
    }
    window.setTimeout(restore, 320);
    animate(node, { opacity: [1, 0] }, {
      duration: 0.15,
      easing: 'ease-in',
      onComplete: restore
    });
  };

  const rows = WIDGETS.map(widget => {
    const input = el('input', {
      type: 'checkbox',
      checked: draft[widget.id] !== false
    });
    input.addEventListener('change', () => { draft[widget.id] = input.checked; });
    return el('label', { class: 'widget-row' },
      input,
      el('span', { class: 'widget-copy' },
        el('strong', null, widget.label),
        el('span', null, widget.desc)
      )
    );
  });

  const dialog = el('div', {
    class: 'dashboard-settings',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Personalizar inicio'
  },
    el('div', { class: 'onboarding-head' },
      el('div', null,
        el('span', { class: 'eyebrow' }, 'Inicio'),
        el('h2', null, 'Personaliza tu dashboard'),
        el('p', { class: 'muted small' }, 'Muestra solo lo que te ayuda a estudiar.')
      ),
      el('button', {
        class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar personalización',
        onclick: () => close(false)
      }, '✕')
    ),
    el('div', { class: 'widget-list' }, ...rows),
    el('div', { class: 'onboarding-foot' },
      el('span', { class: 'muted small' }, `${Object.values(draft).filter(Boolean).length} widgets activos`),
      el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', onclick: () => close(false) }, 'Cancelar'),
        el('button', { class: 'btn btn-primary', type: 'button', onclick: () => close(true) }, 'Guardar')
      )
    )
  );

  overlay = el('div', {
    class: 'onboarding-overlay',
    onclick: event => { if (event.target === overlay) close(false); }
  }, dialog);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  dialog.querySelector('input')?.focus();

  keyHandler = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll('button, input')];
    if (!focusables.length) return;
    const index = focusables.indexOf(document.activeElement);
    event.preventDefault();
    focusables[(index + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length].focus();
  };
  document.addEventListener('keydown', keyHandler);

  if (!prefersReducedMotion() && !document.hidden) {
    animate(overlay, { opacity: [0, 1] }, { duration: 0.16, easing: 'ease-out' });
    animate(dialog, {
      opacity: [0, 1],
      transform: ['translateY(8px) scale(0.99)', 'translateY(0) scale(1)']
    }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
  }
}
