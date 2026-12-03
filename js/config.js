/* Configuración del servicio de IA.
   Por defecto se usa un endpoint público sin clave, útil para demostración,
   pero con límites de uso y sin garantías.

   Producción: despliega el proxy de worker/ (Cloudflare Workers AI gratis o
   Anthropic con clave como secreto) y pon aquí su URL. Nunca pongas una clave
   en este archivo: el navegador lo descarga y cualquiera podría leerla. */
export const TUTOR_PROXY_URL = 'https://grandande-api.jordanblancartvienst.workers.dev';

const PUBLIC_ENDPOINT = 'https://text.pollinations.ai/openai';

export const TUTOR_ENDPOINT = TUTOR_PROXY_URL
  ? `${TUTOR_PROXY_URL.replace(/\/$/, '')}/chat`
  : PUBLIC_ENDPOINT;

export const TUTOR_MODEL = TUTOR_PROXY_URL ? 'proxy' : 'openai';
