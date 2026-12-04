# Grandande — Plataforma de estudio con IA para España

**Grandande** ayuda a estudiantes de **ESO y Bachillerato** a estudiar y a
preparar la **EBAU** con un tutor de inteligencia artificial, un banco de
ejercicios corregidos, simulacros cronometrados, tarjetas de repaso espaciado y
seguimiento del progreso.

Es una aplicación **estática**: HTML, CSS y JavaScript modular, sin build y sin
backend propio obligatorio. Se publica directamente en GitHub Pages y todo el
progreso se guarda en el navegador del estudiante. Incluye un proxy opcional en
`worker/` para producción, con la clave del proveedor de IA protegida en el
servidor.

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
css/
  tokens.css            Variables de diseño (color, tipografía, espacio)
  base.css              Reset y estructura general
  components.css        Cabecera, navegación, botones, tarjetas, chips…
  views.css             Estilos específicos de cada vista
js/
  main.js               Arranque, enrutador por hash y tema
  config.js             Endpoint y modelo del servicio de IA
  curriculum.js         Cursos, etapas y asignaturas
  store.js              Estado, progreso y persistencia en localStorage
  srs.js                Repaso espaciado (SM-2 simplificado)
  learning-profile.js   Perfil del alumno que se inyecta en el tutor
  motion.js             Envoltorio de Motion y animaciones de la interfaz
  utils.js              Utilidades de DOM, texto y fechas
  ui.js                 Componentes de interfaz reutilizables
  vendor/
    motion.js           Build UMD de Motion (servido sin bundler)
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
worker/                 Proxy de IA para producción (Cloudflare Worker)
  index.js              Adaptador Anthropic, CORS, límites y feedback
  wrangler.toml         Configuración de despliegue
  package.json          Scripts de Wrangler
tests/                  Pruebas con el runner integrado de Node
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

La interfaz usa un sistema visual propio (tokens en `css/tokens.css`): barra
lateral en escritorio, navegación inferior en móvil, paleta neutra con un único
acento índigo, tarjetas blancas, tema claro y oscuro y tipografía con jerarquía
marcada. El objetivo es que estudiar sea claro y sin ruido visual.

Las transiciones y microinteracciones usan [Motion](https://motion.dev). El
build UMD se sirve desde `js/vendor/motion.js`, así que **no hay bundler**: el
sitio sigue siendo estático. `js/motion.js` envuelve la API y desactiva las
animaciones con `prefers-reduced-motion`.

Para actualizar Motion:

```bash
npm install motion@latest
npm run vendor:motion
```

`node_modules/` está ignorado; solo se versiona `js/vendor/motion.js`.

El kit opcional `npx motion-ai` instala la skill y el MCP de Motion en los
agentes de código. Es interactivo y no es necesario para ejecutar la app.

## Ejecutar en local

La app usa módulos ES, así que necesita un servidor local (no funciona abriendo
`index.html` con `file://`). No hace falta instalar dependencias para ejecutarla:
Motion ya está vendorizado.

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8080`.

> **Importante:** usa `127.0.0.1`, no `localhost`. El servicio público de IA
> rechaza peticiones con origen `localhost` (responde `403 Missing Turnstile
> token`). Con `127.0.0.1` o con el dominio publicado funciona.

También puedes usar:

```bash
npm run serve
```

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
contenido y el contrato del proxy. Actualmente son 38 y no requieren red.

## Demo y despliegue

- **Demo:** https://jordanbv1.github.io/grandande/
- **Repositorio:** https://github.com/JordanBV1/grandande

GitHub Pages publica la rama `main` desde la raíz. Para replicarlo en otro
repositorio: **Settings → Pages → Deploy from a branch → main / (root)**.
No hay paso de build ni dependencias que instalar.

## Tutor IA: configuración y seguridad

La configuración vive en `js/config.js`:

```js
export const TUTOR_PROXY_URL = ''; // URL del worker desplegado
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

- La app **no pide nombre, correo ni teléfono**.
- El progreso se guarda solo en `localStorage` del navegador.
- No hay cuentas. El proxy opcional no guarda conversaciones: solo aplica
  límites y, si se configura KV, almacena valoraciones (nota, curso, asignatura y
  modo) durante un máximo de 180 días.
- Las valoraciones **no incluyen el texto del chat ni la IP**.
- Las conversaciones con el tutor y las peticiones de corrección se envían al
  proveedor configurado: Groq, OpenRouter, Cloudflare Workers AI o Anthropic.
  No compartas datos personales en el chat.
- El dictado por voz usa el reconocimiento del navegador y puede enviar audio a
  sus servicios; no se almacena audio en la app.
- El tutor está instruido para no pedir datos personales ni generar contenido
  inapropiado, pero **no sustituye la supervisión de un adulto**.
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
tutor y rediseño visual con Motion. Incluye 38 pruebas automatizadas.

Pendiente o mejorable:

- Ampliar el banco de ejercicios y revisar el contenido por asignatura.
- Desplegar el proxy con la clave del dueño y activar los límites por IP.
- Añadir un índice vectorial y una biblioteca de apuntes para un RAG completo.
- Añadir más preguntas abiertas con rúbricas y modelos de corrección.
- Sincronización entre dispositivos (requiere backend y cuentas).
- Ajuste fino del modelo, solo con consentimiento y datos suficientes.
- Planificador semanal y biblioteca de apuntes.

## Autor

**Carlos Alejandro Villalón Destrade** — Ingeniero en Ciencias Informáticas
(Universidad de las Ciencias Informáticas, UCI — diciembre de 2025).
GitHub: https://github.com/nonenine6534 ·
Portafolio: https://nonenine6534.github.io/portafolio/
