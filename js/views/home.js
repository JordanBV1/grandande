/* Panel de inicio: bienvenida, progreso, continuación y concentración. */
import { courseLabel, getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { buildIntelligence } from '../intelligence.js';
import { button, emptyState, progressRing, statTile, subjectButton, toast } from '../ui.js';
import { clear, el, formatClock } from '../utils.js';

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

const timer = {
  mode: 'focus',
  running: false,
  remaining: FOCUS_MINUTES * 60,
  intervalId: null
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export function render(root, ctx) {
  const state = ctx.store.getState();
  const courseId = ctx.courseId();
  const overall = ctx.store.overallStats();
  const subjects = subjectsForCourse(courseId);
  const widgets = state.settings.widgets || {};
  const sections = [hero(ctx, state, courseId, overall)];

  if (widgets.stats !== false) sections.push(stats(overall));
  if (widgets.plan !== false) sections.push(planTeaser(ctx));
  if (widgets.continue !== false) sections.push(continueSection(ctx, state, courseId, subjects));
  if (widgets.weak !== false) sections.push(weakSection(ctx));

  const cards = [];
  if (widgets.subjects !== false) cards.push(subjectsCard(ctx, courseId, subjects));
  if (widgets.exam !== false) cards.push(examCard(ctx));
  if (cards.length) {
    sections.push(el('div', { class: cards.length > 1 ? 'grid grid-2' : 'stack' }, ...cards));
  }
  if (widgets.focus !== false) sections.push(focusCard(ctx));

  if (sections.length === 1) {
    sections.push(emptyState({
      icon: '▤',
      title: 'Tu inicio está vacío',
      text: 'Activa los widgets que quieras ver para volver a tener tu panel de estudio.',
      action: button({ label: 'Personalizar inicio', variant: 'primary', onClick: () => ctx.openDashboardSettings() })
    }));
  }

  clear(root).appendChild(el('div', { class: 'stack' }, ...sections));

  return () => {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
      timer.running = false;
    }
  };
}

function subjectsCard(ctx, courseId, subjects) {
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Tus asignaturas'),
        el('p', null, `${subjects.length} asignaturas en ${courseLabel(courseId)}`)
      )
    ),
    el('div', { class: 'grid grid-2' },
      ...subjects.map(subject => {
        const stats = ctx.store.subjectStats(subject.id);
        const detail = stats.total
          ? `${stats.total} ejercicios · ${stats.accuracy} % acierto`
          : subject.description;
        return subjectButton(subject, subjectLabel(subject.id, courseId), detail, event => {
          ctx.navigate('practicar', { subject: subject.id }, {
            shared: event.currentTarget,
            subjectId: subject.id
          });
        });
      })
    )
  );
}

function examCard(ctx) {
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Simulacro EBAU'),
        el('p', null, 'Practica con tiempo y corrige al instante.')
      )
    ),
    el('p', { class: 'muted small' },
      'Un examen cronometrado por asignatura, con preguntas de opción múltiple, verdadero/falso y respuesta corta. Las respuestas abiertas se pueden corregir con IA.'
    ),
    el('div', { class: 'row mt-4' },
      button({ label: 'Preparar simulacro', variant: 'primary', onClick: () => ctx.navigate('simulacro') }),
      button({ label: 'Ver mi progreso', variant: 'ghost', onClick: () => ctx.navigate('progreso') })
    )
  );
}

function hero(ctx, state, courseId, overall) {
  const streak = overall.streak;
  return el('section', { class: 'hero' },
    el('div', null,
      el('h2', null, `${greeting()}, estudiante de ${courseLabel(courseId)}`),
      el('p', null, 'Tu tutor, tus ejercicios y tu progreso en un mismo sitio. Empieza por donde lo dejaste o pregunta lo que necesites.'),
      el('div', { class: 'streak-pill' },
        streak > 0
          ? el('span', null, 'Racha actual: ', el('strong', null, `${streak} ${streak === 1 ? 'día' : 'días'}`))
          : el('span', null, 'Empieza hoy tu racha de estudio')
      ),
      el('div', { class: 'row' },
        button({ label: 'Preguntar al tutor', variant: 'primary', onClick: () => ctx.navigate('tutor') }),
        button({ label: 'Practicar', onClick: () => ctx.navigate('practicar') })
      )
    ),
    el('div', { class: 'hero-aside' },
      progressRing(overall.accuracy, 'Acierto', 112, 6),
      el('span', { class: 'hero-aside-label' }, 'Progreso global')
    )
  );
}

function stats(overall) {
  return el('div', { class: 'grid grid-4' },
    statTile('Ejercicios', overall.answers),
    statTile('Acierto', overall.accuracy + ' %'),
    statTile('Racha', `${overall.streak} d`),
    statTile('Estudio', `${overall.minutes} min`)
  );
}

function planTeaser(ctx) {
  const data = buildIntelligence({ state: ctx.store.getState(), courseId: ctx.courseId() });
  const rec = data.recommendation;
  return el('section', { class: 'card plan-teaser' },
    el('div', { class: 'plan-teaser-main' },
      el('span', { class: 'eyebrow' }, 'Grandande Intelligence'),
      el('h3', null, rec.title),
      el('p', { class: 'muted small' }, rec.reason)
    ),
    el('div', { class: 'row' },
      button({
        label: 'Abrir mi plan',
        variant: 'ghost',
        onClick: () => ctx.navigate('plan')
      }),
      rec.subjectId ? button({
        label: `Empezar ${rec.minutes} min`,
        variant: 'primary',
        onClick: () => ctx.navigate('practicar', { subject: rec.subjectId, topic: rec.topic || '' })
      }) : null
    )
  );
}

function continueSection(ctx, state, courseId, subjects) {
  const last = state.lastActivity || {};
  let subject = last.subjectId ? getSubject(last.subjectId) : null;
  if (subject && !subject.courses.includes(courseId)) subject = null;
  if (!subject) subject = subjects[0] || null;
  if (!subject) {
    return emptyState({ icon: '🗂️', title: 'No hay asignaturas para este curso', text: 'Cambia de curso en la cabecera.' });
  }
  const topic = last.subjectId === subject.id ? last.topic : null;
  const name = subjectLabel(subject.id, courseId);
  return el('section', { class: 'card continue-card' },
    el('div', { class: 'continue-main' },
      el('span', { class: 'ico mark', 'aria-hidden': 'true' }, subject.mark || subject.icon),
      el('div', null,
        el('h3', null, last.subjectId ? 'Continúa donde lo dejaste' : 'Empieza por aquí'),
        el('p', null, topic ? `${name} · ${topic}` : name)
      )
    ),
    el('div', { class: 'row' },
      button({
        label: 'Seguir practicando',
        variant: 'primary',
        onClick: () => ctx.navigate('practicar', { subject: subject.id, topic: topic || '' })
      }),
      button({
        label: 'Preguntar al tutor',
        variant: 'ghost',
        onClick: () => ctx.navigate('tutor', { subject: subject.id })
      })
    )
  );
}

function weakSection(ctx) {
  const weak = ctx.store.weakTopics(4);
  if (!weak.length) {
    return el('section', { class: 'card' },
      el('div', { class: 'card-title' },
        el('div', null,
          el('h3', null, 'Puntos a reforzar'),
          el('p', null, 'Cuando practiques unos cuantos ejercicios, aquí verás los temas que más te cuestan.')
        )
      )
    );
  }
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Puntos a reforzar'),
        el('p', null, 'Temas con menos del 70 % de acierto.')
      )
    ),
    el('div', { class: 'stack-sm' },
      ...weak.map(entry => {
        const subject = getSubject(entry.subjectId);
        return el('div', { class: 'row-between' },
          el('span', null,
            el('strong', null, entry.topic),
            el('span', { class: 'muted small' }, ` · ${subject ? subject.name : entry.subjectId} · ${entry.accuracy} %`)
          ),
          el('button', {
            class: 'btn btn-sm', type: 'button',
            onclick: () => ctx.navigate('practicar', { subject: entry.subjectId, topic: entry.topic })
          }, 'Reforzar')
        );
      })
    )
  );
}

function focusCard(ctx) {
  const clock = el('div', { class: 'focus-clock', 'aria-live': 'off' }, formatClock(timer.remaining));
  const modeLabel = el('div', { class: 'muted small' }, timer.mode === 'focus' ? 'Sesión de concentración' : 'Descanso');
  const toggle = el('button', { class: 'btn btn-primary', type: 'button' }, timer.running ? 'Pausar' : 'Iniciar');
  const reset = el('button', { class: 'btn btn-ghost', type: 'button' }, 'Reiniciar');
  const focusBtn = el('button', { type: 'button', 'aria-pressed': 'true' }, '25 min');
  const breakBtn = el('button', { type: 'button', 'aria-pressed': 'false' }, '5 min');

  const update = () => {
    clock.textContent = formatClock(timer.remaining);
    toggle.textContent = timer.running ? 'Pausar' : 'Iniciar';
    modeLabel.textContent = timer.mode === 'focus' ? 'Sesión de concentración' : 'Descanso';
    focusBtn.setAttribute('aria-pressed', String(timer.mode === 'focus'));
    breakBtn.setAttribute('aria-pressed', String(timer.mode === 'break'));
  };

  const stop = () => {
    if (timer.intervalId) clearInterval(timer.intervalId);
    timer.intervalId = null;
    timer.running = false;
    update();
  };

  const complete = () => {
    stop();
    if (timer.mode === 'focus') {
      ctx.store.addStudyMinutes(FOCUS_MINUTES);
      toast(`¡Sesión completada! +${FOCUS_MINUTES} min de estudio. Tómate un descanso.`, 'ok');
      timer.mode = 'break';
      timer.remaining = BREAK_MINUTES * 60;
    } else {
      toast('Descanso terminado. Vuelve cuando quieras.', 'ok');
      timer.mode = 'focus';
      timer.remaining = FOCUS_MINUTES * 60;
    }
    update();
  };

  toggle.addEventListener('click', () => {
    if (timer.running) { stop(); return; }
    timer.running = true;
    timer.intervalId = setInterval(() => {
      timer.remaining -= 1;
      if (timer.remaining <= 0) complete();
      else update();
    }, 1000);
    update();
  });

  reset.addEventListener('click', () => {
    stop();
    timer.remaining = (timer.mode === 'focus' ? FOCUS_MINUTES : BREAK_MINUTES) * 60;
    update();
  });

  focusBtn.addEventListener('click', () => {
    stop();
    timer.mode = 'focus';
    timer.remaining = FOCUS_MINUTES * 60;
    update();
  });
  breakBtn.addEventListener('click', () => {
    stop();
    timer.mode = 'break';
    timer.remaining = BREAK_MINUTES * 60;
    update();
  });

  return el('section', { class: 'card focus-timer' },
    el('div', { class: 'card-title', style: { justifyContent: 'center' } },
      el('div', null,
        el('h3', null, 'Modo concentración'),
        el('p', null, 'Técnica Pomodoro: 25 minutos de estudio y 5 de descanso.')
      )
    ),
    el('div', { class: 'focus-modes', role: 'group', 'aria-label': 'Duración' }, focusBtn, breakBtn),
    clock,
    modeLabel,
    el('div', { class: 'row', style: { justifyContent: 'center' } }, toggle, reset)
  );
}
