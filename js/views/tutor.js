/* Tutor IA: conversación, acciones rápidas y contexto de curso/asignatura. */
import { getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { askTutor, errorMessage } from '../services/tutor.js';
import { toast } from '../ui.js';
import { clear, el, miniMarkdown } from '../utils.js';

const WELCOME = '¡Hola! Soy el tutor de Grandande. Te ayudo con ESO, Bachillerato y la EBAU: puedo explicarte un tema desde cero, resolver un ejercicio paso a paso, generar práctica o corregir tu respuesta. ¿Por dónde empezamos?';

export function render(root, ctx) {
  const courseId = ctx.courseId();
  const subjects = subjectsForCourse(courseId);
  let subjectId = ctx.route.params.subject || subjects[0]?.id || '';
  let messages = [...(ctx.store.getState().chat.history || [])];
  let pending = false;
  let controller = null;

  const chat = el('div', { class: 'chat', id: 'chat', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversación con el tutor' });
  const composer = el('textarea', {
    rows: 1,
    placeholder: 'Pregunta un tema, pega un ejercicio o pide un repaso…',
    'aria-label': 'Mensaje para el tutor',
    maxlength: 2000
  });
  const sendBtn = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Enviar');
  const form = el('form', { class: 'composer' }, composer, sendBtn);

  const subjectSelect = el('select', { 'aria-label': 'Asignatura de contexto' },
    ...subjects.map(subject => el('option', { value: subject.id, selected: subject.id === subjectId }, subjectLabel(subject.id, courseId)))
  );
  subjectSelect.addEventListener('change', () => { subjectId = subjectSelect.value; });

  const clearBtn = el('button', { class: 'btn btn-sm btn-ghost', type: 'button' }, 'Nueva conversación');

  const quick = el('div', { class: 'chips' },
    quickChip('Repaso guiado', () => send(buildPrompt('repaso'), 'repaso')),
    quickChip('Paso a paso', () => {
      composer.value = composer.value || 'Explícame paso a paso este contenido: ';
      composer.focus();
    }),
    quickChip('Generar ejercicios', () => send(buildPrompt('ejercicios'), 'ejercicios')),
    quickChip('Resumen y esquema', () => send(buildPrompt('resumen'), 'resumen'))
  );

  clear(root).appendChild(el('div', { class: 'stack' },
    el('header', { class: 'page-head' },
      el('h2', null, 'Tutor IA'),
      el('p', null, 'Tu profesor particular: explica, corrige y propone práctica adaptada a tu curso.')
    ),
    el('div', { class: 'row-between' },
      el('div', { class: 'row' },
        el('label', { class: 'row small' },
          el('span', { class: 'muted' }, 'Asignatura'),
          subjectSelect
        )
      ),
      clearBtn
    ),
    quick,
    el('section', { class: 'card tutor-shell' }, chat, form),
    el('div', { class: 'notice' },
      el('span', { 'aria-hidden': 'true' }, 'ℹ️'),
      el('p', null,
        el('strong', null, 'El tutor puede equivocarse. '),
        'Verifica los datos importantes con tu profesor o con el material oficial. No compartas datos personales.'
      )
    )
  ));

  clearBtn.addEventListener('click', () => {
    if (!messages.length || !window.confirm('¿Empezar una conversación nueva? Se borrará el historial de este chat.')) return;
    messages = [];
    ctx.store.saveChat(messages);
    paint();
    composer.focus();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = composer.value.trim();
    if (!text) return;
    composer.value = '';
    ctx.store.setLastActivity(subjectId, null);
    send(text, 'tutor');
  });

  composer.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  function buildPrompt(kind) {
    const name = subjectLabel(subjectId, courseId);
    if (kind === 'repaso') {
      return `Hazme un repaso de ${name} para ${ctx.courseLabel(courseId)}: ideas clave, un resumen breve y tres preguntas de práctica con las respuestas al final.`;
    }
    if (kind === 'ejercicios') {
      return `Genera 4 ejercicios de ${name} para ${ctx.courseLabel(courseId)}, de dificultad creciente. No me des las soluciones hasta que te responda.`;
    }
    return `Hazme un resumen con esquema de un tema importante de ${name} para ${ctx.courseLabel(courseId)}. Pregúntame primero qué tema prefiero si hay varios.`;
  }

  function quickChip(label, onClick) {
    return el('button', { class: 'chip', type: 'button', onclick: onClick }, label);
  }

  function paint() {
    clear(chat);
    if (!messages.length) {
      chat.appendChild(messageNode({ role: 'assistant', content: WELCOME }));
      return;
    }
    for (const message of messages) chat.appendChild(messageNode(message));
    chat.scrollTop = chat.scrollHeight;
  }

  function messageNode(message) {
    const body = el('span', { class: 'body' });
    if (message.role === 'assistant') body.innerHTML = miniMarkdown(message.content);
    else {
      body.textContent = message.content;
      body.style.whiteSpace = 'pre-wrap';
    }
    return el('div', { class: 'msg ' + (message.role === 'user' ? 'user' : 'agent') },
      el('span', { class: 'who' }, message.role === 'user' ? 'Tú' : 'Tutor Grandande'),
      body
    );
  }

  async function send(text, mode) {
    if (pending) return;
    const content = String(text).slice(0, 2000).trim();
    if (!content) return;
    messages.push({ role: 'user', content });
    ctx.store.saveChat(messages);
    paint();
    await requestAssistant(mode);
  }

  async function requestAssistant(mode = 'tutor') {
    pending = true;
    sendBtn.disabled = true;
    const bubble = el('div', { class: 'msg agent' },
      el('span', { class: 'who' }, 'Tutor Grandande'),
      el('span', { class: 'body' }, el('span', { class: 'typing', 'aria-label': 'El tutor está escribiendo' },
        el('span'), el('span'), el('span')
      ))
    );
    const body = bubble.querySelector('.body');
    chat.appendChild(bubble);
    chat.scrollTop = chat.scrollHeight;

    controller = new AbortController();
    const subject = getSubject(subjectId);
    const result = await askTutor({
      history: messages,
      courseLabel: ctx.courseLabel(courseId),
      subjectName: subject ? subjectLabel(subjectId, courseId) : '',
      mode,
      signal: controller.signal
    });

    pending = false;
    sendBtn.disabled = false;
    controller = null;

    if (result.ok) {
      messages.push({ role: 'assistant', content: result.text });
      ctx.store.saveChat(messages);
      body.innerHTML = miniMarkdown(result.text);
    } else {
      clear(body).append(
        el('p', null, errorMessage(result.error)),
        el('button', {
          class: 'btn btn-sm mt-2', type: 'button',
          onclick: () => { bubble.remove(); requestAssistant(mode); }
        }, 'Reintentar')
      );
      toast(errorMessage(result.error), 'bad');
    }
    chat.scrollTop = chat.scrollHeight;
  }

  paint();
  if (window.matchMedia('(pointer: fine)').matches) composer.focus();

  return () => {
    if (controller) controller.abort();
  };
}
