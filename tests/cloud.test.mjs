import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, defaultState } from '../js/store.js';
import { canAutoSync, hasProgress, syncableState } from '../js/cloud.js';

test('la nube guarda progreso pero no el chat ni las valoraciones', () => {
  const state = defaultState();
  state.answers.push({ id: 'a1', correct: true, subjectId: 'matematicas', topic: 'Álgebra' });
  state.chat.history.push({ role: 'user', content: 'mensaje privado' });
  state.feedback.push({ id: 'f1', rating: 1 });
  const cloud = syncableState(state);
  assert.equal(cloud.answers.length, 1);
  assert.equal('chat' in cloud, false);
  assert.equal('feedback' in cloud, false);
  assert.equal(JSON.stringify(cloud).includes('mensaje privado'), false);
});

test('detecta si hay progreso local o remoto y si existe conflicto', () => {
  const local = defaultState();
  assert.equal(hasProgress(local), false);
  local.answers.push({ id: 'a1', correct: true });
  assert.equal(hasProgress(local), true);

  const remote = defaultState();
  remote.attempts.push({ id: 'e1', accuracy: 70 });
  const result = canAutoSync(local, remote);
  assert.equal(result.localHas, true);
  assert.equal(result.remoteHas, true);
  assert.equal(result.conflict, true);

  const empty = canAutoSync(defaultState(), defaultState());
  assert.equal(empty.conflict, false);
});

test('hidratar la nube no borra el chat local', () => {
  const store = createStore();
  store.saveChat([{ role: 'user', content: 'conversación local' }]);
  store.hydrate({
    version: 2,
    settings: { courseId: 'bach2', accent: 'forest', onboarded: true },
    answers: [{ id: 'remote', correct: true }],
    topicStats: { 'matematicas::Álgebra': { subjectId: 'matematicas', topic: 'Álgebra', seen: 1, correct: 1 } },
    chat: { history: [{ role: 'user', content: 'no debería venir de la nube' }] }
  });
  const state = store.getState();
  assert.equal(state.answers.length, 1);
  assert.equal(state.answers[0].id, 'remote');
  assert.equal(state.settings.courseId, 'bach2');
  assert.equal(state.settings.accent, 'forest');
  assert.equal(state.chat.history[0].content, 'conversación local');
});
