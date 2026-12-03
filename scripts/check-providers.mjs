/* Comprueba las claves locales de worker/.dev.vars contra Groq y OpenRouter.
   No imprime las claves. Uso: node scripts/check-providers.mjs */
import fs from 'node:fs';

const file = 'worker/.dev.vars';
const vars = {};
for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
  const index = line.indexOf('=');
  if (index > 0) vars[line.slice(0, index).trim()] = line.slice(index + 1).trim();
}

async function request(url, headers, body) {
  const options = { headers };
  if (body) {
    options.method = 'POST';
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  const text = await response.text();
  let json = text;
  try { json = JSON.parse(text); } catch { /* respuesta no JSON */ }
  return { status: response.status, body: json };
}

if (vars.GROQ_API_KEY) {
  const models = await request('https://api.groq.com/openai/v1/models', {
    Authorization: `Bearer ${vars.GROQ_API_KEY}`
  });
  const ids = Array.isArray(models.body?.data) ? models.body.data.map(model => model.id) : [];
  console.log('GROQ /models:', models.status, 'modelos:', ids.length, ids);
  if (models.status === 200) {
    const candidates = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'allam-2-7b'];
    for (const model of candidates.filter(id => ids.includes(id))) {
      const chat = await request('https://api.groq.com/openai/v1/chat/completions', {
        Authorization: `Bearer ${vars.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }, {
        model,
        messages: [{ role: 'user', content: 'Responde solo: OK' }],
        max_tokens: 20
      });
      console.log('GROQ /chat', model, ':', chat.status, chat.body?.choices?.[0]?.message?.content ?? chat.body?.error ?? chat.body);
    }
  }
} else {
  console.log('GROQ: sin clave');
}

if (vars.OPENROUTER_API_KEY) {
  const models = await request('https://openrouter.ai/api/v1/models', {
    Authorization: `Bearer ${vars.OPENROUTER_API_KEY}`
  });
  const all = Array.isArray(models.body?.data) ? models.body.data : [];
  const free = all.filter(model => String(model.id).endsWith(':free'));
  console.log('OPENROUTER /models:', models.status, 'total:', all.length, 'con :free:', free.length);
  console.log('OPENROUTER :free:', free.map(model => model.id));
  const candidates = ['openrouter/free', ...free.map(model => model.id)]
    .filter((id, index, list) => list.indexOf(id) === index)
    .filter(id => !/toolcall|guard|safety/i.test(id));
  for (const model of candidates) {
    const chat = await request('https://openrouter.ai/api/v1/chat/completions', {
      Authorization: `Bearer ${vars.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://jordanbv1.github.io/grandande',
      'X-Title': 'Grandande'
    }, {
      model,
      messages: [{ role: 'user', content: 'Responde solo: OK' }],
      max_tokens: 20
    });
    console.log('OPENROUTER /chat', model, ':', chat.status, chat.body?.choices?.[0]?.message?.content ?? chat.body?.error ?? chat.body);
  }
} else {
  console.log('OPENROUTER: sin clave');
}
