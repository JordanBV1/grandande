/* Utilidades de animación sobre Motion.
   Si el usuario prefiere movimiento reducido, todo es no-op. */
import { animate as motionAnimate, stagger } from 'motion';

const EASE = [0.22, 1, 0.36, 1];

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animate(target, keyframes, options = {}) {
  if (prefersReducedMotion() || !target) return null;
  return motionAnimate(target, keyframes, options);
}

export function animateView(root) {
  if (prefersReducedMotion() || !root) return;
  motionAnimate(root, { opacity: [0, 1] }, {
    duration: 0.22,
    easing: 'ease-out',
    onComplete: () => { root.style.opacity = ''; }
  });
  const items = root.querySelectorAll('.hero, .card, .question-card');
  if (items.length) {
    motionAnimate(items, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'translateY(0)']
    }, {
      duration: 0.26,
      delay: stagger(0.02),
      easing: EASE
    });
  }
}

export function staggerIn(container, selector, options = {}) {
  if (prefersReducedMotion() || !container) return;
  const items = container.querySelectorAll(selector);
  if (!items.length) return;
  motionAnimate(items, {
    opacity: [0, 1],
    transform: ['translateY(10px)', 'translateY(0)']
  }, {
    duration: 0.3,
    delay: stagger(0.03),
    easing: EASE,
    ...options
  });
}

export function popIn(target) {
  if (prefersReducedMotion() || !target) return;
  motionAnimate(target, {
    opacity: [0, 1],
    transform: ['translateY(4px)', 'translateY(0)']
  }, { duration: 0.2, easing: EASE });
}

export function flipIn(target) {
  if (prefersReducedMotion() || !target) return;
  motionAnimate(target, {
    opacity: [0, 1],
    transform: ['translateY(8px)', 'translateY(0)']
  }, { duration: 0.28, easing: EASE });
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
