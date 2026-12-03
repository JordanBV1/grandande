/* Servicio del tutor IA.
   El endpoint se configura en js/config.js. Para producción se recomienda
   un proxy propio que guarde la clave en el servidor y aplique límites por usuario. */
import { TUTOR_ENDPOINT, TUTOR_MODEL, TUTOR_PROXY_URL } from '../config.js';

const MODEL = TUTOR_MODEL;
const TIMEOUT_MS = 45000;
const MIN_GAP_MS = 2500;
let lastRequestAt = 0;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export function errorMessage(code) {
  switch (code) {
    case 'timeout':
      return 'El tutor ha tardado demasiado en responder. Inténtalo de nuevo.';
    case 'http':
      return 'El servicio del tutor no está disponible en este momento. Inténtalo más tarde.';
    case 'limit':
      return 'El servicio gratuito del tutor ha alcanzado su límite de uso. Inténtalo más tarde o configura un servicio propio en js/config.js.';
    case 'forbidden':
      return 'El servicio del tutor ha rechazado la petición. Desde localhost puede requerir verificación: prueba en la versión publicada o usa un proxy propio.';
    case 'malformed':
      return 'El tutor devolvió una respuesta que no se pudo leer. Prueba a reformular la pregunta.';
    case 'network':
    default:
      return 'No se pudo conectar con el tutor. Revisa tu conexión e inténtalo de nuevo.';
  }
}

function systemPrompt({ courseLabel = 'ESO', subjectName = '', mode = 'tutor', profileSummary = '', referenceContext = '' } = {}) {
  const lines = [
    'Eres el tutor de Grandande, una aplicación de estudio para estudiantes de ESO y Bachillerato en España.',
    'Reglas de comportamiento:',
    '- Responde en español de España, con lenguaje claro, cercano y sin condescendencia.',
    `- Adapta el vocabulario y la profundidad al curso del estudiante: ${courseLabel}.`,
    '- Explica los procedimientos paso a paso y comprueba que el estudiante ha entendido la idea clave.',
    '- No inventes datos, fechas, citas, obras ni criterios oficiales de evaluación. Si no estás seguro, dilo explícitamente y propone cómo verificarlo.',
    '- Distingue entre una explicación simplificada y una definición académica cuando sea relevante.',
    '- No pidas datos personales ni información sensible. Si el estudiante los comparte, no los repitas.',
    '- No generes contenido inapropiado para menores de edad.',
    '- Prioriza la comprensión frente a dar solo la respuesta final.',
    '- Usa ejemplos del currículo español cuando ayuden.',
    '- Formato: párrafos cortos, listas cuando aporten claridad y negritas puntuales. No uses tablas.'
  ];
  if (subjectName) lines.push(`El estudiante está trabajando la asignatura: ${subjectName}.`);
  const modeInstructions = {
    repaso: 'Haz un repaso guiado con esta estructura: 1) ideas clave, 2) resumen breve, 3) tres preguntas de práctica con las respuestas al final.',
    ejercicios: 'Propón entre 3 y 5 ejercicios adecuados al curso y espera a que el estudiante los resuelva antes de dar la solución. No des las respuestas de golpe.',
    corregir: 'Corrige la respuesta del estudiante indicando qué está bien, qué falta y cómo mejorarlo. No inventes criterios oficiales; si no conoces la rúbrica exacta, dilo.',
    resumen: 'Elabora un resumen ordenado y un esquema con los conceptos esenciales.',
    esquema: 'Elabora un esquema jerárquico claro, con títulos y subapartados breves.',
    dudas: 'Resuelve la duda con una explicación breve, un ejemplo y una comprobación final de comprensión.'
  };
  if (modeInstructions[mode]) lines.push(modeInstructions[mode]);
  if (profileSummary) lines.push('', profileSummary);
  if (referenceContext) lines.push('', referenceContext);
  return lines.join('\n');
}

async function callModel(messages, { signal } = {}) {
  const now = Date.now();
  const wait = Math.max(0, MIN_GAP_MS - (now - lastRequestAt));
  if (wait) await sleep(wait);
  lastRequestAt = Date.now();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', abortFromCaller, { once: true });
  }

  try {
    const response = await fetch(TUTOR_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, messages }),
      signal: controller.signal
    });
    if (!response.ok) {
      if (response.status === 402 || response.status === 429) return { ok: false, error: 'limit' };
      if (response.status === 403) return { ok: false, error: 'forbidden' };
      return { ok: false, error: 'http' };
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      return { ok: false, error: 'malformed' };
    }
    return { ok: true, text: content.trim() };
  } catch (error) {
    if (error?.name === 'AbortError') {
      return { ok: false, error: signal?.aborted ? 'network' : 'timeout' };
    }
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', abortFromCaller);
  }
}

export async function askTutor({ history, courseLabel, subjectName, mode = 'tutor', signal, profileSummary = '', referenceContext = '' } = {}) {
  const safeHistory = (history || [])
    .filter(message => message && (message.role === 'user' || message.role === 'assistant'))
    .slice(-12)
    .map(message => ({ role: message.role, content: String(message.content || '').slice(0, 4000) }));
  if (!safeHistory.length) return { ok: false, error: 'network' };
  const system = systemPrompt({ courseLabel, subjectName, mode, profileSummary, referenceContext });
  const messages = [{ role: 'system', content: system }, ...safeHistory];
  return callModel(messages, { signal });
}

/* Envía una valoración al proxy del dueño si está configurado.
   Solo viajan curso, asignatura, modo y nota: nunca el texto de la conversación. */
export function reportFeedback({ rating, courseId, subjectId, mode = 'tutor' } = {}) {
  if (!TUTOR_PROXY_URL) return Promise.resolve({ ok: false, skipped: true });
  const endpoint = `${TUTOR_PROXY_URL.replace(/\/$/, '')}/feedback`;
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating, courseId, subjectId, mode }),
    keepalive: true
  }).then(response => ({ ok: response.ok })).catch(() => ({ ok: false }));
}

function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.search(/[[{]/);
  if (start === -1) return null;
  const opening = candidate[start];
  const closing = opening === '[' ? ']' : '}';
  const end = candidate.lastIndexOf(closing);
  if (end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function generateFlashcards({ subjectName, topic = '', courseLabel = 'ESO', signal } = {}) {
  const prompt = [
    `Genera exactamente 6 tarjetas de repaso (pregunta y respuesta breve) sobre ${topic || subjectName}, para un estudiante de ${courseLabel} en España.`,
    'Devuelve SOLO un array JSON válido, sin texto adicional, con este formato:',
    '[{"front":"pregunta","back":"respuesta"}]',
    'Cada respuesta debe tener menos de 220 caracteres y ser correcta según el currículo español. No inventes datos.'
  ].join('\n');
  const result = await callModel([
    { role: 'system', content: 'Eres un generador de material de estudio. Respondes únicamente con JSON válido.' },
    { role: 'user', content: prompt }
  ], { signal });
  if (!result.ok) return result;
  const parsed = extractJson(result.text);
  if (!Array.isArray(parsed)) return { ok: false, error: 'malformed', raw: result.text };
  const cards = parsed
    .filter(item => item && typeof item.front === 'string' && typeof item.back === 'string')
    .slice(0, 8)
    .map(item => ({
      id: `fc-ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      front: item.front.trim().slice(0, 300),
      back: item.back.trim().slice(0, 600),
      ai: true
    }))
    .filter(card => card.front && card.back);
  if (!cards.length) return { ok: false, error: 'malformed', raw: result.text };
  return { ok: true, cards };
}

export async function gradeOpenAnswer({ prompt, rubric = [], answer, courseLabel = 'ESO', subjectName = '', signal } = {}) {
  const rubricText = rubric.length ? rubric.map((item, index) => `${index + 1}. ${item}`).join('\n') : 'No hay rúbrica detallada.';
  const system = [
    'Eres un corrector educativo de Grandande para ESO y Bachillerato en España.',
    'Corrige con criterios claros, sin inventar criterios oficiales de la EBAU.',
    'Sé constructivo: señala lo correcto, lo que falta y una mejora concreta.',
    'Devuelve únicamente JSON válido con el formato:',
    '{"puntuacion": 0, "comentario": "texto", "mejoras": ["texto"]}',
    'La puntuación debe estar entre 0 y 10.'
  ].join(' ');
  const user = [
    `Curso: ${courseLabel}. Asignatura: ${subjectName || 'General'}.`,
    `Enunciado: ${prompt}`,
    `Rúbrica de referencia:\n${rubricText}`,
    `Respuesta del estudiante:\n${String(answer || '').slice(0, 4000)}`
  ].join('\n\n');
  const result = await callModel([
    { role: 'system', content: system },
    { role: 'user', content: user }
  ], { signal });
  if (!result.ok) return result;
  const parsed = extractJson(result.text);
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'malformed', raw: result.text };
  }
  const score = Number(parsed.puntuacion);
  return {
    ok: true,
    score: Number.isFinite(score) ? Math.max(0, Math.min(10, score)) : null,
    feedback: typeof parsed.comentario === 'string' ? parsed.comentario : '',
    improvements: Array.isArray(parsed.mejoras) ? parsed.mejoras.filter(item => typeof item === 'string').slice(0, 5) : [],
    raw: result.text
  };
}
