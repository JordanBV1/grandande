/* Funciones puras del proxy, separadas del entrypoint para que Wrangler
   solo vea `export default` en index.js. */
export const DEFAULT_ORIGIN = 'https://jordanbv1.github.io';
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
  if (['workers-ai', 'anthropic', 'groq', 'openrouter'].includes(configured)) return configured;
  if (env?.AI) return 'workers-ai';
  if (env?.GROQ_API_KEY) return 'groq';
  if (env?.OPENROUTER_API_KEY) return 'openrouter';
  if (env?.ANTHROPIC_API_KEY) return 'anthropic';
  return 'anthropic';
}
