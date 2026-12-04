/* Autenticación con Supabase y sincronización opcional del progreso.
   La anon key es pública; la seguridad real depende de las políticas RLS. */
import { canAutoSync, hasProgress, syncableState } from './cloud.js';
import { animate, prefersReducedMotion } from './motion.js';
import { toast } from './ui.js';
import { el } from './utils.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const authConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let clientPromise = null;
let cloudSync = null;

async function getClient() {
  if (!authConfigured) return null;
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js')
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        db: { schema: 'api' },
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce'
        }
      }))
      .catch(error => {
        clientPromise = null;
        throw error;
      });
  }
  return clientPromise;
}

function appBase() {
  return `${window.location.origin}${window.location.pathname}`;
}

function recoveryRedirect() {
  const url = new URL(appBase());
  url.searchParams.set('auth', 'recovery');
  return url.href;
}

export function isRecoveryFlow() {
  const params = new URLSearchParams(window.location.search);
  return params.get('auth') === 'recovery' || window.location.hash.includes('type=recovery');
}

export async function getSession() {
  const client = await getClient();
  if (!client) return null;
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return data.session || null;
}

export async function signOut() {
  const client = await getClient();
  try { await client?.auth.signOut(); } catch { /* la sesión local se limpia igualmente */ }
  document.documentElement.classList.add('auth-pending');
  window.location.reload();
}

function authError(error) {
  const message = String(error?.message || error || '');
  const rules = [
    [/Invalid login credentials/i, 'Correo o contraseña incorrectos.'],
    [/Email not confirmed/i, 'Confirma tu correo antes de entrar.'],
    [/User already registered/i, 'Ya existe una cuenta con ese correo.'],
    [/Password should be at least/i, 'La contraseña es demasiado corta.'],
    [/Unable to validate email address/i, 'El correo no es válido.'],
    [/rate limit|too many requests/i, 'Demasiados intentos. Espera un momento.'],
    [/Invalid or expired token/i, 'El enlace ha caducado. Pide uno nuevo.']
  ];
  for (const [pattern, text] of rules) {
    if (pattern.test(message)) return text;
  }
  return message || 'No se pudo completar la operación. Inténtalo de nuevo.';
}

function field(label, input, hint) {
  return el('label', { class: 'auth-field' },
    el('span', { class: 'field-label' }, label),
    input,
    hint ? el('span', { class: 'muted small' }, hint) : null
  );
}

export function showAuthScreen({ mode = 'signin', message = '', error = '', setup = false, onGuest } = {}) {
  document.documentElement.classList.add('auth-pending');
  document.body.style.overflow = 'hidden';
  document.querySelector('.auth-screen')?.remove();

  let currentMode = setup ? 'setup' : mode;
  const tabs = el('div', { class: 'auth-tabs', role: 'tablist', 'aria-label': 'Acceso' });
  const formArea = el('div', { class: 'auth-form-area' });
  const titleNode = el('h2');
  const messageNode = el('p', {
    class: 'auth-message',
    role: 'status',
    'aria-live': 'polite'
  });

  const setMessage = (text, tone = '') => {
    messageNode.textContent = text || '';
    messageNode.className = `auth-message ${tone}`;
  };
  setMessage(message || error, error ? 'bad' : message ? 'ok' : '');

  function renderTabs() {
    titleNode.textContent = currentMode === 'setup'
      ? 'Conecta tus cuentas'
      : currentMode === 'signup'
        ? 'Crea tu cuenta'
        : currentMode === 'reset'
          ? 'Recupera el acceso'
          : currentMode === 'recovery'
            ? 'Nueva contraseña'
            : 'Entra en Grandande';
    tabs.replaceChildren();
    const showTabs = currentMode === 'signin' || currentMode === 'signup';
    tabs.hidden = !showTabs;
    if (!showTabs) return;
    for (const [id, label] of [['signin', 'Entrar'], ['signup', 'Crear cuenta']]) {
      tabs.append(el('button', {
        type: 'button',
        class: `auth-tab ${currentMode === id ? 'is-active' : ''}`,
        role: 'tab',
        'aria-selected': String(currentMode === id),
        onclick: () => { currentMode = id; setMessage(''); render(); }
      }, label));
    }
  }

  function render() {
    renderTabs();
    formArea.replaceChildren();
    if (currentMode === 'setup') {
      formArea.append(el('div', { class: 'auth-setup' },
        el('p', null, 'El acceso con cuentas ya está implementado. Para activarlo, el responsable del proyecto debe conectar Supabase.'),
        el('pre', { class: 'auth-setup-code' }, 'VITE_SUPABASE_URL=https://tu-proyecto.supabase.co\nVITE_SUPABASE_ANON_KEY=tu-publishable-key'),
        el('p', { class: 'muted small' }, 'Ejecuta supabase/schema.sql y añade las Redirect URLs en Authentication. Después, recarga la app.'),
        el('div', { class: 'auth-setup-actions' },
          el('button', {
            class: 'btn btn-primary', type: 'button',
            onclick: () => {
              sessionStorage.setItem('grandande.guest', '1');
              document.documentElement.classList.remove('auth-pending');
              document.body.style.overflow = '';
              document.querySelector('.auth-screen')?.remove();
              onGuest?.();
            }
          }, 'Continuar en modo local'),
          el('button', {
            class: 'btn', type: 'button',
            onclick: () => window.location.reload()
          }, 'Ya está configurado: recargar')
        ),
        el('p', { class: 'auth-note' }, 'El modo local mantiene el progreso en este navegador. Cuando Supabase esté configurado, el login será obligatorio.')
      ));
      return;
    }
    const isSignup = currentMode === 'signup';
    const isReset = currentMode === 'reset';
    const isRecovery = currentMode === 'recovery';
    const email = isRecovery ? null : el('input', {
      type: 'email',
      class: 'input',
      name: 'email',
      autocomplete: 'email',
      required: true,
      placeholder: 'tu@correo.com'
    });
    const password = el('input', {
      type: 'password',
      class: 'input',
      name: 'password',
      autocomplete: isSignup || isRecovery ? 'new-password' : 'current-password',
      required: true,
      minlength: isSignup || isRecovery ? 8 : null,
      placeholder: isSignup || isRecovery ? 'Mínimo 8 caracteres' : 'Tu contraseña'
    });
    const confirm = (isSignup || isRecovery) ? el('input', {
      type: 'password',
      class: 'input',
      name: 'confirm',
      autocomplete: 'new-password',
      required: true,
      minlength: 8,
      placeholder: 'Repite la contraseña'
    }) : null;
    const consent = isSignup ? el('input', { type: 'checkbox', name: 'consent' }) : null;
    const submit = el('button', {
      class: 'btn btn-primary auth-submit',
      type: 'submit'
    }, isSignup ? 'Crear cuenta' : isReset ? 'Enviar enlace' : isRecovery ? 'Guardar contraseña' : 'Entrar');

    const form = el('form', { class: 'auth-form' },
      email ? field('Correo electrónico', email) : null,
      !isReset ? field('Contraseña', password) : null,
      confirm ? field('Repite la contraseña', confirm) : null,
      consent ? el('label', { class: 'auth-consent' },
        consent,
        el('span', null, 'Tengo 14 años o más y acepto el tratamiento de mi correo para crear la cuenta. Si soy menor, cuento con autorización de mi tutor legal.')
      ) : null,
      messageNode,
      submit,
      el('div', { class: 'auth-links' },
        currentMode === 'signin' ? el('button', {
          type: 'button', class: 'auth-link',
          onclick: () => { currentMode = 'reset'; setMessage(''); render(); }
        }, 'He olvidado mi contraseña') : null,
        currentMode === 'signup' ? el('span', { class: 'auth-note' }, 'Recibirás un correo para confirmar la cuenta.') : null,
        currentMode === 'reset' || isRecovery ? el('button', {
          type: 'button', class: 'auth-link',
          onclick: () => { currentMode = 'signin'; setMessage(''); render(); }
        }, 'Volver al acceso') : null
      )
    );

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled) return;
      if (isSignup && !consent.checked) {
        setMessage('Marca la casilla de edad y consentimiento para crear la cuenta.', 'bad');
        return;
      }
      if ((isSignup || isRecovery) && password.value !== confirm.value) {
        setMessage('Las contraseñas no coinciden.', 'bad');
        return;
      }
      if ((isSignup || isRecovery) && password.value.length < 8) {
        setMessage('La contraseña debe tener al menos 8 caracteres.', 'bad');
        return;
      }
      setMessage('');
      submit.disabled = true;
      submit.textContent = 'Un momento…';
      try {
        const client = await getClient();
        if (!client) throw new Error('Supabase no está configurado.');
        if (isReset) {
          const { error: resetError } = await client.auth.resetPasswordForEmail(email.value.trim(), {
            redirectTo: recoveryRedirect()
          });
          if (resetError) throw resetError;
          setMessage('Te hemos enviado un enlace para restablecer la contraseña.', 'ok');
          submit.textContent = 'Enlace enviado';
          return;
        }
        if (isRecovery) {
          const { error: updateError } = await client.auth.updateUser({ password: password.value });
          if (updateError) throw updateError;
          setMessage('Contraseña actualizada. Entrando…', 'ok');
          window.setTimeout(() => window.location.reload(), 900);
          return;
        }
        if (isSignup) {
          const { data, error: signupError } = await client.auth.signUp({
            email: email.value.trim(),
            password: password.value,
            options: { emailRedirectTo: appBase() }
          });
          if (signupError) throw signupError;
          if (data.session) {
            window.location.reload();
            return;
          }
          currentMode = 'signin';
          render();
          setMessage('Cuenta creada. Revisa tu correo para confirmarla y después entra.', 'ok');
          return;
        }
        const { error: loginError } = await client.auth.signInWithPassword({
          email: email.value.trim(),
          password: password.value
        });
        if (loginError) throw loginError;
        window.location.reload();
      } catch (caught) {
        setMessage(authError(caught), 'bad');
        submit.disabled = false;
        submit.textContent = isSignup ? 'Crear cuenta' : isReset ? 'Enviar enlace' : isRecovery ? 'Guardar contraseña' : 'Entrar';
      }
    });

    formArea.append(form);
    (isRecovery ? password : email)?.focus();
  }

  const screen = el('section', { class: 'auth-screen', 'aria-label': 'Acceso a Grandande' },
    el('div', { class: 'auth-visual' },
      el('div', { class: 'auth-brand' },
        el('span', { class: 'logo', 'aria-hidden': 'true' }, 'G'),
        el('span', null, el('strong', null, 'Grandande'), el('small', null, 'Estudia con IA'))
      ),
      el('h1', null, 'Tu estudio, en cualquier dispositivo.'),
      el('p', null, 'Entra para sincronizar tu plan, tus ejercicios y tu progreso. Tu historial de chat se queda en este navegador.'),
      el('ul', { class: 'auth-points' },
        el('li', null, 'Plan adaptativo y mapa de conocimiento.'),
        el('li', null, 'Tutor IA y práctica con corrección.'),
        el('li', null, 'Progreso privado con políticas RLS.')
      )
    ),
    el('div', { class: 'auth-card' },
      el('div', { class: 'auth-card-head' },
        el('span', { class: 'eyebrow' }, 'Cuenta'),
        titleNode
      ),
      tabs,
      formArea,
      el('p', { class: 'auth-legal' },
        'La cuenta la gestiona Supabase. No compartas datos personales en el tutor. Si eres menor de 14 años, pide a tu padre, madre o tutor que cree la cuenta.'
      )
    )
  );

  document.body.appendChild(screen);
  render();

  if (!prefersReducedMotion() && !document.hidden) {
    animate(screen, { opacity: [0, 1] }, { duration: 0.25, easing: 'ease-out' });
    animate(screen.querySelector('.auth-card'), {
      opacity: [0, 1],
      transform: ['translateY(10px)', 'translateY(0)']
    }, { duration: 0.3, easing: [0.22, 1, 0.36, 1] });
  }
}

async function fetchCloud(client, userId) {
  const { data, error } = await client
    .from('grandande_progress')
    .select('data, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function saveCloud(client, userId, state) {
  const { error } = await client
    .from('grandande_progress')
    .upsert({
      user_id: userId,
      data: syncableState(state),
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
  if (error) throw error;
}

async function createCloudSync(ctx, client, session) {
  const userId = session.user.id;
  let enabled = false;
  let status = 'loading';
  let lastSavedAt = null;
  let timer = null;
  let errorMessage = '';

  async function save(showToast = false) {
    try {
      await saveCloud(client, userId, ctx.store.getState());
      status = 'synced';
      errorMessage = '';
      enabled = true;
      lastSavedAt = new Date();
      if (showToast) toast('Progreso guardado en la nube.', 'ok');
    } catch (error) {
      status = 'error';
      errorMessage = authError(error);
      if (showToast) toast('No se pudo guardar en la nube. Revisa la tabla y las políticas RLS.', 'bad');
    }
    return status;
  }

  async function load() {
    try {
      const remote = await fetchCloud(client, userId);
      if (!remote?.data) {
        status = 'empty';
        return false;
      }
      ctx.store.hydrate(remote.data);
      ctx.applyPreferences?.();
      ctx.rerender?.();
      status = 'synced';
      enabled = true;
      return true;
    } catch (error) {
      status = 'error';
      errorMessage = authError(error);
      return false;
    }
  }

  try {
    const remote = await fetchCloud(client, userId);
    const local = ctx.store.getState();
    const relation = canAutoSync(local, remote?.data);
    if (relation.remoteHas && !relation.localHas) {
      ctx.store.hydrate(remote.data);
      ctx.applyPreferences?.();
      ctx.rerender?.();
      enabled = true;
      status = 'synced';
    } else if (relation.localHas && !relation.remoteHas) {
      enabled = true;
      await save(false);
    } else if (relation.conflict) {
      status = 'conflict';
      enabled = false;
    } else {
      enabled = true;
      status = 'synced';
    }
  } catch (error) {
    status = 'error';
    errorMessage = authError(error);
    enabled = false;
  }

  ctx.store.subscribe(() => {
    if (!enabled) return;
    clearTimeout(timer);
    timer = setTimeout(() => save(false), 1200);
  });

  return {
    getStatus: () => status,
    getError: () => errorMessage,
    getLastSavedAt: () => lastSavedAt,
    isEnabled: () => enabled,
    save,
    load,
    enable() { enabled = true; status = 'synced'; }
  };
}

function accountOverlay(content, previousFocus) {
  let keyHandler = null;
  let overlay = null;
  const close = () => {
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    const node = overlay;
    overlay = null;
    document.body.style.overflow = '';
    const restore = () => {
      node?.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
    if (!node) return;
    if (prefersReducedMotion() || document.hidden) {
      restore();
      return;
    }
    window.setTimeout(restore, 320);
    animate(node, { opacity: [1, 0] }, {
      duration: 0.15,
      easing: 'ease-in',
      onComplete: restore
    });
  };
  const panel = el('div', {
    class: 'account-panel',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Cuenta de Grandande'
  }, content(close));
  overlay = el('div', {
    class: 'account-overlay',
    onclick: event => { if (event.target === overlay) close(); }
  }, panel);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  panel.querySelector('button')?.focus();
  keyHandler = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = [...panel.querySelectorAll('button:not(:disabled), a[href]')];
    if (!focusables.length) return;
    const index = focusables.indexOf(document.activeElement);
    event.preventDefault();
    focusables[(index + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length].focus();
  };
  document.addEventListener('keydown', keyHandler);
  if (!prefersReducedMotion() && !document.hidden) {
    animate(overlay, { opacity: [0, 1] }, { duration: 0.16, easing: 'ease-out' });
    animate(panel, {
      opacity: [0, 1],
      transform: ['translateX(20px)', 'translateX(0)']
    }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
  }
}

function syncStatusText(sync) {
  if (!sync) return 'Sincronización no disponible.';
  const status = sync.getStatus();
  if (status === 'conflict') return 'Hay progreso en la nube y en este dispositivo. Elige qué conservar.';
  if (status === 'error') return sync.getError() || 'No se pudo sincronizar. Revisa la tabla y las políticas RLS.';
  if (status === 'empty') return 'No hay progreso guardado en la nube todavía.';
  const last = sync.getLastSavedAt();
  return last ? `Sincronizado a las ${last.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}.` : 'Sincronizado.';
}

export async function setupAccountUI(ctx) {
  const session = authConfigured ? await getSession() : null;
  const buttons = [...document.querySelectorAll('[data-account-open]')];
  for (const button of buttons) {
    const initial = button.querySelector('[data-account-initial]');
    button.classList.toggle('has-session', Boolean(session));
    if (initial) initial.textContent = session?.user?.email?.[0]?.toUpperCase() || '';
    button.setAttribute('aria-label', session ? `Cuenta de ${session.user.email}` : authConfigured ? 'Iniciar sesión' : 'Configurar cuenta');
    button.addEventListener('click', () => openPanel());
  }

  if (authConfigured && session) {
    try {
      cloudSync = await createCloudSync(ctx, await getClient(), session);
    } catch (error) {
      cloudSync = {
        getStatus: () => 'error',
        getError: () => authError(error),
        getLastSavedAt: () => null,
        isEnabled: () => false,
        save: async () => 'error',
        load: async () => false,
        enable() {}
      };
    }
  }

  function openPanel() {
    const previousFocus = document.activeElement;
    if (!authConfigured) {
      accountOverlay(close => el('div', null,
        el('div', { class: 'onboarding-head' },
          el('div', null,
            el('span', { class: 'eyebrow' }, 'Cuenta'),
            el('h2', null, 'Conecta Supabase'),
            el('p', { class: 'muted small' }, 'El login está implementado, pero falta configurar el proyecto.')
          ),
          el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: close }, '✕')
        ),
        el('div', { class: 'account-body' },
          el('p', null, 'Añade las variables públicas en `.env.local` y en los secretos de GitHub Actions:'),
          el('pre', { class: 'account-code' }, 'VITE_SUPABASE_URL=https://tu-proyecto.supabase.co\nVITE_SUPABASE_ANON_KEY=tu-anon-key'),
          el('p', { class: 'muted small' }, 'Después ejecuta `supabase/schema.sql` en Supabase → SQL Editor. No uses la service_role key en el frontend.'),
          el('button', { class: 'btn', type: 'button', onclick: close }, 'Entendido')
        )
      ), previousFocus);
      return;
    }
    if (!session) {
      accountOverlay(close => el('div', null,
        el('div', { class: 'onboarding-head' },
          el('div', null,
            el('span', { class: 'eyebrow' }, 'Cuenta'),
            el('h2', null, 'Sesión no iniciada')
          ),
          el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: close }, '✕')
        ),
        el('div', { class: 'account-body' },
          el('p', { class: 'muted small' }, 'Vuelve a iniciar sesión para acceder a tu progreso.'),
          el('button', {
            class: 'btn btn-primary', type: 'button',
            onclick: () => { close(); showAuthScreen(); }
          }, 'Ir al acceso')
        )
      ), previousFocus);
      return;
    }

    const sync = cloudSync;
    accountOverlay(close => {
      const status = el('p', { class: 'account-status muted small' }, syncStatusText(sync));
      const saveBtn = el('button', { class: 'btn btn-sm', type: 'button' }, 'Guardar ahora');
      const loadBtn = el('button', { class: 'btn btn-sm', type: 'button' }, 'Cargar de la nube');
      let confirmLoad = false;
      saveBtn.addEventListener('click', async () => {
        if (!sync) return;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Guardando…';
        await sync.save(true);
        saveBtn.disabled = false;
        saveBtn.textContent = 'Guardar ahora';
        status.textContent = syncStatusText(sync);
      });
      loadBtn.addEventListener('click', async () => {
        if (!sync) return;
        if (!confirmLoad) {
          confirmLoad = true;
          loadBtn.textContent = '¿Sobrescribir este dispositivo?';
          loadBtn.classList.add('btn-danger');
          return;
        }
        close();
        const loaded = await sync.load();
        if (loaded) toast('Progreso cargado desde la nube.', 'ok');
        else toast('No se pudo cargar el progreso de la nube.', 'bad');
      });

      return el('div', null,
        el('div', { class: 'onboarding-head' },
          el('div', null,
            el('span', { class: 'eyebrow' }, 'Cuenta'),
            el('h2', null, 'Tu cuenta'),
            el('p', { class: 'muted small' }, session.user.email)
          ),
          el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: close }, '✕')
        ),
        el('div', { class: 'account-body' },
          el('div', { class: 'account-email' },
            el('span', { class: 'account-avatar' }, session.user.email?.[0]?.toUpperCase() || 'G'),
            el('div', null,
              el('strong', null, session.user.email),
              el('span', { class: 'muted small' }, 'Sesión iniciada')
            )
          ),
          status,
          el('div', { class: 'account-actions' }, saveBtn, loadBtn),
          el('p', { class: 'muted small' }, 'Se sincronizan ejercicios, simulacros, tarjetas, plan y ajustes. El historial de chat y las valoraciones no se suben.'),
          el('button', {
            class: 'btn danger-zone', type: 'button',
            onclick: async () => { close(); await signOut(); }
          }, 'Cerrar sesión')
        )
      );
    }, previousFocus);
  }
}
