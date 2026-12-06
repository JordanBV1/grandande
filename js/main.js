/* Arranque de Grandande: enrutador, cabecera, tema y transiciones. */
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import { COURSES, courseLabel } from './curriculum.js';
import {
  animate,
  animateCounters,
  animateView,
  drawSvgIcons,
  prefersReducedMotion,
  revealOnScroll,
  setupAmbient,
  setupTilt
} from './motion.js';
import {
  authConfigured,
  getSession,
  isRecoveryFlow,
  setupAccountUI,
  showAuthScreen
} from './auth.js';
import { initCommandPalette } from './command-palette.js';
import { openDashboardSettings } from './dashboard-settings.js';
import { initNotificationCenter } from './notifications.js';
import { openOnboarding, shouldShowOnboarding } from './onboarding.js';
import { createStore } from './store.js';
import { toast } from './ui.js';
import { setupNative } from './native.js';
import { render as renderHome } from './views/home.js';
import { render as renderPlan } from './views/plan.js';
import { render as renderTutor } from './views/tutor.js';
import { render as renderPractice } from './views/practice.js';
import { render as renderExam } from './views/exam.js';
import { render as renderFlashcards } from './views/flashcards.js';
import { render as renderProgress } from './views/progress.js';

const store = createStore();

const VIEWS = {
  inicio: { render: renderHome, title: 'Inicio' },
  plan: { render: renderPlan, title: 'Plan' },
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
  navigate,
  applyAccent,
  setAccent,
  toggleTheme,
  applyPreferences: syncPreferences,
  rerender: () => renderRoute(),
  openOnboarding: () => openOnboarding(ctx),
  openDashboardSettings: () => openDashboardSettings(ctx),
  openNotifications: () => {},
  showOfflineStatus
};

function applyAccent(accent) {
  const value = ['forest', 'plum', 'amber'].includes(accent) ? accent : 'cobalt';
  document.documentElement.dataset.accent = value;
}

function setAccent(accent) {
  store.setAccent(accent);
  applyAccent(accent);
  toast('Acento actualizado.', 'ok');
}

function toggleTheme() {
  const next = resolveTheme(store.getState().settings.theme) === 'dark' ? 'light' : 'dark';
  store.setTheme(next);
  applyTheme(next);
}

function syncPreferences() {
  const settings = store.getState().settings;
  applyTheme(settings.theme);
  applyAccent(settings.accent);
  for (const select of document.querySelectorAll('.course-select')) select.value = settings.courseId;
}

async function showOfflineStatus() {
  if (!('serviceWorker' in navigator)) {
    toast('Este navegador no permite el modo offline.', 'bad');
    return;
  }
  const registration = await navigator.serviceWorker.getRegistration();
  toast(
    registration
      ? 'Modo offline activo: la app queda guardada en este navegador.'
      : 'El modo offline se activa en la versión publicada (requiere HTTPS).',
    registration ? 'ok' : 'bad'
  );
}

function registerServiceWorker() {
  if (window.Capacitor?.isNativePlatform?.()) return;
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch(error => console.warn('Grandande: no se pudo activar el modo offline.', error));
}

const VIEW_ORDER = ['inicio', 'plan', 'tutor', 'practicar', 'simulacro', 'tarjetas', 'progreso'];
let cleanup = null;
let lastView = null;
let hasRendered = false;
let navReady = false;
let resizeTimer = null;
let sharedTransition = null;

function parseHash() {
  const raw = decodeURIComponent(window.location.hash.replace(/^#\/?/, '')) || 'inicio';
  const [name, query] = raw.split('?');
  const view = VIEWS[name] ? name : 'inicio';
  const params = {};
  if (query) new URLSearchParams(query).forEach((value, key) => { params[key] = value; });
  return { view, params };
}

function navigate(view, params = {}, options = {}) {
  if (options.shared && !prefersReducedMotion()) {
    try {
      sharedTransition = {
        clone: options.shared.cloneNode(true),
        rect: options.shared.getBoundingClientRect(),
        subjectId: options.subjectId || ''
      };
    } catch {
      sharedTransition = null;
    }
  } else if (!options.shared) {
    sharedTransition = null;
  }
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
  setupTilt(main);
  playSharedTransition(main);
  updateNavIndicator();
  lastView = route.view;
  hasRendered = true;
  if (focus) main.focus({ preventScroll: true });
}

function playSharedTransition(main) {
  if (!sharedTransition) return;
  const transition = sharedTransition;
  sharedTransition = null;
  if (document.hidden) return;
  const destination = transition.subjectId
    ? main.querySelector(`[data-subject="${transition.subjectId}"]`)
    : null;
  if (!destination) return;
  const target = destination.getBoundingClientRect();
  if (!target.width || !target.height) return;

  const clone = transition.clone;
  clone.classList.add('shared-clone');
  clone.setAttribute('aria-hidden', 'true');
  clone.removeAttribute('data-tilt-ready');
  clone.style.transform = 'none';
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${transition.rect.left}px`,
    top: `${transition.rect.top}px`,
    width: `${transition.rect.width}px`,
    height: `${transition.rect.height}px`,
    margin: '0',
    zIndex: '100',
    pointerEvents: 'none'
  });
  document.body.appendChild(clone);

  const removeClone = () => {
    if (clone.isConnected) clone.remove();
  };
  window.setTimeout(removeClone, 700);
  animate(clone, {
    left: `${target.left}px`,
    top: `${target.top}px`,
    width: `${target.width}px`,
    height: `${target.height}px`,
    opacity: [1, 0.85]
  }, {
    duration: 0.48,
    easing: [0.22, 1, 0.36, 1],
    onComplete: removeClone
  });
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
    if (!navReady || prefersReducedMotion() || document.hidden) {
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
  window.dispatchEvent(new CustomEvent('grandande:theme', { detail: { theme: resolved } }));
}

function setupTheme() {
  applyTheme(store.getState().settings.theme);
  applyAccent(store.getState().settings.accent);
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.addEventListener('click', toggleTheme);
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
  setupAmbient();
  drawSvgIcons();
  initNotificationCenter(ctx);
  initCommandPalette(ctx);
  setupNative().catch(() => {});
  registerServiceWorker();
  window.addEventListener('hashchange', () => renderRoute(true));
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateNavIndicator, 120);
  });
}

function maybeOnboarding() {
  if (shouldShowOnboarding(store.getState())) {
    window.setTimeout(() => openOnboarding(ctx), 450);
  }
}

let launched = false;

async function launchApp(userId) {
  if (launched) return;
  launched = true;
  store.setScope(userId || null);
  document.documentElement.classList.remove('auth-pending');
  document.body.style.overflow = '';
  boot();
  try { await setupAccountUI(ctx); } catch (error) { console.warn('Grandande: no se pudo preparar la cuenta.', error); }
  maybeOnboarding();
}

async function start() {
  if (!authConfigured) {
    if (sessionStorage.getItem('grandande.guest') === '1') {
      await launchApp();
      return;
    }
    showAuthScreen({
      setup: true,
      onGuest: () => { launchApp(); }
    });
    return;
  }

  if (isRecoveryFlow()) {
    showAuthScreen({ mode: 'recovery' });
    return;
  }

  try {
    const session = await getSession();
    if (!session) {
      showAuthScreen();
      return;
    }
    await launchApp(session.user.id);
  } catch (error) {
    console.error('Grandande: no se pudo comprobar la sesión.', error);
    showAuthScreen({
      error: 'No se pudo comprobar la sesión. Revisa la configuración de Supabase y vuelve a intentarlo.'
    });
  }
}

start();
