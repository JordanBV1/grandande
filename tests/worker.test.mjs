import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import {
  coalesceRoles,
  isAllowedOrigin,
  resolveProvider,
  sanitizeMessages,
  toAnthropic,
  toChatMessages
} from '../worker/lib.js';

test('origen: permite el dominio configurado y rechaza otros', () => {
  const allowed = 'https://jordanbv1.github.io,http://127.0.0.1:8080';
  assert.equal(isAllowedOrigin('https://jordanbv1.github.io', allowed), true);
  assert.equal(isAllowedOrigin('http://127.0.0.1:8080', allowed), true);
  assert.equal(isAllowedOrigin('https://evil.example', allowed), false);
  assert.equal(isAllowedOrigin(undefined, allowed), true);
});

test('mensajes: descarta roles inválidos y vacíos', () => {
  const messages = sanitizeMessages([
    { role: 'system', content: 'sistema' },
    { role: 'tool', content: 'no permitido' },
    { role: 'user', content: '  hola  ' },
    { role: 'assistant', content: '' }
  ]);
  assert.deepEqual(messages, [
    { role: 'system', content: 'sistema' },
    { role: 'user', content: 'hola' }
  ]);
});

test('mensajes: recorta contenido y número de mensajes', () => {
  const long = 'a'.repeat(5000);
  const messages = sanitizeMessages([{ role: 'user', content: long }]);
  assert.equal(messages[0].content.length, 4000);

  const many = Array.from({ length: 30 }, () => ({ role: 'user', content: 'hola' }));
  assert.ok(sanitizeMessages(many).length <= 14);
});

test('roles consecutivos se fusionan y la conversación empieza por user', () => {
  const merged = coalesceRoles([
    { role: 'user', content: 'uno' },
    { role: 'user', content: 'dos' },
    { role: 'assistant', content: 'tres' }
  ]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].content, 'uno\n\ndos');

  const fixed = coalesceRoles([{ role: 'assistant', content: 'hola' }]);
  assert.equal(fixed[0].role, 'user');
  assert.equal(fixed[1].role, 'assistant');
});

test('toAnthropic separa el sistema y la conversación', () => {
  const result = toAnthropic([
    { role: 'system', content: 'reglas' },
    { role: 'user', content: 'pregunta' },
    { role: 'assistant', content: 'respuesta' }
  ]);
  assert.equal(result.system, 'reglas');
  assert.deepEqual(result.messages, [
    { role: 'user', content: 'pregunta' },
    { role: 'assistant', content: 'respuesta' }
  ]);
});

test('proveedor: Workers AI si existe el binding AI', () => {
  assert.equal(resolveProvider({ AI: {} }), 'workers-ai');
  assert.equal(resolveProvider({}), 'anthropic');
  assert.equal(resolveProvider({ AI: {}, PROVIDER: 'anthropic' }), 'anthropic');
  assert.equal(resolveProvider({ PROVIDER: 'workers-ai' }), 'workers-ai');
  assert.equal(resolveProvider({ GROQ_API_KEY: 'x' }), 'groq');
  assert.equal(resolveProvider({ OPENROUTER_API_KEY: 'x' }), 'openrouter');
  assert.equal(resolveProvider({ PROVIDER: 'groq' }), 'groq');
});

test('toChatMessages conserva el sistema y la conversación', () => {
  const result = toChatMessages([
    { role: 'system', content: 'reglas' },
    { role: 'user', content: 'hola' },
    { role: 'system', content: 'más reglas' },
    { role: 'assistant', content: 'respuesta' }
  ]);
  assert.equal(result[0].role, 'system');
  assert.match(result[0].content, /reglas/);
  assert.match(result[0].content, /más reglas/);
  assert.equal(result[1].role, 'user');
  assert.equal(result[2].role, 'assistant');
});

test('chat con Workers AI responde en formato compatible con OpenAI', async () => {
  const env = {
    PROVIDER: 'workers-ai',
    AI: {
      run: async (model, inputs) => {
        assert.equal(model, '@cf/meta/llama-3.3-70b-instruct-fp8-fast');
        assert.equal(inputs.messages.at(-1).content, 'hola');
        return { response: 'respuesta de prueba' };
      }
    }
  };
  const request = new Request('https://example.com/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://jordanbv1.github.io' },
    body: JSON.stringify({ messages: [{ role: 'system', content: 'reglas' }, { role: 'user', content: 'hola' }] })
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.choices[0].message.content, 'respuesta de prueba');
});

test('chat con Groq usa el modelo gratuito y responde', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://api.groq.com/openai/v1/chat/completions');
    assert.match(options.headers.Authorization, /^Bearer /);
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'qwen/qwen3.8-27b');
    assert.equal(body.messages.at(-1).content, 'hola');
    return new Response(JSON.stringify({
      choices: [{ message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const request = new Request('https://example.com/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://jordanbv1.github.io' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'hola' }] })
    });
    const response = await worker.fetch(request, { PROVIDER: 'groq', GROQ_API_KEY: 'test' });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.choices[0].message.content, 'OK');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OpenRouter rechaza modelos de pago', async () => {
  const request = new Request('https://example.com/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://jordanbv1.github.io' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'hola' }] })
  });
  const response = await worker.fetch(request, {
    PROVIDER: 'openrouter',
    OPENROUTER_API_KEY: 'test',
    MODEL: 'openai/gpt-4o'
  });
  assert.equal(response.status, 400);
  const data = await response.json();
  assert.equal(data.error, 'free_model_required');
});
