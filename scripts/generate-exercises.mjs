/* Genera ejercicios de cálculo con respuestas verificadas.
   Uso: node scripts/generate-exercises.mjs
   Salida: js/data/exercises-extra-generated.js */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(here, '..', 'js', 'data', 'exercises-extra-generated.js');

const out = [];
const counters = new Map();
const SUP = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷'];

function nextId(prefix) {
  const value = (counters.get(prefix) || 0) + 1;
  counters.set(prefix, value);
  return `${prefix}-${String(value).padStart(2, '0')}`;
}

function powX(exp) {
  if (exp === 0) return '';
  if (exp === 1) return 'x';
  return 'x' + (SUP[exp] || '^' + exp);
}

function monomial(coef, exp) {
  if (exp === 0) return String(coef);
  if (coef === 1) return powX(exp);
  if (coef === -1) return '-' + powX(exp);
  return coef + powX(exp);
}

function addMc(spec) {
  const correct = String(spec.correct);
  const distractors = [];
  for (const value of spec.distractors) {
    const text = String(value);
    if (text !== correct && !distractors.includes(text)) distractors.push(text);
  }
  if (distractors.length < 3) {
    throw new Error('Faltan distractores únicos para: ' + spec.prompt);
  }
  const options = distractors.slice(0, 3);
  options.splice(out.length % 4, 0, correct);
  out.push({
    id: nextId('x-' + spec.subject),
    subject: spec.subject,
    courses: spec.courses,
    topic: spec.topic,
    unit: spec.unit,
    difficulty: spec.difficulty ?? 1,
    type: 'mc',
    competency: spec.competency || 'Resolución de problemas',
    prompt: spec.prompt,
    options,
    answer: options.indexOf(correct),
    explanation: spec.explanation,
    steps: spec.steps || []
  });
}

function addShort(spec) {
  const accept = spec.accept.flatMap(value => {
    const text = String(value);
    return text.includes('.') ? [text, text.replace('.', ',')] : [text];
  });
  out.push({
    id: nextId('x-' + spec.subject),
    subject: spec.subject,
    courses: spec.courses,
    topic: spec.topic,
    unit: spec.unit,
    difficulty: spec.difficulty ?? 1,
    type: 'short',
    competency: spec.competency || 'Resolución de problemas',
    prompt: spec.prompt,
    accept,
    answer: accept[0],
    explanation: spec.explanation,
    steps: spec.steps || []
  });
}

function addTf(spec) {
  out.push({
    id: nextId('x-' + spec.subject),
    subject: spec.subject,
    courses: spec.courses,
    topic: spec.topic,
    unit: spec.unit,
    difficulty: spec.difficulty ?? 1,
    type: 'tf',
    competency: spec.competency || 'Cultura científica',
    prompt: spec.prompt,
    answer: spec.answer,
    explanation: spec.explanation,
    steps: spec.steps || []
  });
}

/* ---------------- Matemáticas ESO ---------------- */
for (let i = 0; i < 10; i += 1) {
  const a = 2 + i;
  const b = 2 + (i % 5);
  const c = 3 + (i % 4);
  const result = a + b * c;
  addMc({
    subject: 'matematicas',
    courses: ['eso1', 'eso2'],
    topic: 'Operaciones',
    unit: 'Jerarquía de operaciones',
    prompt: `¿Cuál es el resultado de ${a} + ${b} × ${c}?`,
    correct: result,
    distractors: [(a + b) * c, a + b + c, a * b + c, a * b * c, result + 1],
    explanation: `Primero se resuelve la multiplicación: ${b} × ${c} = ${b * c}. Después, ${a} + ${b * c} = ${result}.`,
    steps: [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${result}`]
  });
}

for (let i = 0; i < 10; i += 1) {
  const a = 2 + (i % 4);
  const x = 2 + i;
  const b = 3 + (i % 5);
  const c = a * x + b;
  addShort({
    subject: 'matematicas',
    courses: ['eso1', 'eso2', 'eso3'],
    topic: 'Álgebra',
    unit: 'Ecuaciones de primer grado',
    difficulty: 1,
    prompt: `Resuelve ${a}x + ${b} = ${c}. Escribe el valor de x.`,
    accept: [x],
    explanation: `Se resta ${b} en los dos miembros y se divide entre ${a}: x = ${x}.`,
    steps: [`${a}x = ${c} - ${b} = ${c - b}`, `x = ${c - b} / ${a} = ${x}`]
  });
}

const percentCases = [
  [10, 120], [15, 140], [20, 170], [25, 160],
  [30, 180], [40, 200], [50, 220], [75, 240]
];
for (const [percent, number] of percentCases) {
  const result = (percent * number) / 100;
  addMc({
    subject: 'matematicas',
    courses: ['eso1', 'eso2', 'eso3'],
    topic: 'Porcentajes',
    unit: 'Cálculo de porcentajes',
    prompt: `¿Cuál es el ${percent} % de ${number}?`,
    correct: result,
    distractors: [result + 10, result - 5, result + 1, number / 2, number / 4],
    explanation: `El ${percent} % equivale a multiplicar por ${percent / 100}: ${number} × ${percent / 100} = ${result}.`,
    steps: [`${percent} % = ${percent / 100}`, `${number} × ${percent / 100} = ${result}`]
  });
}

const gcdCases = [[12, 18, 6], [15, 25, 5], [16, 24, 8], [21, 28, 7], [18, 30, 6]];
for (const [a, b, gcd] of gcdCases) {
  addShort({
    subject: 'matematicas',
    courses: ['eso1', 'eso2'],
    topic: 'Divisibilidad',
    unit: 'Máximo común divisor',
    difficulty: 2,
    prompt: `¿Cuál es el máximo común divisor de ${a} y ${b}?`,
    accept: [gcd],
    explanation: `Los divisores comunes de ${a} y ${b} tienen como mayor valor ${gcd}.`,
    steps: [`Divisores de ${a}: ... ${gcd} ...`, `Divisores de ${b}: ... ${gcd} ...`, `mcd(${a}, ${b}) = ${gcd}`]
  });
}

const meanCases = [[2, 6, 10, 14, 8], [3, 5, 7, 9, 6], [10, 12, 14, 16, 13], [4, 8, 12, 16, 10]];
for (const [a, b, c, d, mean] of meanCases) {
  addMc({
    subject: 'matematicas',
    courses: ['eso3', 'eso4'],
    topic: 'Estadística',
    unit: 'Media aritmética',
    prompt: `¿Cuál es la media aritmética de ${a}, ${b}, ${c} y ${d}?`,
    correct: mean,
    distractors: [a + b + c + d, mean + 2, mean - 2, mean + 1, mean - 1],
    explanation: `La media es la suma dividida entre el número de datos: ${a + b + c + d} / 4 = ${mean}.`,
    steps: [`${a} + ${b} + ${c} + ${d} = ${a + b + c + d}`, `${a + b + c + d} / 4 = ${mean}`]
  });
}

const rootCases = [[7, 49], [8, 64], [9, 81], [11, 121], [12, 144]];
for (const [root, square] of rootCases) {
  addShort({
    subject: 'matematicas',
    courses: ['eso1', 'eso2'],
    topic: 'Números',
    unit: 'Raíces cuadradas',
    prompt: `¿Cuál es la raíz cuadrada de ${square}?`,
    accept: [root],
    explanation: `${root} × ${root} = ${square}, así que √${square} = ${root}.`,
    steps: [`${root}² = ${square}`, `√${square} = ${root}`]
  });
}

const slopeCases = [[2, 3], [-2, 3], [3, 1], [-1, 5], [4, -2]];
for (const [slope, intercept] of slopeCases) {
  addMc({
    subject: 'matematicas',
    courses: ['eso3', 'eso4'],
    topic: 'Funciones',
    unit: 'Rectas y pendiente',
    difficulty: 2,
    prompt: `¿Cuál es la pendiente de la recta y = ${slope}x + ${intercept}?`,
    correct: slope,
    distractors: [-slope, intercept, -intercept],
    explanation: `En y = mx + n, la pendiente es el coeficiente de x: m = ${slope}.`,
    steps: [`Forma explícita: y = mx + n`, `m = ${slope}, n = ${intercept}`]
  });
}

const evalCases = [[2, 1, 3], [3, -2, 2], [4, 1, 10], [-1, 4, 5]];
for (const [a, b, x] of evalCases) {
  const result = a * x + b;
  addShort({
    subject: 'matematicas',
    courses: ['eso3', 'eso4'],
    topic: 'Funciones',
    unit: 'Evaluación de funciones',
    prompt: `Si f(x) = ${a}x + ${b}, ¿cuánto vale f(${x})?`,
    accept: [result],
    explanation: `Se sustituye x por ${x}: f(${x}) = ${a} × ${x} + ${b} = ${result}.`,
    steps: [`f(${x}) = ${a} × ${x} + ${b}`, `f(${x}) = ${result}`]
  });
}

/* ---------------- Matemáticas Bachillerato ---------------- */
function addDerivatives(subject, course, count, prefix) {
  for (let i = 0; i < count; i += 1) {
    const a = 2 + (i % 7);
    const n = 2 + (i % 4);
    const correct = monomial(a * n, n - 1);
    const candidates = [
      monomial(a, n - 1),
      monomial(a * n, n),
      monomial(a * (n - 1), Math.max(0, n - 2))
    ].filter(value => value !== correct);
    addMc({
      subject,
      courses: [course],
      topic: 'Derivadas',
      unit: 'Regla de la potencia',
      difficulty: 2,
      competency: 'Cálculo',
      prompt: `¿Cuál es la derivada de ${monomial(a, n)}?`,
      correct,
      distractors: candidates,
      explanation: `La derivada de axⁿ es a·n·xⁿ⁻¹. Con a = ${a} y n = ${n}: ${a}·${n} = ${a * n}, y el exponente baja a ${n - 1}.`,
      steps: [`d/dx (${monomial(a, n)}) = ${a} × ${n} × ${powX(n - 1)}`, `Resultado: ${correct}`]
    });
  }
}

addDerivatives('matematicas-i', 'bach1', 8, 'mi');
addDerivatives('matematicas-ii', 'bach2', 8, 'mii');

const logCases = [[2, 8, 3], [2, 16, 4], [3, 27, 3], [10, 100, 2], [10, 1000, 3], [5, 25, 2]];
for (const [base, value, result] of logCases) {
  addShort({
    subject: 'matematicas-i',
    courses: ['bach1'],
    topic: 'Logaritmos',
    unit: 'Cálculo de logaritmos',
    difficulty: 2,
    competency: 'Cálculo',
    prompt: `¿Cuánto vale log${base}(${value})?`,
    accept: [result],
    explanation: `log${base}(${value}) es el exponente al que hay que elevar ${base} para obtener ${value}: ${base}^${result} = ${value}.`,
    steps: [`${base}^${result} = ${value}`, `log${base}(${value}) = ${result}`]
  });
}

const expCases = [[2, 8, 3], [2, 64, 6], [2, 32, 5], [3, 9, 2], [10, 1000, 3]];
for (const [base, value, result] of expCases) {
  addShort({
    subject: 'matematicas-i',
    courses: ['bach1'],
    topic: 'Ecuaciones',
    unit: 'Ecuaciones exponenciales',
    difficulty: 2,
    competency: 'Resolución de problemas',
    prompt: `Resuelve ${base}^x = ${value}. Escribe el valor de x.`,
    accept: [result],
    explanation: `${value} = ${base}^${result}, por lo que x = ${result}.`,
    steps: [`${value} = ${base}^${result}`, `${base}^x = ${base}^${result}`, `x = ${result}`]
  });
}

const integralCases = [[2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [1, 3]];
for (const [n, k] of integralCases) {
  const a = (n + 1) * k;
  const correct = `${monomial(k, n + 1)} + C`;
  addMc({
    subject: 'matematicas-ii',
    courses: ['bach2'],
    topic: 'Integrales',
    unit: 'Integrales inmediatas',
    difficulty: 2,
    competency: 'Cálculo',
    prompt: `¿Cuál es la integral de ${monomial(a, n)} dx?`,
    correct,
    distractors: [
      `${monomial(a, n + 1)} + C`,
      `${monomial(a * (n + 1), n + 1)} + C`,
      `${monomial(k, n)} + C`
    ],
    explanation: `La integral de axⁿ es a·xⁿ⁺¹/(n+1). Con a = ${a} y n = ${n}: ${a}/(${n + 1}) = ${k}, y el exponente sube a ${n + 1}.`,
    steps: [`∫${monomial(a, n)} dx = ${a} × x^${n + 1}/${n + 1} + C`, `Resultado: ${correct}`]
  });
}

const determinantCases = [[[2, 3], [1, 4]], [[5, 2], [3, 1]], [[4, -1], [2, 3]], [[1, 6], [2, 5]]];
for (const [[a, b], [c, d]] of determinantCases) {
  const det = a * d - b * c;
  addShort({
    subject: 'matematicas-ii',
    courses: ['bach2'],
    topic: 'Matrices',
    unit: 'Determinantes 2x2',
    difficulty: 2,
    competency: 'Cálculo',
    prompt: `Calcula el determinante de la matriz [[${a}, ${b}], [${c}, ${d}]].`,
    accept: [det],
    explanation: `En una matriz 2x2, el determinante es ad − bc = ${a}×${d} − ${b}×${c} = ${det}.`,
    steps: [`ad = ${a} × ${d} = ${a * d}`, `bc = ${b} × ${c} = ${b * c}`, `${a * d} − ${b * c} = ${det}`]
  });
}

const ccssStats = [
  { data: [2, 4, 6, 8], mean: 5 },
  { data: [3, 5, 7, 9], mean: 6 },
  { data: [10, 12, 14, 16], mean: 13 },
  { data: [5, 5, 5, 5], mean: 5 },
  { data: [1, 3, 5, 7], mean: 4 }
];
for (const { data, mean } of ccssStats) {
  addMc({
    subject: 'matematicas-ccss',
    courses: ['bach1', 'bach2'],
    topic: 'Estadística',
    unit: 'Media aritmética',
    prompt: `¿Cuál es la media de los datos ${data.join(', ')}?`,
    correct: mean,
    distractors: [data.reduce((a, b) => a + b, 0), mean + 1, mean - 1],
    explanation: `La media es la suma dividida entre el número de datos: ${data.reduce((a, b) => a + b, 0)} / ${data.length} = ${mean}.`,
    steps: [`Suma = ${data.reduce((a, b) => a + b, 0)}`, `${data.reduce((a, b) => a + b, 0)} / ${data.length} = ${mean}`]
  });
}

const probabilityCases = [
  ['un número par al lanzar un dado de seis caras', '1/2', ['1/6', '1/3', '2/3']],
  ['un 6 al lanzar un dado de seis caras', '1/6', ['1/2', '1/3', '1/5']],
  ['cara al lanzar una moneda', '1/2', ['1/3', '1/4', '2/3']],
  ['un as de una baraja de 40 cartas', '1/10', ['1/4', '1/40', '4/10']]
];
for (const [event, correct, distractors] of probabilityCases) {
  addMc({
    subject: 'matematicas-ccss',
    courses: ['bach1', 'bach2'],
    topic: 'Probabilidad',
    unit: 'Probabilidad simple',
    prompt: `¿Cuál es la probabilidad de obtener ${event}?`,
    correct,
    distractors,
    explanation: `Se divide el número de casos favorables entre el número de casos posibles.`,
    steps: [`Casos favorables / casos posibles = ${correct}`]
  });
}

for (let i = 0; i < 4; i += 1) {
  const pa = 0.2 + i * 0.1;
  const pb = 0.3 + i * 0.1;
  const result = Number((pa * pb).toFixed(2));
  addShort({
    subject: 'matematicas-ccss',
    courses: ['bach1', 'bach2'],
    topic: 'Probabilidad',
    unit: 'Sucesos independientes',
    difficulty: 2,
    prompt: `Si A y B son independientes, P(A) = ${pa} y P(B) = ${pb}, ¿cuánto vale P(A ∩ B)?`,
    accept: [result],
    explanation: `Para sucesos independientes, P(A ∩ B) = P(A) × P(B) = ${pa} × ${pb} = ${result}.`,
    steps: [`P(A ∩ B) = ${pa} × ${pb}`, `= ${result}`]
  });
}

/* ---------------- Física y Química ESO ---------------- */
const speedCases = [[120, 4, 30], [200, 5, 40], [90, 3, 30], [150, 10, 15], [60, 2, 30]];
for (const [distance, time, speed] of speedCases) {
  addMc({
    subject: 'fyq',
    courses: ['eso2', 'eso3', 'eso4'],
    topic: 'Cinemática',
    unit: 'Velocidad media',
    prompt: `Un cuerpo recorre ${distance} m en ${time} s. ¿Cuál es su velocidad media?`,
    correct: `${speed} m/s`,
    distractors: [`${distance * time} m/s`, `${distance + time} m/s`, `${time / distance} m/s`],
    explanation: `La velocidad media es v = d / t = ${distance} / ${time} = ${speed} m/s.`,
    steps: [`v = d / t`, `v = ${distance} / ${time} = ${speed} m/s`]
  });
}

const forceCases = [[2, 3, 6], [4, 5, 20], [3, 2, 6], [5, 4, 20]];
for (const [mass, acceleration, force] of forceCases) {
  addShort({
    subject: 'fyq',
    courses: ['eso2', 'eso3', 'eso4'],
    topic: 'Fuerzas',
    unit: 'Segunda ley de Newton',
    difficulty: 2,
    prompt: `¿Qué fuerza produce una masa de ${mass} kg con una aceleración de ${acceleration} m/s²? Escribe el valor en newtons.`,
    accept: [force],
    explanation: `F = m × a = ${mass} × ${acceleration} = ${force} N.`,
    steps: [`F = m × a`, `F = ${mass} × ${acceleration} = ${force} N`]
  });
}

const densityCases = [[200, 50, 4], [300, 100, 3], [150, 50, 3], [400, 200, 2]];
for (const [mass, volume, density] of densityCases) {
  addMc({
    subject: 'fyq',
    courses: ['eso3', 'eso4'],
    topic: 'Materia',
    unit: 'Densidad',
    difficulty: 2,
    prompt: `Un cuerpo de ${mass} g ocupa ${volume} cm³. ¿Cuál es su densidad?`,
    correct: `${density} g/cm³`,
    distractors: [`${mass * volume} g/cm³`, `${volume / mass} g/cm³`, `${mass + volume} g/cm³`, `${density + 1} g/cm³`],
    explanation: `La densidad es d = m / V = ${mass} / ${volume} = ${density} g/cm³.`,
    steps: [`d = m / V`, `d = ${mass} / ${volume} = ${density} g/cm³`]
  });
}

addMc({
  subject: 'fyq', courses: ['eso2', 'eso3'], topic: 'Estructura atómica', unit: 'Partículas subatómicas',
  prompt: '¿Qué partícula del átomo tiene carga positiva?',
  correct: 'El protón', distractors: ['El electrón', 'El neutrón', 'El fotón'],
  explanation: 'Los protones tienen carga positiva; los electrones, negativa; los neutrones, neutra.'
});
addMc({
  subject: 'fyq', courses: ['eso3', 'eso4'], topic: 'Enlace químico', unit: 'Enlace covalente',
  prompt: '¿Qué tipo de enlace se forma cuando dos átomos comparten electrones?',
  correct: 'Covalente', distractors: ['Iónico', 'Metálico', 'Por puente de hidrógeno'],
  explanation: 'En el enlace covalente los átomos comparten uno o más pares de electrones.'
});
addTf({
  subject: 'fyq', courses: ['eso2', 'eso3', 'eso4'], topic: 'Materia', unit: 'Cambios físicos y químicos',
  prompt: 'La fusión del hielo es un cambio químico.', answer: false,
  explanation: 'Es un cambio físico: el agua cambia de estado, pero sigue siendo H₂O.'
});
addTf({
  subject: 'fyq', courses: ['eso3', 'eso4'], topic: 'Reacciones químicas', unit: 'Conservación de la masa',
  prompt: 'En una reacción química, la masa de los reactivos es igual a la masa de los productos.', answer: true,
  explanation: 'Es la ley de conservación de la masa de Lavoisier.'
});
addShort({
  subject: 'fyq', courses: ['eso3', 'eso4'], topic: 'Formulación', unit: 'Fórmulas químicas',
  prompt: '¿Cuál es la fórmula química del dióxido de carbono?', accept: ['co2', 'co₂'],
  explanation: 'El dióxido de carbono tiene un átomo de carbono y dos de oxígeno: CO₂.'
});

/* ---------------- Física Bachillerato ---------------- */
const physicsNumeric = [
  { prompt: 'Un móvil recorre 240 m en 8 s. ¿Cuál es su velocidad media?', correct: '30 m/s', distractors: ['1920 m/s', '248 m/s', '0,033 m/s'], explanation: 'v = d / t = 240 / 8 = 30 m/s.', steps: ['v = 240 / 8', 'v = 30 m/s'], unit: 'Cinemática', topic: 'Movimiento' },
  { prompt: '¿Qué fuerza neta produce una aceleración de 4 m/s² en una masa de 5 kg?', correct: '20 N', distractors: ['9 N', '1,25 N', '80 N'], explanation: 'F = m·a = 5 × 4 = 20 N.', steps: ['F = 5 × 4', 'F = 20 N'], unit: 'Dinámica', topic: 'Fuerzas' },
  { prompt: '¿Qué trabajo realiza una fuerza de 20 N que desplaza un cuerpo 3 m en su misma dirección?', correct: '60 J', distractors: ['23 J', '6,7 J', '600 J'], explanation: 'W = F·d = 20 × 3 = 60 J.', steps: ['W = 20 × 3', 'W = 60 J'], unit: 'Trabajo y energía', topic: 'Energía' },
  { prompt: 'Una resistencia de 10 Ω soporta una intensidad de 2 A. ¿Qué tensión hay entre sus extremos?', correct: '20 V', distractors: ['5 V', '12 V', '0,2 V'], explanation: 'Ley de Ohm: V = I·R = 2 × 10 = 20 V.', steps: ['V = 2 × 10', 'V = 20 V'], unit: 'Electricidad', topic: 'Circuitos' },
  { prompt: '¿Cuál es la energía cinética de un cuerpo de 4 kg que se mueve a 3 m/s?', correct: '18 J', distractors: ['12 J', '36 J', '6 J'], explanation: 'Ec = ½mv² = ½ × 4 × 3² = 18 J.', steps: ['3² = 9', '½ × 4 × 9 = 18 J'], unit: 'Trabajo y energía', topic: 'Energía' },
  { prompt: '¿Cuál es el momento lineal de un cuerpo de 5 kg que se mueve a 4 m/s?', correct: '20 kg·m/s', distractors: ['9 kg·m/s', '1,25 kg·m/s', '80 kg·m/s'], explanation: 'p = m·v = 5 × 4 = 20 kg·m/s.', steps: ['p = 5 × 4', 'p = 20 kg·m/s'], unit: 'Dinámica', topic: 'Momento lineal' },
  { prompt: 'Una onda tiene una frecuencia de 50 Hz y una longitud de onda de 2 m. ¿Cuál es su velocidad?', correct: '100 m/s', distractors: ['25 m/s', '52 m/s', '0,04 m/s'], explanation: 'v = λ·f = 2 × 50 = 100 m/s.', steps: ['v = 2 × 50', 'v = 100 m/s'], unit: 'Ondas', topic: 'Movimiento ondulatorio' },
  { prompt: '¿Cuál es la energía potencial de un cuerpo de 2 kg situado a 5 m de altura? (g = 10 m/s²)', correct: '100 J', distractors: ['10 J', '20 J', '50 J'], explanation: 'Ep = m·g·h = 2 × 10 × 5 = 100 J.', steps: ['Ep = 2 × 10 × 5', 'Ep = 100 J'], unit: 'Trabajo y energía', topic: 'Energía' },
  { prompt: 'Una máquina realiza 300 J de trabajo en 6 s. ¿Cuál es su potencia?', correct: '50 W', distractors: ['1800 W', '306 W', '0,02 W'], explanation: 'P = W / t = 300 / 6 = 50 W.', steps: ['P = 300 / 6', 'P = 50 W'], unit: 'Trabajo y energía', topic: 'Potencia' },
  { prompt: '¿Cuál es la densidad de un cuerpo de 600 g que ocupa 200 cm³?', correct: '3 g/cm³', distractors: ['120000 g/cm³', '0,33 g/cm³', '800 g/cm³'], explanation: 'd = m / V = 600 / 200 = 3 g/cm³.', steps: ['d = 600 / 200', 'd = 3 g/cm³'], unit: 'Materia', topic: 'Densidad' }
];
for (const item of physicsNumeric) {
  addMc({
    subject: 'fisica', courses: ['bach2'], topic: item.topic, unit: item.unit, difficulty: 2,
    competency: 'Cultura científica', prompt: item.prompt, correct: item.correct,
    distractors: item.distractors, explanation: item.explanation, steps: item.steps
  });
}

const physicsConcept = [
  ['¿Cuál es la unidad de energía en el SI?', 'El julio', ['El newton', 'El vatio', 'El pascal'], 'La energía y el trabajo se miden en julios (J).', 'Unidades'],
  ['¿Qué magnitud se conserva en un choque elástico?', 'El momento lineal y la energía cinética', ['Solo el momento lineal', 'Solo la energía cinética', 'Ninguna'], 'En un choque elástico se conservan el momento lineal y la energía cinética.', 'Colisiones'],
  ['¿Cuál es la unidad de potencia en el SI?', 'El vatio', ['El julio', 'El newton', 'El culombio'], 'La potencia se mide en vatios (W): 1 W = 1 J/s.', 'Unidades'],
  ['¿Qué ley relaciona tensión, intensidad y resistencia?', 'La ley de Ohm', ['La ley de Newton', 'La ley de Coulomb', 'La ley de Faraday'], 'La ley de Ohm establece V = I·R.', 'Electricidad'],
  ['¿Qué tipo de onda es la luz?', 'Una onda electromagnética', ['Una onda mecánica longitudinal', 'Una onda sonora', 'Una onda de materia'], 'La luz es una onda electromagnética y no necesita medio material.', 'Ondas'],
  ['¿Qué unidad mide la frecuencia?', 'El hercio', ['El metro', 'El segundo', 'El newton'], 'La frecuencia se mide en hercios (Hz): ciclos por segundo.', 'Ondas'],
  ['¿Qué ley explica que un cuerpo permanezca en reposo si no actúa una fuerza neta?', 'La primera ley de Newton', ['La ley de Ohm', 'La ley de Coulomb', 'La ley de Laplace'], 'La primera ley de Newton o ley de inercia.', 'Dinámica'],
  ['¿Qué es la aceleración?', 'La variación de velocidad por unidad de tiempo', ['La distancia recorrida', 'La fuerza aplicada', 'La masa del cuerpo'], 'a = Δv / Δt.', 'Cinemática'],
  ['¿Qué unidad mide la carga eléctrica?', 'El culombio', ['El amperio', 'El voltio', 'El ohmio'], 'La carga se mide en culombios (C).', 'Electricidad'],
  ['¿Qué ocurre con la fuerza gravitatoria si se duplica la distancia entre dos masas?', 'Se reduce a la cuarta parte', ['Se duplica', 'Se reduce a la mitad', 'No cambia'], 'La fuerza gravitatoria es inversamente proporcional al cuadrado de la distancia.', 'Gravitación']
];
for (const [prompt, correct, distractors, explanation, topic] of physicsConcept) {
  addMc({
    subject: 'fisica', courses: ['bach2'], topic, unit: 'Conceptos', difficulty: 1,
    competency: 'Cultura científica', prompt, correct, distractors,
    explanation, steps: [explanation]
  });
}

/* ---------------- Química Bachillerato ---------------- */
const moleCases = [[18, 1, 18], [40, 2, 80], [44, 3, 132], [32, 4, 128], [18, 5, 90]];
for (const [molarMass, moles, mass] of moleCases) {
  addShort({
    subject: 'quimica', courses: ['bach2'], topic: 'Estequiometría', unit: 'Moles',
    difficulty: 2, competency: 'Cultura científica',
    prompt: `¿Cuántos gramos hay en ${moles} mol de una sustancia con masa molar ${molarMass} g/mol?`,
    accept: [mass],
    explanation: `m = n × M = ${moles} × ${molarMass} = ${mass} g.`,
    steps: [`m = n × M`, `m = ${moles} × ${molarMass} = ${mass} g`]
  });
}

const molarityCases = [[2, 2, 1], [4, 2, 2], [6, 3, 2], [3, 1, 3]];
for (const [moles, volume, molarity] of molarityCases) {
  addMc({
    subject: 'quimica', courses: ['bach2'], topic: 'Disoluciones', unit: 'Molaridad',
    difficulty: 2, competency: 'Cultura científica',
    prompt: `¿Cuál es la molaridad de una disolución con ${moles} mol de soluto en ${volume} L?`,
    correct: `${molarity} M`,
    distractors: [`${molarity + 1} M`, `${molarity + 2} M`, `${molarity + 3} M`, `${moles * volume + 1} M`],
    explanation: `M = n / V = ${moles} / ${volume} = ${molarity} M.`,
    steps: [`M = n / V`, `M = ${moles} / ${volume} = ${molarity} M`]
  });
}

for (let i = 0; i < 5; i += 1) {
  const exponent = 2 + i;
  const concentration = `10⁻${exponent}`;
  addMc({
    subject: 'quimica', courses: ['bach2'], topic: 'Ácido-base', unit: 'pH',
    difficulty: 2, competency: 'Cultura científica',
    prompt: `Si [H⁺] = ${concentration} M, ¿cuál es el pH de la disolución?`,
    correct: exponent,
    distractors: [14 - exponent, exponent + 1, exponent - 1],
    explanation: `pH = −log[H⁺] = ${exponent}.`,
    steps: [`pH = −log(10⁻${exponent})`, `pH = ${exponent}`]
  });
}

const gasCases = [[2, 3, 3, 2], [4, 2, 2, 4], [3, 4, 4, 3], [5, 2, 2, 5]];
for (const [p1, v1, p2, v2] of gasCases) {
  addShort({
    subject: 'quimica', courses: ['bach2'], topic: 'Gases', unit: 'Ley de Boyle',
    difficulty: 2, competency: 'Cultura científica',
    prompt: `Un gas ocupa ${v1} L a ${p1} atm. Si la presión pasa a ${p2} atm a temperatura constante, ¿qué volumen ocupa?`,
    accept: [v2],
    explanation: `P₁V₁ = P₂V₂ → V₂ = P₁V₁ / P₂ = ${p1} × ${v1} / ${p2} = ${v2} L.`,
    steps: [`P₁V₁ = ${p1} × ${v1} = ${p1 * v1}`, `V₂ = ${p1 * v1} / ${p2} = ${v2} L`]
  });
}

const stoichiometryCases = [[2, 1, 2], [4, 2, 4], [6, 3, 6], [8, 4, 8]];
for (const [hydrogen, oxygen, water] of stoichiometryCases) {
  addShort({
    subject: 'quimica', courses: ['bach2'], topic: 'Estequiometría', unit: 'Reacciones químicas',
    difficulty: 3, competency: 'Cultura científica',
    prompt: `En la reacción 2H₂ + O₂ → 2H₂O, ¿cuántos moles de O₂ hacen falta para reaccionar con ${hydrogen} mol de H₂?`,
    accept: [oxygen],
    explanation: `La proporción es 2 mol de H₂ por 1 mol de O₂: ${hydrogen} / 2 = ${oxygen} mol de O₂. También se forman ${water} mol de H₂O.`,
    steps: [`Proporción H₂:O₂ = 2:1`, `${hydrogen} / 2 = ${oxygen} mol de O₂`]
  });
}

const chemistryConcept = [
  ['¿Qué indica el número másico?', 'La suma de protones y neutrones', ['El número de protones', 'El número de electrones de valencia', 'La masa en gramos del átomo'], 'El número másico A = Z + N, donde Z es el número de protones y N el de neutrones.', 'Estructura atómica'],
  ['¿Qué indica el número atómico?', 'El número de protones', ['El número de neutrones', 'El número de electrones de valencia', 'La masa total del átomo'], 'El número atómico Z es el número de protones.', 'Estructura atómica'],
  ['¿Qué tipo de enlace comparten electrones?', 'Covalente', ['Iónico', 'Metálico', 'Por puente de hidrógeno'], 'El enlace covalente se forma compartiendo electrones.', 'Enlace químico'],
  ['¿Qué es una reacción exotérmica?', 'Una reacción que libera energía', ['Una reacción que absorbe energía', 'Una reacción reversible', 'Una reacción de neutralización'], 'Las reacciones exotérmicas liberan calor: ΔH < 0.', 'Termoquímica'],
  ['¿Qué unidad mide la cantidad de sustancia?', 'El mol', ['El gramo', 'El litro', 'El átomo'], 'La cantidad de sustancia se mide en moles.', 'Estequiometría'],
  ['¿Qué pH tiene una disolución neutra a 25 °C?', '7', ['0', '14', '1'], 'A 25 °C, una disolución neutra tiene pH = 7.', 'Ácido-base'],
  ['¿Qué óxido de carbono se produce en la combustión completa de un hidrocarburo?', 'Dióxido de carbono', ['Monóxido de carbono', 'Ozono', 'Metano'], 'La combustión completa produce CO₂ y H₂O; el monóxido aparece en combustiones incompletas.', 'Reacciones'],
  ['¿Qué partícula tiene carga negativa?', 'El electrón', ['El protón', 'El neutrón', 'El núcleo'], 'Los electrones tienen carga negativa.', 'Estructura atómica'],
  ['¿Qué ley dice que la masa se conserva en una reacción?', 'La ley de Lavoisier', ['La ley de Ohm', 'La ley de Boyle', 'La ley de Newton'], 'Lavoisier formuló la conservación de la masa.', 'Reacciones'],
  ['¿Qué es una disolución?', 'Una mezcla homogénea de soluto y disolvente', ['Una mezcla heterogénea', 'Un compuesto puro', 'Un elemento químico'], 'Una disolución es una mezcla homogénea.', 'Disoluciones']
];
for (const [prompt, correct, distractors, explanation, topic] of chemistryConcept) {
  addMc({
    subject: 'quimica', courses: ['bach2'], topic, unit: 'Conceptos', difficulty: 1,
    competency: 'Cultura científica', prompt, correct, distractors,
    explanation, steps: [explanation]
  });
}

/* ---------------- Salida ---------------- */
const header = '/* Archivo generado por scripts/generate-exercises.mjs. No editar a mano. */\n';
fs.writeFileSync(output, header + 'export const GENERATED_EXTRA = ' + JSON.stringify(out, null, 2) + ';\n', 'utf8');
console.log(`Generados ${out.length} ejercicios en ${output}`);
