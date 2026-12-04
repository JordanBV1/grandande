/* Identidad de movimiento centralizada. */
export const DURATION = {
  micro: 0.18,
  base: 0.32,
  large: 0.5,
  ambient: 18
};

export const EASE = [0.22, 1, 0.36, 1];
export const EASE_IN = [0.4, 0, 1, 1];
export const STAGGER = 0.03;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canHover() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}
