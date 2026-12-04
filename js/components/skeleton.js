import { el } from '../utils.js';

export function skeletonLines(count = 3) {
  return el('span', { class: 'skeleton-lines', 'aria-hidden': 'true' },
    ...Array.from({ length: count }, (_, index) => el('span', {
      class: 'skeleton-line',
      style: { width: `${100 - index * 18}%` }
    }))
  );
}
