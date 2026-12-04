import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../js/store.js';
import { buildNotifications, unreadCount } from '../js/notifications.js';
import { shouldShowOnboarding } from '../js/onboarding.js';

test('genera avisos desde tarjetas, temas débiles y plan pendiente', () => {
  const state = defaultState();
  state.settings.courseId = 'eso4';
  state.settings.dailyMinutes = 20;
  state.topicStats = {
    'matematicas::Álgebra': { subjectId: 'matematicas', topic: 'Álgebra', seen: 3, correct: 1 }
  };
  state.cards = { one: { id: 'one', due: '2026-01-01' } };
  const items = buildNotifications({ state, courseId: 'eso4', today: '2026-12-03' });
  assert.ok(items.some(item => item.id.startsWith('cards-')));
  assert.ok(items.some(item => item.id.startsWith('weak-')));
  assert.ok(items.some(item => item.id.startsWith('plan-')));
  assert.ok(unreadCount(items) >= 3);
});

test('respeta las notificaciones marcadas como leídas', () => {
  const state = defaultState();
  state.settings.courseId = 'eso4';
  state.settings.notificationsRead = ['plan-2026-12-03'];
  const items = buildNotifications({ state, courseId: 'eso4', today: '2026-12-03' });
  const plan = items.find(item => item.id === 'plan-2026-12-03');
  assert.equal(plan.read, true);
  assert.ok(unreadCount(items) < items.length);
});

test('el onboarding solo aparece para cuentas nuevas sin actividad', () => {
  const fresh = defaultState();
  assert.equal(shouldShowOnboarding(fresh), true);
  fresh.settings.onboarded = true;
  assert.equal(shouldShowOnboarding(fresh), false);
});
