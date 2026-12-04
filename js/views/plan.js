/* Plan adaptativo: siguiente paso, mapa, XP y calendario de estudio. */
import { buildIntelligence } from '../intelligence.js';
import { button, emptyState, knowledgeGraph, pageHead, progressBar, progressRing, toast } from '../ui.js';
import { clear, el } from '../utils.js';

const LEVELS = ['Aprendiz', 'Explorador', 'Analista', 'Estratega', 'Maestro'];

function levelName(level) {
  return LEVELS[Math.min(LEVELS.length - 1, level - 1)] || 'Aprendiz';
}

export function render(root, ctx) {
  const content = el('div', { class: 'stack' });
  clear(root).appendChild(el('div', { class: 'stack' },
    pageHead('Plan', 'Grandande Intelligence analiza tus resultados y decide qué estudiar a continuación.'),
    content
  ));
  paint();

  function paint() {
    const state = ctx.store.getState();
    const data = buildIntelligence({ state, courseId: ctx.courseId() });
    clear(content);
    content.append(
      nextStep(data, ctx),
      xpCard(data),
      todayPlan(data, ctx, paint),
      weekPlan(data, ctx),
      insights(data, ctx),
      graphCard(data, ctx)
    );
  }
}

function nextStep(data, ctx) {
  const rec = data.recommendation;
  const percent = data.totalToday ? Math.round((data.completedToday / data.totalToday) * 100) : 0;
  return el('section', { class: 'card plan-next' },
    el('div', { class: 'plan-next-main' },
      el('span', { class: 'eyebrow' }, 'Siguiente mejor paso'),
      el('h3', null, rec.title),
      el('p', { class: 'muted' }, rec.reason),
      el('div', { class: 'row' },
        rec.subjectId ? button({
          label: `Empezar ${rec.minutes} min`,
          variant: 'primary',
          onClick: () => ctx.navigate('practicar', { subject: rec.subjectId, topic: rec.topic || '' })
        }) : null,
        rec.subjectId ? button({
          label: 'Preguntar al tutor',
          variant: 'ghost',
          onClick: () => ctx.navigate('tutor', { subject: rec.subjectId })
        }) : null,
        button({
          label: 'Simulacro inteligente',
          variant: 'ghost',
          onClick: () => ctx.navigate('simulacro', { smart: '1' })
        })
      )
    ),
    el('div', { class: 'plan-next-aside' },
      progressRing(percent, 'Hoy', 96, 5),
      el('span', { class: 'hero-aside-label' }, `${data.completedToday} de ${data.totalToday} tareas`)
    )
  );
}

function xpCard(data) {
  const xp = data.xp;
  return el('section', { class: 'card xp-card' },
    el('div', { class: 'xp-top' },
      el('div', null,
        el('span', { class: 'eyebrow' }, `Nivel ${xp.level}`),
        el('h3', null, levelName(xp.level)),
        el('p', { class: 'muted small' }, `${xp.weeklyXp} XP esta semana · ${xp.weeklyAnswers} ejercicios`)
      ),
      el('strong', { class: 'xp-total' }, `${xp.total} XP`)
    ),
    el('div', { class: 'xp-level' },
      el('div', { class: 'row-between small muted' },
        el('span', null, 'Progreso de nivel'),
        el('span', null, `${xp.levelXp} / ${xp.levelSpan} XP`)
      ),
      progressBar(xp.levelPercent, 'Progreso de nivel')
    ),
    el('div', { class: 'challenges' },
      ...xp.challenges.map(challenge => el('div', { class: `challenge ${challenge.done ? 'done' : ''}` },
        el('div', { class: 'row-between small' },
          el('strong', null, challenge.label),
          el('span', { class: 'muted' }, `${Math.min(challenge.progress, challenge.target)}/${challenge.target}`)
        ),
        progressBar(challenge.percent, challenge.label)
      ))
    )
  );
}

function taskRow(task, ctx, paint) {
  return el('div', { class: `plan-task ${task.done ? 'done' : ''}` },
    el('span', { class: 'mark', 'aria-hidden': 'true' }, task.mark || ''),
    el('div', { class: 'plan-task-main' },
      el('strong', null, task.topic || task.subjectName),
      el('span', { class: 'muted small' }, `${task.subjectName}${task.topic ? ` · ${task.topic}` : ''} · ${task.reason}`)
    ),
    el('span', { class: 'plan-min' }, `${task.minutes} min`),
    el('div', { class: 'row' },
      button({
        label: task.done ? 'Hecho' : 'Marcar',
        variant: 'ghost',
        size: 'sm',
        onClick: () => {
          if (task.done) return;
          ctx.store.completePlanTask(task.id);
          toast('Tarea completada. El plan se actualiza.', 'ok');
          paint();
        }
      }),
      button({
        label: 'Empezar',
        size: 'sm',
        variant: task.done ? 'ghost' : 'default',
        onClick: () => ctx.navigate('practicar', { subject: task.subjectId, topic: task.topic || '' })
      })
    )
  );
}

function todayPlan(data, ctx, paint) {
  const day = data.todayPlan;
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Tu plan de hoy'),
        el('p', null, `${day?.minutes || 0} min · ${data.completedToday} de ${data.totalToday} completadas`)
      ),
      el('span', { class: 'badge' }, `${data.dailyMinutes} min/día`)
    ),
    day?.tasks.length
      ? el('div', { class: 'stack-sm' },
        ...day.tasks.map(task => taskRow(task, ctx, paint))
      )
      : el('p', { class: 'muted small' }, 'Añade ejercicios al banco o cambia de curso para generar tareas.')
  );
}

function weekPlan(data, ctx) {
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Plan de siete días'),
        el('p', null, 'Se adapta a tus debilidades y a tu tiempo disponible.')
      )
    ),
    el('div', { class: 'plan-week' },
      ...data.plan.map(day => el('article', { class: `plan-day ${day.date === data.today ? 'today' : ''}` },
        el('div', { class: 'plan-day-head' },
          el('strong', null, day.label),
          el('span', { class: 'muted small' }, `${day.minutes} min`)
        ),
        ...day.tasks.map(task => el('button', {
          type: 'button',
          class: `plan-day-task ${task.done ? 'done' : ''}`,
          title: `${task.subjectName}${task.topic ? ' · ' + task.topic : ''}`,
          onclick: () => ctx.navigate('practicar', { subject: task.subjectId, topic: task.topic || '' })
        },
          el('span', { class: 'mark', 'aria-hidden': 'true' }, task.mark || ''),
          el('span', null, task.topic || task.subjectName)
        )),
        !day.tasks.length ? el('span', { class: 'muted small' }, 'Descanso') : null
      ))
    )
  );
}

function insights(data, ctx) {
  return el('div', { class: 'grid grid-2' },
    el('section', { class: 'card' },
      el('div', { class: 'card-title' },
        el('div', null,
          el('h3', null, 'Puntos a reforzar'),
          el('p', null, 'Calculados con tus intentos reales.')
        )
      ),
      data.weak.length
        ? el('div', { class: 'stack-sm' },
          ...data.weak.slice(0, 5).map(entry => el('div', { class: 'row-between' },
            el('span', null,
              el('strong', null, entry.topic),
              el('span', { class: 'muted small' }, ` · ${entry.subjectName} · ${entry.accuracy} % · ${entry.seen} intentos`)
            ),
            button({
              label: 'Reforzar',
              size: 'sm',
              variant: 'ghost',
              onClick: () => ctx.navigate('practicar', { subject: entry.subjectId, topic: entry.topic })
            })
          ))
        )
        : el('p', { class: 'muted small' }, 'Sin debilidades detectadas todavía. Sigue practicando para afinar el plan.')
    ),
    el('section', { class: 'card' },
      el('div', { class: 'card-title' },
        el('div', null,
          el('h3', null, 'Patrones de error'),
          el('p', null, 'Dónde se concentran tus fallos.')
        )
      ),
      data.errorPatterns.length
        ? el('div', { class: 'stack-sm' },
          ...data.errorPatterns.map(pattern => el('div', { class: 'insight-row' },
            el('span', { class: 'badge badge-warn' }, pattern.kind),
            el('div', null,
              el('strong', null, `${pattern.label} · ${pattern.count} fallos`),
              el('p', { class: 'muted small' }, pattern.hint)
            )
          ))
        )
        : el('p', { class: 'muted small' }, 'Aún no hay errores suficientes para detectar un patrón.')
    )
  );
}

function graphCard(data, ctx) {
  const graph = data.graph;
  return el('section', { class: 'card' },
    el('div', { class: 'card-title' },
      el('div', null,
        el('h3', null, 'Mapa de conocimiento'),
        el('p', null, 'Asignaturas, temas y lo que ya dominas.')
      ),
      el('div', { class: 'kg-legend small muted' },
        el('span', null, el('i', { class: 'kg-dot weak' }), 'Débil'),
        el('span', null, el('i', { class: 'kg-dot learning' }), 'En progreso'),
        el('span', null, el('i', { class: 'kg-dot mastered' }), 'Dominado')
      )
    ),
    graph.nodes.length > 1
      ? knowledgeGraph(graph, node => {
        ctx.navigate('practicar', { subject: node.subjectId, topic: node.topic || '' });
      })
      : emptyState({
        icon: '🗺️',
        title: 'El mapa se construirá con tu práctica',
        text: 'Responde algunos ejercicios para ver cómo se conectan tus temas.',
        action: button({ label: 'Empezar a practicar', variant: 'primary', onClick: () => ctx.navigate('practicar') })
      })
  );
}
