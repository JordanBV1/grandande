/* Tarjetas de repaso espaciado (SM-2 simplificado) con generación asistida por IA. */
import { courseLabel, getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { DEFAULT_CARDS } from '../data/flashcards.js';
import { errorMessage, generateFlashcards } from '../services/tutor.js';
import { isDue, newCard, reviewCard as applyReview } from '../srs.js';
import { emptyState, pageHead, progressBar, toast } from '../ui.js';
import { flipIn } from '../motion.js';
import { append, clear, el, sample, todayISO } from '../utils.js';

const GRADE_BUTTONS = [
  { grade: 0, label: 'Otra vez', hint: 'No la sabía', className: 'grade-again' },
  { grade: 1, label: 'Difícil', hint: 'Con esfuerzo', className: '' },
  { grade: 2, label: 'Bien', hint: 'La sabía', className: '' },
  { grade: 3, label: 'Fácil', hint: 'Al instante', className: 'grade-easy' }
];

export function render(root, ctx) {
  const courseId = ctx.courseId();
  const subjects = subjectsForCourse(courseId);
  let subjectId = ctx.route.params.subject || subjects[0]?.id || '';
  if (!subjects.some(subject => subject.id === subjectId)) subjectId = subjects[0]?.id || '';

  const content = el('div', { class: 'stack' });
  const topicInput = el('input', {
    class: 'input', type: 'text', placeholder: 'Tema concreto (opcional)',
    'aria-label': 'Tema para generar tarjetas', maxlength: 120
  });
  let controller = null;
  let queue = null;
  let queueIndex = 0;
  let revealed = false;
  let reviewed = 0;
  let again = 0;
  let activeSubject = subjectId;

  clear(root).appendChild(el('div', { class: 'stack' },
    pageHead('Tarjetas', 'Repaso espaciado: las tarjetas vuelven justo cuando estás a punto de olvidarlas.'),
    content
  ));

  renderSetup();

  function cardsFor(id) {
    const defaults = DEFAULT_CARDS.filter(card => card.subject === id);
    const custom = ctx.store.getState().customCards.filter(card => card.subjectId === id);
    return [...defaults, ...custom];
  }

  function cardState(card) {
    return ctx.store.getCard(card.id) || newCard(card.id, todayISO());
  }

  function dueCards(id) {
    return cardsFor(id).filter(card => isDue(cardState(card)));
  }

  function renderSetup() {
    queue = null;
    clear(content);
    const cards = cardsFor(subjectId);
    const due = dueCards(subjectId);
    const learned = cards.filter(card => (cardState(card).reps || 0) >= 3).length;

    append(content,
      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Elige un mazo'),
            el('p', null, `${courseLabel(courseId)} · ${subjects.length} asignaturas`)
          )
        ),
        el('div', { class: 'chips', role: 'group', 'aria-label': 'Asignatura' },
          ...subjects.map(subject => el('button', {
            type: 'button', class: 'chip', 'aria-pressed': String(subject.id === subjectId),
            onclick: () => { subjectId = subject.id; renderSetup(); }
          }, `${subject.icon} ${subjectLabel(subject.id, courseId)}`))
        ),
        el('div', { class: 'deck-stats' },
          el('span', { class: 'badge' }, `${cards.length} tarjetas`),
          el('span', { class: 'badge badge-warn' }, `${due.length} pendientes`),
          el('span', { class: 'badge badge-ok' }, `${learned} dominadas`)
        ),
        el('div', { class: 'row mt-4' },
          el('button', {
            class: 'btn btn-primary', type: 'button',
            disabled: cards.length === 0,
            onclick: () => startReview(subjectId, false)
          }, due.length ? `Repasar ${due.length} ${due.length === 1 ? 'tarjeta' : 'tarjetas'}` : 'Repasar todas'),
          cards.length && due.length < cards.length
            ? el('button', { class: 'btn', type: 'button', onclick: () => startReview(subjectId, true) }, 'Repasar todas igualmente')
            : null
        ),
        cards.length === 0
          ? emptyState({
            icon: '🃏',
            title: 'Este mazo está vacío',
            text: 'Genera tarjetas con el tutor o cambia de asignatura.',
            action: null
          })
          : null
      ),
      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Crear tarjetas con IA'),
            el('p', null, 'Genera 6 tarjetas de repaso sobre un tema de la asignatura elegida.')
          )
        ),
        el('div', { class: 'answer-row' },
          topicInput,
          el('button', {
            class: 'btn btn-primary', type: 'button',
            onclick: generateWithAI
          }, 'Generar')
        ),
        el('p', { class: 'small muted mt-2' },
          'Las tarjetas generadas son material de práctica y pueden contener errores. Revísalas antes de estudiarlas.'
        )
      )
    );
  }

  async function generateWithAI() {
    const subject = getSubject(subjectId);
    const button = content.querySelector('.answer-row .btn');
    if (button?.disabled) return;
    if (button) { button.disabled = true; button.textContent = 'Generando…'; }
    controller = new AbortController();
    const result = await generateFlashcards({
      subjectName: subject ? subjectLabel(subject.id, courseId) : 'General',
      topic: topicInput.value.trim(),
      courseLabel: courseLabel(courseId),
      signal: controller.signal
    });
    controller = null;
    if (button) { button.disabled = false; button.textContent = 'Generar'; }
    if (!result.ok) {
      toast(errorMessage(result.error), 'bad');
      return;
    }
    const added = ctx.store.addCustomCards(result.cards.map(card => ({
      ...card,
      subjectId,
      topic: topicInput.value.trim() || subjectLabel(subjectId, courseId)
    })));
    toast(`${added} tarjetas añadidas a ${subjectLabel(subjectId, courseId)}.`, 'ok');
    topicInput.value = '';
    renderSetup();
  }

  function startReview(id, includeAll) {
    activeSubject = id;
    const cards = includeAll ? cardsFor(id) : dueCards(id);
    if (!cards.length) {
      toast('No hay tarjetas pendientes en este mazo.', 'ok');
      return;
    }
    queue = sample(cards, cards.length);
    queueIndex = 0;
    reviewed = 0;
    again = 0;
    revealed = false;
    renderReview();
  }

  function renderReview() {
    if (!queue || queueIndex >= queue.length) { renderDone(); return; }
    clear(content);
    const card = queue[queueIndex];
    const cardNode = el('div', { class: 'flash-card' },
      el('div', null,
        el('div', { class: 'flash-front' }, card.front),
        revealed ? el('div', null,
          el('div', { class: 'flash-divider' }),
          el('div', { class: 'flash-back' }, card.back)
        ) : null
      )
    );

    const actions = el('div', { class: 'row mt-4', style: { justifyContent: 'center' } });
    if (!revealed) {
      actions.appendChild(el('button', {
        class: 'btn btn-primary', type: 'button',
        onclick: () => { revealed = true; renderReview(); }
      }, 'Mostrar respuesta'));
    } else {
      actions.appendChild(el('div', { class: 'grade-row' },
        ...GRADE_BUTTONS.map(option => el('button', {
          class: `btn ${option.className}`,
          type: 'button',
          onclick: () => grade(option.grade)
        },
          el('span', null, option.label),
          el('small', null, option.hint)
        ))
      ));
    }

    append(content,
      el('div', { class: 'row-between' },
        el('span', { class: 'badge' }, subjectLabel(activeSubject, courseId)),
        el('span', { class: 'small muted' }, `Tarjeta ${queueIndex + 1} de ${queue.length}`)
      ),
      progressBar((queueIndex / queue.length) * 100, 'Progreso del repaso'),
      el('div', { class: 'flash-stage mt-4' }, cardNode),
      actions
    );
    flipIn(cardNode);
  }

  function grade(value) {
    const card = queue[queueIndex];
    const state = cardState(card);
    const next = applyReview(state, value, todayISO());
    const newly = ctx.store.saveCard(next);
    if (newly.length) toast('¡Nuevo logro desbloqueado!', 'ok');
    reviewed += 1;
    if (value === 0) again += 1;
    queueIndex += 1;
    revealed = false;
    renderReview();
  }

  function renderDone() {
    clear(content);
    append(content,
      el('section', { class: 'card' },
        el('div', { class: 'result-hero' },
          el('div', { class: 'score-big' }, String(reviewed)),
          el('div', { class: 'score-sub' }, reviewed === 1 ? 'tarjeta repasada' : 'tarjetas repasadas'),
          el('p', { class: 'muted small mt-2' },
            again ? `${again} necesitan otro repaso pronto. El sistema las programará automáticamente.` : 'Buen repaso: has consolidado las tarjetas de hoy.'
          )
        ),
        el('div', { class: 'row mt-5', style: { justifyContent: 'center' } },
          el('button', { class: 'btn btn-primary', type: 'button', onclick: renderSetup }, 'Volver a los mazos'),
          el('button', { class: 'btn', type: 'button', onclick: () => ctx.navigate('progreso') }, 'Ver progreso')
        )
      )
    );
    flipIn(content.querySelector('.card'));
    queue = null;
  }

  return () => {
    if (controller) controller.abort();
  };
}
