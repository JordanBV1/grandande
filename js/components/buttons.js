import { el } from '../utils.js';

export function button({
  label,
  variant = 'default',
  size = '',
  type = 'button',
  onClick,
  disabled = false,
  title,
  className = ''
} = {}) {
  const classes = ['btn'];
  if (variant === 'primary') classes.push('btn-primary');
  else if (variant === 'ghost') classes.push('btn-ghost');
  else if (variant === 'danger') classes.push('btn-danger');
  if (size === 'sm') classes.push('btn-sm');
  if (className) classes.push(className);
  return el('button', {
    class: classes.join(' '),
    type,
    disabled,
    title,
    onclick: onClick
  }, label);
}

export function iconButton({
  label,
  icon,
  onClick,
  title,
  pressed,
  disabled = false,
  className = ''
} = {}) {
  const classes = ['icon-btn'];
  if (className) classes.push(className);
  return el('button', {
    class: classes.join(' '),
    type: 'button',
    'aria-label': label,
    title: title || label,
    'aria-pressed': pressed == null ? null : String(pressed),
    disabled,
    onclick: onClick
  }, icon);
}
