import { animate as motionAnimate, stagger } from 'motion';
import { EASE, prefersReducedMotion } from './config.js';

/* Aparición progresiva de la respuesta del tutor por bloques. */
export function revealAssistantMessage(body) {
  if (prefersReducedMotion() || document.hidden || !body) return;
  const blocks = body.querySelectorAll('p, li, h1, h2, h3, h4, blockquote, pre');
  if (!blocks.length) return;
  motionAnimate(blocks, {
    opacity: [0, 1],
    transform: ['translateY(4px)', 'translateY(0)']
  }, {
    duration: 0.24,
    delay: stagger(0.035),
    easing: EASE
  });
}
