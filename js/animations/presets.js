/* Presets reutilizables. Todas las animaciones respetan movimiento reducido. */
import { animate as motionAnimate, stagger } from 'motion';
import { DURATION, EASE, STAGGER, prefersReducedMotion } from './config.js';

export function animate(target, keyframes, options = {}) {
  if (prefersReducedMotion() || !target) return null;
  return motionAnimate(target, keyframes, options);
}

export function fadeUp(distance = 10) {
  return {
    opacity: [0, 1],
    transform: [`translateY(${distance}px)`, 'translateY(0)']
  };
}

export function fadeIn() {
  return { opacity: [0, 1] };
}

export function scaleIn() {
  return {
    opacity: [0, 1],
    transform: ['scale(0.97)', 'scale(1)']
  };
}

export function staggerIn(container, selector, options = {}) {
  if (prefersReducedMotion() || !container) return;
  const items = container.querySelectorAll(selector);
  if (!items.length) return;
  motionAnimate(items, fadeUp(10), {
    duration: DURATION.base,
    delay: stagger(STAGGER),
    easing: EASE,
    ...options
  });
}

export function popIn(target) {
  if (prefersReducedMotion() || !target) return;
  motionAnimate(target, fadeUp(4), { duration: DURATION.micro, easing: EASE });
}

export function flipIn(target) {
  if (prefersReducedMotion() || !target) return;
  motionAnimate(target, fadeUp(8), { duration: DURATION.base, easing: EASE });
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
