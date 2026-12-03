/* Perfil de aprendizaje del estudiante.
   Resume el progreso local en un bloque compacto que se inyecta en el prompt
   del tutor. No contiene datos personales: solo curso, actividad y temas. */
import { courseLabel, getCourse, subjectLabel } from './curriculum.js';

const MAX_WEAK_TOPICS = 5;
const MAX_RECENT_ERRORS = 4;

export function buildLearningProfile(store) {
  const state = store.getState();
  const courseId = state.settings.courseId;
  const overall = store.overallStats();

  const weakTopics = store.weakTopics(MAX_WEAK_TOPICS).map(entry => ({
    subjectId: entry.subjectId,
    subjectName: subjectLabel(entry.subjectId, courseId),
    topic: entry.topic,
    accuracy: entry.accuracy,
    attempts: entry.seen
  }));

  const recentErrors = [];
  const seen = new Set();
  for (let index = state.answers.length - 1; index >= 0 && recentErrors.length < MAX_RECENT_ERRORS; index -= 1) {
    const answer = state.answers[index];
    if (answer.correct) continue;
    const key = `${answer.subjectId}::${answer.topic}`;
    if (seen.has(key)) continue;
    seen.add(key);
    recentErrors.push({
      subjectId: answer.subjectId,
      subjectName: subjectLabel(answer.subjectId, courseId),
      topic: answer.topic
    });
  }

  const lastActivity = state.lastActivity?.subjectId
    ? {
      subjectId: state.lastActivity.subjectId,
      subjectName: subjectLabel(state.lastActivity.subjectId, courseId),
      topic: state.lastActivity.topic || null
    }
    : null;

  return {
    courseId,
    courseLabel: courseLabel(courseId),
    stage: getCourse(courseId)?.stage || 'ESO',
    overall: {
      answers: overall.answers,
      accuracy: overall.accuracy,
      streak: overall.streak,
      minutes: overall.minutes
    },
    weakTopics,
    recentErrors,
    lastActivity
  };
}

export function hasUsableProfile(profile) {
  return Boolean(profile && (profile.overall.answers > 0 || profile.weakTopics.length > 0));
}

export function profilePrompt(profile) {
  if (!hasUsableProfile(profile)) return '';
  const lines = [
    'Perfil de aprendizaje del estudiante (interno; úsalo para adaptar la explicación, no lo recites):',
    `- Curso: ${profile.courseLabel} (${profile.stage}).`,
    `- Actividad: ${profile.overall.answers} ejercicios, ${profile.overall.accuracy} % de acierto, racha de ${profile.overall.streak} ${profile.overall.streak === 1 ? 'día' : 'días'}.`
  ];

  if (profile.weakTopics.length) {
    lines.push('- Temas con más dificultad: ' + profile.weakTopics
      .map(entry => `${entry.topic} (${entry.subjectName}, ${entry.accuracy} %)`)
      .join('; ') + '.');
  } else {
    lines.push('- Sin temas débiles detectados todavía.');
  }

  if (profile.recentErrors.length) {
    lines.push('- Fallos recientes: ' + profile.recentErrors
      .map(entry => `${entry.topic} (${entry.subjectName})`)
      .join('; ') + '.');
  }

  if (profile.lastActivity) {
    lines.push(`- Última actividad: ${profile.lastActivity.topic || profile.lastActivity.subjectName}.`);
  }

  lines.push('Si el estudiante pregunta por un tema con dificultad, refuerza los pasos y comprueba la comprensión. No menciones estos datos como una ficha personal.');
  return lines.join('\n');
}
