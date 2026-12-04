import { animate as motionAnimate, inView, stagger } from 'motion';
import { DURATION, EASE, STAGGER, prefersReducedMotion } from './config.js';

/* Revela tarjetas y grupos al entrar en pantalla, con stagger desde el centro. */
export function revealOnScroll(root) {
  if (prefersReducedMotion() || document.hidden || !root || typeof IntersectionObserver === 'undefined') return;

  const revealItems = (items, distance = 12) => {
    motionAnimate(items, {
      opacity: [0, 1],
      transform: [`translateY(${distance}px)`, 'translateY(0)']
    }, {
      duration: DURATION.base,
      delay: stagger(STAGGER, { from: 'center' }),
      easing: EASE,
      onComplete: () => {
        for (const item of items) {
          item.style.opacity = '';
          item.style.transform = '';
        }
      }
    });
  };

  for (const group of root.querySelectorAll('.grid, .achievements')) {
    const items = [...group.children];
    if (!items.length) continue;
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      revealItems(items);
    };
    if (group.getBoundingClientRect().top < window.innerHeight * 0.95) {
      run();
    } else {
      for (const item of items) {
        item.style.opacity = '0';
        item.style.transform = 'translateY(12px)';
      }
      inView(group, run, { amount: 0.15 });
    }
  }

  const cards = [...root.querySelectorAll('.card')]
    .filter(card => !card.parentElement?.closest('.grid'));
  for (const card of cards) {
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      motionAnimate(card, {
        opacity: [0, 1],
        transform: ['translateY(10px)', 'translateY(0)']
      }, {
        duration: DURATION.base,
        easing: EASE,
        onComplete: () => {
          card.style.opacity = '';
          card.style.transform = '';
        }
      });
    };
    if (card.getBoundingClientRect().top < window.innerHeight * 0.95) {
      run();
    } else {
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      inView(card, run, { amount: 0.15 });
    }
  }
}
