/* Simulacro EBAU: examen cronometrado, corrección y análisis por temas. */
import { COURSES, getCourse, getSubject, isBachillerato, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { exercisesForExam } from '../data/exercises.js';
import { smartExamSubject } from '../intelligence.js';
import { gradeAnswer, summarizeResults } from '../services/grading.js';
import { errorMessage, gradeOpenAnswer } from '../services/tutor.js';
import { emptyState, pageHead, progressBar, toast } from '../ui.js';
import { animate } from '../motion.js';
import { append, clear, el, formatClock, formatDate, sample } from '../utils.js';

const TYPE_LABEL = {
  mc: 'Opción múltiple', tf: 'Verdadero o falso', short: 'Respuesta corta',
  fill: 'Completar', match: 'Relacionar', open: 'Desarrollo'
};

export function render(root, ctx) {
  const content = el('div', { class: 'stack' });
  clear(root).appendChild(el('div', { class: 'stack' },
    pageHead('Simulacro EBAU', 'Practica en condiciones de examen: tiempo limitado, corrección al instante y análisis de tus puntos débiles.'),
    content
  ));

  let exam = null;
  let timerId = null;
  let controller = null;
  let examCourseId = isBachillerato(ctx.courseId()) ? ctx.courseId() : 'bach2';

  let examSubjectId = ctx.route.params.subject || '';
  let examDuration = 90;
  let examCount = 12;
  const available = () => subjectsForCourse(examCourseId).filter(subject => poolFor(subject.id).length > 0);
  if (!available().some(subject => subject.id === examSubjectId)) examSubjectId = available()[0]?.id || '';
  if (ctx.route.params.smart) {
    const smart = smartExamSubject(ctx.store.getState(), examCourseId, available().map(subject => subject.id));
    if (smart) examSubjectId = smart;
  }

  function poolFor(subjectId) {
    return exercisesForExam(subjectId).filter(item => item.courses.includes(examCourseId));
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function renderSetup() {
    stopTimer();
    exam = null;
    clear(content);
    const subjects = available();
    const attempts = ctx.store.getState().attempts.slice(0, 5);

    if (!subjects.length) {
      append(content, emptyState({
        icon: '📝',
        title: 'No hay simulacros disponibles para este curso',
        text: 'Cambia el curso del simulacro o amplía el banco de ejercicios.',
        action: el('button', { class: 'btn', type: 'button', onclick: () => ctx.navigate('practicar') }, 'Ir a practicar')
      }));
      return;
    }

    const courseSelect = el('select', { 'aria-label': 'Curso del simulacro' },
      ...COURSES.filter(course => isBachillerato(course.id)).map(course =>
        el('option', { value: course.id, selected: course.id === examCourseId }, course.label)
      )
    );
    courseSelect.addEventListener('change', () => {
      examCourseId = courseSelect.value;
      const list = available();
      if (!list.some(subject => subject.id === examSubjectId)) examSubjectId = list[0]?.id || '';
      renderSetup();
    });

    const maxQuestions = poolFor(examSubjectId).length;
    const countValues = [...new Set([...[8, 12, 20].filter(n => n < maxQuestions), maxQuestions])]
      .filter(n => n > 0)
      .sort((a, b) => a - b);
    if (!countValues.includes(examCount)) {
      examCount = countValues[countValues.length - 1] || 0;
    }

    const durationSelect = el('select', { 'aria-label': 'Duración' },
      el('option', { value: '30', selected: examDuration === 30 }, '30 minutos'),
      el('option', { value: '60', selected: examDuration === 60 }, '60 minutos'),
      el('option', { value: '90', selected: examDuration === 90 }, '90 minutos')
    );
    durationSelect.addEventListener('change', () => { examDuration = Number(durationSelect.value); });

    const countSelect = el('select', { 'aria-label': 'Número de preguntas' },
      ...countValues.map(n => el('option', {
        value: String(n),
        selected: n === examCount
      }, n === maxQuestions ? `${n} preguntas (todas)` : `${n} preguntas`))
    );
    countSelect.addEventListener('change', () => { examCount = Number(countSelect.value); });

    const startBtn = el('button', {
      class: 'btn btn-primary', type: 'button',
      disabled: maxQuestions === 0,
      onclick: () => startExam(examSubjectId, examDuration, examCount)
    }, maxQuestions === 0 ? 'Sin preguntas disponibles' : 'Empezar simulacro');

    append(content,
      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Prepara tu examen'),
            el('p', null, ctx.route.params.smart
              ? 'Grandande ha elegido la asignatura con más margen de mejora. Puedes cambiarla.'
              : 'Elige curso, asignatura y duración.')
          ),
          ctx.route.params.smart ? el('span', { class: 'badge' }, 'Selección inteligente') : null
        ),
        el('div', { class: 'row' },
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Curso'), courseSelect),
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Asignatura'),
            el('select', {
              'aria-label': 'Asignatura',
              onchange: event => { examSubjectId = event.target.value; renderSetup(); }
            },
              ...subjects.map(subject => el('option', {
                value: subject.id, selected: subject.id === examSubjectId
              }, subjectLabel(subject.id, examCourseId)))
            )
          )
        ),
        el('div', { class: 'row mt-3' },
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Duración'), durationSelect),
          el('label', { class: 'row small' }, el('span', { class: 'muted' }, 'Preguntas'), countSelect)
        ),
        el('div', { class: 'row mt-4' }, startBtn,
          el('span', { class: 'small muted' },
            maxQuestions === 0
              ? 'No hay preguntas para esta asignatura'
              : `${maxQuestions} ${maxQuestions === 1 ? 'pregunta disponible' : 'preguntas disponibles'}`)
        ),
        el('div', { class: 'notice mt-4' },
          el('span', { 'aria-hidden': 'true' }, '⚠️'),
          el('p', null,
            el('strong', null, 'Simulacro de práctica. '),
            'No reproduce exámenes oficiales ni criterios de corrección de ninguna comunidad autónoma. Las preguntas de desarrollo se pueden valorar con IA o por ti mismo.'
          )
        )
      ),
      attempts.length ? el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null, el('h3', null, 'Últimos simulacros'), el('p', null, 'Tus resultados recientes.'))
        ),
        el('div', { class: 'history-list' },
          ...attempts.map(attempt => {
            const course = getCourse(attempt.courseId);
            return el('div', { class: 'history-item' },
              el('div', { class: 'h-main' },
                el('strong', null, subjectLabel(attempt.subjectId, attempt.courseId)),
                el('span', null, `${formatDate(attempt.ts)} · ${course ? course.label : ''} · ${attempt.graded} corregidas`)
              ),
              el('span', { class: `h-score ${attempt.accuracy >= 70 ? '' : 'muted'}` }, `${attempt.accuracy} %`)
            );
          })
        )
      ) : null
    );
  }

  function startExam(subjectId, durationMinutes, count) {
    const pool = poolFor(subjectId);
    if (!pool.length) {
      toast('No hay preguntas para esa asignatura.', 'bad');
      return;
    }
    const countToUse = Math.min(count, pool.length);
    if (countToUse < count) {
      toast(`Solo hay ${pool.length} preguntas disponibles; el simulacro tendrá ${countToUse}.`, 'ok');
    }
    exam = {
      subjectId,
      courseId: examCourseId,
      items: sample(pool, countToUse),
      answers: [],
      index: 0,
      startedAt: Date.now(),
      endsAt: Date.now() + durationMinutes * 60000,
      remaining: durationMinutes * 60,
      finished: false,
      results: null,
      summary: null,
      attemptId: null,
      recorded: new Set(),
      openFeedback: {}
    };
    exam.answers = new Array(exam.items.length).fill(null);
    renderExam();
  }

  function renderExam() {
    clear(content);
    const timer = el('span', { class: 'timer' }, formatClock(exam.remaining));
    const dots = el('div', { class: 'exam-dots', role: 'group', 'aria-label': 'Ir a una pregunta' });
    const questionArea = el('div');
    const prevBtn = el('button', { class: 'btn', type: 'button' }, '← Anterior');
    const nextBtn = el('button', { class: 'btn', type: 'button' }, 'Siguiente →');
    const finishBtn = el('button', { class: 'btn btn-primary', type: 'button' }, 'Finalizar simulacro');

    prevBtn.addEventListener('click', () => { if (exam.index > 0) { exam.index -= 1; renderCurrent(); } });
    nextBtn.addEventListener('click', () => { if (exam.index < exam.items.length - 1) { exam.index += 1; renderCurrent(); } });
    finishBtn.addEventListener('click', () => finishExam(false));

    append(content,
      el('div', { class: 'exam-bar' },
        el('div', { class: 'row' },
          el('span', { class: 'badge' }, subjectLabel(exam.subjectId, exam.courseId)),
          timer
        ),
        dots,
        finishBtn
      ),
      el('section', { class: 'question-card card' }, questionArea),
      el('div', { class: 'exam-nav' }, prevBtn, nextBtn)
    );

    function updateTimer() {
      timer.textContent = formatClock(exam.remaining);
      timer.classList.toggle('low', exam.remaining <= 300);
    }

    function updateDots() {
      clear(dots);
      exam.items.forEach((_, index) => {
        const button = el('button', {
          type: 'button',
          class: `${isAnswered(exam.answers[index]) ? 'done ' : ''}${index === exam.index ? 'current' : ''}`.trim(),
          'aria-label': `Pregunta ${index + 1}`,
          'aria-current': index === exam.index ? 'true' : null,
          onclick: () => { exam.index = index; renderCurrent(); }
        }, String(index + 1));
        dots.appendChild(button);
      });
    }

    function renderCurrent() {
      const item = exam.items[exam.index];
      const answer = exam.answers[exam.index];
      clear(questionArea);
      questionArea.append(
        el('div', { class: 'q-meta' },
          el('div', { class: 'row' },
            el('span', { class: 'badge' }, TYPE_LABEL[item.type] || item.type),
            el('span', { class: 'badge' }, item.topic)
          ),
          el('span', null, `Pregunta ${exam.index + 1} de ${exam.items.length}`)
        ),
        progressBar(((exam.index + 1) / exam.items.length) * 100, 'Progreso del simulacro'),
        el('p', { class: 'q-prompt mt-4' }, item.prompt)
      );

      const area = el('div');
      questionArea.appendChild(area);
      setAnswer(item, area, answer);
      animate(questionArea, {
        opacity: [0, 1],
        transform: ['translateY(10px)', 'translateY(0)']
      }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
      updateDots();
      updateTimer();
      prevBtn.disabled = exam.index === 0;
      nextBtn.disabled = exam.index === exam.items.length - 1;
    }

    function setAnswer(item, area, answer) {
      if (item.type === 'mc' || item.type === 'tf') {
        const options = item.type === 'mc'
          ? item.options.map((option, index) => ({ label: option, value: index }))
          : [{ label: 'Verdadero', value: true }, { label: 'Falso', value: false }];
        area.appendChild(el('div', { class: 'options', role: 'group', 'aria-label': 'Opciones' },
          ...options.map(option => el('button', {
            type: 'button',
            class: 'option',
            'aria-pressed': String(answer === option.value),
            onclick: () => {
              exam.answers[exam.index] = option.value;
              renderCurrent();
            }
          },
            el('span', { class: 'key', 'aria-hidden': 'true' }, typeof option.value === 'number' ? String.fromCharCode(65 + option.value) : option.value ? 'V' : 'F'),
            el('span', null, option.label)
          ))
        ));
        return;
      }

      if (item.type === 'short' || item.type === 'fill') {
        const input = el('input', {
          class: 'input', type: 'text', autocomplete: 'off',
          placeholder: 'Tu respuesta', 'aria-label': 'Tu respuesta',
          value: answer || ''
        });
        input.style.width = '100%';
        input.addEventListener('input', () => {
          exam.answers[exam.index] = input.value;
          updateDots();
        });
        area.appendChild(input);
        return;
      }

      if (item.type === 'match') {
        const values = item.pairs.map(pair => pair[1]);
        const stored = Array.isArray(answer) ? answer : [];
        area.appendChild(el('div', { class: 'stack-sm' },
          ...item.pairs.map((pair, index) => {
            const select = el('select', { 'aria-label': `Correspondencia para ${pair[0]}` },
              el('option', { value: '' }, 'Elige…'),
              ...values.map(value => el('option', { value, selected: stored[index] === value }, value))
            );
            select.addEventListener('change', () => {
              const current = Array.isArray(exam.answers[exam.index]) ? [...exam.answers[exam.index]] : [];
              current[index] = select.value;
              exam.answers[exam.index] = current;
              updateDots();
            });
            return el('div', { class: 'match-row' },
              el('span', { class: 'left' }, `${index + 1}. ${pair[0]}`),
              select
            );
          })
        ));
        return;
      }

      if (item.type === 'open') {
        const textarea = el('textarea', {
          class: 'input', rows: 7, maxlength: 4000,
          placeholder: 'Escribe tu respuesta…', 'aria-label': 'Tu respuesta'
        });
        textarea.value = answer || '';
        textarea.style.width = '100%';
        textarea.style.resize = 'vertical';
        textarea.addEventListener('input', () => {
          exam.answers[exam.index] = textarea.value;
          updateDots();
        });
        area.append(textarea, el('p', { class: 'small muted mt-2' },
          'Las preguntas de desarrollo se valoran al finalizar, con IA o por ti mismo.'));
        return;
      }

      area.appendChild(el('p', { class: 'muted' }, 'Tipo de pregunta no reconocido.'));
    }

    renderCurrent();
    updateTimer();

    if (!timerId) {
      timerId = setInterval(() => {
        if (!exam || exam.finished) { stopTimer(); return; }
        exam.remaining = Math.max(0, Math.round((exam.endsAt - Date.now()) / 1000));
        updateTimer();
        if (exam.remaining <= 0) finishExam(true);
      }, 1000);
    }
  }

  function isAnswered(value) {
    if (value === null || value === undefined) return false;
    if (Array.isArray(value)) return value.length > 0 && value.every(item => item != null && item !== '');
    if (typeof value === 'string') return value.trim() !== '';
    return true;
  }

  function finishExam(auto) {
    if (!exam || exam.finished) return;
    const answered = exam.answers.filter(isAnswered).length;
    if (!auto && answered < exam.items.length) {
      const missing = exam.items.length - answered;
      if (!window.confirm(`Te quedan ${missing} ${missing === 1 ? 'pregunta sin responder' : 'preguntas sin responder'}. ¿Finalizar de todas formas?`)) return;
    }
    stopTimer();
    exam.finished = true;
    exam.elapsedMs = Date.now() - exam.startedAt;

    const results = exam.items.map((item, index) => {
      const raw = gradeAnswer(item, exam.answers[index]);
      const correct = raw === null && item.type !== 'open' ? false : raw;
      return { exerciseId: item.id, topic: item.topic, correct };
    });
    exam.results = results;
    exam.summary = summarizeResults(results);

    results.forEach((result, index) => {
      if (typeof result.correct === 'boolean') recordAnswerOnce(index, result.correct);
    });

    const { attempt } = ctx.store.recordAttempt({
      subjectId: exam.subjectId,
      courseId: exam.courseId,
      total: exam.summary.total,
      graded: exam.summary.graded,
      correct: exam.summary.correct,
      accuracy: exam.summary.accuracy,
      byTopic: exam.summary.byTopic,
      durationMs: Date.now() - exam.startedAt
    });
    exam.attemptId = attempt.id;
    renderResult();
  }

  function recordAnswerOnce(index, correct) {
    if (exam.recorded.has(index)) return;
    exam.recorded.add(index);
    const item = exam.items[index];
    const newly = ctx.store.recordAnswer({
      exerciseId: item.id,
      subjectId: exam.subjectId,
      topic: item.topic,
      correct,
      mode: 'simulacro'
    });
    if (newly.length) toast('¡Nuevo logro desbloqueado!', 'ok');
  }

  function renderResult() {
    clear(content);
    const summary = exam.summary;
    const pending = exam.results.filter(result => result.correct === null).length;
    const weak = Object.entries(summary.byTopic)
      .map(([topic, data]) => ({ topic, ...data, accuracy: data.graded ? Math.round((data.correct / data.graded) * 100) : 0 }))
      .sort((a, b) => a.accuracy - b.accuracy);
    const openItems = exam.items
      .map((item, index) => ({ item, index }))
      .filter(entry => entry.item.type === 'open');

    append(content,
      el('section', { class: 'card' },
        el('div', { class: 'result-hero' },
          el('div', { class: 'score-big' }, `${summary.correct} / ${summary.graded}`),
          el('div', { class: 'score-sub' }, `${summary.accuracy} % de acierto · ${formatClock((exam.elapsedMs || Date.now() - exam.startedAt) / 1000)} empleados`),
          pending ? el('p', { class: 'muted small mt-2' }, `${pending} pregunta(s) de desarrollo pendientes de valorar.`) : null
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
            el('p', null, el('strong', null, 'Tema prioritario: '), `«${weak[0].topic}». Practícalo con el tutor antes del próximo simulacro.`)
          )
          : null,
        el('div', { class: 'row mt-5' },
          el('button', {
            class: 'btn btn-primary', type: 'button',
            onclick: () => startExam(exam.subjectId, 90, exam.items.length)
          }, 'Repetir simulacro'),
          el('button', { class: 'btn', type: 'button', onclick: renderSetup }, 'Nuevo simulacro'),
          el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => ctx.navigate('progreso') }, 'Ver progreso')
        )
      ),
      openItems.length ? el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Preguntas de desarrollo'),
            el('p', null, 'Corrige con IA o valora tú mismo según la rúbrica.')
          )
        ),
        el('div', { class: 'stack' },
          ...openItems.map(({ item, index }) => openResultBlock(item, index))
        )
      ) : null
    );
  }

  function openResultBlock(item, index) {
    const answer = exam.answers[index];
    const result = exam.results[index];
    const feedback = exam.openFeedback[index];
    const block = el('div', { class: 'card', style: { background: 'var(--panel-2)' } },
      el('div', { class: 'row-between' },
        el('strong', null, item.topic),
        result.correct === null
          ? el('span', { class: 'badge badge-warn' }, 'Pendiente')
          : el('span', { class: `badge ${result.correct ? 'badge-ok' : 'badge-bad'}` }, result.correct ? 'Correcta' : 'A revisar')
      ),
      el('p', { class: 'mt-2' }, item.prompt),
      el('p', { class: 'small muted mt-2' },
        el('strong', null, 'Tu respuesta: '),
        isAnswered(answer) ? String(answer) : 'Sin responder.'
      ),
      item.rubric?.length
        ? el('ul', { class: 'small muted', style: { paddingLeft: '1.2rem', marginTop: '.5rem' } },
          ...item.rubric.map(point => el('li', null, point)))
        : null
    );

    if (feedback) {
      block.appendChild(el('div', { class: 'notice mt-3' },
        el('p', null,
          el('strong', null, `Corrección orientativa: ${feedback.score}/10. `),
          feedback.feedback || ''
        )
      ));
      if (feedback.improvements?.length) {
        block.appendChild(el('ul', { class: 'small muted', style: { paddingLeft: '1.2rem', marginTop: '.5rem' } },
          ...feedback.improvements.map(text => el('li', null, text))));
      }
    }

    if (result.correct === null) {
      const aiBtn = el('button', { class: 'btn btn-sm btn-primary', type: 'button' }, 'Corregir con IA');
      const okBtn = el('button', { class: 'btn btn-sm', type: 'button' }, 'La he hecho bien');
      const badBtn = el('button', { class: 'btn btn-sm', type: 'button' }, 'Necesito repasar');

      aiBtn.addEventListener('click', async () => {
        if (!isAnswered(answer) || String(answer).trim().length < 20) {
          toast('La respuesta es demasiado corta para corregirla con IA.', 'bad');
          return;
        }
        aiBtn.disabled = true;
        aiBtn.textContent = 'Corrigiendo…';
        const subject = getSubject(exam.subjectId);
        controller = new AbortController();
        const graded = await gradeOpenAnswer({
          prompt: item.prompt,
          rubric: item.rubric,
          answer,
          courseLabel: getCourse(exam.courseId)?.label || 'Bachillerato',
          subjectName: subject ? subjectLabel(subject.id, exam.courseId) : '',
          signal: controller.signal
        });
        controller = null;
        if (graded.ok && graded.score !== null) {
          exam.openFeedback[index] = {
            score: graded.score,
            feedback: graded.feedback,
            improvements: graded.improvements
          };
          gradeOpen(index, graded.score >= 5);
        } else if (graded.ok) {
          toast('No se pudo interpretar la corrección. Valórala tú mismo.', 'bad');
          aiBtn.disabled = false;
          aiBtn.textContent = 'Corregir con IA';
        } else {
          toast(errorMessage(graded.error), 'bad');
          aiBtn.disabled = false;
          aiBtn.textContent = 'Corregir con IA';
        }
      });

      okBtn.addEventListener('click', () => gradeOpen(index, true));
      badBtn.addEventListener('click', () => gradeOpen(index, false));

      block.appendChild(el('div', { class: 'row mt-3' }, aiBtn, okBtn, badBtn));
    }

    return block;
  }

  function gradeOpen(index, correct) {
    if (exam.results[index].correct !== null) return;
    exam.results[index].correct = correct;
    exam.summary = summarizeResults(exam.results);
    recordAnswerOnce(index, correct);
    if (exam.attemptId) {
      ctx.store.updateAttempt(exam.attemptId, {
        graded: exam.summary.graded,
        correct: exam.summary.correct,
        accuracy: exam.summary.accuracy,
        byTopic: exam.summary.byTopic
      });
    }
    renderResult();
  }

  renderSetup();

  return () => {
    stopTimer();
    if (controller) controller.abort();
  };
}
