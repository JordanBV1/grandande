import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {
  coalesceRoles,
  isAllowedOrigin,
  resolveProvider,
  sanitizeMessages,
  toAnthropic,
  toChatMessages
} from '../worker/index.js';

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
