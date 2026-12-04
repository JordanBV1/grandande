/* Progreso académico, logros y gestión de datos locales. */
import { courseLabel, getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { achievementList } from '../store.js';
import { emptyState, openModal, pageHead, progressBar, statTile, toast } from '../ui.js';
import { append, clear, download, el, formatDate, todayISO } from '../utils.js';

export function render(root, ctx) {
  const content = el('div', { class: 'stack' });
  clear(root).appendChild(el('div', { class: 'stack' },
    pageHead('Mi progreso', 'Tu progreso se guarda en este navegador y, si tienes cuenta, se sincroniza con la nube.'),
    content
  ));

  paint();

  function paint() {
    clear(content);
    const state = ctx.store.getState();
    const courseId = ctx.courseId();
    const overall = ctx.store.overallStats();
    const subjects = subjectsForCourse(courseId);
    const weak = ctx.store.weakTopics(6);
    const achievements = achievementList();
    const unlocked = new Set(state.achievements);
    const studied = subjects.filter(subject => ctx.store.subjectStats(subject.id).total > 0);
    const mastered = subjects.reduce((total, subject) => total + ctx.store.masteredTopics(subject.id).length, 0);

    append(content,
      el('div', { class: 'grid grid-3' },
        statTile('Ejercicios', overall.answers),
        statTile('Acierto global', overall.accuracy + ' %'),
        statTile('Temas dominados', mastered),
        statTile('Racha actual', `${overall.streak} d`, `Mejor racha: ${overall.bestStreak} d`),
        statTile('Minutos de estudio', overall.minutes),
        statTile('Tarjetas repasadas', overall.reviews)
      ),

      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Progreso por asignatura'),
            el('p', null, courseLabel(courseId))
          )
        ),
        studied.length
          ? el('div', { class: 'subject-progress' },
            ...studied
              .sort((a, b) => ctx.store.subjectStats(b.id).total - ctx.store.subjectStats(a.id).total)
              .map(subject => {
                const stats = ctx.store.subjectStats(subject.id);
                return el('div', { class: 'subject-progress-item' },
                  el('span', { class: 'name' },
                    el('span', { class: 'mark', 'aria-hidden': 'true' }, subject.mark || ''),
                    subjectLabel(subject.id, courseId)
                  ),
                  el('span', { class: 'value' }, `${stats.correct}/${stats.total} · ${stats.accuracy} %`),
                  progressBar(stats.accuracy, subjectLabel(subject.id, courseId))
                );
              })
          )
          : emptyState({
            icon: '📈',
            title: 'Aún no hay datos de práctica',
            text: 'Responde algunos ejercicios y aquí aparecerá tu evolución por asignatura.',
            action: el('button', { class: 'btn btn-primary', type: 'button', onclick: () => ctx.navigate('practicar') }, 'Empezar a practicar')
          })
      ),

      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Puntos débiles'),
            el('p', null, 'Temas con menos del 70 % de acierto y al menos 3 intentos.')
          )
        ),
        weak.length
          ? el('div', { class: 'stack-sm' },
            ...weak.map(entry => {
              const subject = getSubject(entry.subjectId);
              return el('div', { class: 'row-between' },
                el('span', null,
                  el('strong', null, entry.topic),
                  el('span', { class: 'muted small' }, ` · ${subject ? subject.name : entry.subjectId} · ${entry.accuracy} % en ${entry.seen} intentos`)
                ),
                el('button', {
                  class: 'btn btn-sm', type: 'button',
                  onclick: () => ctx.navigate('practicar', { subject: entry.subjectId, topic: entry.topic })
                }, 'Reforzar')
              );
            })
          )
          : el('p', { class: 'muted small' }, 'Sin puntos débiles detectados. Sigue practicando para afinar las recomendaciones.')
      ),

      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Logros'),
            el('p', null, `${unlocked.size} de ${achievements.length} desbloqueados`)
          )
        ),
        el('div', { class: 'achievements' },
          ...achievements.map(achievement => el('div', {
            class: `achievement ${unlocked.has(achievement.id) ? 'unlocked' : ''}`
          },
            el('div', { class: 'a-icon', 'aria-hidden': 'true' }, achievement.icon),
            el('div', { class: 'a-title' }, achievement.title),
            el('div', { class: 'a-desc' }, unlocked.has(achievement.id) ? 'Desbloqueado' : achievement.desc)
          ))
        )
      ),

      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Historial de simulacros'),
            el('p', null, 'Últimos resultados guardados.')
          )
        ),
        state.attempts.length
          ? el('div', { class: 'history-list' },
            ...state.attempts.slice(0, 10).map(attempt => el('div', { class: 'history-item' },
              el('div', { class: 'h-main' },
                el('strong', null, subjectLabel(attempt.subjectId, attempt.courseId)),
                el('span', null, `${formatDate(attempt.ts)} · ${attempt.correct}/${attempt.graded} correctas · ${attempt.graded} corregidas`)
              ),
              el('span', { class: 'h-score' }, `${attempt.accuracy} %`)
            ))
          )
          : el('p', { class: 'muted small' }, 'Todavía no has completado ningún simulacro.')
      ),

      el('section', { class: 'card' },
        el('div', { class: 'card-title' },
          el('div', null,
            el('h3', null, 'Tus datos'),
            el('p', null, 'Puedes descargar una copia o borrar tu progreso.')
          )
        ),
        el('div', { class: 'row' },
          el('button', {
            class: 'btn', type: 'button',
            onclick: () => {
              download(`grandande-progreso-${todayISO()}.json`, ctx.store.exportData());
              toast('Copia de tu progreso descargada.', 'ok');
            }
          }, 'Descargar mis datos'),
          el('button', {
            class: 'btn danger-zone', type: 'button',
            onclick: async () => {
              const confirmed = await openModal({
                title: 'Borrar progreso',
                message: 'Se borrarán ejercicios, simulacros, tarjetas y logros. Esta acción no se puede deshacer.',
                confirmLabel: 'Borrar todo',
                cancelLabel: 'Cancelar',
                danger: true
              });
              if (!confirmed) return;
              ctx.store.resetProgress();
              toast('Progreso borrado.', 'ok');
              paint();
            }
          }, 'Borrar progreso')
        ),
        el('p', { class: 'small muted mt-3' },
          'El progreso local se guarda por cuenta en este navegador. Si borras los datos del sitio, se recupera al iniciar sesión; el chat y las valoraciones no se sincronizan.'
        )
      )
    );
  }
}
