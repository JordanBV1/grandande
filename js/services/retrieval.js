/* Recuperación de contenido propio para el tutor.
   Busca en el banco de ejercicios los fragmentos más relacionados con la
   pregunta y los ofrece como material de referencia. Es un RAG ligero,
   sin servidor ni índice vectorial. */
import { EXERCISES } from '../data/exercises.js';
import { normalize } from '../utils.js';

const STOPWORDS = new Set([
  'para', 'como', 'pero', 'porque', 'cuando', 'donde', 'desde', 'hasta',
  'sobre', 'entre', 'tambien', 'también', 'quiero', 'necesito', 'saber',
  'explica', 'explícame', 'explicame', 'explicar', 'ayuda', 'ayudame',
  'puedes', 'podrias', 'podrías', 'hacer', 'hazme', 'dame', 'dime',
  'este', 'esta', 'estos', 'estas', 'esto', 'eso', 'esa', 'esos', 'esas',
  'tema', 'temas', 'ejercicio', 'ejercicios', 'pregunta', 'preguntas',
  'sobre', 'segun', 'según', 'tiene', 'tienen', 'hace', 'hacen'
]);

function tokensFor(query) {
  return normalize(query)
    .split(' ')
    .filter(token => token.length > 3 && !STOPWORDS.has(token));
}

export function retrieveContext({ query, subjectId, courseId, limit = 3 } = {}) {
  const tokens = tokensFor(query || '');
  if (!tokens.length || !subjectId) return [];

  const normalizedQuery = normalize(query || '');
  const pool = EXERCISES.filter(exercise =>
    exercise.subject === subjectId && exercise.courses.includes(courseId)
  );

  const scored = pool
    .map(exercise => {
      const topicText = normalize(`${exercise.topic} ${exercise.unit}`);
      const bodyText = normalize(`${exercise.prompt} ${exercise.explanation} ${(exercise.steps || []).join(' ')}`);
      let score = 0;

      for (const token of tokens) {
        if (topicText.includes(token)) score += 3;
        if (bodyText.includes(token)) score += 1;
      }
      const topicName = normalize(exercise.topic);
      if (topicName && normalizedQuery.includes(topicName)) score += 4;

      return { exercise, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ exercise }) => ({
    id: exercise.id,
    topic: exercise.topic,
    unit: exercise.unit,
    prompt: exercise.prompt,
    explanation: exercise.explanation,
    steps: exercise.steps || []
  }));
}

function shorten(text, max) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  return value.length > max ? value.slice(0, max - 1).trimEnd() + '…' : value;
}

export function contextPrompt(items) {
  if (!items?.length) return '';
  const lines = [
    'Material de referencia del banco de Grandande (úsalo solo si encaja con la pregunta; no lo copies literalmente si no responde a lo que se pide):'
  ];
  for (const item of items.slice(0, 3)) {
    lines.push(`- ${item.topic} · ${item.unit}: ${shorten(item.prompt, 180)} → ${shorten(item.explanation, 320)}`);
  }
  return lines.join('\n');
}
