/* Estado del estudiante y persistencia local.
   Todo el progreso vive en el navegador (localStorage). No se envía a ningún servidor. */
import { daysBetween, todayISO, uid } from './utils.js';

export const STORAGE_KEY = 'grandande.v2';
const OWNER_KEY = 'grandande.v2.owner';
const LAST_SCOPE_KEY = 'grandande.scope';
const VERSION = 2;

export function defaultState() {
  return {
    version: VERSION,
    settings: {
      theme: 'auto',
      courseId: 'eso4',
      accent: 'cobalt',
      goal: 'mejorar',
      dailyMinutes: 20,
      onboarded: false,
      notificationsRead: [],
      widgets: {
        plan: true,
        stats: true,
        continue: true,
        weak: true,
        subjects: true,
        exam: true,
        focus: true
      }
    },
    answers: [],
    attempts: [],
    topicStats: {},
    streak: { last: null, days: 0, best: 0 },
    study: { totalMinutes: 0, sessions: [] },
    cards: {},
    customCards: [],
    reviews: 0,
    achievements: [],
    chat: { history: [] },
    feedback: [],
    plan: { done: [] },
    lastActivity: { subjectId: null, topic: null }
  };
}

export function nextStreak(current, today) {
  const streak = {
    last: current?.last ?? null,
    days: current?.days ?? 0,
    best: current?.best ?? 0
  };
  if (streak.last === today) return streak;
  streak.days = streak.last && daysBetween(streak.last, today) === 1 ? streak.days + 1 : 1;
  streak.last = today;
  streak.best = Math.max(streak.best, streak.days);
  return streak;
}

const ACHIEVEMENTS = [
  { id: 'first-step', icon: '👣', title: 'Primer paso', desc: 'Responde tu primer ejercicio.', check: s => s.answers.length >= 1 },
  { id: 'ten-answers', icon: '🔟', title: 'Constancia', desc: 'Responde 10 ejercicios.', check: s => s.answers.length >= 10 },
  { id: 'fifty-answers', icon: '💪', title: 'Buen ritmo', desc: 'Responde 50 ejercicios.', check: s => s.answers.length >= 50 },
  {
    id: 'sharp', icon: '🎯', title: 'Puntería', desc: '80 % de acierto con 10 respuestas o más.',
    check: s => {
      const total = s.answers.length;
      const correct = s.answers.filter(a => a.correct).length;
      return total >= 10 && correct / total >= 0.8;
    }
  },
  { id: 'streak-3', icon: '🔥', title: 'Tres días', desc: 'Mantén una racha de 3 días.', check: s => s.streak.days >= 3 },
  { id: 'streak-7', icon: '⚡', title: 'Semana completa', desc: 'Mantén una racha de 7 días.', check: s => s.streak.days >= 7 },
  { id: 'first-exam', icon: '📝', title: 'Primer simulacro', desc: 'Completa un simulacro.', check: s => s.attempts.length >= 1 },
  { id: 'exam-80', icon: '🏆', title: 'Nivel EBAU', desc: 'Consigue 80 % o más en un simulacro.', check: s => s.attempts.some(a => a.accuracy >= 80) },
  { id: 'cards-20', icon: '🃏', title: 'Memoria', desc: 'Repasa 20 tarjetas.', check: s => s.reviews >= 20 },
  { id: 'focus-60', icon: '⏱️', title: 'Concentración', desc: 'Acumula 60 minutos de estudio.', check: s => s.study.totalMinutes >= 60 }
];

export function achievementList() {
  return ACHIEVEMENTS.map(({ check, ...rest }) => rest);
}

export function evaluateAchievements(state) {
  const unlocked = new Set(state.achievements || []);
  const newly = [];
  for (const achievement of ACHIEVEMENTS) {
    if (!unlocked.has(achievement.id) && achievement.check(state)) {
      unlocked.add(achievement.id);
      newly.push(achievement.id);
    }
  }
  return newly;
}

function migrate(parsed) {
  const base = defaultState();
  const state = {
    ...base,
    ...parsed,
    settings: {
      ...base.settings,
      ...(parsed.settings || {}),
      widgets: { ...base.settings.widgets, ...(parsed.settings?.widgets || {}) }
    },
    streak: { ...base.streak, ...(parsed.streak || {}) },
    study: { ...base.study, ...(parsed.study || {}) },
    chat: { ...base.chat, ...(parsed.chat || {}) },
    plan: { ...base.plan, ...(parsed.plan || {}) },
    lastActivity: { ...base.lastActivity, ...(parsed.lastActivity || {}) }
  };
  state.version = VERSION;
  return state;
}

function memoryStorage() {
  const map = new Map();
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key)
  };
}

export function createStore(storage) {
  const backing = storage || (typeof localStorage !== 'undefined' ? localStorage : memoryStorage());
  let storageKey = STORAGE_KEY;
  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = backing.getItem(storageKey);
      if (!raw) return defaultState();
      return migrate(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  function persist() {
    try {
      backing.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn('Grandande: no se pudo guardar el progreso.', error);
    }
  }

  function emit() {
    for (const listener of listeners) listener(state);
  }

  function commit() {
    persist();
    emit();
  }

  function checkAchievements() {
    const newly = evaluateAchievements(state);
    if (newly.length) state.achievements.push(...newly);
    return newly;
  }

  const api = {
    getState: () => state,

    getScopeKey: () => storageKey,

    setScope(userId) {
      const nextKey = userId ? `${STORAGE_KEY}.u.${userId}` : STORAGE_KEY;
      if (nextKey === storageKey) return;
      if (userId && !backing.getItem(nextKey)) {
        const owner = backing.getItem(OWNER_KEY);
        const legacy = backing.getItem(STORAGE_KEY);
        if (legacy && !owner) {
          backing.setItem(nextKey, legacy);
          backing.setItem(OWNER_KEY, userId);
          backing.removeItem(STORAGE_KEY);
        }
      }
      storageKey = nextKey;
      try { backing.setItem(LAST_SCOPE_KEY, storageKey); } catch { /* almacenamiento no disponible */ }
      state = load();
      emit();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    setCourse(courseId) {
      state.settings.courseId = courseId;
      commit();
    },

    setTheme(theme) {
      state.settings.theme = theme;
      commit();
    },

    updateSettings(patch = {}) {
      state.settings = {
        ...state.settings,
        ...patch,
        widgets: { ...state.settings.widgets, ...(patch.widgets || {}) }
      };
      commit();
    },

    setAccent(accent) {
      state.settings.accent = accent || 'cobalt';
      commit();
    },

    completeOnboarding({ courseId, goal, dailyMinutes, accent } = {}) {
      state.settings.onboarded = true;
      if (courseId) state.settings.courseId = courseId;
      if (goal) state.settings.goal = goal;
      if (dailyMinutes) state.settings.dailyMinutes = Number(dailyMinutes);
      if (accent) state.settings.accent = accent;
      commit();
    },

    completePlanTask(id) {
      if (!id) return false;
      if (!state.plan) state.plan = { done: [] };
      if (!Array.isArray(state.plan.done)) state.plan.done = [];
      if (state.plan.done.includes(id)) return false;
      state.plan.done.push(id);
      if (state.plan.done.length > 500) state.plan.done.splice(0, state.plan.done.length - 500);
      commit();
      return true;
    },

    markNotificationsRead(ids = []) {
      const current = new Set(state.settings.notificationsRead || []);
      let added = 0;
      for (const id of ids) {
        if (!id || current.has(id)) continue;
        current.add(id);
        added += 1;
      }
      if (!added) return 0;
      state.settings.notificationsRead = [...current].slice(-300);
      commit();
      return added;
    },

    recordAnswer({ exerciseId, subjectId, topic, correct, mode = 'practica' }) {
      state.answers.push({
        id: uid('ans'),
        ts: new Date().toISOString(),
        exerciseId,
        subjectId,
        topic: topic || 'General',
        correct: Boolean(correct),
        mode
      });
      if (state.answers.length > 2000) state.answers.splice(0, state.answers.length - 2000);

      const key = `${subjectId}::${topic || 'General'}`;
      const entry = state.topicStats[key] || (state.topicStats[key] = { subjectId, topic: topic || 'General', seen: 0, correct: 0 });
      entry.seen += 1;
      if (correct) entry.correct += 1;

      state.streak = nextStreak(state.streak, todayISO());
      if (subjectId) {
        state.lastActivity = { subjectId, topic: topic || state.lastActivity.topic };
      }
      const newly = checkAchievements();
      commit();
      return newly;
    },

    recordAttempt({ subjectId, courseId, total, graded, correct, accuracy, byTopic, durationMs }) {
      const attempt = {
        id: uid('exam'),
        ts: new Date().toISOString(),
        subjectId,
        courseId,
        total,
        graded,
        correct,
        accuracy,
        byTopic: byTopic || {},
        durationMs: durationMs || 0
      };
      state.attempts.unshift(attempt);
      if (state.attempts.length > 100) state.attempts.length = 100;
      state.streak = nextStreak(state.streak, todayISO());
      const newly = checkAchievements();
      commit();
      return { attempt, newly };
    },

    updateAttempt(id, patch) {
      const attempt = state.attempts.find(item => item.id === id);
      if (!attempt) return;
      Object.assign(attempt, patch);
      commit();
    },

    addStudyMinutes(minutes) {
      const amount = Math.max(0, Math.round(minutes));
      if (!amount) return [];
      state.study.totalMinutes += amount;
      state.study.sessions.unshift({ ts: new Date().toISOString(), minutes: amount });
      if (state.study.sessions.length > 300) state.study.sessions.length = 300;
      state.streak = nextStreak(state.streak, todayISO());
      const newly = checkAchievements();
      commit();
      return newly;
    },

    setLastActivity(subjectId, topic) {
      state.lastActivity = { subjectId: subjectId || null, topic: topic || null };
      persist();
    },

    getCard(cardId) {
      return state.cards[cardId] || null;
    },

    saveCard(card) {
      state.cards[card.id] = card;
      state.reviews += 1;
      const newly = checkAchievements();
      commit();
      return newly;
    },

    addCustomCards(cards) {
      const existing = new Set(state.customCards.map(card => card.id));
      let added = 0;
      for (const card of cards) {
        if (!card || !card.front || !card.back || existing.has(card.id)) continue;
        state.customCards.push(card);
        existing.add(card.id);
        added += 1;
      }
      if (added) {
        if (state.customCards.length > 500) state.customCards.splice(0, state.customCards.length - 500);
        commit();
      }
      return added;
    },

    saveChat(history) {
      state.chat.history = history.slice(-40);
      persist();
    },

    recordFeedback({ messageId, rating, courseId, subjectId, mode = 'tutor' }) {
      const value = Number(rating);
      if (![1, -1, 0].includes(value)) return null;
      const entry = {
        id: uid('fb'),
        ts: new Date().toISOString(),
        messageId: messageId || null,
        rating: value,
        courseId: courseId || null,
        subjectId: subjectId || null,
        mode
      };
      state.feedback.unshift(entry);
      if (state.feedback.length > 500) state.feedback.length = 500;
      commit();
      return entry;
    },

    getFeedbackFor(messageId) {
      if (!messageId) return null;
      return state.feedback.find(entry => entry.messageId === messageId) || null;
    },

    feedbackStats() {
      const total = state.feedback.length;
      const positive = state.feedback.filter(entry => entry.rating > 0).length;
      const negative = state.feedback.filter(entry => entry.rating < 0).length;
      return { total, positive, negative };
    },

    overallStats() {
      const total = state.answers.length;
      const correct = state.answers.filter(a => a.correct).length;
      return {
        answers: total,
        correct,
        accuracy: total ? Math.round((correct / total) * 100) : 0,
        streak: state.streak.days,
        bestStreak: state.streak.best,
        minutes: state.study.totalMinutes,
        attempts: state.attempts.length,
        reviews: state.reviews
      };
    },

    subjectStats(subjectId) {
      const answers = state.answers.filter(a => a.subjectId === subjectId);
      const correct = answers.filter(a => a.correct).length;
      return {
        total: answers.length,
        correct,
        accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0
      };
    },

    weakTopics(limit = 5) {
      return Object.values(state.topicStats)
        .filter(entry => entry.seen >= 3)
        .map(entry => ({ ...entry, accuracy: Math.round((entry.correct / entry.seen) * 100) }))
        .filter(entry => entry.accuracy < 70)
        .sort((a, b) => a.accuracy - b.accuracy || b.seen - a.seen)
        .slice(0, limit);
    },

    masteredTopics(subjectId) {
      return Object.values(state.topicStats)
        .filter(entry => entry.subjectId === subjectId && entry.seen >= 3 && entry.correct / entry.seen >= 0.8);
    },

    hydrate(remote) {
      if (!remote || typeof remote !== 'object') return;
      const localChat = state.chat;
      const localFeedback = state.feedback;
      state = migrate({
        ...state,
        ...remote,
        chat: localChat,
        feedback: localFeedback
      });
      commit();
    },

    resetProgress() {
      const settings = state.settings;
      const chat = state.chat;
      state = defaultState();
      state.settings = settings;
      state.chat = chat;
      commit();
    },

    exportData() {
      return JSON.stringify(state, null, 2);
    }
  };

  return api;
}
