/* Command palette, búsqueda global y atajos de teclado. */
import { DEFAULT_CARDS } from './data/flashcards.js';
import { EXERCISES } from './data/exercises.js';
import { subjectLabel, subjectsForCourse } from './curriculum.js';
import { buildIntelligence } from './intelligence.js';
import { animate, prefersReducedMotion } from './motion.js';
import { el, normalize } from './utils.js';

const VIEW_COMMANDS = [
  ['inicio', 'Inicio', 'i'],
  ['plan', 'Plan', 'p'],
  ['tutor', 'Tutor IA', 't'],
  ['practicar', 'Practicar', 'r'],
  ['simulacro', 'Simulacro EBAU', 'e'],
  ['tarjetas', 'Tarjetas', 'f'],
  ['progreso', 'Progreso', 'o']
];

function shortcutFor(view) {
  return VIEW_COMMANDS.find(([id]) => id === view)?.[2] || '';
}

function truncate(text, max = 76) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  return value.length > max ? value.slice(0, max - 1) + '…' : value;
}

function buildResults(ctx, query) {
  const courseId = ctx.courseId();
  const subjects = subjectsForCourse(courseId);
  const data = buildIntelligence({ state: ctx.store.getState(), courseId });
  const commands = VIEW_COMMANDS.map(([view, label, key]) => ({
    id: `view-${view}`,
    group: 'Navegar',
    label,
    hint: key ? `g ${key}` : '',
    keywords: `ir abrir ${label}`,
    run: () => ctx.navigate(view)
  }));

  commands.push(
    {
      id: 'smart-practice',
      group: 'Estudiar',
      label: data.recommendation.kind === 'start' ? 'Empezar una práctica corta' : `Practicar ${data.recommendation.title}`,
      hint: `${data.recommendation.minutes} min`,
      keywords: `practicar debil recomendacion ${data.recommendation.title}`,
      run: () => ctx.navigate('practicar', { subject: data.recommendation.subjectId, topic: data.recommendation.topic || '' })
    },
    {
      id: 'smart-exam',
      group: 'Estudiar',
      label: 'Generar simulacro inteligente',
      hint: 'según tus puntos débiles',
      keywords: 'examen simulacro inteligente debil',
      run: () => ctx.navigate('simulacro', { smart: '1' })
    },
    {
      id: 'cards-due',
      group: 'Estudiar',
      label: data.overall.dueCards ? `Repasar ${data.overall.dueCards} tarjetas pendientes` : 'Abrir tarjetas de repaso',
      hint: 'espaciado',
      keywords: 'tarjetas repaso espaciado memoria',
      run: () => ctx.navigate('tarjetas')
    },
    {
      id: 'theme',
      group: 'Apariencia',
      label: 'Cambiar tema claro / oscuro',
      hint: 'tema',
      keywords: 'tema oscuro claro apariencia',
      run: () => ctx.toggleTheme()
    },
    ...[
      ['cobalt', 'Cobalto'],
      ['forest', 'Bosque'],
      ['plum', 'Ciruela'],
      ['amber', 'Ámbar']
    ].map(([accent, label]) => ({
      id: `accent-${accent}`,
      group: 'Apariencia',
      label: `Acento ${label}`,
      hint: 'color',
      keywords: `tema acento color ${label.toLowerCase()}`,
      run: () => ctx.setAccent(accent)
    })),
    {
      id: 'onboarding',
      group: 'Ajustes',
      label: 'Configurar curso, objetivo y tiempo',
      hint: 'onboarding',
      keywords: 'objetivo curso tiempo configurar onboarding',
      run: () => ctx.openOnboarding()
    },
    {
      id: 'dashboard',
      group: 'Ajustes',
      label: 'Personalizar inicio',
      hint: 'widgets',
      keywords: 'dashboard inicio widgets personalizar mostrar ocultar',
      run: () => ctx.openDashboardSettings()
    },
    {
      id: 'notifications',
      group: 'Ajustes',
      label: 'Abrir notificaciones',
      hint: 'n',
      keywords: 'notificaciones avisos pendientes',
      run: () => ctx.openNotifications()
    },
    {
      id: 'offline',
      group: 'Ajustes',
      label: 'Estado del modo offline',
      hint: 'service worker',
      keywords: 'offline sin conexion descargado service worker',
      run: () => ctx.showOfflineStatus?.()
    }
  );

  const subjectResults = subjects.map(subject => ({
    id: `subject-${subject.id}`,
    group: 'Asignaturas',
    label: subjectLabel(subject.id, courseId),
    hint: subject.description,
    mark: subject.mark || '',
    keywords: `${subject.name} ${subject.description} ${subjectLabel(subject.id, courseId)}`,
    run: () => ctx.navigate('practicar', { subject: subject.id })
  }));

  const q = normalize(query);
  const exerciseResults = q.length < 2 ? [] : EXERCISES
    .filter(exercise => exercise.courses.includes(courseId))
    .filter(exercise => normalize(`${exercise.prompt} ${exercise.topic} ${subjectLabel(exercise.subject, courseId)}`).includes(q))
    .slice(0, 6)
    .map(exercise => ({
      id: `exercise-${exercise.id}`,
      group: 'Ejercicios',
      label: truncate(exercise.prompt),
      hint: `${subjectLabel(exercise.subject, courseId)} · ${exercise.topic}`,
      mark: 'E',
      keywords: exercise.prompt,
      run: () => ctx.navigate('practicar', { subject: exercise.subject, topic: exercise.topic })
    }));

  const cardResults = q.length < 2 ? [] : DEFAULT_CARDS
    .filter(card => card.front && normalize(`${card.front} ${card.back || ''}`).includes(q))
    .slice(0, 4)
    .map(card => ({
      id: `card-${card.id}`,
      group: 'Tarjetas',
      label: truncate(card.front),
      hint: 'Tarjeta de repaso',
      mark: 'T',
      keywords: card.front,
      run: () => ctx.navigate('tarjetas')
    }));

  return [...commands, ...subjectResults, ...exerciseResults, ...cardResults]
    .filter(result => !q || normalize(`${result.label} ${result.hint || ''} ${result.keywords || ''} ${result.group}`).includes(q))
    .slice(0, 24);
}

function isTypingTarget(target) {
  return Boolean(target?.closest?.('input, textarea, select, [contenteditable="true"]'));
}

let openPalette = null;

export function openCommandPalette(ctx, initialQuery = '') {
  if (openPalette) {
    openPalette();
    return;
  }
  const previousFocus = document.activeElement;
  const input = el('input', {
    type: 'search',
    class: 'palette-input',
    placeholder: 'Busca una asignatura, un ejercicio o un comando…',
    'aria-label': 'Buscar comandos, asignaturas y ejercicios',
    role: 'combobox',
    'aria-expanded': 'true',
    'aria-controls': 'palette-results',
    autocomplete: 'off',
    spellcheck: 'false'
  });
  input.value = initialQuery;
  const resultsBox = el('div', {
    id: 'palette-results',
    class: 'palette-results',
    role: 'listbox',
    'aria-label': 'Resultados'
  });
  const dialog = el('div', {
    class: 'palette',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Command palette'
  },
    el('div', { class: 'palette-head' },
      el('span', { class: 'palette-glyph', 'aria-hidden': 'true' }, '⌘'),
      input,
      el('button', {
        class: 'icon-btn palette-close', type: 'button', 'aria-label': 'Cerrar búsqueda',
        onclick: () => close()
      }, 'Esc')
    ),
    resultsBox,
    el('div', { class: 'palette-foot' },
      el('span', null, '↑↓ navegar'), el('span', null, '↵ abrir'), el('span', null, 'esc cerrar')
    )
  );
  const overlay = el('div', { class: 'palette-overlay' }, dialog);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  input.focus();
  input.select();

  let results = [];
  let selected = 0;

  function render() {
    results = buildResults(ctx, input.value);
    selected = Math.min(selected, Math.max(0, results.length - 1));
    resultsBox.replaceChildren();
    if (!results.length) {
      resultsBox.append(el('p', { class: 'palette-empty' }, 'Sin resultados. Prueba con una asignatura, un tema o «plan».'));
      return;
    }
    let lastGroup = '';
    results.forEach((result, index) => {
      if (result.group !== lastGroup) {
        lastGroup = result.group;
        resultsBox.append(el('div', { class: 'palette-group', role: 'presentation' }, result.group));
      }
      const option = el('button', {
        type: 'button',
        class: `palette-result ${index === selected ? 'is-selected' : ''}`,
        role: 'option',
        id: `palette-option-${index}`,
        'aria-selected': String(index === selected),
        onclick: () => run(result)
      },
        el('span', { class: 'palette-result-mark', 'aria-hidden': 'true' }, result.mark || '↗'),
        el('span', { class: 'palette-result-text' },
          el('strong', null, result.label),
          result.hint ? el('span', null, result.hint) : null
        ),
        result.hint ? el('kbd', null, result.hint.length < 8 ? result.hint : '') : null
      );
      option.addEventListener('mouseenter', () => select(index));
      resultsBox.append(option);
    });
    updateSelection();
  }

  function updateSelection() {
    const options = resultsBox.querySelectorAll('.palette-result');
    options.forEach((option, index) => {
      option.classList.toggle('is-selected', index === selected);
      option.setAttribute('aria-selected', String(index === selected));
    });
    input.setAttribute('aria-activedescendant', results.length ? `palette-option-${selected}` : '');
    options[selected]?.scrollIntoView({ block: 'nearest' });
  }

  function select(index) {
    if (!results.length) return;
    selected = (index + results.length) % results.length;
    updateSelection();
  }

  function run(result) {
    close();
    result?.run?.();
  }

  input.addEventListener('input', () => { selected = 0; render(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); select(selected + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); select(selected - 1); }
    else if (event.key === 'Enter') { event.preventDefault(); run(results[selected]); }
    else if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (event.key === 'Tab') { event.preventDefault(); input.focus(); }
  });
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  const onKey = event => { if (event.key === 'Escape') { event.preventDefault(); close(); } };
  document.addEventListener('keydown', onKey);

  function close() {
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
    openPalette = null;
    const restore = () => {
      overlay.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
    if (prefersReducedMotion() || document.hidden) {
      restore();
      return;
    }
    window.setTimeout(restore, 300);
    animate(overlay, { opacity: [1, 0] }, {
      duration: 0.14,
      easing: 'ease-in',
      onComplete: restore
    });
  }

  openPalette = () => close();
  animate(overlay, { opacity: [0, 1] }, { duration: 0.16, easing: 'ease-out' });
  animate(dialog, {
    opacity: [0, 1],
    transform: ['translateY(8px) scale(0.98)', 'translateY(0) scale(1)']
  }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
  render();
}

export function initCommandPalette(ctx) {
  for (const trigger of document.querySelectorAll('[data-command-open]')) {
    trigger.addEventListener('click', () => openCommandPalette(ctx));
  }

  let pendingG = false;
  let pendingTimer = null;

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (document.querySelector('.onboarding-overlay')) return;
      openCommandPalette(ctx);
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;
    if (document.querySelector('.palette-overlay, .onboarding-overlay, .notif-overlay')) return;
    if (event.key === '/') {
      event.preventDefault();
      openCommandPalette(ctx);
      return;
    }
    if (event.key === 'Escape' && pendingG) {
      pendingG = false;
      clearTimeout(pendingTimer);
      return;
    }
    if (event.key.toLowerCase() === 'g' && !pendingG) {
      pendingG = true;
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => { pendingG = false; }, 900);
      return;
    }
    if (event.key.toLowerCase() === 'n') {
      event.preventDefault();
      ctx.openNotifications();
      return;
    }
    if (pendingG) {
      pendingG = false;
      clearTimeout(pendingTimer);
      const match = VIEW_COMMANDS.find(([, , key]) => key === event.key.toLowerCase());
      if (match) {
        event.preventDefault();
        ctx.navigate(match[0]);
      }
    }
  });
}
