/* Utilidades de animación sobre Motion (build UMD vendorizado).
   Si Motion no carga o el usuario prefiere movimiento reducido, todo es no-op. */
const M = typeof window !== 'undefined' ? window.Motion : null;
const EASE = [0.22, 1, 0.36, 1];

export const hasMotion = Boolean(M);

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animate(target, keyframes, options = {}) {
  if (!M || prefersReducedMotion() || !target) return null;
  return M.animate(target, keyframes, options);
}

export function animateView(root) {
  if (!M || prefersReducedMotion() || !root) return;
  M.animate(root, { opacity: [0, 1] }, {
    duration: 0.3,
    easing: 'ease-out',
    onComplete: () => { root.style.opacity = ''; }
  });
  const items = root.querySelectorAll('.hero, .card, .stat, .subject-link, .question-card');
  if (items.length) {
    M.animate(items, {
      opacity: [0, 1],
      transform: ['translateY(14px)', 'translateY(0)']
    }, {
      duration: 0.42,
      delay: M.stagger(0.035),
      easing: EASE
    });
  }
}

export function staggerIn(container, selector, options = {}) {
  if (!M || prefersReducedMotion() || !container) return;
  const items = container.querySelectorAll(selector);
  if (!items.length) return;
  M.animate(items, {
    opacity: [0, 1],
    transform: ['translateY(10px)', 'translateY(0)']
  }, {
    duration: 0.32,
    delay: M.stagger(0.03),
    easing: EASE,
    ...options
  });
}

export function popIn(target) {
  if (!M || prefersReducedMotion() || !target) return;
  M.animate(target, {
    opacity: [0, 1],
    transform: ['scale(0.97) translateY(6px)', 'scale(1) translateY(0)']
  }, { duration: 0.28, easing: EASE });
}

export function flipIn(target) {
  if (!M || prefersReducedMotion() || !target) return;
  M.animate(target, {
    opacity: [0, 1],
    transform: ['rotateX(-8deg) translateY(12px)', 'rotateX(0) translateY(0)']
  }, { duration: 0.35, easing: EASE });
}

/* Anima los contadores de las tarjetas de estadísticas. */
export function animateCounters(root) {
  if (prefersReducedMotion() || !root) return;
  root.querySelectorAll('.stat-value').forEach(node => {
    const text = node.textContent.trim();
    const match = text.match(/^([\d.,]+)/);
    if (!match) return;
    const target = Number(match[1].replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(target) || target === 0) return;
    const suffix = text.slice(match[1].length);
    const start = performance.now();
    const duration = 700;
    node.textContent = '0' + suffix;
    const frame = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
