/* Utilidades de animación sobre Motion.
   Si el usuario prefiere movimiento reducido, todo es no-op. */
import { animate as motionAnimate, inView, stagger } from 'motion';

const EASE = [0.22, 1, 0.36, 1];

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animate(target, keyframes, options = {}) {
  if (prefersReducedMotion() || !target) return null;
  return motionAnimate(target, keyframes, options);
}

export function animateView(root, direction = 'none') {
  if (prefersReducedMotion() || !root) return;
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
    }, { duration: 0.28, easing: EASE });
  }
}

/* Revela tarjetas y grupos al entrar en pantalla, con stagger desde el centro. */
export function revealOnScroll(root) {
  if (prefersReducedMotion() || !root) return;

  const revealItems = (items, distance = 12) => {
    motionAnimate(items, {
      opacity: [0, 1],
      transform: [`translateY(${distance}px)`, 'translateY(0)']
    }, {
      duration: 0.34,
      delay: stagger(0.03, { from: 'center' }),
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
        duration: 0.3,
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
