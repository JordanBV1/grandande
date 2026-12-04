import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, evaluateAchievements, nextStreak, STORAGE_KEY } from '../js/store.js';

function fakeStorage() {
  const map = new Map();
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    _dump: () => map
  };
}

function answer(store, correct = true, subjectId = 'matematicas', topic = 'Álgebra') {
  return store.recordAnswer({ exerciseId: 'ex-1', subjectId, topic, correct, mode: 'practica' });
}

test('registrar respuestas actualiza estadísticas y temas', () => {
  const store = createStore(fakeStorage());
  answer(store, true);
  answer(store, false);
  const overall = store.overallStats();
  assert.equal(overall.answers, 2);
  assert.equal(overall.correct, 1);
  assert.equal(overall.accuracy, 50);
  const topic = store.getState().topicStats['matematicas::Álgebra'];
  assert.equal(topic.seen, 2);
  assert.equal(topic.correct, 1);
});

test('racha: días consecutivos suman y un hueco reinicia', () => {
  let streak = { last: '2026-03-01', days: 1, best: 1 };
  streak = nextStreak(streak, '2026-03-02');
  assert.equal(streak.days, 2);
  streak = nextStreak(streak, '2026-03-02');
  assert.equal(streak.days, 2);
  streak = nextStreak(streak, '2026-03-05');
  assert.equal(streak.days, 1);
  assert.equal(streak.best, 2);
});

test('logros: primer paso y constancia', () => {
  const state = {
    answers: [{ correct: true }],
    streak: { days: 0 },
    attempts: [],
    reviews: 0,
    study: { totalMinutes: 0 },
    achievements: []
  };
  const first = evaluateAchievements(state);
  assert.deepEqual(first, ['first-step']);

  state.answers = Array.from({ length: 10 }, () => ({ correct: true }));
  const more = evaluateAchievements(state);
  assert.ok(more.includes('ten-answers'));
  assert.ok(more.includes('sharp'));
});

test('guardar un simulacro lo añade al historial y desbloquea logro', () => {
  const store = createStore(fakeStorage());
  const { attempt } = store.recordAttempt({
    subjectId: 'matematicas-ii', courseId: 'bach2',
    total: 5, graded: 5, correct: 4, accuracy: 80, byTopic: {}, durationMs: 1000
  });
  assert.equal(attempt.accuracy, 80);
  assert.equal(store.getState().attempts.length, 1);
  assert.ok(store.getState().achievements.includes('first-exam'));
  assert.ok(store.getState().achievements.includes('exam-80'));
});

test('el progreso persiste en el almacenamiento', () => {
  const storage = fakeStorage();
  const first = createStore(storage);
  answer(first, true);
  assert.ok(storage.getItem(STORAGE_KEY));

  const second = createStore(storage);
  assert.equal(second.overallStats().answers, 1);
});

test('borrar el progreso conserva curso y chat', () => {
  const store = createStore(fakeStorage());
  store.setCourse('bach2');
  store.saveChat([{ role: 'user', content: 'hola' }]);
  answer(store, true);
  store.resetProgress();
  assert.equal(store.overallStats().answers, 0);
  assert.equal(store.getState().settings.courseId, 'bach2');
  assert.equal(store.getState().chat.history.length, 1);
});

test('las tarjetas repasadas cuentan para el logro de memoria', () => {
  const store = createStore(fakeStorage());
  for (let index = 0; index < 20; index += 1) {
    store.saveCard({ id: `card-${index}`, ease: 2.5, interval: 1, reps: 1, lapses: 0, due: '2026-01-01' });
  }
  assert.equal(store.overallStats().reviews, 20);
  assert.ok(store.getState().achievements.includes('cards-20'));
});

function storageWith(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    read: key => (map.has(key) ? map.get(key) : null)
  };
}

test('el progreso local no se comparte entre usuarios', () => {
  const backing = storageWith();
  const store = createStore(backing);

  store.setScope('usuario-a');
  answer(store, true);

  store.setScope('usuario-b');
  assert.equal(store.getState().answers.length, 0);

  store.recordAnswer({ exerciseId: 'ex-b', subjectId: 'lengua', topic: 'Sintaxis', correct: false });
  assert.equal(store.getState().answers.length, 1);
  assert.equal(store.getState().answers[0].exerciseId, 'ex-b');

  store.setScope('usuario-a');
  assert.equal(store.getState().answers.length, 1);
  assert.equal(store.getState().answers[0].exerciseId, 'ex-1');

  store.setScope('usuario-b');
  assert.equal(store.getState().answers[0].exerciseId, 'ex-b');
});

test('el progreso anónimo se migra solo al primer usuario', () => {
  const backing = storageWith({
    [STORAGE_KEY]: JSON.stringify({
      answers: [{ id: 'anon', correct: true, subjectId: 'matematicas', topic: 'Álgebra' }]
    })
  });
  const store = createStore(backing);

  store.setScope('usuario-a');
  assert.equal(store.getState().answers[0].id, 'anon');
  assert.equal(backing.read(STORAGE_KEY), null);

  store.setScope('usuario-b');
  assert.equal(store.getState().answers.length, 0);

  store.setScope(null);
  answer(store, true);

  store.setScope('usuario-b');
  assert.equal(store.getState().answers.length, 0);

  store.setScope('usuario-a');
  assert.equal(store.getState().answers[0].id, 'anon');
});
