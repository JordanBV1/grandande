import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coalesceRoles,
  isAllowedOrigin,
  sanitizeMessages,
  toAnthropic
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
