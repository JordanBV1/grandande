# Grandande — Plataforma de estudio con IA para España

**Grandande** ayuda a estudiantes de **ESO y Bachillerato** a estudiar y a
preparar la **EBAU** con un tutor de inteligencia artificial, un banco de
ejercicios corregidos, simulacros cronometrados, tarjetas de repaso espaciado y
seguimiento del progreso.

Es una aplicación **estática**: HTML, CSS y JavaScript modular, sin build, sin
backend y sin base de datos. Se publica directamente en GitHub Pages y todo el
progreso se guarda en el navegador del estudiante.

## Funcionalidades

- **Inicio** — bienvenida según el curso, racha de estudio, estadísticas,
  continuación del último tema, puntos a reforzar y temporizador Pomodoro.
- **Tutor IA** — conversación con contexto de curso y asignatura, acciones
  rápidas (repaso guiado, paso a paso, generar ejercicios, resumen) y avisos
  sobre los límites del modelo.
- **Practicar** — banco de ejercicios por curso, asignatura, tema y dificultad.
  Tipos admitidos: opción múltiple, verdadero/falso, respuesta corta, completar,
  relacionar y desarrollo. Cada ejercicio incluye explicación, procedimiento y
  competencia; las respuestas abiertas se pueden corregir con IA o autoevaluar.
- **Simulacro EBAU** — examen cronometrado de 1.º o 2.º de Bachillerato, con
  navegación entre preguntas, corrección automática, análisis por temas y
  corrección de desarrollo con IA.
- **Tarjetas** — repaso espaciado tipo SM-2 simplificado y generación de tarjetas
  nuevas con IA.
- **Progreso** — acierto por asignatura, temas dominados, puntos débiles,
  historial de simulacros, logros y exportación de datos.
- **Tema claro y oscuro**, diseño responsive y navegación accesible por teclado.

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
  utils.js              Utilidades de DOM, texto y fechas
  ui.js                 Componentes de interfaz reutilizables
  data/
    exercises.js        Banco de ejercicios (datos puros)
    flashcards.js       Mazos iniciales
  services/
    grading.js          Corrección de respuestas
    tutor.js            Llamadas al tutor, generación de tarjetas y corrección
  views/
    home.js tutor.js practice.js exam.js flashcards.js progress.js
tests/                  Pruebas con el runner integrado de Node
```

### Añadir contenido

- **Ejercicios:** añade un objeto a `js/data/exercises.js`. No hace falta tocar
  la interfaz; la vista de práctica y el simulacro lo detectan por `subject` y
  `courses`.
- **Tarjetas:** añade entradas a `js/data/flashcards.js`.
- **Asignaturas y cursos:** edita `js/curriculum.js`. La organización es
  orientativa: las materias concretas dependen de la comunidad autónoma y del
  centro.

## Ejecutar en local

La app usa módulos ES, así que necesita un servidor local (no funciona abriendo
`index.html` con `file://`).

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
los logros y la persistencia del estado. No requieren red.

## Demo y despliegue

- **Demo:** https://jordanbv1.github.io/grandande/
- **Repositorio:** https://github.com/JordanBV1/grandande

GitHub Pages publica la rama `main` desde la raíz. Para replicarlo en otro
repositorio: **Settings → Pages → Deploy from a branch → main / (root)**.
No hay paso de build ni dependencias que instalar.

## Tutor IA: configuración y seguridad

El endpoint se define en `js/config.js`:

```js
export const TUTOR_ENDPOINT = 'https://text.pollinations.ai/openai';
export const TUTOR_MODEL = 'openai';
```

Por defecto se usa un **servicio público sin clave**, pensado para demostración.
Tiene tres limitaciones reales:

- **Límite de uso**: puede responder `402` o `429` cuando se agota la cuota.
  La app lo muestra con un mensaje claro.
- **Restricción de origen**: `localhost` puede requerir verificación; usa
  `127.0.0.1` o el dominio publicado.
- **Sin garantías**: no hay SLA, control del modelo ni filtrado propio de
  contenido.

Para producción se recomienda **un proxy propio** que:

1. Guarde la clave del proveedor en el servidor (nunca en el navegador).
2. Aplique límites por usuario y por IP.
3. Filtre contenido y registre errores sin guardar conversaciones.

Cambia `TUTOR_ENDPOINT` por la URL del proxy. No pongas claves privadas en
`config.js`: el archivo se descarga en el cliente.

## Privacidad y menores

- La app **no pide nombre, correo ni teléfono**.
- El progreso se guarda solo en `localStorage` del navegador.
- No hay cuentas ni servidor propio que almacene datos.
- Las conversaciones con el tutor y las peticiones de corrección se envían al
  proveedor de IA configurado. No compartas datos personales en el chat.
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
banco de ejercicios con seis modalidades, simulacro EBAU, corrección con IA de
desarrollo, tarjetas con repaso espaciado, progreso, logros, Pomodoro, tema
claro/oscuro y pruebas automatizadas.

Pendiente o mejorable:

- Ampliar el banco de ejercicios y revisar el contenido por asignatura.
- Sustituir el endpoint público por un proxy con clave y límites.
- Añadir más preguntas abiertas con rúbricas y modelos de corrección.
- Sincronización entre dispositivos (requiere backend y cuentas).
- Planificador semanal y biblioteca de apuntes.

## Autor

**Carlos Alejandro Villalón Destrade** — Ingeniero en Ciencias Informáticas
(Universidad de las Ciencias Informáticas, UCI — diciembre de 2025).
GitHub: https://github.com/nonenine6534 ·
Portafolio: https://nonenine6534.github.io/portafolio/
