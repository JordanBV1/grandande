/* Centro de notificaciones local: avisos derivados del progreso real. */
import { buildIntelligence } from './intelligence.js';
import { animate, prefersReducedMotion } from './motion.js';
import { el, todayISO } from './utils.js';

export function buildNotifications({ state, courseId, today = todayISO() }) {
  const data = buildIntelligence({ state, courseId, today });
  const read = new Set(state.settings?.notificationsRead || []);
  const items = [];

  if (data.overall.dueCards > 0) {
    items.push({
      id: `cards-${today}`,
      icon: '↺',
      title: 'Tarjetas pendientes',
      body: `${data.overall.dueCards} ${data.overall.dueCards === 1 ? 'tarjeta lista' : 'tarjetas listas'} para repasar hoy.`,
      action: { view: 'tarjetas', params: {} }
    });
  }

  if (data.weak.length) {
    const weak = data.weak[0];
    items.push({
      id: `weak-${weak.subjectId}-${weak.topic}`,
      icon: '!',
      title: 'Un tema pide refuerzo',
      body: `${weak.topic}: ${weak.accuracy} % de acierto en ${weak.seen} intentos.`,
      action: { view: 'practicar', params: { subject: weak.subjectId, topic: weak.topic } }
    });
  }

  const pending = (data.todayPlan?.tasks || []).filter(task => !task.done);
  if (pending.length) {
    items.push({
      id: `plan-${today}`,
      icon: '▤',
      title: 'Tu plan de hoy',
      body: `${pending.length} ${pending.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} para avanzar.`,
      action: { view: 'plan', params: {} }
    });
  }

  if (data.overall.streak > 0 && state.streak?.last !== today) {
    items.push({
      id: `streak-${today}`,
      icon: '✦',
      title: 'Mantén tu racha',
      body: `Llevas ${data.overall.streak} días. Una práctica corta mantiene el ritmo.`,
      action: { view: 'practicar', params: {} }
    });
  }

  const lastAttempt = state.attempts?.[0];
  if (lastAttempt && lastAttempt.accuracy < 60 && String(lastAttempt.ts).slice(0, 10) >= data.today) {
    items.push({
      id: `exam-${lastAttempt.id}`,
      icon: '◷',
      title: 'Revisa tu último simulacro',
      body: `${lastAttempt.accuracy} % de acierto. El plan ya prioriza tus temas débiles.`,
      action: { view: 'simulacro', params: { smart: '1' } }
    });
  }

  return items.map(item => ({ ...item, read: read.has(item.id) }));
}

export function unreadCount(items) {
  return items.filter(item => !item.read).length;
}

export function initNotificationCenter(ctx) {
  let openPanel = null;
  let previousFocus = null;
  let keyHandler = null;

  function currentItems() {
    return buildNotifications({ state: ctx.store.getState(), courseId: ctx.courseId() });
  }

  function updateBadge() {
    const items = currentItems();
    const unread = unreadCount(items);
    for (const trigger of document.querySelectorAll('[data-notifications-open]')) {
      trigger.setAttribute('aria-label', unread ? `Notificaciones, ${unread} sin leer` : 'Notificaciones');
      const badge = trigger.querySelector('[data-notification-badge]');
      if (!badge) continue;
      badge.textContent = String(unread);
      badge.hidden = unread === 0;
    }
  }

  function close() {
    if (!openPanel) return;
    const overlay = openPanel;
    openPanel = null;
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    document.body.style.overflow = '';
    const restore = () => {
      overlay.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
    if (prefersReducedMotion() || document.hidden) {
      restore();
      return;
    }
    window.setTimeout(restore, 320);
    animate(overlay, { opacity: [1, 0] }, {
      duration: 0.16,
      easing: 'ease-in',
      onComplete: restore
    });
  }

  function markAllRead(items) {
    const unread = items.filter(item => !item.read).map(item => item.id);
    if (!unread.length) return;
    ctx.store.markNotificationsRead(unread);
    render();
    updateBadge();
  }

  function render() {
    if (!openPanel) return;
    const items = currentItems();
    const list = openPanel.querySelector('.notif-list');
    if (!list) return;
    list.replaceChildren();
    const unread = unreadCount(items);
    const markBtn = openPanel.querySelector('[data-notif-mark]');
    if (markBtn) markBtn.disabled = unread === 0;
    const status = openPanel.querySelector('.notif-head p');
    if (status) status.textContent = unread ? `${unread} sin leer` : 'Todo al día';

    if (!items.length) {
      list.append(el('div', { class: 'notif-empty' },
        el('span', { class: 'notif-empty-icon', 'aria-hidden': 'true' }, '✓'),
        el('strong', null, 'Todo al día'),
        el('p', null, 'Cuando haya tarjetas, un tema débil o una tarea pendiente, aparecerá aquí.')
      ));
      return;
    }

    for (const item of items) {
      const node = el('button', {
        type: 'button',
        class: `notif-item ${item.read ? '' : 'unread'}`,
        onclick: () => {
          ctx.store.markNotificationsRead([item.id]);
          close();
          updateBadge();
          ctx.navigate(item.action.view, item.action.params);
        }
      },
        el('span', { class: 'notif-icon', 'aria-hidden': 'true' }, item.icon),
        el('span', { class: 'notif-copy' },
          el('strong', null, item.title),
          el('span', null, item.body)
        ),
        item.read ? null : el('span', { class: 'notif-dot', 'aria-hidden': 'true' })
      );
      list.append(node);
    }
  }

  function open() {
    if (openPanel) {
      close();
      return;
    }
    previousFocus = document.activeElement;
    const items = currentItems();
    const unread = unreadCount(items);
    const panel = el('aside', {
      class: 'notif-panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Notificaciones'
    },
      el('div', { class: 'notif-head' },
        el('div', null,
          el('span', { class: 'eyebrow' }, 'Grandande'),
          el('h2', null, 'Notificaciones'),
          el('p', { class: 'muted small' }, unread ? `${unread} sin leer` : 'Todo al día')
        ),
        el('button', {
          class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar notificaciones',
          onclick: close
        }, '✕')
      ),
      el('div', { class: 'notif-actions' },
        el('button', {
          class: 'btn btn-sm', type: 'button', 'data-notif-mark': '',
          disabled: unread === 0,
          onclick: () => markAllRead(currentItems())
        }, 'Marcar todas como leídas')
      ),
      el('div', { class: 'notif-list' })
    );
    const overlay = el('div', { class: 'notif-overlay', onclick: event => { if (event.target === overlay) close(); } }, panel);
    openPanel = overlay;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    render();
    panel.querySelector('.notif-head .icon-btn')?.focus();
    if (!prefersReducedMotion() && !document.hidden) {
      animate(overlay, { opacity: [0, 1] }, { duration: 0.16, easing: 'ease-out' });
      animate(panel, {
        opacity: [0, 1],
        transform: ['translateX(26px)', 'translateX(0)']
      }, { duration: 0.24, easing: [0.22, 1, 0.36, 1] });
    }
    keyHandler = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = [...panel.querySelectorAll('button:not(:disabled)')];
      if (!focusables.length) return;
      const index = focusables.indexOf(document.activeElement);
      event.preventDefault();
      focusables[(index + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length].focus();
    };
    document.addEventListener('keydown', keyHandler);
  }

  for (const trigger of document.querySelectorAll('[data-notifications-open]')) {
    trigger.addEventListener('click', open);
  }
  ctx.store.subscribe(updateBadge);
  ctx.openNotifications = open;
  updateBadge();
}
