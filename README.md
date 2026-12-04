# Grandande — Plataforma de estudio con IA para España

**Grandande** ayuda a estudiantes de **ESO y Bachillerato** a estudiar y a
preparar la **EBAU** con un tutor de inteligencia artificial, un banco de
ejercicios corregidos, simulacros cronometrados, tarjetas de repaso espaciado y
seguimiento del progreso.

Es una aplicación web construida con **Vite**: HTML, CSS y JavaScript modular.
El build genera `dist/` y GitHub Actions lo publica en Pages. No necesita
backend propio obligatorio y todo el progreso se guarda en el navegador del
estudiante. Incluye un proxy opcional en `worker/` para producción, con la clave
del proveedor de IA protegida en el servidor.

## Funcionalidades

- **Inicio** — bienvenida según el curso, racha de estudio, estadísticas,
  continuación del último tema, puntos a reforzar y temporizador Pomodoro.
- **Tutor IA** — conversación con contexto de curso y asignatura, memoria del
  progreso (temas débiles y fallos recientes), material de referencia del banco,
  acciones rápidas, valoración de respuestas, dictado por voz y lectura en voz
  alta. Avisa de sus límites.
- **Practicar** — banco de más de 400 ejercicios por curso, asignatura, tema y
  dificultad. Tipos admitidos: opción múltiple, verdadero/falso, respuesta corta,
  completar, relacionar y desarrollo. Cada ejercicio incluye explicación,
  procedimiento y competencia; las respuestas abiertas se pueden corregir con IA
  o autoevaluar. Los selectores muestran solo las cantidades realmente disponibles.
- **Simulacro EBAU** — examen cronometrado de 1.º o 2.º de Bachillerato, con
  navegación entre preguntas, corrección automática, análisis por temas y
  corrección de desarrollo con IA.
- **Tarjetas** — repaso espaciado tipo SM-2 simplificado y generación de tarjetas
  nuevas con IA.
- **Progreso** — acierto por asignatura, temas dominados, puntos débiles,
  historial de simulacros, logros y exportación de datos.
- **Plan e inteligencia** — Grandande Intelligence analiza intentos, temas
  débiles, patrones de error y tiempo disponible para recomendar el siguiente
  paso y construir un plan de siete días. Incluye XP, niveles y retos semanales.
- **Mapa de conocimiento** — grafo SVG interactivo de asignaturas y temas, con
  estado de dominio y acceso directo a la práctica.
- **Command palette** — `Ctrl/Cmd + K` abre búsqueda global de módulos,
  asignaturas, ejercicios y tarjetas, con atajos de teclado y acciones.
- **Notificaciones y onboarding** — avisos locales de tarjetas, temas débiles y
  plan pendiente; configuración inicial de curso, objetivo, tiempo diario y acento.
- **Cuentas con Supabase** — acceso por correo y contraseña, registro,
  recuperación, sesión persistente, panel de cuenta y sincronización opcional del
  progreso. El chat y las valoraciones no se suben. Las políticas RLS limitan
  cada fila a su usuario.
- **Inicio configurable** — widgets que se pueden ocultar y mostrar desde la
  command palette o la propia página.
- **Temas de acento** — cobalto, bosque, ciruela y ámbar, en claro y oscuro.
- **Modo offline** — service worker que precachea shell, JS, CSS y fuentes; la
  app sigue disponible sin conexión (el tutor IA necesita red).
- **Simulacro inteligente** — preselecciona la asignatura con más margen de
  mejora según el historial local.
- **Interfaz renovada** — barra lateral en escritorio, navegación inferior en
  móvil, tema claro y oscuro, y animaciones con Motion.
- **Accesibilidad** — navegación por teclado, foco visible y respeto a
  `prefers-reduced-motion`.

## Cómo aprende el tutor

Una clave de API no hace que el modelo aprenda por sí solo: cada llamada es
independiente. La adaptación se construye en tres capas:

1. **Memoria del estudiante** — `js/learning-profile.js` resume curso, acierto,
   temas débiles y fallos recientes, y ese perfil se inyecta en el prompt.
2. **Contenido de referencia (RAG ligero)** — `js/services/retrieval.js` busca en
   el banco de ejercicios los fragmentos relacionados con la pregunta y los
   ofrece al modelo. Reduce invenciones y ancla la respuesta al temario propio.
3. **Feedback** — cada respuesta del tutor se puede valorar. La valoración se
   guarda en local y, si el proxy está configurado, se envía sin el texto de la
   conversación.

El ajuste fino del modelo (*fine-tuning*) no se hace desde el navegador: requiere
recolectar datos con consentimiento, entrenar y evaluar. Queda fuera de esta
versión.

## Estructura del proyecto

```
index.html              Estructura y punto de entrada
vite.config.js          Configuración del build y del servidor de desarrollo
css/
  tokens.css            Variables de diseño (color, tipografía, espacio)
  base.css              Reset, shell y navegación
  components.css        Botones, tarjetas, formularios, progreso…
  views.css             Estilos específicos de cada vista
  auth.css              Acceso, cuenta y panel de sincronización
js/
  main.js               Arranque, enrutador por hash y tema
  config.js             Endpoint del servicio de IA
  curriculum.js         Cursos, etapas y asignaturas
  store.js              Estado, progreso y persistencia en localStorage
  srs.js                Repaso espaciado (SM-2 simplificado)
  learning-profile.js   Perfil del alumno que se inyecta en el tutor
  motion.js             Barrel de compatibilidad del sistema de movimiento
  animations/           Configuración, presets, página, scroll, interacción e IA
  intelligence.js       Análisis de debilidades, plan, XP, patrones y grafo
  notifications.js      Avisos locales derivados del progreso
  onboarding.js         Configuración inicial de curso, objetivo y tiempo
  command-palette.js    Búsqueda global, comandos y atajos
  dashboard-settings.js Configuración de widgets de Inicio
  auth.js               Login, registro, sesión y sincronización Supabase
  cloud.js              Utilidades puras de la copia en la nube
  utils.js              Utilidades de DOM, texto y fechas
  ui.js                 Barrel de componentes de interfaz
  components/           Botones, tarjetas, chips, progreso, grafo…
  data/
    exercises.js        Banco base y unión de todas las fuentes
    exercises-extra-*.js  Contenido curado adicional
    exercises-extra-generated.js  Ejercicios de cálculo generados
    flashcards.js       Mazos iniciales
  services/
    grading.js          Corrección de respuestas
    retrieval.js        Material de referencia para el tutor (RAG ligero)
    tutor.js            Llamadas al tutor, tarjetas y corrección
  views/
    home.js tutor.js practice.js exam.js flashcards.js progress.js
public/
  sw.js                 Service worker del modo offline
worker/                 Proxy de IA para producción (Cloudflare Worker)
  index.js              Adaptador Groq/OpenRouter/Workers AI/Anthropic
  lib.js                Funciones puras del proxy
  wrangler.toml         Configuración de despliegue
  package.json          Scripts de Wrangler
supabase/
  schema.sql            Tabla de progreso y políticas RLS
tests/                  Pruebas con el runner integrado de Node
.github/workflows/      CI y despliegue de Pages
dist/                   Build de producción (generado, no versionado)
```

### Añadir contenido

- **Ejercicios:** añade un objeto a `js/data/exercises.js` o a los archivos
  `exercises-extra-*.js`. No hace falta tocar la interfaz; la vista de práctica y
  el simulacro lo detectan por `subject` y `courses`.
- **Ejercicios generados:** `scripts/generate-exercises.mjs` crea ejercicios de
  cálculo con respuestas verificadas. Regenera con:

  ```bash
  npm run generate:exercises
  ```

- **Tarjetas:** añade entradas a `js/data/flashcards.js`.
- **Asignaturas y cursos:** edita `js/curriculum.js`. La organización es
  orientativa: las materias concretas dependen de la comunidad autónoma y del
  centro.

## Diseño y animaciones

La interfaz sigue una dirección **editorial académica**: Fraunces para titulares
y cifras, Inter para la interfaz, papel cálido, tinta y un único acento cobalto.
Barra lateral en escritorio, navegación inferior en móvil, estadísticas
tipográficas, monogramas de asignatura y tema claro/oscuro. El objetivo es que
estudiar sea claro y tenga carácter sin ruido visual.

Las fuentes se empaquetan con `@fontsource-variable/fraunces` y
`@fontsource-variable/inter`; Vite las incluye en el build sin peticiones
externas.

Las transiciones usan [Motion](https://motion.dev), instalado desde npm y
bundleado por Vite. El sistema está centralizado en `js/animations/`:

- `config.js` — duraciones, curvas y respeto a `prefers-reduced-motion`.
- `presets.js` — fade, escala, stagger y contadores.
- `page.js` — transiciones de vista con dirección.
- `scroll.js` — revelado con `inView`.
- `interactions.js` — fondo ambiental, tilt 3D y dibujo de iconos SVG.
- `ai.js` — aparición progresiva de respuestas del tutor.

`js/motion.js` queda como barrel de compatibilidad. Incluye fondo ambiental,
transición compartida de asignatura a práctica, anillo de progreso real, hover
y press, modal animado con foco atrapado, skeleton de pensamiento del tutor e
indicador deslizante de navegación. Todo se desactiva con movimiento reducido.

Para actualizar Motion: `npm install motion@latest && npm run build`.

El kit opcional `npx motion-ai` instala la skill y el MCP de Motion en los
agentes de código. Es interactivo y no es necesario para ejecutar la app.

## Atajos y command palette

- `Ctrl/Cmd + K` o `/` — abrir búsqueda global y comandos.
- `↑` / `↓` — navegar resultados; `Enter` — abrir; `Esc` — cerrar.
- `g` seguido de `i`, `p`, `t`, `r`, `e`, `f` u `o` — Inicio, Plan, Tutor,
  Practicar, Simulacro, Tarjetas o Progreso.
- `n` — notificaciones.

La búsqueda global incluye módulos, asignaturas, ejercicios y tarjetas del curso
actual. Todo se calcula en el navegador.

## Cuentas y sincronización (Supabase)

El login se activa cuando existen `VITE_SUPABASE_URL` y
`VITE_SUPABASE_ANON_KEY`. Si faltan, la app arranca en la pantalla de conexión
con un botón **Continuar en modo local**; así el cliente puede configurar
Supabase más tarde sin dejar la app inutilizable. El modo local guarda el
progreso en el navegador. El progreso local se guarda separado por cuenta: al
entrar con otro usuario en el mismo navegador no se mezcla con el anterior. El
progreso del modo invitado tampoco se asigna automáticamente a una cuenta.

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre **SQL Editor** y ejecuta `supabase/schema.sql` (crea la tabla en el
   esquema `api`, que es el que expone el proyecto del tutor).
3. En **Authentication → Providers**, deja activo Email.
4. En **Authentication → URL Configuration**, añade como Site URL y Redirect URL:
   - `http://127.0.0.1:5173/grandande/`
   - `http://127.0.0.1:4173/grandande/`
   - `https://jordanbv1.github.io/grandande/`
   - `https://jordanbv1.github.io/grandande/?auth=recovery`
5. Copia `.env.example` a `.env.local` y rellena:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

La **anon key es pública** y puede ir en el frontend. **Nunca** uses la
`service_role` key en `VITE_*`, en el repositorio ni en el navegador. La
protección real son las políticas RLS incluidas en el esquema.

Para GitHub Pages, añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en
**Settings → Secrets and variables → Actions**. El workflow ya las pasa al build.
Sin esos secretos, la web publicada funciona en modo local, sin login.

Comportamiento de la sincronización:

- Si la nube está vacía y el dispositivo tiene progreso, se sube al entrar.
- Si la nube tiene progreso y el dispositivo está vacío, se carga.
- Si ambos tienen progreso, no se sobrescribe nada: el panel de cuenta permite
  elegir **Guardar ahora** o **Cargar de la nube**.
- Se sincronizan ejercicios, simulacros, temas, tarjetas, plan y ajustes.
- **No se sincronizan** el historial de chat ni las valoraciones.
- Cambiar contraseña, confirmar el correo y el resto de flujos los gestiona
  Supabase Auth.

## Ejecutar en local

Instala dependencias y arranca Vite:

```bash
npm install
npm run dev
```

Abre `http://127.0.0.1:5173/grandande/`.

Para probar el build de producción:

```bash
npm run build
npm run preview
```

Abre `http://127.0.0.1:4173/grandande/`. `dist/` se genera y no se versiona.

> **Importante:** usa `127.0.0.1`, no `localhost`. El worker permite los orígenes
> `127.0.0.1:5173`, `127.0.0.1:4173` y `127.0.0.1:8080`; `localhost` no está en
> la lista.

## Pruebas

```bash
npm test
```

o directamente:

```bash
node --test tests/*.test.mjs
```

Las pruebas cubren la corrección de respuestas, el repaso espaciado, la racha,
los logros, la persistencia, el perfil de aprendizaje, la recuperación de
contenido, el motor de inteligencia, el plan adaptativo, las notificaciones y el
contrato del proxy. Actualmente son 52 y no requieren red.

## Demo y despliegue

- **Demo:** https://jordanbv1.github.io/grandande/
- **Repositorio:** https://github.com/JordanBV1/grandande

GitHub Actions compila la app y publica `dist/` en Pages. El flujo está en
`.github/workflows/deploy.yml`; en **Settings → Pages**, la fuente debe ser
**GitHub Actions**.

La primera visita instala un service worker que precachea el shell, JavaScript,
CSS y fuentes. Después, la app puede abrirse sin conexión; el tutor IA y las
correcciones que llaman al proxy necesitan red.

## Tutor IA: configuración y seguridad

La configuración vive en `js/config.js`:

```js
export const TUTOR_PROXY_URL = 'https://grandande-api.jordanblancartvienst.workers.dev';
```

- Si está vacío, se usa un **servicio público sin clave**
  (`text.pollinations.ai`), válido solo para demostración: tiene cuota
  (`402`/`429`) y puede bloquear `localhost`.
- Si tiene valor, las conversaciones van al proxy en `/chat` y las valoraciones
  a `/feedback`.

### Proveedores gratuitos (Groq, OpenRouter o Workers AI)

El directorio `worker/` contiene un proxy compatible con el contrato que ya usa
la app. Por defecto usa **Groq** con el modelo gratuito `qwen/qwen3.8-27b`.

**Groq (recomendado):**

1. Crea una cuenta en Cloudflare y entra en `worker/`.
2. `npx wrangler login`
3. `npx wrangler secret put GROQ_API_KEY`
4. `npx wrangler deploy`
5. Copia la URL del worker en `TUTOR_PROXY_URL` y vuelve a publicar la web.

La capa gratuita de Groq limita las peticiones por minuto. Si cambias de modelo,
elige uno disponible en tu cuenta de Groq.

**OpenRouter (solo modelos `:free`):**

1. `npx wrangler secret put OPENROUTER_API_KEY`
2. En `wrangler.toml`, `PROVIDER = "openrouter"` y un modelo terminado en `:free`.
3. `npx wrangler deploy`.

El worker rechaza modelos de pago (`free_model_required`). Algunos workspaces
bloquean los endpoints gratuitos por guardrails; en ese caso, usa Groq.

**Workers AI (sin clave externa):**

1. `npx wrangler deploy` — el binding `AI` ya está en `wrangler.toml`.
2. Cambia `PROVIDER = "workers-ai"` y el `MODEL` si lo necesitas.
3. Copia la URL del worker en `TUTOR_PROXY_URL`.

**Anthropic (opcional, de pago):**

1. `PROVIDER = "anthropic"` y `MODEL = "claude-sonnet-5-5"`.
2. `npx wrangler secret put ANTHROPIC_API_KEY`.
3. `npx wrangler deploy`.

El worker aplica CORS al origen permitido (`ALLOWED_ORIGIN`), limita el tamaño
de los mensajes, impone un máximo de tokens y devuelve errores genéricos.
`GET /health` indica el proveedor y el modelo activos. Las capas gratuitas
tienen límites y no ofrecen SLA: para un aula grande, mide el consumo o combina
la IA con el banco curado.

**Claves y pruebas locales:** crea `worker/.dev.vars` (ignorado por Git) con
`GROQ_API_KEY=...` y `OPENROUTER_API_KEY=...`, y ejecuta
`node scripts/check-providers.mjs` para comprobar los modelos gratuitos.
Nunca pongas claves en `js/config.js` ni en `wrangler.toml`.

**Sin KV no hay límite por IP**: configúralo antes de abrirlo al público. Para
producción con usuarios reales, añade autenticación (por ejemplo, Supabase)
además del límite por IP. Nunca pongas una clave en `js/config.js`: el navegador
descarga ese archivo.

### Voz del tutor

El botón 🎤 dicta con `SpeechRecognition` (es-ES) y el botón «Escuchar» lee cada
respuesta con `speechSynthesis`. No necesitan clave ni coste. Funcionan mejor en
Chrome y Edge; Firefox no ofrece dictado y Safari tiene soporte parcial. El
dictado puede enviar audio a los servicios del navegador: avisa de ello a los
menores.

## Privacidad y menores

- **Sin login configurado**, la app no pide nombre, correo ni teléfono y el
  progreso se queda en `localStorage`.
- **Con login de Supabase activado**, Supabase Auth guarda el correo y la
  contraseña cifrada; el progreso puede sincronizarse entre dispositivos. Las
  políticas RLS impiden que un usuario lea o escriba la fila de otro.
- El historial de chat y las valoraciones **no se sincronizan** con la nube.
- La sincronización se puede usar sin subir el progreso local: el panel de cuenta
  permite elegir guardar o cargar cuando hay datos en ambos lados.
- Grandande Intelligence, el plan, el mapa de conocimiento, las notificaciones y
  la búsqueda se calculan en el dispositivo; no envían datos a ningún servidor.
- El service worker solo cachea archivos propios de la app para el modo offline.
- El proxy de IA no guarda conversaciones: solo aplica límites y, si se configura
  KV, almacena valoraciones (nota, curso, asignatura y modo) durante un máximo de
  180 días.
- Las valoraciones **no incluyen el texto del chat ni la IP**.
- Las conversaciones con el tutor y las peticiones de corrección se envían al
  proveedor configurado: Groq, OpenRouter, Cloudflare Workers AI o Anthropic.
  No compartas datos personales en el chat.
- El dictado por voz usa el reconocimiento del navegador y puede enviar audio a
  sus servicios; no se almacena audio en la app.
- El tutor está instruido para no pedir datos personales ni generar contenido
  inapropiado, pero **no sustituye la supervisión de un adulto**.
- El registro pide confirmar que el estudiante tiene 14 años o más y cuenta con
  autorización si es menor. El borrado de cuenta desde la propia app queda
  pendiente; por ahora se gestiona desde el panel de Supabase.
- Si se implanta en un centro educativo, deben revisarse el RGPD, la normativa
  de protección de menores y las condiciones del proveedor de IA.

## Alcance del contenido

- Los ejercicios y simulacros son **material de práctica propio**. No son
  exámenes oficiales ni reproducen criterios de corrección de ninguna comunidad
  autónoma.
- La organización de cursos y asignaturas es orientativa según la LOMLOE.
- El tutor puede equivocarse: las respuestas deben verificarse con el profesor
  o con material oficial.

## Estado y próximos pasos

Implementado en esta versión: arquitectura modular, cursos y asignaturas,
banco ampliado a más de 400 ejercicios con seis modalidades, simulacro EBAU,
corrección con IA de desarrollo, tarjetas con repaso espaciado, progreso,
logros, Pomodoro, memoria adaptativa del tutor, recuperación de contenido,
feedback, proxy opcional gratuito con Groq, OpenRouter o Workers AI, voz en el
tutor, rediseño editorial con Motion, build de Vite y componentes de UI
extraídos. La capa 2.0 añade Grandande Intelligence, plan de siete días, mapa de
conocimiento, XP y retos, command palette con búsqueda global, atajos,
notificaciones, onboarding, acentos, dashboard configurable, simulacro
inteligente y modo offline. El login con Supabase añade registro, recuperación,
sesión persistente y sincronización opcional con RLS. Incluye 52 pruebas
automatizadas.

Pendiente o mejorable:

- **AI Study Workspace:** subir PDF, resumir y conversar con documentos requiere
  un backend de extracción y embeddings; no se simula en el navegador.
- **Collaborative Study:** las salas compartidas requieren presencia en tiempo
  real, moderación y reglas de privacidad.
- **Borrado de cuenta desde la app y consentimiento parental verificado:** el
  registro ya pide confirmación, pero falta un flujo legal completo.
- **Planes de suscripción y administración:** necesitan pagos y gestión de centros.
- **AI Code Tutor:** no hay asignaturas de programación en el currículo actual.
- **Exámenes generados desde cero:** el simulacro inteligente prioriza el banco
  curado; generar preguntas nuevas con garantías exige revisión y proveedor IA.
- Ampliar el banco de ejercicios y revisar el contenido por asignatura.
- Desplegar el proxy con la clave del dueño y activar los límites por IP.
- Añadir un índice vectorial y una biblioteca de apuntes para un RAG completo.
- Añadir más preguntas abiertas con rúbricas y modelos de corrección.
- Ajuste fino del modelo, solo con consentimiento y datos suficientes.

## Autor

**Carlos Alejandro Villalón Destrade** — Ingeniero en Ciencias Informáticas
(Universidad de las Ciencias Informáticas, UCI — diciembre de 2025).
GitHub: https://github.com/nonenine6534 ·
Portafolio: https://nonenine6534.github.io/portafolio/
