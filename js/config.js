/* Configuración del servicio de IA.
   Por defecto se usa un endpoint público sin clave, útil para demostración,
   pero con límites de uso y sin garantías. Para producción, apunta estas
   constantes a un proxy propio que guarde la clave en el servidor.

   Importante: nunca pongas una clave privada en este archivo; el navegador
   la descarga y cualquiera podría leerla. */
export const TUTOR_ENDPOINT = 'https://text.pollinations.ai/openai';
export const TUTOR_MODEL = 'openai';
