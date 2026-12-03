/* Banco de ejercicios de práctica.
   Cada ejercicio es un objeto de datos: añadir contenido no requiere tocar la interfaz.
   Tipos: mc (opción múltiple), tf (verdadero/falso), short (respuesta corta),
   fill (completar), match (relacionar) y open (desarrollo, corrección manual o con IA).
   Los ejercicios son material de práctica propio, no exámenes oficiales. */
import { GENERATED_EXTRA } from './exercises-extra-generated.js';
import { LANGUAGES_EXTRA } from './exercises-extra-languages.js';
import { SOCIAL_EXTRA } from './exercises-extra-social.js';
import { ARTS_BIO_EXTRA } from './exercises-extra-arts-bio.js';
import { ESO_EXTRA } from './exercises-extra-eso.js';

const BASE_EXERCISES = [
  /* ---------------- Matemáticas (ESO) ---------------- */
  {
    id: 'mat-01', subject: 'matematicas', courses: ['eso1', 'eso2'],
    topic: 'Operaciones', unit: 'Jerarquía de operaciones', difficulty: 1, type: 'mc',
    competency: 'Resolución de problemas',
    prompt: '¿Cuál es el resultado de 3 + 4 × 2?',
    options: ['14', '10', '11', '8'], answer: 2,
    explanation: 'La multiplicación tiene prioridad sobre la suma: primero 4 × 2 y después se suma 3.',
    steps: ['4 × 2 = 8', '3 + 8 = 11']
  },
  {
    id: 'mat-02', subject: 'matematicas', courses: ['eso1', 'eso2'],
    topic: 'Álgebra', unit: 'Ecuaciones de primer grado', difficulty: 1, type: 'short',
    competency: 'Resolución de problemas',
    prompt: 'Resuelve la ecuación x + 5 = 12. Escribe solo el valor de x.',
    accept: ['7'], answer: '7',
    explanation: 'Para despejar x se resta 5 en los dos miembros: x = 12 − 5 = 7.',
    steps: ['x + 5 = 12', 'x = 12 − 5', 'x = 7']
  },
  {
    id: 'mat-03', subject: 'matematicas', courses: ['eso2', 'eso3'],
    topic: 'Porcentajes', unit: 'Cálculo de porcentajes', difficulty: 1, type: 'mc',
    competency: 'Resolución de problemas',
    prompt: '¿Cuál es el 20 % de 150?',
    options: ['20', '30', '45', '25'], answer: 1,
    explanation: 'El 20 % equivale a multiplicar por 0,20: 150 × 0,20 = 30.',
    steps: ['20 % = 20/100 = 0,20', '150 × 0,20 = 30']
  },
  {
    id: 'mat-04', subject: 'matematicas', courses: ['eso1', 'eso2'],
    topic: 'Números', unit: 'Raíces cuadradas', difficulty: 1, type: 'tf',
    competency: 'Razonamiento matemático',
    prompt: 'La raíz cuadrada de 49 es 7.',
    answer: true,
    explanation: '7 × 7 = 49, así que √49 = 7. La raíz cuadrada positiva es 7.'
  },
  {
    id: 'mat-05', subject: 'matematicas', courses: ['eso3', 'eso4'],
    topic: 'Funciones', unit: 'Rectas y pendiente', difficulty: 2, type: 'mc',
    competency: 'Análisis de funciones',
    prompt: '¿Cuál es la pendiente de la recta y = −2x + 3?',
    options: ['−2', '2', '3', '−3'], answer: 0,
    explanation: 'En la forma y = mx + n, la pendiente es el coeficiente de x, es decir, m = −2.',
    steps: ['Forma explícita: y = mx + n', 'm = −2, n = 3']
  },
  {
    id: 'mat-06', subject: 'matematicas', courses: ['eso3', 'eso4'],
    topic: 'Álgebra', unit: 'Ecuaciones de segundo grado', difficulty: 2, type: 'short',
    competency: 'Resolución de problemas',
    prompt: 'Resuelve x² = 16. Escribe la solución positiva.',
    accept: ['4'], answer: '4',
    explanation: 'Las soluciones son x = 4 y x = −4. La positiva es 4.',
    steps: ['x² = 16', 'x = ±√16', 'x = ±4 → solución positiva: 4']
  },
  {
    id: 'mat-07', subject: 'matematicas', courses: ['eso4'],
    topic: 'Funciones', unit: 'Evaluación de funciones', difficulty: 1, type: 'mc',
    competency: 'Análisis de funciones',
    prompt: 'Si f(x) = x² + 1, ¿cuánto vale f(3)?',
    options: ['7', '9', '10', '6'], answer: 2,
    explanation: 'Se sustituye x por 3: f(3) = 3² + 1 = 9 + 1 = 10.',
    steps: ['f(3) = 3² + 1', 'f(3) = 9 + 1 = 10']
  },
  {
    id: 'mat-08', subject: 'matematicas', courses: ['eso4'],
    topic: 'Derivadas', unit: 'Regla de la potencia', difficulty: 2, type: 'fill',
    competency: 'Cálculo',
    prompt: 'La derivada de f(x) = x³ es ___.',
    accept: ['3x^2', '3x²', '3x2', '3*x^2'], answer: '3x²',
    explanation: 'La derivada de xⁿ es n·xⁿ⁻¹. Para n = 3: 3x².',
    steps: ['Regla: d/dx xⁿ = n·xⁿ⁻¹', 'd/dx x³ = 3x²']
  },
  {
    id: 'mat-09', subject: 'matematicas', courses: ['eso4'],
    topic: 'Funciones', unit: 'Parábolas', difficulty: 2, type: 'mc',
    competency: 'Análisis de funciones',
    prompt: '¿Cuál es el vértice de la parábola y = (x − 2)² + 1?',
    options: ['(2, 1)', '(−2, 1)', '(2, −1)', '(1, 2)'], answer: 0,
    explanation: 'La forma vértice es y = (x − h)² + k, con vértice (h, k). Aquí h = 2 y k = 1.',
    steps: ['y = (x − h)² + k', 'h = 2, k = 1', 'Vértice = (2, 1)']
  },
  {
    id: 'mat-10', subject: 'matematicas', courses: ['eso2', 'eso3'],
    topic: 'Fracciones', unit: 'Fracciones equivalentes', difficulty: 1, type: 'mc',
    competency: 'Razonamiento matemático',
    prompt: '¿Cuál de estas fracciones es equivalente a 2/3?',
    options: ['4/6', '3/2', '2/6', '5/6'], answer: 0,
    explanation: 'Dos fracciones son equivalentes si el producto cruzado es igual: 2 × 6 = 12 y 3 × 4 = 12.',
    steps: ['2/3 = (2×2)/(3×2)', '2/3 = 4/6']
  },
  {
    id: 'mat-11', subject: 'matematicas', courses: ['eso1', 'eso2'],
    topic: 'Divisibilidad', unit: 'Mínimo común múltiplo', difficulty: 2, type: 'mc',
    competency: 'Razonamiento matemático',
    prompt: '¿Cuál es el mínimo común múltiplo de 4 y 6?',
    options: ['12', '24', '10', '6'], answer: 0,
    explanation: 'Los múltiplos de 4 son 4, 8, 12…; los de 6 son 6, 12… El primero común es 12.',
    steps: ['Múltiplos de 4: 4, 8, 12…', 'Múltiplos de 6: 6, 12…', 'mcm(4, 6) = 12']
  },
  {
    id: 'mat-12', subject: 'matematicas', courses: ['eso4'],
    topic: 'Estadística', unit: 'Medidas de centralización', difficulty: 1, type: 'short',
    competency: 'Análisis de datos',
    prompt: '¿Cuál es la media aritmética de 2, 4, 6 y 8?',
    accept: ['5'], answer: '5',
    explanation: 'La media se obtiene sumando los datos y dividiendo entre el número de datos: 20 / 4 = 5.',
    steps: ['2 + 4 + 6 + 8 = 20', '20 / 4 = 5']
  },

  /* ---------------- Lengua Castellana y Literatura ---------------- */
  {
    id: 'len-01', subject: 'lengua', courses: ['eso1', 'eso2'],
    topic: 'Sintaxis', unit: 'El sujeto', difficulty: 1, type: 'mc',
    competency: 'Comprensión lingüística',
    prompt: '¿Cuál es el sujeto de la oración «Los alumnos llegaron tarde»?',
    options: ['Los alumnos', 'llegaron', 'tarde', 'No tiene sujeto'], answer: 0,
    explanation: 'El sujeto es quien realiza la acción: «los alumnos». Concuerda en número y persona con el verbo «llegaron».',
    steps: ['Preguntamos «¿quiénes llegaron?»', 'Respuesta: los alumnos']
  },
  {
    id: 'len-02', subject: 'lengua', courses: ['eso3', 'eso4'],
    topic: 'Literatura', unit: 'Figuras literarias', difficulty: 1, type: 'mc',
    competency: 'Análisis literario',
    prompt: '¿Qué figura literaria aparece en «sus ojos son dos luceros»?',
    options: ['Metáfora', 'Símil', 'Hipérbole', 'Personificación'], answer: 0,
    explanation: 'Es una metáfora: se identifica un elemento real (los ojos) con otro imaginario (luceros) sin usar «como».',
    steps: ['No aparece el comparativo «como»', 'Se identifica directamente: ojos = luceros']
  },
  {
    id: 'len-03', subject: 'lengua', courses: ['eso4', 'bach1'],
    topic: 'Literatura', unit: 'Teatro español del siglo XX', difficulty: 2, type: 'mc',
    competency: 'Análisis literario',
    prompt: '¿Quién escribió «La casa de Bernarda Alba»?',
    options: ['Federico García Lorca', 'Miguel de Cervantes', 'Miguel de Unamuno', 'Antonio Machado'], answer: 0,
    explanation: 'Federico García Lorca escribió esta obra teatral en 1936, dentro de su trilogía rural.',
    steps: ['Obra de teatro del siglo XX', 'Autor: Federico García Lorca']
  },
  {
    id: 'len-04', subject: 'lengua', courses: ['bach2'],
    topic: 'Literatura', unit: 'Generación del 98', difficulty: 2, type: 'mc',
    competency: 'Análisis literario',
    prompt: '¿A qué generación literaria pertenece Antonio Machado?',
    options: ['Generación del 98', 'Generación del 27', 'Generación del 14', 'Modernismo'], answer: 0,
    explanation: 'Antonio Machado se vincula con la Generación del 98 por su reflexión sobre España y su estilo sobrio.',
    steps: ['Machado (1875-1939)', 'Temas: España, el paisaje y la existencia', 'Generación del 98']
  },
  {
    id: 'len-05', subject: 'lengua', courses: ['eso1', 'eso2'],
    topic: 'Morfología', unit: 'El plural', difficulty: 1, type: 'short',
    competency: 'Comprensión lingüística',
    prompt: 'Escribe el plural de «luz».',
    accept: ['luces'], answer: 'luces',
    explanation: 'Las palabras terminadas en -z cambian la z por c al formar el plural: luz → luces.',
    steps: ['luz termina en -z', 'z → c + es', 'luces']
  },
  {
    id: 'len-06', subject: 'lengua', courses: ['eso1', 'eso2'],
    topic: 'Gramática', unit: 'Categorías gramaticales', difficulty: 1, type: 'tf',
    competency: 'Comprensión lingüística',
    prompt: '«Ayer» es un adverbio de tiempo.',
    answer: true,
    explanation: '«Ayer» indica cuándo ocurre la acción, por lo que es un adverbio de tiempo.',
    steps: ['Responde a la pregunta «¿cuándo?»', 'Categoría: adverbio de tiempo']
  },
  {
    id: 'len-07', subject: 'lengua', courses: ['bach2'],
    topic: 'Literatura', unit: 'Vanguardias', difficulty: 2, type: 'short',
    competency: 'Análisis literario',
    prompt: '¿Cómo se llama la corriente literaria de principios del siglo XX que rompe con las normas y exalta la imagen? Escribe una palabra.',
    accept: ['vanguardismo', 'vanguardia', 'vanguardias', 'las vanguardias'], answer: 'vanguardismo',
    explanation: 'Las vanguardias buscan la experimentación formal, la metáfora audaz y la ruptura con la tradición.',
    steps: ['Movimientos de ruptura', 'Experimentación e imagen', 'Vanguardismo']
  },
  {
    id: 'len-08', subject: 'lengua', courses: ['eso3', 'eso4'],
    topic: 'Sintaxis', unit: 'Complementos del verbo', difficulty: 2, type: 'fill',
    competency: 'Comprensión lingüística',
    prompt: 'En «Juan corre rápido», «rápido» funciona como complemento ___.',
    accept: ['circunstancial', 'circunstancial de modo', 'cc de modo', 'ccm'], answer: 'circunstancial',
    explanation: '«Rápido» indica el modo en que se realiza la acción, por lo que es un complemento circunstancial de modo.',
    steps: ['Preguntamos «¿cómo corre?»', 'Respuesta: rápido', 'Complemento circunstancial de modo']
  },
  {
    id: 'len-09', subject: 'lengua', courses: ['bach1', 'bach2'],
    topic: 'Tipología textual', unit: 'Texto argumentativo', difficulty: 2, type: 'mc',
    competency: 'Comprensión lingüística',
    prompt: '¿Cuál es la finalidad principal de un texto argumentativo?',
    options: ['Defender una tesis con razones', 'Narrar unos hechos', 'Describir un lugar', 'Dar instrucciones'], answer: 0,
    explanation: 'El texto argumentativo presenta una tesis y la apoya con argumentos para convencer al lector.',
    steps: ['Tesis + argumentos', 'Objetivo: convencer o persuadir']
  },

  /* ---------------- Inglés ---------------- */
  {
    id: 'ing-01', subject: 'ingles', courses: ['eso1', 'eso2'],
    topic: 'Verbs', unit: 'Past simple', difficulty: 1, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'What is the past simple of "go"?',
    options: ['Goed', 'Went', 'Gone', 'Going'], answer: 1,
    explanation: '"Go" is irregular: go → went (past) → gone (past participle).',
    steps: ['Infinitive: go', 'Past simple: went', 'Past participle: gone']
  },
  {
    id: 'ing-02', subject: 'ingles', courses: ['eso1', 'eso2'],
    topic: 'Grammar', unit: 'Present simple', difficulty: 1, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'She ___ to school every day.',
    options: ['go', 'goes', 'going', 'gone'], answer: 1,
    explanation: 'In the present simple, the third person singular adds -s or -es: she goes.',
    steps: ['Subject: she (3rd person singular)', 'Verb: go + es', 'She goes']
  },
  {
    id: 'ing-03', subject: 'ingles', courses: ['eso3', 'eso4'],
    topic: 'Grammar', unit: 'Conditionals', difficulty: 2, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'If I ___ rich, I would travel around the world.',
    options: ['was', 'were', 'am', 'be'], answer: 1,
    explanation: 'The second conditional uses "would" + infinitive and "were" for all persons in the if-clause.',
    steps: ['Second conditional: If + past simple, would + infinitive', 'If I were rich…']
  },
  {
    id: 'ing-04', subject: 'ingles', courses: ['eso2', 'eso3'],
    topic: 'Adjectives', unit: 'Comparatives', difficulty: 1, type: 'short',
    competency: 'Comunicación en lengua extranjera',
    prompt: "Write the comparative form of 'good'.",
    accept: ['better'], answer: 'better',
    explanation: "'Good' is irregular: good → better → the best.",
    steps: ['Irregular adjective', 'good → better']
  },
  {
    id: 'ing-05', subject: 'ingles', courses: ['bach1', 'bach2'],
    topic: 'Grammar', unit: 'Gerunds and infinitives', difficulty: 2, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'I look forward to ___ from you soon.',
    options: ['hear', 'hearing', 'heard', 'hears'], answer: 1,
    explanation: '"Look forward to" is followed by a gerund (-ing) because "to" is a preposition here.',
    steps: ['look forward to + -ing', 'hearing']
  },
  {
    id: 'ing-06', subject: 'ingles', courses: ['eso4', 'bach1'],
    topic: 'Grammar', unit: 'Past habits', difficulty: 2, type: 'tf',
    competency: 'Comunicación en lengua extranjera',
    prompt: '"Used to" expresses a past habit that no longer happens.',
    answer: true,
    explanation: '"Used to + infinitive" describes repeated past actions or past states that are no longer true.',
    steps: ['I used to play football', 'Now I don’t play football']
  },
  {
    id: 'ing-07', subject: 'ingles', courses: ['eso1'],
    topic: 'Vocabulary', unit: 'Colours', difficulty: 1, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'Which word is a colour?',
    options: ['table', 'blue', 'run', 'happy'], answer: 1,
    explanation: '"Blue" is a colour. The other words are a noun, a verb and an adjective of emotion.',
    steps: ['blue = azul', 'It is a colour']
  },
  {
    id: 'ing-08', subject: 'ingles', courses: ['eso1', 'eso2'],
    topic: 'Nouns', unit: 'Irregular plurals', difficulty: 1, type: 'short',
    competency: 'Comunicación en lengua extranjera',
    prompt: "Write the plural of 'child'.",
    accept: ['children'], answer: 'children',
    explanation: "'Child' has an irregular plural: children.",
    steps: ['Irregular noun', 'child → children']
  },
  {
    id: 'ing-09', subject: 'ingles', courses: ['bach2'],
    topic: 'Grammar', unit: 'Conjunctions', difficulty: 2, type: 'mc',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'Despite ___ hard, he failed the exam.',
    options: ['studying', 'study', 'studied', 'to study'], answer: 0,
    explanation: '"Despite" is a preposition and is followed by a noun or a gerund: despite studying.',
    steps: ['despite + noun / -ing', 'despite studying']
  },

  /* ---------------- Geografía e Historia (ESO) ---------------- */
  {
    id: 'geh-01', subject: 'geografia-historia', courses: ['eso1', 'eso2'],
    topic: 'Geografía política', unit: 'Organización de España', difficulty: 1, type: 'mc',
    competency: 'Conciencia territorial',
    prompt: '¿Cuántas comunidades autónomas hay en España?',
    options: ['17', '19', '15', '50'], answer: 0,
    explanation: 'España tiene 17 comunidades autónomas y 2 ciudades autónomas: Ceuta y Melilla.',
    steps: ['17 comunidades autónomas', 'Ceuta y Melilla son ciudades autónomas']
  },
  {
    id: 'geh-02', subject: 'geografia-historia', courses: ['eso2', 'eso3'],
    topic: 'Geografía física', unit: 'Ríos de España', difficulty: 2, type: 'mc',
    competency: 'Conciencia territorial',
    prompt: '¿Cuál es el río más largo de la península ibérica?',
    options: ['El Tajo', 'El Duero', 'El Ebro', 'El Guadalquivir'], answer: 0,
    explanation: 'El Tajo es el más largo de la península, con unos 1.007 km. El Ebro es el más largo que discurre íntegramente por España.',
    steps: ['Tajo: ~1.007 km', 'Ebro: ~910 km, todo en España']
  },
  {
    id: 'geh-03', subject: 'geografia-historia', courses: ['eso2', 'eso3'],
    topic: 'Geografía física', unit: 'Relieve de España', difficulty: 2, type: 'mc',
    competency: 'Conciencia territorial',
    prompt: '¿Qué sistema montañoso divide la Meseta en submeseta norte y submeseta sur?',
    options: ['El Sistema Central', 'El Sistema Ibérico', 'Los Pirineos', 'Sierra Morena'], answer: 0,
    explanation: 'El Sistema Central separa la submeseta norte (Duero) de la submeseta sur (Tajo y Guadiana).',
    steps: ['Submeseta norte: cuenca del Duero', 'Submeseta sur: Tajo y Guadiana', 'Separación: Sistema Central']
  },
  {
    id: 'geh-04', subject: 'geografia-historia', courses: ['eso4', 'bach2'],
    topic: 'Historia de España', unit: 'Transición', difficulty: 1, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se aprobó la Constitución española actual?',
    options: ['1931', '1975', '1978', '1982'], answer: 2,
    explanation: 'La Constitución vigente se aprobó en referéndum el 6 de diciembre de 1978.',
    steps: ['Referéndum: 6 de diciembre de 1978', 'Entró en vigor el 29 de diciembre de 1978']
  },
  {
    id: 'geh-05', subject: 'geografia-historia', courses: ['eso1', 'eso2'],
    topic: 'Geografía política', unit: 'Capital de España', difficulty: 1, type: 'short',
    competency: 'Conciencia territorial',
    prompt: '¿Cuál es la capital de España?',
    accept: ['madrid'], answer: 'Madrid',
    explanation: 'Madrid es la capital del Estado y sede de las principales instituciones.',
    steps: ['Capital: Madrid']
  },
  {
    id: 'geh-06', subject: 'geografia-historia', courses: ['eso2', 'eso3'],
    topic: 'Clima', unit: 'Clima mediterráneo', difficulty: 1, type: 'tf',
    competency: 'Conciencia territorial',
    prompt: 'El clima mediterráneo se caracteriza por veranos secos y calurosos.',
    answer: true,
    explanation: 'El clima mediterráneo tiene veranos secos y cálidos e inviernos suaves, con lluvias concentradas en otoño y primavera.',
    steps: ['Veranos secos y calurosos', 'Inviernos suaves', 'Lluvias irregulares']
  },
  {
    id: 'geh-07', subject: 'geografia-historia', courses: ['eso4'],
    topic: 'Historia de España', unit: 'Edad Contemporánea', difficulty: 2, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se proclamó la Constitución de Cádiz?',
    options: ['1808', '1812', '1833', '1868'], answer: 1,
    explanation: 'La Constitución de Cádiz, conocida como «La Pepa», se proclamó el 19 de marzo de 1812.',
    steps: ['Guerra de la Independencia', 'Cortes de Cádiz', '19 de marzo de 1812']
  },
  {
    id: 'geh-08', subject: 'geografia-historia', courses: ['eso1', 'eso2'],
    topic: 'Geografía política', unit: 'Unión Europea', difficulty: 1, type: 'mc',
    competency: 'Conciencia territorial',
    prompt: '¿Cuál de estos países NO forma parte de la Unión Europea?',
    options: ['Noruega', 'Francia', 'Italia', 'Portugal'], answer: 0,
    explanation: 'Noruega no es miembro de la Unión Europea, aunque participa en el Espacio Económico Europeo.',
    steps: ['Francia, Italia y Portugal son miembros', 'Noruega no lo es']
  },
  {
    id: 'geh-09', subject: 'geografia-historia', courses: ['eso3', 'eso4'],
    topic: 'Economía', unit: 'Sectores económicos', difficulty: 1, type: 'mc',
    competency: 'Conciencia territorial',
    prompt: '¿A qué sector económico pertenece la agricultura?',
    options: ['Sector primario', 'Sector secundario', 'Sector terciario', 'Sector cuaternario'], answer: 0,
    explanation: 'El sector primario incluye las actividades que obtienen recursos directamente de la naturaleza.',
    steps: ['Primario: agricultura, ganadería, pesca', 'Secundario: industria', 'Terciario: servicios']
  },

  /* ---------------- Física y Química (ESO) ---------------- */
  {
    id: 'fyq-01', subject: 'fyq', courses: ['eso2', 'eso3'],
    topic: 'Fuerzas', unit: 'Unidades del SI', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuál es la unidad de fuerza en el Sistema Internacional?',
    options: ['El newton', 'El julio', 'El vatio', 'El pascal'], answer: 0,
    explanation: 'La fuerza se mide en newtons (N). El julio mide energía, el vatio potencia y el pascal presión.',
    steps: ['Fuerza → newton (N)', '1 N = 1 kg·m/s²']
  },
  {
    id: 'fyq-02', subject: 'fyq', courses: ['eso3', 'eso4'],
    topic: 'Estructura atómica', unit: 'Partículas subatómicas', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué partícula del átomo tiene carga negativa?',
    options: ['El protón', 'El neutrón', 'El electrón', 'El núcleo'], answer: 2,
    explanation: 'Los electrones tienen carga negativa; los protones, positiva; los neutrones, neutra.',
    steps: ['Protón: +', 'Neutrón: 0', 'Electrón: −']
  },
  {
    id: 'fyq-03', subject: 'fyq', courses: ['eso3', 'eso4'],
    topic: 'Formulación', unit: 'Fórmulas químicas', difficulty: 1, type: 'short',
    competency: 'Cultura científica',
    prompt: '¿Cuál es la fórmula química del agua?',
    accept: ['h2o', 'h₂o'], answer: 'H₂O',
    explanation: 'Cada molécula de agua tiene dos átomos de hidrógeno y uno de oxígeno: H₂O.',
    steps: ['2 átomos de H', '1 átomo de O', 'H₂O']
  },
  {
    id: 'fyq-04', subject: 'fyq', courses: ['eso3', 'eso4'],
    topic: 'Enlace químico', unit: 'Enlace iónico', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué tipo de enlace se forma entre el sodio (Na) y el cloro (Cl)?',
    options: ['Iónico', 'Covalente', 'Metálico', 'Por puente de hidrógeno'], answer: 0,
    explanation: 'El Na cede un electrón al Cl y se forman iones Na⁺ y Cl⁻ que se atraen: enlace iónico.',
    steps: ['Na → Na⁺ + e⁻', 'Cl + e⁻ → Cl⁻', 'Atracción electrostática: enlace iónico']
  },
  {
    id: 'fyq-05', subject: 'fyq', courses: ['eso2', 'eso3'],
    topic: 'Cinemática', unit: 'Velocidad', difficulty: 1, type: 'fill',
    competency: 'Cultura científica',
    prompt: 'La velocidad se calcula dividiendo la distancia entre el ___.',
    accept: ['tiempo'], answer: 'tiempo',
    explanation: 'La velocidad media es v = d / t, donde t es el tiempo empleado.',
    steps: ['v = d / t', 'Unidad: m/s']
  },
  {
    id: 'fyq-06', subject: 'fyq', courses: ['eso3', 'eso4'],
    topic: 'Reacciones químicas', unit: 'Ley de conservación de la masa', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué científico formuló la ley de conservación de la masa?',
    options: ['Lavoisier', 'Newton', 'Ohm', 'Avogadro'], answer: 0,
    explanation: 'Lavoisier estableció que en una reacción química la masa se conserva: la masa de los reactivos es igual a la de los productos.',
    steps: ['Reactivos → productos', 'Masa reactivos = masa productos']
  },
  {
    id: 'fyq-07', subject: 'fyq', courses: ['eso4'],
    topic: 'Materia', unit: 'Densidad', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿En qué unidad se mide la densidad en el SI?',
    options: ['kg/m³', 'N', 'J', 'Pa'], answer: 0,
    explanation: 'La densidad es masa entre volumen, por lo que se mide en kg/m³.',
    steps: ['d = m / V', 'kg / m³']
  },
  {
    id: 'fyq-08', subject: 'fyq', courses: ['eso3', 'eso4'],
    topic: 'Cambios químicos', unit: 'Tipos de cambios', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuál de los siguientes es un cambio químico?',
    options: ['La combustión de la madera', 'La fusión del hielo', 'La evaporación del agua', 'La disolución de azúcar'], answer: 0,
    explanation: 'En la combustión se forman sustancias nuevas (CO₂, vapor de agua), por lo que es un cambio químico.',
    steps: ['Cambio químico: sustancia nueva', 'Cambio físico: misma sustancia, distinto estado o forma']
  },

  /* ---------------- Biología y Geología ---------------- */
  {
    id: 'bio-01', subject: 'biologia-geologia', courses: ['eso1', 'eso2'],
    topic: 'La célula', unit: 'Orgánulos celulares', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué orgánulo produce la mayor parte de la energía de la célula?',
    options: ['El núcleo', 'El ribosoma', 'La mitocondria', 'El aparato de Golgi'], answer: 2,
    explanation: 'La mitocondria genera ATP mediante la respiración celular, la principal fuente de energía.',
    steps: ['Respiración celular', 'Producción de ATP', 'Mitocondria']
  },
  {
    id: 'bio-02', subject: 'biologia-geologia', courses: ['eso3', 'eso4'],
    topic: 'Las plantas', unit: 'Fotosíntesis', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cómo se llama el proceso por el que las plantas producen materia orgánica usando la luz?',
    options: ['Fotosíntesis', 'Respiración', 'Transpiración', 'Fermentación'], answer: 0,
    explanation: 'En la fotosíntesis, las plantas usan luz, agua y CO₂ para producir glucosa y liberar oxígeno.',
    steps: ['Entradas: luz, H₂O, CO₂', 'Productos: glucosa y O₂']
  },
  {
    id: 'bio-03', subject: 'biologia-geologia', courses: ['eso4', 'bach1'],
    topic: 'Genética', unit: 'Ácidos nucleicos', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué molécula contiene la información genética?',
    options: ['El ADN', 'El ARN mensajero', 'La proteína', 'La glucosa'], answer: 0,
    explanation: 'El ADN almacena la información genética; el ARN participa en su expresión.',
    steps: ['ADN: almacenamiento', 'ARN: intermediario', 'Proteínas: función']
  },
  {
    id: 'bio-04', subject: 'biologia-geologia', courses: ['eso1', 'eso2'],
    topic: 'Seres vivos', unit: 'Teoría celular', difficulty: 1, type: 'tf',
    competency: 'Cultura científica',
    prompt: 'Todos los seres vivos están formados por células.',
    answer: true,
    explanation: 'La teoría celular establece que la célula es la unidad estructural y funcional de los seres vivos.',
    steps: ['Unidad estructural', 'Unidad funcional']
  },
  {
    id: 'bio-05', subject: 'biologia-geologia', courses: ['eso3', 'eso4'],
    topic: 'Las plantas', unit: 'Intercambio de gases', difficulty: 1, type: 'short',
    competency: 'Cultura científica',
    prompt: '¿Qué gas liberan las plantas durante la fotosíntesis?',
    accept: ['oxigeno', 'o2', 'o₂'], answer: 'oxígeno',
    explanation: 'La fotosíntesis libera oxígeno (O₂) como subproducto.',
    steps: ['6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂']
  },
  {
    id: 'bio-06', subject: 'biologia-geologia', courses: ['eso4', 'bach1'],
    topic: 'Genética', unit: 'Herencia mendeliana', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: 'Si A es dominante y a recesivo, ¿qué fenotipo presenta un individuo Aa?',
    options: ['Dominante', 'Recesivo', 'Intermedio', 'No se puede saber'], answer: 0,
    explanation: 'El alelo dominante A se expresa en el heterocigoto Aa, por lo que el fenotipo es el dominante.',
    steps: ['Genotipo Aa', 'A domina sobre a', 'Fenotipo dominante']
  },
  {
    id: 'bio-07', subject: 'biologia-geologia', courses: ['eso4'],
    topic: 'Reproducción', unit: 'Mitosis y meiosis', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué tipo de división celular produce células genéticamente idénticas?',
    options: ['La mitosis', 'La meiosis', 'La fecundación', 'La bipartición'], answer: 0,
    explanation: 'La mitosis genera dos células hijas con la misma información genética que la célula madre.',
    steps: ['Mitosis: 2 células idénticas', 'Meiosis: 4 células haploides distintas']
  },

  /* ---------------- Filosofía ---------------- */
  {
    id: 'fil-01', subject: 'filosofia', courses: ['eso4', 'bach1'],
    topic: 'Filosofía antigua', unit: 'Platón', difficulty: 1, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿Quién escribió el mito de la caverna?',
    options: ['Platón', 'Aristóteles', 'Descartes', 'Kant'], answer: 0,
    explanation: 'El mito de la caverna aparece en «La República» de Platón y simboliza el camino del conocimiento.',
    steps: ['Diálogo: La República', 'Autor: Platón']
  },
  {
    id: 'fil-02', subject: 'filosofia', courses: ['bach1'],
    topic: 'Ética', unit: 'Kant', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿Cuál es el imperativo categórico de Kant?',
    options: [
      'Obra de tal modo que tu acción pueda convertirse en ley universal',
      'El fin justifica los medios',
      'Pienso, luego existo',
      'El hombre es un lobo para el hombre'
    ], answer: 0,
    explanation: 'Kant formula el imperativo categórico como una norma universalizable y respetuosa con las personas.',
    steps: ['Universalidad de la máxima', 'Trata a las personas como fines, no solo como medios']
  },
  {
    id: 'fil-03', subject: 'filosofia', courses: ['bach1'],
    topic: 'Teoría del conocimiento', unit: 'Empirismo', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿Qué corriente defiende que el conocimiento proviene de la experiencia?',
    options: ['El empirismo', 'El racionalismo', 'El idealismo', 'El escepticismo'], answer: 0,
    explanation: 'El empirismo sostiene que todo conocimiento procede, en último término, de la experiencia sensible.',
    steps: ['Hume y Locke', 'Origen del conocimiento: experiencia']
  },
  {
    id: 'fil-04', subject: 'filosofia', courses: ['bach1'],
    topic: 'Filosofía moderna', unit: 'Descartes', difficulty: 1, type: 'short',
    competency: 'Pensamiento crítico',
    prompt: '¿Qué filósofo afirmó «pienso, luego existo»?',
    accept: ['descartes', 'rene descartes', 'rené descartes'], answer: 'Descartes',
    explanation: 'René Descartes llega a esta certeza tras aplicar la duda metódica.',
    steps: ['Duda metódica', 'Cogito ergo sum', 'Descartes']
  },
  {
    id: 'fil-05', subject: 'filosofia', courses: ['eso4'],
    topic: 'Ética', unit: 'Moral y ética', difficulty: 1, type: 'tf',
    competency: 'Pensamiento crítico',
    prompt: 'La ética es la reflexión filosófica sobre la moral.',
    answer: true,
    explanation: 'La moral son las normas y costumbres; la ética es la reflexión crítica sobre ellas.',
    steps: ['Moral: normas vividas', 'Ética: reflexión sobre esas normas']
  },

  /* ---------------- Economía ---------------- */
  {
    id: 'eco-01', subject: 'economia', courses: ['eso4', 'bach1'],
    topic: 'Macroeconomía', unit: 'Inflación', difficulty: 1, type: 'mc',
    competency: 'Alfabetización económica',
    prompt: '¿Qué es la inflación?',
    options: [
      'Un aumento generalizado y sostenido de los precios',
      'Una subida de los impuestos',
      'Un aumento del desempleo',
      'Una caída del PIB'
    ], answer: 0,
    explanation: 'La inflación es el crecimiento generalizado del nivel de precios, que reduce el poder adquisitivo.',
    steps: ['Subida general de precios', 'Pérdida de poder adquisitivo']
  },
  {
    id: 'eco-02', subject: 'economia', courses: ['bach1', 'bach2'],
    topic: 'Mercado', unit: 'Oferta y demanda', difficulty: 2, type: 'mc',
    competency: 'Alfabetización económica',
    prompt: 'Si la demanda aumenta y la oferta se mantiene constante, el precio de equilibrio…',
    options: ['Sube', 'Baja', 'No cambia', 'Desaparece'], answer: 0,
    explanation: 'Un aumento de la demanda desplaza la curva hacia la derecha y eleva el precio de equilibrio.',
    steps: ['Demanda ↑', 'Oferta constante', 'Precio de equilibrio ↑']
  },
  {
    id: 'eco-03', subject: 'economia', courses: ['bach2'],
    topic: 'Macroeconomía', unit: 'PIB', difficulty: 2, type: 'mc',
    competency: 'Alfabetización económica',
    prompt: '¿Qué mide el PIB?',
    options: [
      'El valor de los bienes y servicios finales producidos en un país',
      'El gasto público total',
      'La deuda exterior',
      'El ahorro de las familias'
    ], answer: 0,
    explanation: 'El Producto Interior Bruto mide el valor de mercado de los bienes y servicios finales producidos en un territorio durante un periodo.',
    steps: ['Producción final', 'Dentro del territorio', 'Durante un periodo']
  },
  {
    id: 'eco-04', subject: 'economia', courses: ['bach2'],
    topic: 'Sector público', unit: 'Impuestos', difficulty: 1, type: 'tf',
    competency: 'Alfabetización económica',
    prompt: 'El IVA es un impuesto directo.',
    answer: false,
    explanation: 'El IVA es un impuesto indirecto: grava el consumo y se repercute en el precio de los bienes y servicios.',
    steps: ['Directo: grava la renta o el patrimonio', 'Indirecto: grava el consumo', 'IVA → indirecto']
  },
  {
    id: 'eco-05', subject: 'economia', courses: ['bach1', 'bach2'],
    topic: 'Mercado', unit: 'Demanda', difficulty: 1, type: 'short',
    competency: 'Alfabetización económica',
    prompt: '¿Cómo se llama la cantidad de un producto que los consumidores están dispuestos a comprar a un precio? Escribe una palabra.',
    accept: ['demanda'], answer: 'demanda',
    explanation: 'La demanda es la cantidad que los consumidores quieren y pueden comprar a cada precio.',
    steps: ['Consumidores', 'Cantidad dispuesta a comprar', 'Demanda']
  },
  {
    id: 'eco-06', subject: 'economia', courses: ['bach2'],
    topic: 'Empresa', unit: 'Coste de oportunidad', difficulty: 2, type: 'mc',
    competency: 'Alfabetización económica',
    prompt: '¿Qué es el coste de oportunidad?',
    options: [
      'El valor de la mejor alternativa a la que se renuncia',
      'El dinero total gastado en producir',
      'El beneficio total de la empresa',
      'Los impuestos que paga la empresa'
    ], answer: 0,
    explanation: 'El coste de oportunidad mide lo que se deja de ganar al elegir una opción en lugar de la mejor alternativa.',
    steps: ['Elección entre alternativas', 'Valor de la mejor opción renunciada']
  },

  /* ---------------- Historia de España ---------------- */
  {
    id: 'hes-01', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Transición', unit: 'Constitución de 1978', difficulty: 1, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se aprobó la Constitución española actual?',
    options: ['1931', '1975', '1978', '1982'], answer: 2,
    explanation: 'La Constitución se aprobó en referéndum el 6 de diciembre de 1978 y entró en vigor el 29 de diciembre.',
    steps: ['Referéndum: 6 de diciembre de 1978', 'Vigencia: 29 de diciembre de 1978']
  },
  {
    id: 'hes-02', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Guerra Civil', unit: '1936-1939', difficulty: 1, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año comenzó la Guerra Civil española?',
    options: ['1914', '1936', '1939', '1975'], answer: 1,
    explanation: 'Comenzó con el golpe de Estado de julio de 1936 y terminó en abril de 1939.',
    steps: ['Golpe de Estado: julio de 1936', 'Fin: abril de 1939']
  },
  {
    id: 'hes-03', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Transición', unit: 'Gobiernos de la Transición', difficulty: 2, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿Quién fue el primer presidente del Gobierno tras la dictadura franquista?',
    options: ['Adolfo Suárez', 'Felipe González', 'Leopoldo Calvo-Sotelo', 'Manuel Azaña'], answer: 0,
    explanation: 'Adolfo Suárez fue nombrado presidente en julio de 1976 y lideró la transición hasta 1981.',
    steps: ['Nombrado en 1976', 'Ley para la Reforma Política', 'Elecciones de 1977']
  },
  {
    id: 'hes-04', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Transición', unit: 'Elecciones democráticas', difficulty: 1, type: 'short',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se celebraron las primeras elecciones democráticas tras el franquismo?',
    accept: ['1977'], answer: '1977',
    explanation: 'Se celebraron el 15 de junio de 1977 y las ganó la UCD de Adolfo Suárez.',
    steps: ['15 de junio de 1977', 'Victoria de la UCD']
  },
  {
    id: 'hes-05', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Siglo XIX', unit: 'Desamortizaciones', difficulty: 2, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se inició la desamortización de Mendizábal?',
    options: ['1812', '1836', '1868', '1898'], answer: 1,
    explanation: 'La desamortización eclesiástica de Mendizábal se inició en 1836, durante la regencia de María Cristina.',
    steps: ['1836', 'Desamortización de bienes eclesiásticos']
  },
  {
    id: 'hes-06', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Restauración', unit: 'Alfonso XII', difficulty: 2, type: 'tf',
    competency: 'Conciencia histórica',
    prompt: 'La Restauración borbónica comienza en 1874 con Alfonso XII.',
    answer: true,
    explanation: 'Tras el pronunciamiento de Martínez Campos, se proclamó rey a Alfonso XII en 1874 y comenzó la Restauración.',
    steps: ['1874', 'Pronunciamiento de Sagunto', 'Reinado de Alfonso XII']
  },
  {
    id: 'hes-07', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Crisis del 98', unit: 'Tratado de París', difficulty: 2, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿Qué tratado puso fin a la Guerra Hispano-Estadounidense de 1898?',
    options: ['El Tratado de París', 'El Tratado de Versalles', 'El Tratado de Utrecht', 'El Tratado de Ryswick'], answer: 0,
    explanation: 'El Tratado de París (1898) supuso la pérdida de Cuba, Puerto Rico, Guam y Filipinas.',
    steps: ['Guerra de 1898', 'Tratado de París', 'Pérdida de las últimas colonias']
  },
  {
    id: 'hes-08', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Segunda República', unit: 'Proclamación', difficulty: 1, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿En qué año se proclamó la Segunda República española?',
    options: ['1923', '1931', '1936', '1939'], answer: 1,
    explanation: 'La Segunda República se proclamó el 14 de abril de 1931 tras las elecciones municipales.',
    steps: ['14 de abril de 1931', 'Caída de la monarquía de Alfonso XIII']
  },
  {
    id: 'hes-09', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Transición', unit: 'Sistema político', difficulty: 1, type: 'mc',
    competency: 'Conciencia histórica',
    prompt: '¿Qué forma política establece la Constitución de 1978?',
    options: ['Una monarquía parlamentaria', 'Una república', 'Una dictadura', 'Una monarquía absoluta'], answer: 0,
    explanation: 'El artículo 1.3 define España como una monarquía parlamentaria con el Rey como jefe del Estado.',
    steps: ['Artículo 1.3', 'Monarquía parlamentaria']
  },

  /* ---------------- Historia de la Filosofía ---------------- */
  {
    id: 'hfi-01', subject: 'historia-filosofia', courses: ['bach2'],
    topic: 'Filosofía moderna', unit: 'Kant', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿Qué filósofo escribió «Crítica de la razón pura»?',
    options: ['Immanuel Kant', 'David Hume', 'René Descartes', 'Georg Hegel'], answer: 0,
    explanation: 'Kant publicó «Crítica de la razón pura» en 1781, donde analiza los límites del conocimiento.',
    steps: ['1781', 'Idealismo trascendental', 'Kant']
  },
  {
    id: 'hfi-02', subject: 'historia-filosofia', courses: ['bach2'],
    topic: 'Filosofía contemporánea', unit: 'Nietzsche', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿A qué corriente se asocia el pensamiento de Nietzsche?',
    options: ['Vitalismo', 'Positivismo', 'Kantismo', 'Empirismo clásico'], answer: 0,
    explanation: 'Nietzsche se vincula al vitalismo y a la crítica de la moral y la metafísica tradicionales.',
    steps: ['Crítica de la moral', 'Voluntad de poder', 'Vitalismo']
  },
  {
    id: 'hfi-03', subject: 'historia-filosofia', courses: ['bach2'],
    topic: 'Filosofía antigua', unit: 'Platón y Aristóteles', difficulty: 1, type: 'short',
    competency: 'Pensamiento crítico',
    prompt: '¿Qué filósofo griego fue maestro de Aristóteles?',
    accept: ['platon'], answer: 'Platón',
    explanation: 'Aristóteles fue discípulo de Platón en la Academia de Atenas.',
    steps: ['Academia de Atenas', 'Maestro: Platón']
  },
  {
    id: 'hfi-04', subject: 'historia-filosofia', courses: ['bach2'],
    topic: 'Existencialismo', unit: 'Sartre', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿De qué filósofo es la frase «el hombre está condenado a ser libre»?',
    options: ['Jean-Paul Sartre', 'Martin Heidegger', 'Edmund Husserl', 'Albert Camus'], answer: 0,
    explanation: 'Sartre defiende que la existencia precede a la esencia y que somos responsables de nuestras elecciones.',
    steps: ['Existencialismo', 'La existencia precede a la esencia', 'Sartre']
  },
  {
    id: 'hfi-05', subject: 'historia-filosofia', courses: ['bach2'],
    topic: 'Filosofía moderna', unit: 'Duda metódica', difficulty: 2, type: 'mc',
    competency: 'Pensamiento crítico',
    prompt: '¿Qué filósofo propuso la duda metódica como punto de partida del conocimiento?',
    options: ['Descartes', 'Kant', 'Platón', 'Aristóteles'], answer: 0,
    explanation: 'Descartes duda de todo lo que pueda ponerse en cuestión hasta llegar a una certeza indudable: el cogito.',
    steps: ['Duda metódica', 'Cogito ergo sum', 'Descartes']
  },

  /* ---------------- Matemáticas I (Bachillerato) ---------------- */
  {
    id: 'm1-01', subject: 'matematicas-i', courses: ['bach1'],
    topic: 'Análisis', unit: 'Recta tangente', difficulty: 2, type: 'mc',
    competency: 'Cálculo',
    prompt: '¿Cuál es la recta tangente a y = x² en x = 1?',
    options: ['y = 2x − 1', 'y = x', 'y = 2x + 1', 'y = x²'], answer: 0,
    explanation: 'La derivada es 2x; en x = 1 vale 2. El punto es (1, 1). La tangente es y − 1 = 2(x − 1) → y = 2x − 1.',
    steps: ['f′(x) = 2x', 'f′(1) = 2, f(1) = 1', 'y − 1 = 2(x − 1)', 'y = 2x − 1']
  },
  {
    id: 'm1-02', subject: 'matematicas-i', courses: ['bach1'],
    topic: 'Logaritmos', unit: 'Propiedades', difficulty: 1, type: 'mc',
    competency: 'Cálculo',
    prompt: '¿Cuánto vale log₂(8)?',
    options: ['3', '2', '4', '8'], answer: 0,
    explanation: 'log₂(8) es el exponente al que hay que elevar 2 para obtener 8: 2³ = 8.',
    steps: ['2³ = 8', 'log₂(8) = 3']
  },
  {
    id: 'm1-03', subject: 'matematicas-i', courses: ['bach1'],
    topic: 'Ecuaciones', unit: 'Ecuaciones exponenciales', difficulty: 2, type: 'short',
    competency: 'Resolución de problemas',
    prompt: 'Resuelve 2^x = 16. Escribe el valor de x.',
    accept: ['4'], answer: '4',
    explanation: '16 = 2⁴, por lo que x = 4.',
    steps: ['16 = 2⁴', '2^x = 2⁴', 'x = 4']
  },
  {
    id: 'm1-04', subject: 'matematicas-i', courses: ['bach1'],
    topic: 'Funciones', unit: 'Dominio', difficulty: 2, type: 'mc',
    competency: 'Análisis de funciones',
    prompt: '¿Cuál es el dominio de f(x) = 1/(x − 2)?',
    options: ['ℝ − {2}', 'ℝ', 'ℝ − {0}', '[2, +∞)'], answer: 0,
    explanation: 'El denominador no puede ser cero: x − 2 ≠ 0, luego x ≠ 2.',
    steps: ['x − 2 ≠ 0', 'x ≠ 2', 'Dominio: ℝ − {2}']
  },

  /* ---------------- Matemáticas II (Bachillerato) ---------------- */
  {
    id: 'm2-01', subject: 'matematicas-ii', courses: ['bach2'],
    topic: 'Derivadas', unit: 'Derivada del logaritmo', difficulty: 2, type: 'mc',
    competency: 'Cálculo',
    prompt: '¿Cuál es la derivada de ln(x)?',
    options: ['1/x', 'x', 'e^x', 'ln(x)'], answer: 0,
    explanation: 'La derivada del logaritmo neperiano es 1/x para x > 0.',
    steps: ['d/dx ln(x) = 1/x']
  },
  {
    id: 'm2-02', subject: 'matematicas-ii', courses: ['bach2'],
    topic: 'Límites', unit: 'Número e', difficulty: 2, type: 'short',
    competency: 'Cálculo',
    prompt: 'Calcula el límite de (1 + 1/n)^n cuando n tiende a infinito. Escribe el resultado.',
    accept: ['e'], answer: 'e',
    explanation: 'Es una de las definiciones del número e ≈ 2,71828.',
    steps: ['lim (1 + 1/n)^n = e']
  },
  {
    id: 'm2-03', subject: 'matematicas-ii', courses: ['bach2'],
    topic: 'Integrales', unit: 'Integrales inmediatas', difficulty: 2, type: 'mc',
    competency: 'Cálculo',
    prompt: '¿Cuál es la integral de 2x dx?',
    options: ['x² + C', '2x² + C', 'x + C', '2 + C'], answer: 0,
    explanation: 'La integral de xⁿ es xⁿ⁺¹/(n+1). Para 2x: 2 · x²/2 = x², más la constante.',
    steps: ['∫2x dx = 2 · x²/2 + C', '= x² + C']
  },
  {
    id: 'm2-04', subject: 'matematicas-ii', courses: ['bach2'],
    topic: 'Probabilidad', unit: 'Sucesos independientes', difficulty: 2, type: 'mc',
    competency: 'Análisis de datos',
    prompt: 'Si A y B son sucesos independientes, ¿cuánto vale P(A ∩ B)?',
    options: ['P(A) · P(B)', 'P(A) + P(B)', 'P(A | B)', '1 − P(A)'], answer: 0,
    explanation: 'La independencia implica que la probabilidad de la intersección es el producto de las probabilidades.',
    steps: ['A y B independientes', 'P(A ∩ B) = P(A) · P(B)']
  },
  {
    id: 'm2-05', subject: 'matematicas-ii', courses: ['bach2'],
    topic: 'Derivadas', unit: 'Derivadas trigonométricas', difficulty: 2, type: 'mc',
    competency: 'Cálculo',
    prompt: '¿Cuál es la derivada de sen(x)?',
    options: ['cos(x)', '−cos(x)', 'sen(x)', '−sen(x)'], answer: 0,
    explanation: 'La derivada del seno es el coseno: d/dx sen(x) = cos(x).',
    steps: ['d/dx sen(x) = cos(x)']
  },

  /* ---------------- Matemáticas Aplicadas a las CCSS ---------------- */
  {
    id: 'mcc-01', subject: 'matematicas-ccss', courses: ['bach1', 'bach2'],
    topic: 'Estadística', unit: 'Media aritmética', difficulty: 1, type: 'mc',
    competency: 'Análisis de datos',
    prompt: '¿Cuál es la media de los datos 2, 4, 6 y 8?',
    options: ['5', '6', '4', '20'], answer: 0,
    explanation: 'La media es la suma dividida entre el número de datos: 20 / 4 = 5.',
    steps: ['2 + 4 + 6 + 8 = 20', '20 / 4 = 5']
  },
  {
    id: 'mcc-02', subject: 'matematicas-ccss', courses: ['bach1', 'bach2'],
    topic: 'Estadística', unit: 'Medidas de dispersión', difficulty: 2, type: 'mc',
    competency: 'Análisis de datos',
    prompt: '¿Qué medida de dispersión utiliza las desviaciones al cuadrado respecto a la media?',
    options: ['La varianza', 'El rango', 'La moda', 'La mediana'], answer: 0,
    explanation: 'La varianza es la media de las desviaciones al cuadrado respecto a la media.',
    steps: ['Desviación: xᵢ − x̄', 'Se eleva al cuadrado', 'Media de esos cuadrados: varianza']
  },
  {
    id: 'mcc-03', subject: 'matematicas-ccss', courses: ['bach1', 'bach2'],
    topic: 'Funciones', unit: 'Funciones lineales aplicadas', difficulty: 2, type: 'short',
    competency: 'Resolución de problemas',
    prompt: 'Si el beneficio es B(x) = 10x − 200, ¿a partir de cuántas unidades hay beneficio positivo? Escribe el número entero más pequeño.',
    accept: ['21'], answer: '21',
    explanation: 'B(x) > 0 → 10x > 200 → x > 20. El primer entero que cumple es 21.',
    steps: ['10x − 200 > 0', '10x > 200', 'x > 20', 'Primer entero: 21']
  },
  {
    id: 'mcc-04', subject: 'matematicas-ccss', courses: ['bach1', 'bach2'],
    topic: 'Estadística', unit: 'Mediana', difficulty: 1, type: 'tf',
    competency: 'Análisis de datos',
    prompt: 'La mediana divide los datos ordenados en dos mitades.',
    answer: true,
    explanation: 'La mediana es el valor central de los datos ordenados: deja el 50 % por debajo y el 50 % por encima.',
    steps: ['Ordenar los datos', 'Valor central', '50 % a cada lado']
  },
  {
    id: 'mcc-05', subject: 'matematicas-ccss', courses: ['bach1', 'bach2'],
    topic: 'Probabilidad', unit: 'Probabilidad simple', difficulty: 1, type: 'mc',
    competency: 'Análisis de datos',
    prompt: '¿Cuál es la probabilidad de sacar un 6 en un dado justo de seis caras?',
    options: ['1/6', '1/2', '6', '1/3'], answer: 0,
    explanation: 'Hay un caso favorable (el 6) entre seis casos posibles: 1/6.',
    steps: ['Casos favorables: 1', 'Casos posibles: 6', 'P = 1/6']
  },

  /* ---------------- Física (Bachillerato) ---------------- */
  {
    id: 'fis-01', subject: 'fisica', courses: ['bach2'],
    topic: 'Energía', unit: 'Unidades del SI', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuál es la unidad de potencia en el Sistema Internacional?',
    options: ['El vatio', 'El newton', 'El julio', 'El pascal'], answer: 0,
    explanation: 'La potencia se mide en vatios (W). Un vatio es un julio por segundo.',
    steps: ['P = E / t', '1 W = 1 J/s']
  },
  {
    id: 'fis-02', subject: 'fisica', courses: ['bach2'],
    topic: 'Colisiones', unit: 'Conservación', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué magnitudes se conservan en un choque elástico?',
    options: [
      'El momento lineal y la energía cinética',
      'Solo el momento lineal',
      'Solo la energía cinética',
      'Ninguna de las dos'
    ], answer: 0,
    explanation: 'En un choque elástico se conservan tanto el momento lineal como la energía cinética.',
    steps: ['Choque elástico', 'p se conserva', 'Ec se conserva']
  },
  {
    id: 'fis-03', subject: 'fisica', courses: ['bach2'],
    topic: 'Cinemática', unit: 'Caída libre', difficulty: 1, type: 'short',
    competency: 'Cultura científica',
    prompt: '¿Qué aceleración tiene un cuerpo en caída libre? Escribe el valor aproximado en m/s².',
    accept: ['9.8', '9,8', '9.81', '9,81', '10'], answer: '9,8',
    explanation: 'La aceleración de la gravedad en la superficie terrestre es aproximadamente 9,8 m/s².',
    steps: ['g ≈ 9,8 m/s²']
  },
  {
    id: 'fis-04', subject: 'fisica', courses: ['bach2'],
    topic: 'Electricidad', unit: 'Ley de Ohm', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuál es la expresión de la ley de Ohm?',
    options: ['V = I · R', 'F = m · a', 'E = m · c²', 'P = V · I'], answer: 0,
    explanation: 'La ley de Ohm relaciona tensión, intensidad y resistencia: V = I · R.',
    steps: ['V: tensión (V)', 'I: intensidad (A)', 'R: resistencia (Ω)']
  },
  {
    id: 'fis-05', subject: 'fisica', courses: ['bach2'],
    topic: 'Energía', unit: 'Trabajo y energía', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué unidad mide la energía?',
    options: ['El julio', 'El newton', 'El vatio', 'El pascal'], answer: 0,
    explanation: 'La energía y el trabajo se miden en julios (J).',
    steps: ['Energía → julio (J)', '1 J = 1 N·m']
  },

  /* ---------------- Química (Bachillerato) ---------------- */
  {
    id: 'qui-01', subject: 'quimica', courses: ['bach2'],
    topic: 'Estequiometría', unit: 'Moles', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuántos moles hay en 18 g de agua? (Masa molar del agua: 18 g/mol)',
    options: ['1 mol', '2 mol', '18 mol', '0,5 mol'], answer: 0,
    explanation: 'n = m / M = 18 g / 18 g/mol = 1 mol.',
    steps: ['n = m / M', 'n = 18 / 18', 'n = 1 mol']
  },
  {
    id: 'qui-02', subject: 'quimica', courses: ['bach2'],
    topic: 'Ácido-base', unit: 'pH', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuál es el pH de una disolución neutra a 25 °C?',
    options: ['7', '0', '14', '1'], answer: 0,
    explanation: 'A 25 °C, una disolución neutra tiene pH = 7, con [H⁺] = [OH⁻] = 10⁻⁷ M.',
    steps: ['pH neutro = 7', 'pH < 7 ácido', 'pH > 7 básico']
  },
  {
    id: 'qui-03', subject: 'quimica', courses: ['bach2'],
    topic: 'Formulación', unit: 'Símbolos químicos', difficulty: 1, type: 'short',
    competency: 'Cultura científica',
    prompt: '¿Cuál es el símbolo químico del hierro?',
    accept: ['fe'], answer: 'Fe',
    explanation: 'El hierro se representa como Fe, del latín «ferrum».',
    steps: ['Hierro → Fe']
  },
  {
    id: 'qui-04', subject: 'quimica', courses: ['bach2'],
    topic: 'Termoquímica', unit: 'Reacciones de combustión', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué tipo de reacción es una combustión respecto al calor?',
    options: ['Exotérmica', 'Endotérmica', 'Reversible', 'De neutralización'], answer: 0,
    explanation: 'Las combustiones liberan energía en forma de calor, por lo que son reacciones exotérmicas.',
    steps: ['Combustión libera calor', 'ΔH < 0', 'Exotérmica']
  },
  {
    id: 'qui-05', subject: 'quimica', courses: ['bach2'],
    topic: 'Estructura atómica', unit: 'Isótopos', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué es un isótopo?',
    options: [
      'Un átomo del mismo elemento con distinto número de neutrones',
      'Un átomo con distinto número de protones',
      'Un átomo con distinto número de electrones',
      'Una molécula con dos átomos iguales'
    ], answer: 0,
    explanation: 'Los isótopos tienen el mismo número atómico (protones) pero distinto número másico (neutrones).',
    steps: ['Mismo elemento', 'Mismos protones', 'Distintos neutrones']
  },

  /* ---------------- Biología (Bachillerato) ---------------- */
  {
    id: 'bia-01', subject: 'biologia', courses: ['bach2'],
    topic: 'Biología celular', unit: 'Síntesis de proteínas', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué orgánulo sintetiza las proteínas?',
    options: ['El ribosoma', 'La mitocondria', 'El lisosoma', 'El aparato de Golgi'], answer: 0,
    explanation: 'Los ribosomas traducen el ARN mensajero y ensamblan los aminoácidos en proteínas.',
    steps: ['ARNm → ribosoma', 'Traducción', 'Proteína']
  },
  {
    id: 'bia-02', subject: 'biologia', courses: ['bach2'],
    topic: 'Genética', unit: 'Cromosomas', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Cuántas cromátidas tiene un cromosoma duplicado?',
    options: ['2', '1', '4', '0'], answer: 0,
    explanation: 'Tras la replicación, cada cromosoma está formado por dos cromátidas hermanas unidas por el centrómero.',
    steps: ['Replicación del ADN', 'Dos cromátidas hermanas', 'Unidas por el centrómero']
  },
  {
    id: 'bia-03', subject: 'biologia', courses: ['bach2'],
    topic: 'Biología molecular', unit: 'ARN', difficulty: 2, type: 'short',
    competency: 'Cultura científica',
    prompt: '¿Qué tipo de ARN lleva la información del ADN a los ribosomas?',
    accept: ['arnm', 'arn mensajero', 'mrna', 'mensajero'], answer: 'ARN mensajero',
    explanation: 'El ARN mensajero (ARNm) transporta la información desde el ADN hasta los ribosomas.',
    steps: ['Transcripción', 'ARNm', 'Traducción en el ribosoma']
  },
  {
    id: 'bia-04', subject: 'biologia', courses: ['bach2'],
    topic: 'Biología celular', unit: 'Mitosis', difficulty: 2, type: 'mc',
    competency: 'Cultura científica',
    prompt: 'En la mitosis, ¿en qué fase se separan las cromátidas hermanas?',
    options: ['Anafase', 'Metafase', 'Profase', 'Telofase'], answer: 0,
    explanation: 'En la anafase las cromátidas hermanas se separan y migran hacia polos opuestos.',
    steps: ['Profase: condensación', 'Metafase: alineación', 'Anafase: separación', 'Telofase: núcleos nuevos']
  },
  {
    id: 'bia-05', subject: 'biologia', courses: ['bach2'],
    topic: 'Reproducción', unit: 'Meiosis', difficulty: 1, type: 'mc',
    competency: 'Cultura científica',
    prompt: '¿Qué proceso produce los gametos?',
    options: ['La meiosis', 'La mitosis', 'La fecundación', 'La bipartición'], answer: 0,
    explanation: 'La meiosis reduce a la mitad el número de cromosomas y genera células haploides: los gametos.',
    steps: ['Meiosis', 'Células haploides', 'Gametos']
  },

  /* ---------------- Dibujo Técnico ---------------- */
  {
    id: 'dib-01', subject: 'dibujo-tecnico', courses: ['bach1', 'bach2'],
    topic: 'Normalización', unit: 'Escalas', difficulty: 1, type: 'mc',
    competency: 'Visión espacial',
    prompt: '¿Qué escala representa 1 cm del dibujo como 100 cm reales?',
    options: ['1:100', '100:1', '1:10', '10:1'], answer: 0,
    explanation: 'La escala 1:100 indica que una unidad del dibujo equivale a 100 unidades reales.',
    steps: ['Dibujo : realidad = 1 : 100']
  },
  {
    id: 'dib-02', subject: 'dibujo-tecnico', courses: ['bach1', 'bach2'],
    topic: 'Sistemas de representación', unit: 'Sistema diédrico', difficulty: 2, type: 'mc',
    competency: 'Visión espacial',
    prompt: '¿Qué sistema representa las vistas sobre planos perpendiculares?',
    options: ['El sistema diédrico', 'La perspectiva caballera', 'La perspectiva isométrica', 'La perspectiva cónica'], answer: 0,
    explanation: 'El sistema diédrico proyecta el objeto sobre dos planos perpendiculares: vertical y horizontal.',
    steps: ['Plano vertical', 'Plano horizontal', 'Proyecciones ortogonales']
  },
  {
    id: 'dib-03', subject: 'dibujo-tecnico', courses: ['bach1', 'bach2'],
    topic: 'Normalización', unit: 'Líneas normalizadas', difficulty: 2, type: 'short',
    competency: 'Visión espacial',
    prompt: '¿Cómo se llama la línea que representa el contorno visible de una pieza? Escribe una palabra.',
    accept: ['arista', 'contorno'], answer: 'arista',
    explanation: 'Las aristas visibles se representan con línea continua gruesa; las ocultas, con línea discontinua.',
    steps: ['Línea continua gruesa', 'Contorno visible']
  },
  {
    id: 'dib-04', subject: 'dibujo-tecnico', courses: ['bach1', 'bach2'],
    topic: 'Sistema diédrico', unit: 'Alzado y planta', difficulty: 1, type: 'tf',
    competency: 'Visión espacial',
    prompt: 'En el sistema diédrico, el alzado se proyecta sobre el plano vertical.',
    answer: true,
    explanation: 'El alzado es la proyección sobre el plano vertical; la planta, sobre el horizontal.',
    steps: ['Alzado → plano vertical', 'Planta → plano horizontal']
  },
  {
    id: 'dib-05', subject: 'dibujo-tecnico', courses: ['bach1', 'bach2'],
    topic: 'Sistemas de representación', unit: 'Perspectiva cónica', difficulty: 2, type: 'mc',
    competency: 'Visión espacial',
    prompt: '¿Qué perspectiva representa los objetos tal como los ve el ojo humano?',
    options: ['La perspectiva cónica', 'La perspectiva caballera', 'La perspectiva isométrica', 'El sistema diédrico'], answer: 0,
    explanation: 'La perspectiva cónica usa puntos de fuga y reproduce la visión humana.',
    steps: ['Punto de fuga', 'Visión realista', 'Perspectiva cónica']
  },

  /* ---------------- Relacionar conceptos ---------------- */
  {
    id: 'rel-01', subject: 'ingles', courses: ['eso1', 'eso2'],
    topic: 'Vocabulary', unit: 'Everyday words', difficulty: 1, type: 'match',
    competency: 'Comunicación en lengua extranjera',
    prompt: 'Relaciona cada palabra en inglés con su traducción.',
    pairs: [['house', 'casa'], ['book', 'libro'], ['water', 'agua'], ['friend', 'amigo']],
    explanation: 'Vocabulario básico de uso cotidiano.',
    steps: ['house = casa', 'book = libro', 'water = agua', 'friend = amigo']
  },
  {
    id: 'rel-02', subject: 'biologia-geologia', courses: ['eso1', 'eso3'],
    topic: 'La célula', unit: 'Orgánulos y funciones', difficulty: 2, type: 'match',
    competency: 'Cultura científica',
    prompt: 'Relaciona cada orgánulo con su función principal.',
    pairs: [
      ['Mitocondria', 'Produce energía (ATP)'],
      ['Ribosoma', 'Sintetiza proteínas'],
      ['Núcleo', 'Contiene el material genético'],
      ['Cloroplasto', 'Realiza la fotosíntesis']
    ],
    explanation: 'Cada orgánulo cumple una función especializada dentro de la célula.',
    steps: ['Mitocondria → energía', 'Ribosoma → proteínas', 'Núcleo → ADN', 'Cloroplasto → fotosíntesis']
  },
  {
    id: 'rel-03', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Historia de España', unit: 'Fechas clave', difficulty: 2, type: 'match',
    competency: 'Conciencia histórica',
    prompt: 'Relaciona cada acontecimiento con su año.',
    pairs: [
      ['Constitución de Cádiz', '1812'],
      ['Segunda República', '1931'],
      ['Inicio de la Guerra Civil', '1936'],
      ['Constitución actual', '1978']
    ],
    explanation: 'Estas fechas estructuran la historia contemporánea de España.',
    steps: ['1812 → Cádiz', '1931 → Segunda República', '1936 → Guerra Civil', '1978 → Constitución']
  },
  {
    id: 'rel-04', subject: 'quimica', courses: ['bach2'],
    topic: 'Formulación', unit: 'Símbolos y elementos', difficulty: 1, type: 'match',
    competency: 'Cultura científica',
    prompt: 'Relaciona cada símbolo químico con su elemento.',
    pairs: [['Fe', 'Hierro'], ['Au', 'Oro'], ['Na', 'Sodio'], ['Cl', 'Cloro']],
    explanation: 'Los símbolos químicos derivan muchas veces de nombres latinos.',
    steps: ['Fe → ferrum (hierro)', 'Au → aurum (oro)', 'Na → natrium (sodio)', 'Cl → cloro']
  },

  /* ---------------- Preguntas de desarrollo ---------------- */
  {
    id: 'dev-01', subject: 'lengua', courses: ['eso4', 'bach1', 'bach2'],
    topic: 'Expresión escrita', unit: 'Texto argumentativo', difficulty: 3, type: 'open',
    competency: 'Expresión escrita',
    prompt: 'Escribe un texto argumentativo breve (120-180 palabras) sobre si los móviles deberían prohibirse en los institutos. Incluye una tesis clara y al menos dos argumentos.',
    rubric: [
      'Presenta una tesis clara al principio',
      'Aporta al menos dos argumentos distintos',
      'Usa conectores y una estructura ordenada',
      'Cierra con una conclusión coherente'
    ],
    modelAnswer: 'Un texto correcto debe presentar una postura explícita, defenderla con razones y cerrar retomando la idea principal.',
    explanation: 'La corrección valora estructura, argumentación y cohesión, no la opinión elegida.',
    steps: ['Introducción con tesis', 'Dos argumentos desarrollados', 'Conclusión']
  },
  {
    id: 'dev-02', subject: 'historia-espana', courses: ['bach2'],
    topic: 'Transición', unit: 'Desarrollo de tema', difficulty: 3, type: 'open',
    competency: 'Conciencia histórica',
    prompt: 'Explica brevemente (100-150 palabras) por qué la Transición española se considera un proceso de cambio pacífico y qué papel tuvo la Constitución de 1978.',
    rubric: [
      'Menciona el paso de la dictadura a la democracia',
      'Cita la Ley para la Reforma Política o las elecciones de 1977',
      'Explica el papel de la Constitución de 1978',
      'Usa términos históricos adecuados'
    ],
    modelAnswer: 'La Transición combinó reformas legales (Ley para la Reforma Política), elecciones democráticas en 1977 y la Constitución de 1978, que estableció un Estado social y democrático de derecho.',
    explanation: 'Se valora la precisión cronológica y la explicación de los mecanismos institucionales.',
    steps: ['Dictadura → reforma', 'Elecciones de 1977', 'Constitución de 1978']
  },
  {
    id: 'dev-03', subject: 'filosofia', courses: ['bach1'],
    topic: 'Teoría del conocimiento', unit: 'Comparación de corrientes', difficulty: 3, type: 'open',
    competency: 'Pensamiento crítico',
    prompt: 'Compara brevemente el racionalismo y el empirismo: origen del conocimiento, método y un autor representativo de cada corriente.',
    rubric: [
      'Define el origen del conocimiento en cada corriente',
      'Menciona el método o la vía de conocimiento',
      'Cita un autor representativo de cada una',
      'Establece al menos una diferencia clara'
    ],
    modelAnswer: 'El racionalismo confía en la razón y en ideas innatas (Descartes); el empirismo defiende que el conocimiento procede de la experiencia (Hume).',
    explanation: 'La respuesta debe comparar, no solo enumerar definiciones.',
    steps: ['Racionalismo: razón, Descartes', 'Empirismo: experiencia, Hume', 'Diferencia central']
  }
];

export const EXERCISES = [
  ...BASE_EXERCISES,
  ...GENERATED_EXTRA,
  ...LANGUAGES_EXTRA,
  ...SOCIAL_EXTRA,
  ...ARTS_BIO_EXTRA,
  ...ESO_EXTRA
];

export function exercisesFor(subjectId, courseId) {
  return EXERCISES.filter(ex => ex.subject === subjectId && ex.courses.includes(courseId));
}

export function exercisesForExam(subjectId) {
  return EXERCISES.filter(ex => ex.subject === subjectId && (ex.courses.includes('bach1') || ex.courses.includes('bach2')));
}

export function getExercise(id) {
  return EXERCISES.find(ex => ex.id === id) || null;
}
