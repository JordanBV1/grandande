import test from 'node:test';
import assert from 'node:assert/strict';
import { isDue, newCard, reviewCard } from '../js/srs.js';

const TODAY = '2026-03-10';

test('tarjeta nueva: empieza vencida hoy', () => {
  const card = newCard('c1', TODAY);
  assert.equal(card.due, TODAY);
  assert.equal(isDue(card, TODAY), true);
  assert.equal(card.reps, 0);
});

test('primera respuesta correcta: programa a 2 días', () => {
  const next = reviewCard(newCard('c1', TODAY), 2, TODAY);
  assert.equal(next.reps, 1);
  assert.equal(next.interval, 2);
  assert.equal(next.due, '2026-03-12');
});

test('respuesta fácil en el primer repaso: 4 días', () => {
  const next = reviewCard(newCard('c1', TODAY), 3, TODAY);
  assert.equal(next.interval, 4);
  assert.equal(next.due, '2026-03-14');
});

test('«otra vez» reinicia el intervalo y suma un olvido', () => {
  const learned = reviewCard(newCard('c1', TODAY), 2, TODAY);
  const failed = reviewCard(learned, 0, '2026-03-12');
  assert.equal(failed.reps, 0);
  assert.equal(failed.interval, 0);
  assert.equal(failed.lapses, 1);
  assert.equal(failed.due, '2026-03-12');
  assert.ok(failed.ease < learned.ease);
});

test('la facilidad nunca baja de 1.3', () => {
  let card = newCard('c1', TODAY);
  for (let index = 0; index < 20; index += 1) {
    card = reviewCard(card, 0, TODAY);
  }
  assert.equal(card.ease, 1.3);
});

test('el intervalo crece con los repasos correctos', () => {
  let card = newCard('c1', TODAY);
  card = reviewCard(card, 2, TODAY);
  card = reviewCard(card, 2, card.due);
  const third = reviewCard(card, 2, card.due);
  assert.ok(third.interval > card.interval);
  assert.equal(isDue(third, '2026-01-01'), false);
});
