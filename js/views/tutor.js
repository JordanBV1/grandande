/* Tutor IA: conversación, acciones rápidas y contexto de curso/asignatura. */
import { getSubject, subjectLabel, subjectsForCourse } from '../curriculum.js';
import { buildLearningProfile, profilePrompt } from '../learning-profile.js';
import { animate, revealAssistantMessage } from '../motion.js';
import { contextPrompt, retrieveContext } from '../services/retrieval.js';
import { askTutor, errorMessage, reportFeedback } from '../services/tutor.js';
import { openModal, skeletonLines, toast } from '../ui.js';
import { clear, el, miniMarkdown, uid } from '../utils.js';

const WELCOME = '¡Hola! Soy el tutor de Grandande. Te ayudo con ESO, Bachillerato y la EBAU: puedo explicarte un tema desde cero, resolver un ejercicio paso a paso, generar práctica o corregir tu respuesta. ¿Por dónde empezamos?';

export function render(root, ctx) {
  const courseId = ctx.courseId();
  const subjects = subjectsForCourse(courseId);
  let subjectId = ctx.route.params.subject || subjects[0]?.id || '';
  let messages = (ctx.store.getState().chat.history || []).map(message => ({
    ...message,
    id: message.id || uid('msg')
  }));
  if (messages.length) ctx.store.saveChat(messages);
  let pending = false;
  let controller = null;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis || null;
  let recognition = null;
  let listening = false;

  const chat = el('div', { class: 'chat', id: 'chat', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversación con el tutor' });
  const composer = el('textarea', {
    rows: 1,
    placeholder: 'Pregunta un tema, pega un ejercicio o pide un repaso…',
    'aria-label': 'Mensaje para el tutor',
    maxlength: 2000
  });
  const micBtn = el('button', {
    class: 'btn voice-btn',
    type: 'button',
    'aria-label': 'Dictar mensaje',
    title: SpeechRecognition ? 'Dictar mensaje' : 'Tu navegador no permite dictado',
    'aria-pressed': 'false',
    disabled: !SpeechRecognition
  }, '🎤');
  const sendBtn = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Enviar');
  const form = el('form', { class: 'composer' }, composer, micBtn, sendBtn);

  const subjectSelect = el('select', { 'aria-label': 'Asignatura de contexto' },
    ...subjects.map(subject => el('option', { value: subject.id, selected: subject.id === subjectId }, subjectLabel(subject.id, courseId)))
  );
  subjectSelect.addEventListener('change', () => { subjectId = subjectSelect.value; });

  const clearBtn = el('button', { class: 'btn btn-sm btn-ghost', type: 'button' }, 'Nueva conversación');

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = event => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        composer.value = composer.value ? `${composer.value} ${transcript}` : transcript;
        composer.focus();
      }
    };
    recognition.onerror = event => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        toast('No se pudo dictar. Revisa el micrófono.', 'bad');
      }
      stopListening();
    };
    recognition.onend = stopListening;
    micBtn.addEventListener('click', () => {
      if (listening) {
        recognition.stop();
        return;
      }
      try {
        recognition.start();
        listening = true;
        micBtn.setAttribute('aria-pressed', 'true');
        micBtn.setAttribute('aria-label', 'Detener dictado');
        micBtn.textContent = '⏹️';
      } catch {
        toast('No se pudo iniciar el micrófono.', 'bad');
      }
    });
  }

  function stopListening() {
    listening = false;
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.setAttribute('aria-label', 'Dictar mensaje');
    micBtn.textContent = '🎤';
  }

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
      el('p', null, 'Tu profesor particular: escribe, dicta o escucha las explicaciones adaptadas a tu curso.')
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
        'Verifica los datos importantes con tu profesor o con el material oficial. No compartas datos personales.',
        SpeechRecognition ? ' El dictado usa el reconocimiento de voz del navegador y puede enviar audio a su proveedor.' : ''
      )
    )
  ));

  clearBtn.addEventListener('click', async () => {
    if (!messages.length) return;
    const confirmed = await openModal({
      title: 'Nueva conversación',
      message: 'Se borrará el historial de este chat. Tus ejercicios y tu progreso no se tocan.',
      confirmLabel: 'Empezar de nuevo',
      cancelLabel: 'Cancelar'
    });
    if (!confirmed) return;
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
    const wrapper = el('div', { class: 'msg ' + (message.role === 'user' ? 'user' : 'agent') },
      el('span', { class: 'who' }, message.role === 'user' ? 'Tú' : 'Tutor Grandande'),
      body
    );
    if (message.role === 'assistant' && message.id) wrapper.appendChild(feedbackRow(message));
    animate(wrapper, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'translateY(0)']
    }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
    return wrapper;
  }

  function plainText(text) {
    return String(text)
      .replace(/\*\*/g, '')
      .replace(/`/g, '')
      .replace(/^#+\s*/gm, '')
      .replace(/^[-*]\s+/gm, '')
      .replace(/\n+/g, ' ')
      .trim();
  }

  function voiceButton(message) {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return null;
    const button = el('button', { class: 'feedback-btn', type: 'button', 'aria-label': 'Escuchar respuesta' }, '🔊 Escuchar');
    button.addEventListener('click', () => {
      if (synth.speaking) {
        synth.cancel();
        button.textContent = '🔊 Escuchar';
        return;
      }
      const text = plainText(message.content);
      if (!text) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.95;
      const spanish = (synth.getVoices() || []).find(voice => String(voice.lang).toLowerCase().startsWith('es'));
      if (spanish) utterance.voice = spanish;
      utterance.onend = () => { button.textContent = '🔊 Escuchar'; };
      utterance.onerror = () => { button.textContent = '🔊 Escuchar'; };
      synth.cancel();
      synth.speak(utterance);
      button.textContent = '⏹️ Detener';
    });
    return button;
  }

  function feedbackRow(message) {
    const row = el('div', { class: 'msg-feedback' });
    const voice = voiceButton(message);
    const existing = ctx.store.getFeedbackFor(message.id);
    if (existing) {
      row.appendChild(el('span', { class: 'small' },
        existing.rating > 0 ? 'Gracias por tu valoración.' : 'Gracias; lo tendré en cuenta.'));
      if (voice) row.appendChild(voice);
      return row;
    }
    const up = el('button', { class: 'feedback-btn', type: 'button', 'aria-label': 'Respuesta útil' }, '👍 Útil');
    const down = el('button', { class: 'feedback-btn', type: 'button', 'aria-label': 'Respuesta poco útil' }, '👎 No útil');
    const send = rating => {
      const feedbackSubject = message.subjectId || subjectId;
      ctx.store.recordFeedback({
        messageId: message.id,
        rating,
        courseId,
        subjectId: feedbackSubject,
        mode: message.mode || 'tutor'
      });
      reportFeedback({ rating, courseId, subjectId: feedbackSubject, mode: message.mode || 'tutor' });
      clear(row);
      row.appendChild(el('span', { class: 'small' },
        rating > 0 ? 'Gracias por tu valoración.' : 'Gracias; lo tendré en cuenta.'));
      if (voice) row.appendChild(voice);
    };
    up.addEventListener('click', () => send(1));
    down.addEventListener('click', () => send(-1));
    row.append(up, down);
    if (voice) row.appendChild(voice);
    return row;
  }

  async function send(text, mode) {
    if (pending) return;
    const content = String(text).slice(0, 2000).trim();
    if (!content) return;
    messages.push({ id: uid('msg'), role: 'user', content });
    ctx.store.saveChat(messages);
    paint();
    await requestAssistant(mode);
  }

  async function requestAssistant(mode = 'tutor') {
    pending = true;
    sendBtn.disabled = true;
    const bubble = el('div', { class: 'msg agent' },
      el('span', { class: 'who' }, 'Tutor Grandande'),
      el('span', { class: 'body' },
        el('span', { class: 'thinking-block' },
          el('span', { class: 'thinking-label' },
            'Pensando',
            el('span', { class: 'typing', 'aria-label': 'El tutor está pensando' },
              el('span'), el('span'), el('span')
            )
          ),
          skeletonLines(3)
        )
      )
    );
    const body = bubble.querySelector('.body');
    chat.appendChild(bubble);
    animate(bubble, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'translateY(0)']
    }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
    chat.scrollTop = chat.scrollHeight;

    controller = new AbortController();
    const subject = getSubject(subjectId);
    const lastUserMessage = [...messages].reverse().find(message => message.role === 'user')?.content || '';
    const profile = buildLearningProfile(ctx.store);
    const references = retrieveContext({ query: lastUserMessage, subjectId, courseId, limit: 3 });
    const result = await askTutor({
      history: messages,
      courseLabel: ctx.courseLabel(courseId),
      subjectName: subject ? subjectLabel(subjectId, courseId) : '',
      mode,
      signal: controller.signal,
      profileSummary: profilePrompt(profile),
      referenceContext: contextPrompt(references)
    });

    pending = false;
    sendBtn.disabled = false;
    controller = null;

    if (result.ok) {
      const assistantMessage = { id: uid('msg'), role: 'assistant', content: result.text, subjectId, mode };
      messages.push(assistantMessage);
      ctx.store.saveChat(messages);
      body.innerHTML = miniMarkdown(result.text);
      revealAssistantMessage(body);
      bubble.appendChild(feedbackRow(assistantMessage));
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
    if (recognition) {
      try { recognition.abort(); } catch { /* sin dictado activo */ }
    }
    if (synth) synth.cancel();
  };
}
