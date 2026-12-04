import { el } from '../utils.js';

export function pageHead(title, subtitle) {
  return el('header', { class: 'page-head' },
    el('h2', null, title),
    subtitle ? el('p', null, subtitle) : null
  );
}

export function subjectButton(subject, name, description, onClick) {
  return el('button', {
    type: 'button',
    class: 'subject-link',
    'data-tilt': '2.5',
    onclick: onClick
  },
    el('span', { class: 'ico mark', 'aria-hidden': 'true' }, subject.mark || subject.icon),
    el('span', { class: 'txt' },
      el('strong', null, name),
      description ? el('span', null, description) : null
    ),
    el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')
  );
}
