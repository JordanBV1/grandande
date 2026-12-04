import { el } from '../utils.js';

export function chip(label, pressed, onClick) {
  return el('button', {
    type: 'button',
    class: 'chip',
    'aria-pressed': String(Boolean(pressed)),
    onclick: onClick
  }, label);
}
