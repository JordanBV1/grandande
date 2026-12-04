import { animate as motionAnimate } from 'motion';
import { canHover, EASE, prefersReducedMotion } from './config.js';

/* Inclinación 3D sutil para tarjetas/filas interactivas. */
export function setupTilt(root) {
  if (prefersReducedMotion() || !root || !canHover()) return;
  root.querySelectorAll('[data-tilt]').forEach(target => {
    if (target.dataset.tiltReady) return;
    target.dataset.tiltReady = '1';
    const max = Number(target.dataset.tilt) || 2.5;
    let frame = 0;

    const reset = () => {
      cancelAnimationFrame(frame);
      target.style.transform = '';
      target.style.boxShadow = '';
    };

    target.addEventListener('pointermove', event => {
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        target.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateY(-1px)`;
        target.style.boxShadow = '0 10px 28px rgba(20, 18, 14, 0.10)';
      });
    });

    target.addEventListener('pointerleave', reset);
    target.addEventListener('pointercancel', reset);
  });
}

/* Halos ambientales con movimiento lento y orgánico. */
export function setupAmbient() {
  if (prefersReducedMotion() || document.hidden) return;
  const orbs = document.querySelectorAll('.ambient .orb');
  orbs.forEach((orb, index) => {
    orb.style.willChange = 'transform';
    motionAnimate(orb, {
      x: [0, index === 0 ? -36 : 28, 0],
      y: [0, index === 0 ? 24 : -20, 0],
      scale: [1, index === 0 ? 1.06 : 1.04, 1]
    }, {
      duration: 22 + index * 6,
      repeat: Infinity,
      repeatType: 'mirror',
      easing: 'easeInOut'
    });
  });
}

/* Dibuja los trazos de los iconos de navegación una sola vez. */
export function drawSvgIcons(root = document) {
  if (prefersReducedMotion() || document.hidden) return;
  root.querySelectorAll('.app-nav svg, .bottom-nav svg').forEach((svg, svgIndex) => {
    if (svg.dataset.drawn) return;
    svg.dataset.drawn = '1';
    svg.querySelectorAll('path').forEach((path, pathIndex) => {
      let length = 0;
      try { length = path.getTotalLength(); } catch { length = 0; }
      if (!length) return;
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      motionAnimate(path, { strokeDashoffset: 0 }, {
        duration: 0.65,
        delay: 0.05 + svgIndex * 0.02 + pathIndex * 0.02,
        easing: EASE
      });
    });
  });
}
