/* Corrección de respuestas. Funciones puras y comprobables. */
import { normalize } from '../utils.js';

export function gradeAnswer(exercise, response) {
  if (!exercise) return null;
  switch (exercise.type) {
    case 'mc': {
      if (response === null || response === undefined || response === '') return null;
      return Number(response) === exercise.answer;
    }
    case 'tf': {
      if (response === null || response === undefined || response === '') return null;
      const value = typeof response === 'string'
        ? ['true', 'verdadero', 'si', 'sí', 'v'].includes(normalize(response))
        : Boolean(response);
      return value === Boolean(exercise.answer);
    }
    case 'short':
    case 'fill': {
      if (response === null || response === undefined) return null;
      const given = normalize(response);
      if (!given) return null;
      const accepted = exercise.accept || [exercise.answer];
      return accepted.some(option => normalize(option) === given);
    }
    case 'match': {
      if (!Array.isArray(response)) return null;
      return exercise.pairs.every((pair, index) => normalize(response[index] ?? '') === normalize(pair[1]));
    }
    case 'open':
      return null;
    default:
      return null;
  }
}

export function summarizeResults(results) {
  const total = results.length;
  const gradedResults = results.filter(result => typeof result.correct === 'boolean');
  const correct = gradedResults.filter(result => result.correct).length;
  const accuracy = gradedResults.length ? Math.round((correct / gradedResults.length) * 100) : 0;
  const byTopic = {};
  for (const result of results) {
    const topic = result.topic || 'General';
    const entry = byTopic[topic] || (byTopic[topic] = { correct: 0, graded: 0, total: 0 });
    entry.total += 1;
    if (typeof result.correct === 'boolean') {
      entry.graded += 1;
      if (result.correct) entry.correct += 1;
    }
  }
  return { total, graded: gradedResults.length, correct, accuracy, byTopic };
}
