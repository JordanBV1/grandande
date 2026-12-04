/* Grandande Intelligence: analiza el progreso local y genera un plan real.
   Funciones puras para poder probarlas sin navegador. */
import { exercisesFor, EXERCISES } from './data/exercises.js';
import { getSubject, isBachillerato, subjectLabel, subjectsForCourse } from './curriculum.js';
import { isDue } from './srs.js';
import { addDays, clamp, daysBetween, todayISO } from './utils.js';

const TYPE_LABEL = {
  mc: 'Opción múltiple',
  tf: 'Verdadero o falso',
  short: 'Respuesta corta',
  fill: 'Completar',
  match: 'Relacionar',
  open: 'Desarrollo'
};

const DIFFICULTY_LABEL = { 1: 'Básico', 2: 'Medio', 3: 'Avanzado' };
const EXERCISES_BY_ID = new Map(EXERCISES.map(exercise => [exercise.id, exercise]));

function datePart(ts) {
  return String(ts || '').slice(0, 10);
}

function withinWeek(ts, cutoff) {
  const day = datePart(ts);
  return Boolean(day) && day >= cutoff;
}

function topicStatsFor(state, subjectId, topic) {
  return state.topicStats?.[`${subjectId}::${topic}`] || null;
}

function buildWeakTopics(state, courseId, today) {
  const answers = state.answers || [];
  const subjectIds = new Set(subjectsForCourse(courseId).map(subject => subject.id));
  const lastSeen = new Map();
  for (const answer of answers) {
    if (!subjectIds.has(answer.subjectId)) continue;
    lastSeen.set(`${answer.subjectId}::${answer.topic}`, answer.ts);
  }
  return Object.entries(state.topicStats || {})
    .map(([key, entry]) => {
      if (!subjectIds.has(entry.subjectId)) return null;
      if (!entry.seen) return null;
      const accuracy = Math.round((entry.correct / entry.seen) * 100);
      if (accuracy >= 78) return null;
      const last = lastSeen.get(key);
      const age = last ? Math.max(0, daysBetween(datePart(last), today)) : 30;
      const subject = getSubject(entry.subjectId);
      return {
        key,
        subjectId: entry.subjectId,
        subjectName: subject ? subjectLabel(entry.subjectId, courseId) : entry.subjectId,
        mark: subject?.mark || '',
        topic: entry.topic,
        seen: entry.seen,
        correct: entry.correct,
        accuracy,
        age,
        priority: (100 - accuracy) * 2 + Math.min(entry.seen, 12) * 2 + (age <= 3 ? 8 : 0)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.priority - a.priority || a.accuracy - b.accuracy);
}

function buildErrorPatterns(state) {
  const wrong = (state.answers || []).filter(answer => !answer.correct).slice(-300);
  const byType = new Map();
  const byDifficulty = new Map();
  for (const answer of wrong) {
    const exercise = EXERCISES_BY_ID.get(answer.exerciseId);
    if (!exercise) continue;
    const type = exercise.type || 'otro';
    const difficulty = Number(exercise.difficulty) || 2;
    byType.set(type, (byType.get(type) || 0) + 1);
    byDifficulty.set(difficulty, (byDifficulty.get(difficulty) || 0) + 1);
  }
  const patterns = [
    ...[...byType.entries()].map(([type, count]) => ({
      kind: 'Tipo',
      label: TYPE_LABEL[type] || type,
      count,
      hint: 'Revisa el procedimiento y pide al tutor un ejemplo resuelto.'
    })),
    ...[...byDifficulty.entries()].map(([difficulty, count]) => ({
      kind: 'Dificultad',
      label: DIFFICULTY_LABEL[difficulty] || `Nivel ${difficulty}`,
      count,
      hint: difficulty >= 3
        ? 'Divide el ejercicio en pasos y practica primero el nivel medio.'
        : 'Refuerza los fundamentos antes de subir de nivel.'
    }))
  ].sort((a, b) => b.count - a.count);
  return patterns.slice(0, 4);
}

function buildPlan({ state, courseId, today, dailyMinutes, subjects, weak }) {
  const done = new Set(state.plan?.done || []);
  const candidates = [];
  const seenKeys = new Set();

  const push = (subjectId, topic, reason, priority, minutes = 12) => {
    const key = `${subjectId}::${topic || 'general'}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    const subject = getSubject(subjectId);
    candidates.push({
      subjectId,
      subjectName: subject ? subjectLabel(subjectId, courseId) : subjectId,
      mark: subject?.mark || '',
      topic: topic || '',
      reason,
      priority,
      minutes
    });
  };

  for (const entry of weak) {
    push(entry.subjectId, entry.topic, `Refuerzo: ${entry.accuracy} % en ${entry.seen} intentos`, entry.priority, 15);
  }

  for (const subject of subjects) {
    const pool = exercisesFor(subject.id, courseId);
    const topics = [...new Set(pool.map(exercise => exercise.topic))];
    topics
      .map(topic => {
        const stats = topicStatsFor(state, subject.id, topic);
        const accuracy = stats?.seen ? Math.round((stats.correct / stats.seen) * 100) : null;
        return { topic, stats, accuracy };
      })
      .sort((a, b) => {
        if (a.accuracy == null && b.accuracy == null) return a.topic.localeCompare(b.topic);
        if (a.accuracy == null) return 1;
        if (b.accuracy == null) return -1;
        return a.accuracy - b.accuracy;
      })
      .slice(0, 4)
      .forEach(({ topic, stats, accuracy }) => {
        if (stats?.seen && accuracy >= 80) {
          push(subject.id, topic, 'Consolidar lo aprendido', 12, 10);
        } else if (stats?.seen) {
          push(subject.id, topic, 'Practicar con intención', 20, 12);
        } else {
          push(subject.id, topic, 'Primer contacto', 24, 10);
        }
      });
  }

  if (!candidates.length && subjects.length) {
    push(subjects[0].id, '', 'Práctica general del curso', 1, 10);
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const perDay = dailyMinutes <= 15 ? 1 : dailyMinutes <= 30 ? 2 : 3;
  const taskMinutes = Math.max(8, Math.round(dailyMinutes / perDay));
  const days = [];
  let cursor = 0;

  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDays(today, offset);
    const tasks = [];
    const count = Math.min(perDay, candidates.length);
    for (let index = 0; index < count; index += 1) {
      const candidate = candidates[(cursor + index) % candidates.length];
      const id = `${date}|${candidate.subjectId}|${candidate.topic || 'general'}`;
      tasks.push({
        id,
        date,
        subjectId: candidate.subjectId,
        subjectName: candidate.subjectName,
        mark: candidate.mark,
        topic: candidate.topic,
        reason: candidate.reason,
        minutes: taskMinutes,
        done: done.has(id)
      });
    }
    cursor += Math.max(1, count);
    const dateObj = new Date(`${date}T12:00:00`);
    days.push({
      date,
      label: offset === 0
        ? 'Hoy'
        : offset === 1
          ? 'Mañana'
          : dateObj.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
      minutes: tasks.reduce((total, task) => total + task.minutes, 0),
      tasks
    });
  }
  return days;
}

function buildXp(state, today, dailyMinutes) {
  const answers = state.answers || [];
  const correct = answers.filter(answer => answer.correct).length;
  const attempts = state.attempts?.length || 0;
  const reviews = state.reviews || 0;
  const minutes = state.study?.totalMinutes || 0;
  const achievements = state.achievements?.length || 0;
  const streak = state.streak?.days || 0;
  const total = answers.length * 8 + correct * 4 + attempts * 30 + reviews * 6 + minutes * 2 + achievements * 15 + streak * 10;
  const levelSpan = 300;
  const level = Math.floor(total / levelSpan) + 1;
  const levelXp = total % levelSpan;
  const cutoff = addDays(today, -6);
  const weeklyAnswers = answers.filter(answer => withinWeek(answer.ts, cutoff));
  const weeklyCorrect = weeklyAnswers.filter(answer => answer.correct).length;
  const weeklyAttempts = (state.attempts || []).filter(attempt => withinWeek(attempt.ts, cutoff)).length;
  const weeklyMinutes = (state.study?.sessions || [])
    .filter(session => withinWeek(session.ts, cutoff))
    .reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
  const goalMinutes = dailyMinutes * 7;
  const weeklyXp = weeklyAnswers.length * 8 + weeklyCorrect * 4 + weeklyAttempts * 30 + weeklyMinutes * 2;
  const challenges = [
    {
      id: 'practice',
      label: 'Responde 20 ejercicios',
      progress: weeklyAnswers.length,
      target: 20
    },
    {
      id: 'exam',
      label: 'Completa un simulacro',
      progress: weeklyAttempts,
      target: 1
    },
    {
      id: 'focus',
      label: `Estudia ${goalMinutes} min`,
      progress: weeklyMinutes,
      target: goalMinutes
    },
    {
      id: 'streak',
      label: 'Mantén 3 días de racha',
      progress: streak,
      target: 3
    }
  ].map(challenge => ({
    ...challenge,
    percent: clamp(Math.round((challenge.progress / challenge.target) * 100), 0, 100),
    done: challenge.progress >= challenge.target
  }));

  return {
    total,
    level,
    levelXp,
    levelSpan,
    levelPercent: Math.round((levelXp / levelSpan) * 100),
    weeklyXp,
    weeklyAnswers: weeklyAnswers.length,
    weeklyCorrect,
    weeklyAttempts,
    weeklyMinutes,
    weeklyGoalMinutes: goalMinutes,
    weeklyPercent: clamp(Math.round((weeklyMinutes / Math.max(1, goalMinutes)) * 100), 0, 100),
    challenges
  };
}

function buildGraph(state, courseId) {
  const subjects = subjectsForCourse(courseId)
    .map(subject => {
      const pool = exercisesFor(subject.id, courseId);
      return { subject, pool, topics: [...new Set(pool.map(exercise => exercise.topic))] };
    })
    .filter(entry => entry.pool.length);

  const nodes = [{ id: 'root', type: 'root', label: 'Tu curso', sublabel: courseId }];
  const edges = [];
  const topicLimit = subjects.length > 8 ? 2 : 3;

  for (const { subject, topics } of subjects) {
    const subjectNodeId = `subject:${subject.id}`;
    const subjectStats = (state.answers || []).filter(answer => answer.subjectId === subject.id);
    const subjectCorrect = subjectStats.filter(answer => answer.correct).length;
    const subjectAccuracy = subjectStats.length ? Math.round((subjectCorrect / subjectStats.length) * 100) : null;
    nodes.push({
      id: subjectNodeId,
      type: 'subject',
      subjectId: subject.id,
      label: subjectLabel(subject.id, courseId),
      mark: subject.mark || '',
      accuracy: subjectAccuracy,
      seen: subjectStats.length,
      status: subjectAccuracy == null ? 'untouched' : subjectAccuracy < 60 ? 'weak' : subjectAccuracy >= 80 && subjectStats.length >= 3 ? 'mastered' : 'learning'
    });
    edges.push({ from: 'root', to: subjectNodeId });

    const ranked = topics
      .map(topic => {
        const stats = topicStatsFor(state, subject.id, topic);
        const accuracy = stats?.seen ? Math.round((stats.correct / stats.seen) * 100) : null;
        return { topic, stats, accuracy };
      })
      .sort((a, b) => {
        if (a.accuracy == null && b.accuracy == null) return a.topic.localeCompare(b.topic);
        if (a.accuracy == null) return 1;
        if (b.accuracy == null) return -1;
        return a.accuracy - b.accuracy;
      })
      .slice(0, topicLimit);

    for (const { topic, stats, accuracy } of ranked) {
      const id = `topic:${subject.id}::${topic}`;
      const status = !stats?.seen
        ? 'untouched'
        : accuracy >= 80 && stats.seen >= 3
          ? 'mastered'
          : accuracy < 60
            ? 'weak'
            : 'learning';
      nodes.push({
        id,
        type: 'topic',
        subjectId: subject.id,
        topic,
        label: topic,
        accuracy,
        seen: stats?.seen || 0,
        status
      });
      edges.push({ from: subjectNodeId, to: id });
    }
  }

  return { nodes, edges };
}

function recommendationFrom(weak, subjects, state, courseId) {
  if (weak.length) {
    const top = weak[0];
    return {
      kind: 'weak',
      subjectId: top.subjectId,
      subjectName: top.subjectName,
      topic: top.topic,
      title: `Refuerza ${top.topic}`,
      reason: `${top.accuracy} % de acierto en ${top.seen} intentos. Es tu punto con más margen de mejora.`,
      minutes: 15
    };
  }
  const ranked = subjects
    .map(subject => {
      const answers = (state.answers || []).filter(answer => answer.subjectId === subject.id);
      const correct = answers.filter(answer => answer.correct).length;
      return {
        subject,
        total: answers.length,
        accuracy: answers.length ? Math.round((correct / answers.length) * 100) : null
      };
    })
    .filter(entry => entry.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy);

  if (ranked.length) {
    const entry = ranked[0];
    return {
      kind: 'consolidate',
      subjectId: entry.subject.id,
      subjectName: subjectLabel(entry.subject.id, courseId),
      topic: '',
      title: `Consolida ${subjectLabel(entry.subject.id, courseId)}`,
      reason: `${entry.accuracy} % de acierto en ${entry.accuracy === null ? 0 : entry.total} ejercicios. Una sesión corta mantiene el ritmo.`,
      minutes: 12
    };
  }
  const first = subjects[0];
  return {
    kind: 'start',
    subjectId: first?.id || '',
    subjectName: first ? subjectLabel(first.id, courseId) : '',
    topic: '',
    title: 'Empieza con una práctica corta',
    reason: 'Aún no hay datos suficientes. Con 10 minutos podremos construir tu primer plan.',
    minutes: 10
  };
}

export function buildIntelligence({ state, courseId, today = todayISO() }) {
  const settings = state.settings || {};
  const dailyMinutes = clamp(Number(settings.dailyMinutes) || 20, 10, 90);
  const subjects = subjectsForCourse(courseId);
  const weak = buildWeakTopics(state, courseId, today);
  const answers = state.answers || [];
  const correct = answers.filter(answer => answer.correct).length;
  const dueCards = Object.values(state.cards || {}).filter(card => isDue(card, today)).length;
  const graph = buildGraph(state, courseId);
  const plan = buildPlan({ state, courseId, today, dailyMinutes, subjects, weak });
  const xp = buildXp(state, today, dailyMinutes);
  const errorPatterns = buildErrorPatterns(state);
  const recommendation = recommendationFrom(weak, subjects, state, courseId);

  return {
    courseId,
    today,
    dailyMinutes,
    overall: {
      answers: answers.length,
      correct,
      accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0,
      streak: state.streak?.days || 0,
      minutes: state.study?.totalMinutes || 0,
      attempts: state.attempts?.length || 0,
      dueCards
    },
    weak,
    recommendation,
    plan,
    todayPlan: plan[0] || null,
    xp,
    errorPatterns,
    graph,
    completedToday: (plan[0]?.tasks || []).filter(task => task.done).length,
    totalToday: (plan[0]?.tasks || []).length
  };
}

export function smartExamSubject(state, courseId, subjectIds = []) {
  const candidates = subjectIds.length
    ? subjectIds
    : subjectsForCourse(courseId).filter(subject => isBachillerato(courseId)).map(subject => subject.id);
  if (!candidates.length) return '';
  const ranked = candidates
    .map(subjectId => {
      const stats = (state.answers || []).filter(answer => answer.subjectId === subjectId);
      const correct = stats.filter(answer => answer.correct).length;
      const weak = Object.values(state.topicStats || {}).some(entry => entry.subjectId === subjectId && entry.seen && entry.correct / entry.seen < 0.7);
      return {
        subjectId,
        total: stats.length,
        accuracy: stats.length ? Math.round((correct / stats.length) * 100) : null,
        weak
      };
    })
    .sort((a, b) => {
      if (a.weak !== b.weak) return a.weak ? -1 : 1;
      if (a.accuracy == null && b.accuracy == null) return 0;
      if (a.accuracy == null) return 1;
      if (b.accuracy == null) return -1;
      return a.accuracy - b.accuracy;
    });
  return ranked[0]?.subjectId || candidates[0];
}
