import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLearningProfile, profilePrompt } from '../js/learning-profile.js';
import { createStore } from '../js/store.js';

function fakeStorage() {
  const map = new Map();
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key)
  };
}

test('perfil vacío: curso correcto y sin temas débiles', () => {
  const store = createStore(fakeStorage());
  const profile = buildLearningProfile(store);
  assert.equal(profile.courseLabel, '4.º ESO');
  assert.equal(profile.overall.answers, 0);
  assert.equal(profile.weakTopics.length, 0);
  assert.equal(profilePrompt(profile), '');
});

test('perfil con fallos: detecta el tema débil y lo describe', () => {
  const store = createStore(fakeStorage());
  for (let index = 0; index < 3; index += 1) {
    store.recordAnswer({
      exerciseId: `ex-${index}`,
      subjectId: 'matematicas',
      topic: 'Álgebra',
      correct: false
    });
  }
  const profile = buildLearningProfile(store);
  assert.equal(profile.weakTopics.length, 1);
  assert.equal(profile.weakTopics[0].topic, 'Álgebra');
  assert.equal(profile.weakTopics[0].subjectName, 'Matemáticas');
  assert.equal(profile.weakTopics[0].accuracy, 0);

  const prompt = profilePrompt(profile);
  assert.match(prompt, /Álgebra/);
  assert.match(prompt, /4\.º ESO/);
  assert.match(prompt, /Matemáticas/);
  assert.doesNotMatch(prompt, /undefined/);
});

test('perfil: los fallos recientes no repiten tema', () => {
  const store = createStore(fakeStorage());
  for (const topic of ['Álgebra', 'Álgebra', 'Funciones', 'Funciones']) {
    store.recordAnswer({ exerciseId: `ex-${topic}`, subjectId: 'matematicas', topic, correct: false });
  }
  const profile = buildLearningProfile(store);
  const topics = profile.recentErrors.map(entry => entry.topic);
  assert.equal(new Set(topics).size, topics.length);
  assert.ok(topics.includes('Funciones'));
});
