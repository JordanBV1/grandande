/* Práctica guiada: motor de ejercicios con corrección y retroalimentación. */
import { courseLabel, getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { exercisesFor } from '../data/exercises.js';
import { gradeAnswer, summarizeResults } from '../services/grading.js';
import { errorMessage, gradeOpenAnswer } from '../services/tutor.js';
import { emptyState, pageHead, progressBar, toast } from '../ui.js';
import { animate, popIn } from '../motion.js';
import { append, clear, el, sample, shuffle } from '../utils.js';

const TYPE_LABEL = {
  mc: 'Opción múltiple',
  tf: 'Verdadero o falso',
  short: 'Respuesta corta',
  fill: 'Completar',
  match: 'Relacionar',
  open: 'Desarrollo'
};

const DIFFICULTY_LABEL = { 1: 'Básico', 2: 'Medio', 3: 'Avanzado' };

export function render(root, ctx) {
  const courseId = ctx.courseId();
  const subjects = subjectsForCourse(courseId);
  let subjectId = ctx.route.params.subject || subjects[0]?.id || '';
  if (!subjects.some(subject => subject.id === subjectId)) subjectId = subjects[0]?.id || '';
  let topicFilter = ctx.route.params.topic || '';
  let session = null;
  let controller = null;

  const content = el('div', { class: 'stack' });
  clear(root).appendChild(el('div', { class: 'stack' },
    pageHead('Practicar', `Ejercicios de ${courseLabel(courseId)} con corrección y explicación. Elige asignatura y empieza.`),
    content
  ));

  renderSetup();

  function renderSetup() {
    session = null;
    clear(content);
    const subject = getSubject(subjectId);
    const allPool = exercisesFor(subjectId, courseId);
    const pool = topicFilter ? allPool.filter(item => item.topic === topicFilter) : allPool;
    const topics = [...new Set(allPool.map(item => item.topic))];
    const maxCount = pool.length;
    const defaultCount = Math.min(10, maxCount);
    const countValues = [...new Set([...[5, 10, 15, 20].filter(n => n < maxCount), maxCount])]
      .filter(n => n > 0)
      .sort((a, b) => a - b);

    const countSelect = el('select', { 'aria-label': 'Número de ejercicios' },
      ...countValues.map(n => el('option', {
        value: String(n),
        selected: n === defaultCount
      }, n === maxCount ? `Todos (${n})` : `${n} ejercicios`))
    );
    const difficultySelect = el('select', { 'aria-label': 'Dificultad' },
      el('option', { value: '0' }, 'Todas las dificultades'),
      el('option', { value: '1' }, 'Básico'),
      el('option', { value: '2' }, 'Medio'),
      el('option', { value: '3' }, 'Avanzado')
    );

    const startBtn = el('button', {
      class: 'btn btn-primary', type: 'button',
      disabled: maxCount === 0,
      onclick: () => start(subjectId, Number(countSelect.value), Number(difficultySelect.value), topicFilter)
    }, maxCount === 0 ? 'Sin ejercicios' : 'Empezar a practicar');

    append(content,
      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Configura tu sesión'),
            el('p', null, subject ? subjectLabel(subject.id, courseId) : 'Sin asignaturas')
          )
        ),
        el('div', { class: 'chips', role: 'group', 'aria-label': 'Asignatura' },
          ...subjects.map(item => el('button', {
            type: 'button', class: 'chip', 'aria-pressed': String(item.id === subjectId),
            'data-subject': item.id,
            onclick: () => { subjectId = item.id; topicFilter = ''; renderSetup(); }
          }, subjectLabel(item.id, courseId)))
        ),
        el('div', { class: 'row mt-4' },
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Cantidad'), countSelect),
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Dificultad'), difficultySelect)
        ),
        topics.length ? el('div', { class: 'row mt-2' },
          el('label', { class: 'row small' },
            el('span', { class: 'muted' }, 'Tema'),
            el('select', {
              'aria-label': 'Tema',
              onchange: event => { topicFilter = event.target.value; renderSetup(); }
            },
              el('option', { value: '' }, 'Todos los temas'),
              ...topics.map(topic => el('option', { value: topic, selected: topic === topicFilter }, topic))
            )
          )
        ) : null,
        topicFilter ? el('p', { class: 'small muted mt-2' }, `Filtrando por tema: ${topicFilter}`) : null,
        el('div', { class: 'row mt-4' }, startBtn, el('span', { class: 'small muted' },
          maxCount === 0
            ? 'No hay ejercicios con este filtro'
            : `${maxCount} ${maxCount === 1 ? 'ejercicio disponible' : 'ejercicios disponibles'}${topicFilter ? ' en este tema' : ''}`))
      ),
      pool.length === 0 ? emptyState({
        icon: '🧩',
        title: 'Todavía no hay ejercicios de esta asignatura',
        text: 'Puedes pedirle al tutor que genere práctica personalizada mientras ampliamos el banco.',
        action: el('button', { class: 'btn', type: 'button', onclick: () => ctx.navigate('tutor', { subject: subjectId }) }, 'Pedir práctica al tutor')
      }) : null
    );
  }

  function start(id, count, difficulty, topic) {
    let pool = exercisesFor(id, courseId);
    if (difficulty) pool = pool.filter(item => item.difficulty === difficulty);
    if (topic) pool = pool.filter(item => item.topic === topic);
    if (!pool.length) {
      toast('No hay ejercicios con esos filtros. Prueba otras opciones.', 'bad');
      return;
    }
    const items = sample(pool, Math.min(count, pool.length));
    session = {
      subjectId: id,
      courseId,
      items,
      index: 0,
      results: [],
      startedAt: Date.now()
    };
    renderQuestion();
  }

  function renderQuestion() {
    if (!session) return;
    if (session.index >= session.items.length) { renderSummary(); return; }
    const item = session.items[session.index];
    const subject = getSubject(session.subjectId);
    let answered = false;

    clear(content);

    const scoreSoFar = session.results.filter(result => result.correct).length;
    const answerArea = el('div', { class: 'mt-4' });
    const feedbackArea = el('div', { class: 'feedback-slot' });
    const nextArea = el('div', { class: 'next-slot mt-4' });
    const scoreText = count => `${count} ${count === 1 ? 'correcta' : 'correctas'}`;
    const scoreLabel = el('span', null, `Pregunta ${session.index + 1} de ${session.items.length} · ${scoreText(scoreSoFar)}`);

    content.append(
      el('section', { class: 'card question-card' },
        el('div', { class: 'q-meta' },
          el('div', { class: 'row' },
            el('span', { class: 'badge' }, subject ? subjectLabel(subject.id, courseId) : ''),
            el('span', { class: 'badge' }, item.topic),
            el('span', { class: 'badge badge-warn' }, DIFFICULTY_LABEL[item.difficulty] || 'Medio')
          ),
          scoreLabel
        ),
        progressBar((session.index / session.items.length) * 100, 'Progreso de la sesión'),
        el('div', { class: 'mt-4' },
          el('span', { class: 'badge' }, TYPE_LABEL[item.type] || item.type),
          item.competency ? el('span', { class: 'badge', style: { marginLeft: '6px' } }, item.competency) : null
        ),
        el('p', { class: 'q-prompt mt-2' }, item.prompt),
        answerArea,
        feedbackArea,
        nextArea
      )
    );

    animate(content.querySelector('.question-card'), {
      opacity: [0, 1],
      transform: ['translateY(12px)', 'translateY(0)']
    }, { duration: 0.32, easing: [0.22, 1, 0.36, 1] });

    const finish = (correct, detail = null, isOpen = false) => {
      if (answered) return;
      answered = true;
      session.results.push({
        exerciseId: item.id,
        topic: item.topic,
        correct,
        userAnswer: null
      });
      const newly = ctx.store.recordAnswer({
        exerciseId: item.id,
        subjectId: session.subjectId,
        topic: item.topic,
        correct,
        mode: 'practica'
      });
      announceAchievements(newly, ctx);
      scoreLabel.textContent = `Pregunta ${session.index + 1} de ${session.items.length} · ${scoreText(session.results.filter(result => result.correct).length)}`;
      showFeedback(item, correct, feedbackArea, nextArea, { open: isOpen, detail });
    };

    buildAnswerArea(item, answerArea, finish);
  }

  function buildAnswerArea(item, area, finish) {
    if (item.type === 'mc') {
      area.appendChild(el('div', { class: 'options', role: 'group', 'aria-label': 'Opciones de respuesta' },
        ...item.options.map((option, index) => el('button', {
          class: 'option', type: 'button',
          onclick: event => {
            const buttons = area.querySelectorAll('.option');
            buttons.forEach((button, position) => {
              button.disabled = true;
              if (position === item.answer) button.classList.add('correct');
              if (position === index && index !== item.answer) button.classList.add('wrong');
            });
            event.currentTarget.blur();
            finish(index === item.answer);
          }
        },
          el('span', { class: 'key', 'aria-hidden': 'true' }, String.fromCharCode(65 + index)),
          el('span', null, option)
        ))
      ));
      return;
    }

    if (item.type === 'tf') {
      area.appendChild(el('div', { class: 'options' },
        el('button', { class: 'option', type: 'button', onclick: () => finish(true === item.answer) },
          el('span', { class: 'key', 'aria-hidden': 'true' }, 'V'), el('span', null, 'Verdadero')),
        el('button', { class: 'option', type: 'button', onclick: () => finish(false === item.answer) },
          el('span', { class: 'key', 'aria-hidden': 'true' }, 'F'), el('span', null, 'Falso'))
      ));
      return;
    }

    if (item.type === 'short' || item.type === 'fill') {
      const input = el('input', {
        class: 'input', type: 'text', autocomplete: 'off',
        placeholder: 'Escribe tu respuesta',
        'aria-label': 'Tu respuesta'
      });
      const button = el('button', { class: 'btn btn-primary', type: 'button' }, 'Comprobar');
      button.addEventListener('click', () => {
        if (!input.value.trim()) { input.focus(); return; }
        const correct = gradeAnswer(item, input.value);
        input.disabled = true;
        button.disabled = true;
        finish(Boolean(correct));
      });
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); button.click(); }
      });
      area.appendChild(el('div', { class: 'answer-row' }, input, button));
      setTimeout(() => input.focus(), 0);
      return;
    }

    if (item.type === 'match') {
      const values = shuffle(item.pairs.map(pair => pair[1]));
      const selects = item.pairs.map((pair, index) => {
        const select = el('select', { 'aria-label': `Correspondencia para ${pair[0]}` },
          el('option', { value: '' }, 'Elige…'),
          ...values.map(value => el('option', { value }, value))
        );
        return { select, left: pair[0], index };
      });
      area.appendChild(el('div', { class: 'stack-sm' },
        ...selects.map(row => el('div', { class: 'match-row' },
          el('span', { class: 'left' }, `${row.index + 1}. ${row.left}`),
          row.select
        ))
      ));
      const button = el('button', { class: 'btn btn-primary mt-4', type: 'button' }, 'Comprobar');
      button.addEventListener('click', () => {
        const response = selects.map(row => row.select.value);
        if (response.some(value => !value)) { toast('Completa todas las correspondencias.', 'bad'); return; }
        const correct = gradeAnswer(item, response);
        selects.forEach(row => { row.select.disabled = true; });
        button.disabled = true;
        finish(Boolean(correct));
      });
      area.appendChild(button);
      return;
    }

    if (item.type === 'open') {
      const textarea = el('textarea', {
        class: 'input', rows: 6, maxlength: 4000,
        placeholder: 'Escribe tu respuesta aquí…',
        'aria-label': 'Tu respuesta desarrollada'
      });
      textarea.style.width = '100%';
      textarea.style.resize = 'vertical';
      const rubric = el('ul', { class: 'small muted', style: { paddingLeft: '1.2rem', marginTop: '.75rem' } },
        ...(item.rubric || []).map(point => el('li', null, point))
      );
      const actions = el('div', { class: 'row mt-4' });
      const aiBtn = el('button', { class: 'btn btn-primary', type: 'button' }, 'Corregir con IA');
      const selfOk = el('button', { class: 'btn', type: 'button' }, 'La he hecho bien');
      const selfBad = el('button', { class: 'btn', type: 'button' }, 'Necesito repasar');

      let done = false;
      const lock = () => {
        done = true;
        textarea.disabled = true;
        aiBtn.disabled = true;
        selfOk.disabled = true;
        selfBad.disabled = true;
      };
      const submitOpen = (correct, detail) => {
        if (done) return;
        lock();
        finish(correct, detail, true);
      };

      aiBtn.addEventListener('click', async () => {
        if (done) return;
        const answer = textarea.value.trim();
        if (answer.length < 20) { toast('Escribe al menos unas líneas para poder corregir.', 'bad'); return; }
        aiBtn.disabled = true;
        aiBtn.textContent = 'Corrigiendo…';
        const subject = getSubject(session.subjectId);
        controller = new AbortController();
        const result = await gradeOpenAnswer({
          prompt: item.prompt,
          rubric: item.rubric,
          answer,
          courseLabel: courseLabel(courseId),
          subjectName: subject ? subjectLabel(subject.id, courseId) : '',
          signal: controller.signal
        });
        aiBtn.textContent = 'Corregir con IA';
        controller = null;
        if (result.ok && result.score !== null) {
          submitOpen(result.score >= 5, el('div', { class: 'mt-2' },
            el('p', null, el('strong', null, `Puntuación orientativa: ${result.score}/10`)),
            result.feedback ? el('p', null, result.feedback) : null,
            result.improvements?.length
              ? el('ul', { class: 'steps' }, ...result.improvements.map(itemText => el('li', null, itemText)))
              : null
          ));
        } else if (result.ok) {
          submitOpen(false, el('div', { class: 'mt-2' },
            el('p', null, result.raw || 'No se pudo interpretar la corrección.'),
            el('p', { class: 'small muted' }, 'Valora tú mismo la respuesta con los botones.')
          ));
        } else {
          aiBtn.disabled = false;
          toast(errorMessage(result.error), 'bad');
        }
      });

      selfOk.addEventListener('click', () => submitOpen(true, null));
      selfBad.addEventListener('click', () => submitOpen(false, null));

      actions.append(aiBtn, selfOk, selfBad);
      area.append(textarea, rubric, actions);
      return;
    }

    area.appendChild(el('p', { class: 'muted' }, 'Tipo de ejercicio no reconocido.'));
  }

  function showFeedback(item, correct, feedbackArea, nextArea, options = {}) {
    clear(feedbackArea);
    const isOpen = options.open || item.type === 'open';
    const box = el('div', { class: `feedback ${correct ? 'ok' : 'bad'}` });
    box.appendChild(el('h4', null,
      isOpen ? 'Corrección' : correct ? '✓ Correcto' : '✗ Revisa la respuesta'
    ));
    if (!correct && !isOpen) {
      box.appendChild(el('p', null, el('strong', null, 'Respuesta correcta: '), correctAnswerText(item)));
    }
    if (options.detail) box.appendChild(options.detail);
    if (item.explanation) box.appendChild(el('p', { class: 'mt-2' }, item.explanation));
    if (item.steps?.length) {
      box.appendChild(el('ol', { class: 'steps' }, ...item.steps.map(step => el('li', null, step))));
    }
    if (item.type === 'open' && item.modelAnswer) {
      box.appendChild(el('p', { class: 'mt-2' },
        el('strong', null, 'Respuesta modelo: '), item.modelAnswer));
    }
    box.appendChild(el('div', { class: 'tag-row' },
      el('span', { class: 'badge' }, item.topic),
      item.competency ? el('span', { class: 'badge' }, item.competency) : null
    ));
    feedbackArea.appendChild(box);
    popIn(box);

    clear(nextArea);
    const next = el('button', { class: 'btn btn-primary', type: 'button' },
      session.index + 1 < session.items.length ? 'Siguiente pregunta →' : 'Ver mi resultado'
    );
    next.addEventListener('click', () => {
      session.index += 1;
      if (session.index >= session.items.length) renderSummary();
      else renderQuestion();
    });
    nextArea.appendChild(next);
    feedbackArea.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function correctAnswerText(item) {
    if (item.type === 'mc') return item.options[item.answer];
    if (item.type === 'tf') return item.answer ? 'Verdadero' : 'Falso';
    if (item.type === 'short' || item.type === 'fill') return item.answer;
    if (item.type === 'match') return item.pairs.map(pair => `${pair[0]} → ${pair[1]}`).join(' · ');
    return '';
  }

  function renderSummary() {
    if (!session) { renderSetup(); return; }
    const doneSubject = session.subjectId;
    const doneCount = session.items.length;
    const summary = summarizeResults(session.results);
    const weak = Object.entries(summary.byTopic)
      .map(([topic, data]) => ({ topic, ...data, accuracy: data.graded ? Math.round((data.correct / data.graded) * 100) : 0 }))
      .sort((a, b) => a.accuracy - b.accuracy);

    clear(content);
    content.append(
      el('section', { class: 'card' },
        el('div', { class: 'result-hero' },
          el('div', { class: 'score-big' }, `${summary.correct} / ${summary.graded}`),
          el('div', { class: 'score-sub' },
            `${summary.accuracy} % de acierto en ${summary.graded} ${summary.graded === 1 ? 'pregunta corregida' : 'preguntas corregidas'}`
          ),
          el('p', { class: 'muted small mt-2' },
            summary.total > summary.graded ? `${summary.total - summary.graded} respuesta(s) de desarrollo pendientes de valorar.` : ''
          )
        ),
        el('div', { class: 'topic-list' },
          ...weak.map(entry => el('div', { class: 'topic-line' },
            el('span', { class: 'name' }, entry.topic),
            el('span', { class: 'bar-wrap' }, progressBar(entry.accuracy, entry.topic)),
            el('span', { class: 'pct' }, `${entry.accuracy} %`)
          ))
        ),
        weak.length && weak[0].accuracy < 70
          ? el('div', { class: 'notice notice-warn mt-4' },
            el('span', { 'aria-hidden': 'true' }, '🎯'),
            el('p', null, el('strong', null, 'Prioridad: '), `refuerza «${weak[0].topic}» con el tutor o repite una sesión de esa asignatura.`)
          )
          : null,
        el('div', { class: 'row mt-5' },
          el('button', {
            class: 'btn btn-primary', type: 'button',
            onclick: () => start(doneSubject, doneCount, 0, '')
          }, 'Repetir sesión'),
          el('button', { class: 'btn', type: 'button', onclick: renderSetup }, 'Cambiar asignatura'),
          weak.length && weak[0].accuracy < 70
            ? el('button', {
              class: 'btn', type: 'button',
              onclick: () => { topicFilter = weak[0].topic; start(doneSubject, 10, 0, weak[0].topic); }
            }, `Reforzar «${weak[0].topic}»`)
            : null,
          el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => ctx.navigate('inicio') }, 'Ir al inicio')
        )
      )
    );
    animate(content.querySelector('.card'), {
      opacity: [0, 1],
      transform: ['translateY(10px)', 'translateY(0)']
    }, { duration: 0.32, easing: [0.22, 1, 0.36, 1] });
    session = null;
  }

  return () => {
    if (controller) controller.abort();
  };
}

function announceAchievements(newly, ctx) {
  if (!newly?.length) return;
  const names = { 'first-step': 'Primer paso', 'ten-answers': 'Constancia', 'fifty-answers': 'Buen ritmo', sharp: 'Puntería', 'streak-3': 'Tres días', 'streak-7': 'Semana completa', 'first-exam': 'Primer simulacro', 'exam-80': 'Nivel EBAU', 'cards-20': 'Memoria', 'focus-60': 'Concentración' };
  toast(`Logro desbloqueado: ${names[newly[0]] || newly[0]}`, 'ok');
}
