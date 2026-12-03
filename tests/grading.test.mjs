import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeAnswer, summarizeResults } from '../js/services/grading.js';

const mc = { type: 'mc', options: ['a', 'b', 'c'], answer: 2 };
const tf = { type: 'tf', answer: false };
const short = { type: 'short', accept: ['oxigeno', 'o2'], answer: 'oxigeno' };
const match = { type: 'match', pairs: [['A', '1'], ['B', '2']] };

test('opción múltiple: acepta índice y número en texto', () => {
  assert.equal(gradeAnswer(mc, 2), true);
  assert.equal(gradeAnswer(mc, '2'), true);
  assert.equal(gradeAnswer(mc, 0), false);
});

test('opción múltiple: respuesta vacía no cuenta como acierto de la opción A', () => {
  assert.equal(gradeAnswer(mc, null), null);
  assert.equal(gradeAnswer(mc, ''), null);
});

test('verdadero/falso: compara booleanos', () => {
  assert.equal(gradeAnswer(tf, false), true);
  assert.equal(gradeAnswer(tf, true), false);
  assert.equal(gradeAnswer(tf, 'falso'), true);
});

test('respuesta corta: ignora mayúsculas, tildes y puntuación final', () => {
  assert.equal(gradeAnswer(short, 'Oxígeno.'), true);
  assert.equal(gradeAnswer(short, '  O2 '), true);
  assert.equal(gradeAnswer(short, 'hidrógeno'), false);
});

test('relacionar: exige todas las correspondencias', () => {
  assert.equal(gradeAnswer(match, ['1', '2']), true);
  assert.equal(gradeAnswer(match, ['2', '1']), false);
  assert.equal(gradeAnswer(match, ['1']), false);
});

test('desarrollo: no se corrige automáticamente', () => {
  assert.equal(gradeAnswer({ type: 'open' }, 'texto libre'), null);
});

test('resumen: separa corregidas de pendientes', () => {
  const summary = summarizeResults([
    { topic: 'Álgebra', correct: true },
    { topic: 'Álgebra', correct: false },
    { topic: 'Geometría', correct: null }
  ]);
  assert.equal(summary.total, 3);
  assert.equal(summary.graded, 2);
  assert.equal(summary.correct, 1);
  assert.equal(summary.accuracy, 50);
  assert.equal(summary.byTopic['Geometría'].graded, 0);
});
