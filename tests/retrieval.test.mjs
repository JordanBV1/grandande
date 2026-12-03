import test from 'node:test';
import assert from 'node:assert/strict';
import { contextPrompt, retrieveContext } from '../js/services/retrieval.js';

test('recupera el tema de derivadas para una pregunta relacionada', () => {
  const results = retrieveContext({
    query: 'Explícame la derivada de x al cubo',
    subjectId: 'matematicas',
    courseId: 'eso4'
  });
  assert.ok(results.length > 0);
  assert.ok(results.some(item => item.topic === 'Derivadas'));
});

test('no devuelve contenido de otra asignatura', () => {
  const results = retrieveContext({
    query: 'derivada de polinomios',
    subjectId: 'biologia-geologia',
    courseId: 'eso4'
  });
  assert.equal(results.length, 0);
});

test('consulta sin términos útiles no devuelve ruido', () => {
  const results = retrieveContext({
    query: 'xyzzy plugh',
    subjectId: 'matematicas',
    courseId: 'eso4'
  });
  assert.equal(results.length, 0);
});

test('el contexto generado está acotado y no contiene undefined', () => {
  const results = retrieveContext({
    query: 'fotosíntesis de las plantas',
    subjectId: 'biologia-geologia',
    courseId: 'eso3'
  });
  const context = contextPrompt(results);
  assert.match(context, /Material de referencia/);
  assert.doesNotMatch(context, /undefined/);
  assert.ok(context.length < 2000);
});

test('respeta el límite de fragmentos', () => {
  const results = retrieveContext({
    query: 'función derivada álgebra ecuación estadística',
    subjectId: 'matematicas',
    courseId: 'eso4',
    limit: 2
  });
  assert.ok(results.length <= 2);
});
