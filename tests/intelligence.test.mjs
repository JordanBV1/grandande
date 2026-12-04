import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../js/store.js';
import { buildIntelligence, smartExamSubject } from '../js/intelligence.js';
import { EXERCISES } from '../js/data/exercises.js';

const TODAY = '2026-12-03';
const stamp = day => new Date(`${day}T10:00:00Z`).toISOString();

function sampleState() {
  const state = defaultState();
  state.settings.courseId = 'eso4';
  state.settings.dailyMinutes = 20;
  state.topicStats = {
    'matematicas::Álgebra': { subjectId: 'matematicas', topic: 'Álgebra', seen: 4, correct: 1 },
    'lengua::Gramática': { subjectId: 'lengua', topic: 'Gramática', seen: 3, correct: 3 }
  };
  state.answers = [
    { id: 'a1', ts: stamp(TODAY), exerciseId: EXERCISES[0].id, subjectId: 'matematicas', topic: 'Álgebra', correct: false },
    { id: 'a2', ts: stamp(TODAY), exerciseId: EXERCISES[1].id, subjectId: 'matematicas', topic: 'Álgebra', correct: false },
    { id: 'a3', ts: stamp(TODAY), exerciseId: EXERCISES[2].id, subjectId: 'matematicas', topic: 'Álgebra', correct: true },
    { id: 'a4', ts: stamp(TODAY), exerciseId: EXERCISES[3].id, subjectId: 'lengua', topic: 'Gramática', correct: true }
  ];
  state.attempts = [{
    id: 'e1', ts: stamp(TODAY), subjectId: 'matematicas', courseId: 'eso4',
    total: 5, graded: 5, correct: 2, accuracy: 40, byTopic: {}, durationMs: 60000
  }];
  state.study.sessions = [
    { ts: stamp(TODAY), minutes: 25 },
    { ts: stamp('2026-12-02'), minutes: 15 }
  ];
  state.study.totalMinutes = 40;
  state.reviews = 4;
  state.streak = { last: TODAY, days: 3, best: 3 };
  state.cards = {
    one: { id: 'one', due: '2026-12-01', interval: 1 },
    two: { id: 'two', due: '2026-12-10', interval: 5 }
  };
  return state;
}

test('detecta el punto débil prioritario y genera una recomendación real', () => {
  const data = buildIntelligence({ state: sampleState(), courseId: 'eso4', today: TODAY });
  assert.equal(data.weak[0].topic, 'Álgebra');
  assert.equal(data.weak[0].accuracy, 25);
  assert.equal(data.recommendation.kind, 'weak');
  assert.equal(data.recommendation.topic, 'Álgebra');
  assert.match(data.recommendation.reason, /25 %/);
});

test('genera un plan de siete días con tareas y estado de hoy', () => {
  const data = buildIntelligence({ state: sampleState(), courseId: 'eso4', today: TODAY });
  assert.equal(data.plan.length, 7);
  assert.ok(data.plan[0].tasks.length > 0);
  assert.equal(data.plan[0].label, 'Hoy');
  assert.ok(data.plan[0].tasks[0].minutes >= 8);
  assert.ok(data.plan[0].tasks[0].subjectName);
  assert.equal(data.totalToday, data.plan[0].tasks.length);
});

test('marca tareas completadas mediante un id estable', () => {
  const state = sampleState();
  const first = buildIntelligence({ state, courseId: 'eso4', today: TODAY }).plan[0].tasks[0];
  state.plan.done = [first.id];
  const data = buildIntelligence({ state, courseId: 'eso4', today: TODAY });
  assert.equal(data.plan[0].tasks[0].done, true);
  assert.equal(data.completedToday, 1);
});

test('calcula XP, nivel, retos semanales y tarjetas pendientes', () => {
  const data = buildIntelligence({ state: sampleState(), courseId: 'eso4', today: TODAY });
  assert.ok(data.xp.total > 0);
  assert.ok(data.xp.level >= 1);
  assert.equal(data.xp.challenges.length, 4);
  assert.equal(data.overall.dueCards, 1);
  assert.ok(data.xp.weeklyAnswers >= 4);
});

test('detecta patrones de error por tipo y dificultad', () => {
  const data = buildIntelligence({ state: sampleState(), courseId: 'eso4', today: TODAY });
  assert.ok(data.errorPatterns.length > 0);
  assert.ok(data.errorPatterns.every(pattern => pattern.count > 0));
});

test('construye un mapa con nodos de curso, asignatura y tema', () => {
  const data = buildIntelligence({ state: sampleState(), courseId: 'eso4', today: TODAY });
  assert.equal(data.graph.nodes[0].id, 'root');
  assert.ok(data.graph.nodes.some(node => node.type === 'subject'));
  assert.ok(data.graph.nodes.some(node => node.type === 'topic'));
  assert.ok(data.graph.edges.length >= data.graph.nodes.length - 1);
});

test('sin datos propone empezar por una práctica corta', () => {
  const state = defaultState();
  state.settings.courseId = 'eso4';
  const data = buildIntelligence({ state, courseId: 'eso4', today: TODAY });
  assert.equal(data.recommendation.kind, 'start');
  assert.equal(data.weak.length, 0);
  assert.ok(data.plan[0].tasks.length > 0);
});

test('el simulacro inteligente elige la asignatura con más debilidad', () => {
  const state = defaultState();
  state.answers = [
    { id: 'b1', ts: stamp(TODAY), exerciseId: EXERCISES[0].id, subjectId: 'fisica', topic: 'Cinemática', correct: false },
    { id: 'b2', ts: stamp(TODAY), exerciseId: EXERCISES[1].id, subjectId: 'fisica', topic: 'Cinemática', correct: false },
    { id: 'b3', ts: stamp(TODAY), exerciseId: EXERCISES[2].id, subjectId: 'matematicas-ii', topic: 'Derivadas', correct: true }
  ];
  state.topicStats = {
    'fisica::Cinemática': { subjectId: 'fisica', topic: 'Cinemática', seen: 2, correct: 0 },
    'matematicas-ii::Derivadas': { subjectId: 'matematicas-ii', topic: 'Derivadas', seen: 1, correct: 1 }
  };
  assert.equal(smartExamSubject(state, 'bach2', ['fisica', 'matematicas-ii']), 'fisica');
});
