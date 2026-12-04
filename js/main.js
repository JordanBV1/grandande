/* Arranque de Grandande: enrutador, cabecera, tema y transiciones. */
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import { COURSES, courseLabel } from './curriculum.js';
import {
  animate,
  animateCounters,
  animateView,
  prefersReducedMotion,
  revealOnScroll
} from './motion.js';
import { createStore } from './store.js';
import { render as renderHome } from './views/home.js';
import { render as renderTutor } from './views/tutor.js';
import { render as renderPractice } from './views/practice.js';
import { render as renderExam } from './views/exam.js';
import { render as renderFlashcards } from './views/flashcards.js';
import { render as renderProgress } from './views/progress.js';

const store = createStore();

const VIEWS = {
  inicio: { render: renderHome, title: 'Inicio' },
  tutor: { render: renderTutor, title: 'Tutor IA' },
  practicar: { render: renderPractice, title: 'Practicar' },
  simulacro: { render: renderExam, title: 'Simulacro EBAU' },
  tarjetas: { render: renderFlashcards, title: 'Tarjetas' },
  progreso: { render: renderProgress, title: 'Mi progreso' }
};

const ctx = {
  store,
  route: { view: 'inicio', params: {} },
  courseId: () => store.getState().settings.courseId,
  courseLabel,
  navigate
};

const VIEW_ORDER = ['inicio', 'tutor', 'practicar', 'simulacro', 'tarjetas', 'progreso'];
let cleanup = null;
let lastView = null;
let hasRendered = false;
let navReady = false;
let resizeTimer = null;

function parseHash() {
  const raw = decodeURIComponent(window.location.hash.replace(/^#\/?/, '')) || 'inicio';
  const [name, query] = raw.split('?');
  const view = VIEWS[name] ? name : 'inicio';
  const params = {};
  if (query) new URLSearchParams(query).forEach((value, key) => { params[key] = value; });
  return { view, params };
}

function navigate(view, params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== null && value !== undefined && value !== '')
  ).toString();
  window.location.hash = '#/' + view + (query ? '?' + query : '');
}

function renderRoute(focus = false) {
  if (cleanup) {
    try { cleanup(); } catch (error) { console.warn('Error al limpiar la vista anterior.', error); }
    cleanup = null;
  }

  const route = parseHash();
  const previousView = lastView;
  const direction = !hasRendered
    ? 'none'
    : (VIEW_ORDER.indexOf(route.view) >= VIEW_ORDER.indexOf(previousView) ? 'forward' : 'back');
  ctx.route = route;

  for (const link of document.querySelectorAll('[data-view]')) {
    if (link.dataset.view === route.view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  const entry = VIEWS[route.view];
  document.title = `${entry.title} · Grandande`;
  const main = document.getElementById('main');
  const result = entry.render(main, ctx);
  cleanup = typeof result === 'function' ? result : null;

  window.scrollTo(0, 0);
  animateView(main, direction);
  revealOnScroll(main);
  animateCounters(main);
  updateNavIndicator();
  lastView = route.view;
  hasRendered = true;
  if (focus) main.focus({ preventScroll: true });
}

function updateNavIndicator() {
  for (const nav of document.querySelectorAll('.side-nav, .bottom-nav')) {
    if (!nav || getComputedStyle(nav).display === 'none') continue;
    let indicator = nav.querySelector('.nav-indicator');
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'nav-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      nav.prepend(indicator);
    }
    const active = nav.querySelector('[aria-current="page"]');
    if (!active) {
      indicator.style.opacity = '0';
      continue;
    }
    const position = {
      left: `${active.offsetLeft}px`,
      top: `${active.offsetTop}px`,
      width: `${active.offsetWidth}px`,
      height: `${active.offsetHeight}px`
    };
    if (!navReady || prefersReducedMotion()) {
      Object.assign(indicator.style, position, { opacity: '1' });
    } else {
      animate(indicator, { ...position, opacity: 1 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
    }
  }
  navReady = true;
}

function setupCourseSelect() {
  const selects = document.querySelectorAll('.course-select');
  const current = store.getState().settings.courseId;
  for (const select of selects) {
    select.replaceChildren(
      ...COURSES.map(course => {
        const option = document.createElement('option');
        option.value = course.id;
        option.textContent = course.label;
        option.selected = course.id === current;
        return option;
      })
    );
    select.addEventListener('change', () => {
      const value = select.value;
      for (const other of selects) other.value = value;
      store.setCourse(value);
      renderRoute();
    });
  }
}

function resolveTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.textContent = resolved === 'dark' ? '☀️' : '🌙';
    button.setAttribute('aria-label', resolved === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    button.setAttribute('title', resolved === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
  }
}

function setupTheme() {
  applyTheme(store.getState().settings.theme);
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.addEventListener('click', () => {
      const next = resolveTheme(store.getState().settings.theme) === 'dark' ? 'light' : 'dark';
      store.setTheme(next);
      applyTheme(next);
    });
  }
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (store.getState().settings.theme === 'auto') applyTheme('auto');
  });
}

function boot() {
  setupCourseSelect();
  setupTheme();
  if (!window.location.hash) window.history.replaceState(null, '', '#/inicio');
  renderRoute();
  window.addEventListener('hashchange', () => renderRoute(true));
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateNavIndicator, 120);
  });
}

boot();
