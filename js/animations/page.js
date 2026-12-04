import { animate as motionAnimate } from 'motion';
import { DURATION, EASE, prefersReducedMotion } from './config.js';

export function animateView(root, direction = 'none') {
  if (prefersReducedMotion() || document.hidden || !root) return;
  const offset = direction === 'forward' ? 10 : direction === 'back' ? -10 : 0;
  const startY = direction === 'none' ? 6 : 0;
  motionAnimate(root, {
    opacity: [0, 1],
    transform: [`translate(${offset}px, ${startY}px)`, 'translate(0px, 0px)']
  }, {
    duration: 0.22,
    easing: 'ease-out',
    onComplete: () => {
      root.style.opacity = '';
      root.style.transform = '';
    }
  });

  const hero = root.querySelector('.hero');
  if (hero) {
    motionAnimate(hero, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'translateY(0)']
    }, { duration: DURATION.base, easing: EASE });
  }
}
