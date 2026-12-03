/* Proxy de IA para Grandande.
   Convierte peticiones compatibles con OpenAI (las que ya envía el frontend)
   en llamadas a Cloudflare Workers AI (gratuito) o a la API de Anthropic.

   Rutas:
   - POST /chat      → conversación (compatible con { messages })
   - POST /feedback  → valoraciones sin contenido de la conversación
   - GET  /health    → estado del servicio
*/
export const DEFAULT_ORIGIN = 'https://jordanbv1.github.io';
const DEFAULT_ANTHROPIC_MODEL = 'claude-sonnet-5-5';
const DEFAULT_WORKERS_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const UPSTREAM_TIMEOUT_MS = 45000;
const MAX_MESSAGES = 14;
const MAX_CONTENT = 4000;
const MAX_TOTAL = 16000;

export function isAllowedOrigin(origin, allowed) {
  if (!origin) return true;
  const list = String(allowed || DEFAULT_ORIGIN)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
  return list.includes('*') || list.includes(origin);
}

export function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  const result = [];
  let total = 0;
  for (const message of messages.slice(-MAX_MESSAGES)) {
    if (!message || !['system', 'user', 'assistant'].includes(message.role)) continue;
    const content = String(message.content ?? '')
      .replace(/\u0000/g, '')
      .slice(0, MAX_CONTENT)
      .trim();
    if (!content) continue;
    if (total + content.length > MAX_TOTAL) break;
    total += content.length;
    result.push({ role: message.role, content });
  }
  return result;
}

export function coalesceRoles(messages) {
  const result = [];
  for (const message of messages) {
    const last = result[result.length - 1];
    if (last && last.role === message.role) {
      last.content += '\n\n' + message.content;
      continue;
    }
    result.push({ role: message.role, content: message.content });
  }
  if (result[0]?.role === 'assistant') {
    result.unshift({ role: 'user', content: 'Continúa la conversación.' });
  }
  return result;
}

export function toAnthropic(messages) {
  const system = messages
    .filter(message => message.role === 'system')
    .map(message => message.content)
    .join('\n\n')
    .trim();
  const conversation = coalesceRoles(
    messages.filter(message => message.role === 'user' || message.role === 'assistant')
  );
  return { system, messages: conversation };
}

export function toChatMessages(messages) {
  const system = messages
    .filter(message => message.role === 'system')
    .map(message => message.content)
    .join('\n\n')
    .trim();
  const conversation = coalesceRoles(
    messages.filter(message => message.role !== 'system')
  );
  return system ? [{ role: 'system', content: system }, ...conversation] : conversation;
}

export function resolveProvider(env) {
  const configured = String(env?.PROVIDER || '').toLowerCase();
  if (configured === 'workers-ai' || configured === 'anthropic') return configured;
  return env?.AI ? 'workers-ai' : 'anthropic';
}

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
  if (provider === 'workers-ai' && !env.AI) {
    return json({ error: 'server_not_configured' }, 500, cors);
  }
  if (provider === 'anthropic' && !env.ANTHROPIC_API_KEY) {
    return json({ error: 'server_not_configured' }, 500, cors);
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
  return runAnthropic(messages, env, cors);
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
      const model = provider === 'workers-ai'
        ? (env.MODEL || DEFAULT_WORKERS_MODEL)
        : (env.MODEL || DEFAULT_ANTHROPIC_MODEL);
      return json({
        ok: true,
        provider,
        model,
        configured: provider === 'workers-ai'
          ? Boolean(env.AI)
          : Boolean(env.ANTHROPIC_API_KEY)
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
