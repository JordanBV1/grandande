/* Onboarding inicial: curso, objetivo, tiempo diario y acento. */
import { COURSES } from './curriculum.js';
import { animate, prefersReducedMotion } from './motion.js';
import { toast } from './ui.js';
import { el } from './utils.js';

const GOALS = [
  { id: 'mejorar', title: 'Mejorar mis notas', desc: 'Refuerzo constante y hábitos sostenibles.' },
  { id: 'ebau', title: 'Preparar la EBAU', desc: 'Simulacros, temas clave y planificación.' },
  { id: 'repasar', title: 'Repasar sin olvidar', desc: 'Repaso espaciado y constancia.' },
  { id: 'explorar', title: 'Explorar sin presión', desc: 'Sesiones cortas para descubrir qué necesitas.' }
];

const MINUTES = [10, 20, 30, 45];

const ACCENTS = [
  { id: 'cobalt', label: 'Cobalto', color: '#2547d0' },
  { id: 'forest', label: 'Bosque', color: '#1f6b4f' },
  { id: 'plum', label: 'Ciruela', color: '#7a3e9d' },
  { id: 'amber', label: 'Ámbar', color: '#98570f' }
];

export function shouldShowOnboarding(state) {
  return !state.settings?.onboarded
    && (state.answers?.length || 0) === 0
    && (state.attempts?.length || 0) === 0;
}

export function openOnboarding(ctx) {
  const current = ctx.store.getState().settings;
  const draft = {
    courseId: current.courseId || 'eso4',
    goal: current.goal || 'mejorar',
    dailyMinutes: Number(current.dailyMinutes) || 20,
    accent: current.accent || 'cobalt'
  };
  let step = 0;
  let overlay = null;
  let content = null;
  let dots = null;
  let backBtn = null;
  let nextBtn = null;
  let keyHandler = null;
  const previousFocus = document.activeElement;

  function close(markComplete = true) {
    if (markComplete) {
      ctx.store.completeOnboarding({ ...draft, onboarded: true });
      ctx.applyAccent?.(draft.accent);
      ctx.rerender?.();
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
      duration: 0.16,
      easing: 'ease-in',
      onComplete: restore
    });
  }

  function finish() {
    ctx.store.completeOnboarding(draft);
    ctx.applyAccent?.(draft.accent);
    ctx.rerender?.();
    toast('Objetivos guardados. Tu plan ya está ajustado.', 'ok');
    close(false);
  }

  function optionCard({ active, title, desc, onClick, swatch }) {
    return el('button', {
      type: 'button',
      class: `onboarding-option ${active ? 'is-active' : ''}`,
      'aria-pressed': String(active),
      onclick: onClick
    },
      swatch ? el('span', { class: 'onboarding-swatch', style: { background: swatch } }) : null,
      el('span', { class: 'onboarding-option-copy' },
        el('strong', null, title),
        desc ? el('span', null, desc) : null
      )
    );
  }

  function renderStep() {
    const stepNode = el('div', { class: 'onboarding-step' });
    if (step === 0) {
      stepNode.append(
        el('span', { class: 'eyebrow' }, 'Paso 1 de 4'),
        el('h2', null, '¿Qué curso estudias?'),
        el('p', { class: 'muted' }, 'Ajustaremos asignaturas, ejercicios y simulacros.'),
        el('div', { class: 'onboarding-grid' },
          ...COURSES.map(course => optionCard({
            active: draft.courseId === course.id,
            title: course.label,
            desc: course.stage,
            onClick: () => { draft.courseId = course.id; renderStep(); }
          }))
        )
      );
    } else if (step === 1) {
      stepNode.append(
        el('span', { class: 'eyebrow' }, 'Paso 2 de 4'),
        el('h2', null, '¿Qué quieres conseguir?'),
        el('p', { class: 'muted' }, 'El plan priorizará lo que más te acerque a tu objetivo.'),
        el('div', { class: 'onboarding-grid' },
          ...GOALS.map(goal => optionCard({
            active: draft.goal === goal.id,
            title: goal.title,
            desc: goal.desc,
            onClick: () => { draft.goal = goal.id; renderStep(); }
          }))
        )
      );
    } else if (step === 2) {
      stepNode.append(
        el('span', { class: 'eyebrow' }, 'Paso 3 de 4'),
        el('h2', null, '¿Cuánto tiempo al día?'),
        el('p', { class: 'muted' }, 'Mejor poco y constante que una sesión larga y aislada.'),
        el('div', { class: 'onboarding-minutes' },
          ...MINUTES.map(minutes => optionCard({
            active: draft.dailyMinutes === minutes,
            title: `${minutes} min`,
            desc: minutes <= 10 ? 'Sesión breve' : minutes <= 20 ? 'Ritmo recomendado' : minutes <= 30 ? 'Estudio sólido' : 'Preparación intensa',
            onClick: () => { draft.dailyMinutes = minutes; renderStep(); }
          }))
        )
      );
    } else {
      stepNode.append(
        el('span', { class: 'eyebrow' }, 'Paso 4 de 4'),
        el('h2', null, 'Elige tu acento'),
        el('p', { class: 'muted' }, 'Puedes cambiarlo después desde la búsqueda o el plan.'),
        el('div', { class: 'onboarding-accents' },
          ...ACCENTS.map(accent => optionCard({
            active: draft.accent === accent.id,
            title: accent.label,
            swatch: accent.color,
            onClick: () => {
              draft.accent = accent.id;
              ctx.applyAccent?.(accent.id);
              renderStep();
            }
          }))
        )
      );
    }

    content.replaceChildren(stepNode);
    dots.replaceChildren(...Array.from({ length: 4 }, (_, index) => el('span', {
      class: `onboarding-dot ${index === step ? 'is-active' : ''}`
    })));
    backBtn.disabled = step === 0;
    nextBtn.textContent = step === 3 ? 'Crear mi plan' : 'Continuar';
    if (!prefersReducedMotion() && !document.hidden) {
      animate(stepNode, {
        opacity: [0, 1],
        transform: ['translateY(8px)', 'translateY(0)']
      }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
    }
    stepNode.querySelector('button')?.focus();
  }

  const closeBtn = el('button', {
    class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar configuración',
    onclick: () => close(true)
  }, '✕');
  backBtn = el('button', {
    class: 'btn', type: 'button', disabled: true,
    onclick: () => { if (step > 0) { step -= 1; renderStep(); } }
  }, 'Atrás');
  nextBtn = el('button', {
    class: 'btn btn-primary', type: 'button',
    onclick: () => {
      if (step < 3) { step += 1; renderStep(); return; }
      finish();
    }
  }, 'Continuar');
  dots = el('div', { class: 'onboarding-dots', 'aria-hidden': 'true' });
  content = el('div', { class: 'onboarding-content' });

  const dialog = el('div', {
    class: 'onboarding',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Configura tu experiencia en Grandande'
  },
    el('div', { class: 'onboarding-head' },
      el('div', null,
        el('span', { class: 'onboarding-brand' }, 'Grandande'),
        el('span', { class: 'muted small' }, 'Configura tu experiencia')
      ),
      closeBtn
    ),
    content,
    el('div', { class: 'onboarding-foot' },
      dots,
      el('div', { class: 'row' }, backBtn, nextBtn)
    )
  );
  overlay = el('div', {
    class: 'onboarding-overlay',
    onclick: event => { if (event.target === overlay) close(true); }
  }, dialog);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  renderStep();
  dialog.querySelector('button')?.focus();

  if (!prefersReducedMotion() && !document.hidden) {
    animate(overlay, { opacity: [0, 1] }, { duration: 0.18, easing: 'ease-out' });
    animate(dialog, {
      opacity: [0, 1],
      transform: ['translateY(10px) scale(0.985)', 'translateY(0) scale(1)']
    }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
  }

  keyHandler = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll('button:not(:disabled)')];
    if (!focusables.length) return;
    const index = focusables.indexOf(document.activeElement);
    event.preventDefault();
    focusables[(index + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length].focus();
  };
  document.addEventListener('keydown', keyHandler);
}
