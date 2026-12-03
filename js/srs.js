/* Repaso espaciado tipo SM-2 simplificado.
   Calificaciones: 0 = otra vez, 1 = difícil, 2 = bien, 3 = fácil. */
import { addDays, clamp, todayISO } from './utils.js';

export function newCard(id, today = todayISO()) {
  return { id, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today, last: null };
}

export function reviewCard(card, grade, today = todayISO()) {
  const next = {
    id: card.id,
    ease: card.ease ?? 2.5,
    interval: card.interval ?? 0,
    reps: card.reps ?? 0,
    lapses: card.lapses ?? 0,
    due: card.due || today,
    last: card.last ?? null
  };

  if (grade <= 0) {
    next.reps = 0;
    next.interval = 0;
    next.lapses += 1;
    next.ease = clamp(next.ease - 0.2, 1.3, 2.8);
    next.due = today;
  } else {
    next.reps += 1;
    if (next.reps === 1) {
      next.interval = grade === 1 ? 1 : grade === 3 ? 4 : 2;
    } else if (next.reps === 2) {
      next.interval = grade === 1 ? 3 : grade === 3 ? 9 : 6;
    } else {
      const factor = grade === 1 ? 0.8 : grade === 3 ? 1.35 : 1;
      next.interval = Math.max(1, Math.round(next.interval * next.ease * factor));
    }
    next.ease = clamp(next.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0), 1.3, 2.8);
    next.due = addDays(today, next.interval);
  }

  next.last = today;
  return next;
}

export function isDue(card, today = todayISO()) {
  if (!card || !card.due) return true;
  return card.due <= today;
}
