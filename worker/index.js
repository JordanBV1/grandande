/* Proxy de IA para Grandande.
   Convierte peticiones compatibles con OpenAI (las que ya envía el frontend)
   en llamadas a Cloudflare Workers AI (gratuito) o a la API de Anthropic.

   Rutas:
   - POST /chat      → conversación (compatible con { messages })
   - POST /feedback  → valoraciones sin contenido de la conversación
   - GET  /health    → estado del servicio
*/
import {
  DEFAULT_ORIGIN,
  isAllowedOrigin,
  resolveProvider,
  sanitizeMessages,
  toAnthropic,
  toChatMessages
} from './lib.js';

const DEFAULT_ANTHROPIC_MODEL = 'claude-sonnet-5-5';
const DEFAULT_WORKERS_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const DEFAULT_GROQ_MODEL = 'qwen/qwen3.8-27b';
const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';
const UPSTREAM_TIMEOUT_MS = 45000;

function corsHeaders(origin, allowed) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
  if (origin && isAllowedOrigin(origin, allowed)) {
    headers['Access-Control-Allow-Origin'] = origin;
  } else if (!origin) {
    headers['Access-Control-Allow-Origin'] = '*';
  }
  return headers;
}

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

async function isRateLimited(env, ip, prefix = 'rl', limitOverride) {
  if (!env.RATE_LIMIT) return false;
  try {
    const limit = Math.max(1, Number(limitOverride || env.RATE_LIMIT_PER_HOUR || 40) || 40);
    const bucket = new Date().toISOString().slice(0, 13);
    const key = `${prefix}:${bucket}:${ip}`;
    const used = Number(await env.RATE_LIMIT.get(key) || 0);
    if (used >= limit) return true;
    await env.RATE_LIMIT.put(key, String(used + 1), { expirationTtl: 3700 });
    return false;
  } catch (error) {
    console.warn('No se pudo aplicar el límite de peticiones.', error?.message);
    return false;
  }
}

async function handleChat(request, env, cors) {
  const provider = resolveProvider(env);
  const ready = {
    'workers-ai': Boolean(env.AI),
    anthropic: Boolean(env.ANTHROPIC_API_KEY),
    groq: Boolean(env.GROQ_API_KEY),
    openrouter: Boolean(env.OPENROUTER_API_KEY)
  };
  if (!ready[provider]) {
    return json({ error: 'server_not_configured', provider }, 500, cors);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (await isRateLimited(env, ip)) {
    return json({ error: 'rate_limited' }, 429, cors);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400, cors);
  }

  const messages = sanitizeMessages(body?.messages);
  if (!messages.some(message => message.role === 'user')) {
    return json({ error: 'no_user_message' }, 400, cors);
  }

  if (provider === 'workers-ai') {
    return runWorkersAI(messages, env, cors);
  }
  if (provider === 'anthropic') {
    return runAnthropic(messages, env, cors);
  }
  if (provider === 'groq') {
    return runOpenAICompatible(messages, env, cors, {
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: env.GROQ_API_KEY,
      model: String(env.MODEL || DEFAULT_GROQ_MODEL)
    });
  }

  const openRouterModel = String(env.MODEL || DEFAULT_OPENROUTER_MODEL);
  if (!openRouterModel.endsWith(':free') && openRouterModel !== 'openrouter/free') {
    return json({ error: 'free_model_required' }, 400, cors);
  }
  return runOpenAICompatible(messages, env, cors, {
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    apiKey: env.OPENROUTER_API_KEY,
    model: openRouterModel,
    extraHeaders: {
      'HTTP-Referer': 'https://jordanbv1.github.io/grandande',
      'X-Title': 'Grandande'
    }
  });
}

function extractChatText(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content.map(part => typeof part === 'string' ? part : part?.text || '').join('').trim();
  }
  return '';
}

async function runOpenAICompatible(messages, env, cors, { endpoint, apiKey, model, extraHeaders = {} }) {
  const maxTokens = Math.min(2048, Math.max(128, Number(env.MAX_TOKENS || 1200) || 1200));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        ...extraHeaders
      },
      body: JSON.stringify({
        model,
        messages: toChatMessages(messages),
        max_tokens: maxTokens,
        temperature: Number(env.TEMPERATURE || 0.4) || 0.4
      }),
      signal: controller.signal
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.warn('Error del proveedor OpenAI-compatible:', upstream.status);
      return json({ error: 'upstream_error', status: upstream.status }, 502, cors);
    }

    const text = extractChatText(data);
    if (!text) return json({ error: 'empty_response' }, 502, cors);

    return json({
      id: data.id || crypto.randomUUID(),
      model: data.model || model,
      choices: [{
        index: 0,
        message: { role: 'assistant', content: text },
        finish_reason: data.choices?.[0]?.finish_reason || 'stop'
      }],
      usage: data.usage || null
    }, 200, cors);
  } catch (error) {
    const timeout = error?.name === 'AbortError';
    return json({ error: timeout ? 'timeout' : 'upstream_unreachable' }, 504, cors);
  } finally {
    clearTimeout(timer);
  }
}

function extractWorkersText(data) {
  if (!data) return '';
  if (typeof data === 'string') return data.trim();
  if (typeof data.response === 'string') return data.response.trim();
  if (typeof data.result?.response === 'string') return data.result.response.trim();
  const choice = data.choices?.[0]?.message?.content;
  return typeof choice === 'string' ? choice.trim() : '';
}

async function runWorkersAI(messages, env, cors) {
  const model = String(env.MODEL || DEFAULT_WORKERS_MODEL);
  const maxTokens = Math.min(2048, Math.max(128, Number(env.MAX_TOKENS || 1200) || 1200));
  const chat = toChatMessages(messages);

  let timer;
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), UPSTREAM_TIMEOUT_MS);
    });
    const data = await Promise.race([
      env.AI.run(model, {
        messages: chat,
        max_tokens: maxTokens,
        temperature: Number(env.TEMPERATURE || 0.4) || 0.4
      }),
      timeout
    ]);

    const text = extractWorkersText(data);
    if (!text) return json({ error: 'empty_response' }, 502, cors);

    return json({
      id: crypto.randomUUID(),
      model,
      choices: [{
        index: 0,
        message: { role: 'assistant', content: text },
        finish_reason: 'stop'
      }],
      usage: data?.usage || null
    }, 200, cors);
  } catch (error) {
    return json({ error: error?.message === 'timeout' ? 'timeout' : 'upstream_unreachable' }, 504, cors);
  } finally {
    clearTimeout(timer);
  }
}

async function runAnthropic(messages, env, cors) {
  const { system, messages: conversation } = toAnthropic(messages);
  const model = String(env.MODEL || DEFAULT_ANTHROPIC_MODEL);
  const maxTokens = Math.min(4096, Math.max(256, Number(env.MAX_TOKENS || 1200) || 1200));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        ...(system ? { system } : {}),
        messages: conversation
      }),
      signal: controller.signal
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.warn('Error de Anthropic:', upstream.status);
      return json({ error: 'upstream_error', status: upstream.status }, 502, cors);
    }

    const text = (data.content || [])
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n')
      .trim();
    if (!text) return json({ error: 'empty_response' }, 502, cors);

    return json({
      id: data.id || crypto.randomUUID(),
      model: data.model || model,
      choices: [{
        index: 0,
        message: { role: 'assistant', content: text },
        finish_reason: data.stop_reason || 'stop'
      }],
      usage: data.usage || null
    }, 200, cors);
  } catch (error) {
    const timeout = error?.name === 'AbortError';
    return json({ error: timeout ? 'timeout' : 'upstream_unreachable' }, 504, cors);
  } finally {
    clearTimeout(timer);
  }
}

async function handleFeedback(request, env, cors) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (await isRateLimited(env, ip, 'fbrl', 60)) {
    return json({ error: 'rate_limited' }, 429, cors);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400, cors);
  }

  const rating = Number(body?.rating);
  if (![1, -1, 0].includes(rating)) {
    return json({ error: 'invalid_rating' }, 400, cors);
  }

  const record = {
    ts: new Date().toISOString(),
    rating,
    courseId: String(body?.courseId ?? '').slice(0, 20),
    subjectId: String(body?.subjectId ?? '').slice(0, 40),
    mode: String(body?.mode ?? '').slice(0, 20)
  };

  if (env.FEEDBACK) {
    try {
      await env.FEEDBACK.put(
        `fb:${Date.now()}:${crypto.randomUUID()}`,
        JSON.stringify(record),
        { expirationTtl: 60 * 60 * 24 * 180 }
      );
    } catch (error) {
      console.warn('No se pudo guardar el feedback.', error?.message);
    }
  }

  return json({ ok: true }, 200, cors);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;
    const cors = corsHeaders(origin, allowed);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (!isAllowedOrigin(origin, allowed)) {
      return json({ error: 'origin_not_allowed' }, 403, cors);
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      const provider = resolveProvider(env);
      const defaults = {
        'workers-ai': DEFAULT_WORKERS_MODEL,
        anthropic: DEFAULT_ANTHROPIC_MODEL,
        groq: DEFAULT_GROQ_MODEL,
        openrouter: DEFAULT_OPENROUTER_MODEL
      };
      const ready = {
        'workers-ai': Boolean(env.AI),
        anthropic: Boolean(env.ANTHROPIC_API_KEY),
        groq: Boolean(env.GROQ_API_KEY),
        openrouter: Boolean(env.OPENROUTER_API_KEY)
      };
      return json({
        ok: true,
        provider,
        model: env.MODEL || defaults[provider],
        configured: ready[provider]
      }, 200, cors);
    }

    if (url.pathname === '/feedback' && request.method === 'POST') {
      return handleFeedback(request, env, cors);
    }

    if ((url.pathname === '/chat' || url.pathname === '/') && request.method === 'POST') {
      return handleChat(request, env, cors);
    }

    return json({ error: 'not_found' }, 404, cors);
  }
};
