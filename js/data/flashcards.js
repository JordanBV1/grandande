/* Tarjetas de repaso espaciado incluidas por defecto.
   El estudiante también puede crear tarjetas nuevas con ayuda del tutor IA. */

export const DEFAULT_CARDS = [
  { id: 'fc-mat-01', subject: 'matematicas', topic: 'Álgebra', front: '¿Qué es una ecuación de primer grado?', back: 'Una igualdad en la que la incógnita aparece elevada a 1. Ejemplo: 2x + 3 = 11.' },
  { id: 'fc-mat-02', subject: 'matematicas', topic: 'Derivadas', front: 'Derivada de xⁿ', back: 'd/dx (xⁿ) = n · xⁿ⁻¹. Ejemplo: d/dx (x³) = 3x².' },
  { id: 'fc-mat-03', subject: 'matematicas', topic: 'Porcentajes', front: '¿Cómo se calcula el 15 % de una cantidad?', back: 'Multiplicando por 0,15. Ejemplo: 15 % de 200 = 200 × 0,15 = 30.' },
  { id: 'fc-mat-04', subject: 'matematicas', topic: 'Estadística', front: 'Diferencia entre media y mediana', back: 'La media es la suma dividida entre el número de datos; la mediana es el valor central al ordenar los datos.' },

  { id: 'fc-len-01', subject: 'lengua', topic: 'Sintaxis', front: '¿Qué es el sujeto de una oración?', back: 'El elemento que concuerda con el verbo en número y persona y del que se dice algo. Ejemplo: «Los alumnos» en «Los alumnos estudian».' },
  { id: 'fc-len-02', subject: 'lengua', topic: 'Literatura', front: '¿Qué es una metáfora?', back: 'Una figura literaria que identifica un elemento real con otro imaginario sin usar «como». Ejemplo: «sus ojos son dos luceros».' },
  { id: 'fc-len-03', subject: 'lengua', topic: 'Literatura', front: 'Generación del 98: autores clave', back: 'Unamuno, Azorín, Baroja, Maeztu y Antonio Machado. Reflexionan sobre España tras el desastre del 98.' },
  { id: 'fc-len-04', subject: 'lengua', topic: 'Tipología textual', front: '¿Qué caracteriza a un texto argumentativo?', back: 'Defiende una tesis con argumentos para convencer al lector. Suele tener introducción, argumentación y conclusión.' },

  { id: 'fc-ing-01', subject: 'ingles', topic: 'Grammar', front: 'Past simple of "go"', back: 'went. Irregulares: go → went → gone.' },
  { id: 'fc-ing-02', subject: 'ingles', topic: 'Grammar', front: 'Second conditional structure', back: 'If + past simple, would + infinitive. Ejemplo: If I were rich, I would travel.' },
  { id: 'fc-ing-03', subject: 'ingles', topic: 'Grammar', front: '"Look forward to" + ?', back: 'Gerundio (-ing). Ejemplo: I look forward to hearing from you.' },
  { id: 'fc-ing-04', subject: 'ingles', topic: 'Vocabulary', front: 'Comparative of "good"', back: 'better. Superlativo: the best.' },

  { id: 'fc-geh-01', subject: 'geografia-historia', topic: 'Geografía política', front: '¿Cuántas comunidades autónomas tiene España?', back: '17 comunidades autónomas y 2 ciudades autónomas: Ceuta y Melilla.' },
  { id: 'fc-geh-02', subject: 'geografia-historia', topic: 'Geografía física', front: 'Río más largo de la península ibérica', back: 'El Tajo (~1.007 km). El Ebro es el más largo que discurre íntegramente por España (~910 km).' },
  { id: 'fc-geh-03', subject: 'geografia-historia', topic: 'Historia de España', front: '¿Cuándo se aprobó la Constitución española actual?', back: 'En referéndum el 6 de diciembre de 1978; entró en vigor el 29 de diciembre de 1978.' },
  { id: 'fc-geh-04', subject: 'geografia-historia', topic: 'Clima', front: 'Rasgos del clima mediterráneo', back: 'Veranos secos y calurosos, inviernos suaves y lluvias irregulares, concentradas en otoño y primavera.' },

  { id: 'fc-fyq-01', subject: 'fyq', topic: 'Fuerzas', front: 'Unidad de fuerza en el SI', back: 'El newton (N). 1 N = 1 kg·m/s².' },
  { id: 'fc-fyq-02', subject: 'fyq', topic: 'Estructura atómica', front: 'Cargas de las partículas subatómicas', back: 'Protón: positiva. Neutrón: neutra. Electrón: negativa.' },
  { id: 'fc-fyq-03', subject: 'fyq', topic: 'Reacciones químicas', front: 'Ley de conservación de la masa', back: 'Formulada por Lavoisier: la masa de los reactivos es igual a la masa de los productos.' },
  { id: 'fc-fyq-04', subject: 'fyq', topic: 'Cinemática', front: 'Fórmula de la velocidad media', back: 'v = d / t (distancia entre tiempo). Unidad en el SI: m/s.' },

  { id: 'fc-bio-01', subject: 'biologia-geologia', topic: 'La célula', front: 'Función de la mitocondria', back: 'Produce ATP mediante la respiración celular: es la principal fuente de energía de la célula.' },
  { id: 'fc-bio-02', subject: 'biologia-geologia', topic: 'Fotosíntesis', front: 'Ecuación general de la fotosíntesis', back: '6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂. Produce glucosa y libera oxígeno.' },
  { id: 'fc-bio-03', subject: 'biologia-geologia', topic: 'Genética', front: '¿Qué es un alelo dominante?', back: 'La variante de un gen que se expresa en el fenotipo aunque solo haya una copia (heterocigoto Aa).' },
  { id: 'fc-bio-04', subject: 'biologia-geologia', topic: 'Reproducción', front: 'Mitosis frente a meiosis', back: 'Mitosis: 2 células idénticas. Meiosis: 4 células haploides distintas, origen de los gametos.' },

  { id: 'fc-fil-01', subject: 'filosofia', topic: 'Filosofía antigua', front: '¿Qué simboliza el mito de la caverna?', back: 'El camino de la ignorancia al conocimiento y la dificultad de acceder a la verdad. Aparece en «La República» de Platón.' },
  { id: 'fc-fil-02', subject: 'filosofia', topic: 'Ética', front: 'Imperativo categórico de Kant', back: '«Obra de tal modo que tu máxima pueda convertirse en ley universal». Trata a las personas como fines, no solo como medios.' },
  { id: 'fc-fil-03', subject: 'filosofia', topic: 'Teoría del conocimiento', front: 'Racionalismo frente a empirismo', back: 'Racionalismo: la razón es la fuente del conocimiento (Descartes). Empirismo: la experiencia sensible (Hume, Locke).' },

  { id: 'fc-eco-01', subject: 'economia', topic: 'Macroeconomía', front: '¿Qué es la inflación?', back: 'El aumento generalizado y sostenido de los precios, que reduce el poder adquisitivo del dinero.' },
  { id: 'fc-eco-02', subject: 'economia', topic: 'Mercado', front: 'Ley de oferta y demanda', back: 'Si la demanda aumenta y la oferta no cambia, el precio sube; si la oferta aumenta y la demanda no cambia, el precio baja.' },
  { id: 'fc-eco-03', subject: 'economia', topic: 'Sector público', front: '¿Qué es un impuesto indirecto?', back: 'El que grava el consumo, como el IVA, y se incluye en el precio del bien o servicio.' },

  { id: 'fc-hes-01', subject: 'historia-espana', topic: 'Transición', front: 'Fechas clave de la Transición', back: '1975: muerte de Franco. 1976: Gobierno de Adolfo Suárez. 1977: primeras elecciones democráticas. 1978: Constitución.' },
  { id: 'fc-hes-02', subject: 'historia-espana', topic: 'Siglo XIX', front: '¿Qué fue la desamortización de Mendizábal?', back: 'La venta de bienes eclesiásticos iniciada en 1836 para obtener recursos y crear una clase de propietarios.' },
  { id: 'fc-hes-03', subject: 'historia-espana', topic: 'Crisis del 98', front: '¿Qué supuso el Tratado de París de 1898?', back: 'España perdió Cuba, Puerto Rico, Guam y Filipinas tras la guerra con Estados Unidos.' },

  { id: 'fc-hfi-01', subject: 'historia-filosofia', topic: 'Filosofía moderna', front: '¿Qué obra escribió Kant en 1781?', back: '«Crítica de la razón pura», donde analiza los límites y posibilidades del conocimiento.' },
  { id: 'fc-hfi-02', subject: 'historia-filosofia', topic: 'Filosofía contemporánea', front: 'Idea central del vitalismo de Nietzsche', back: 'La vida como valor supremo, la crítica de la moral tradicional y la voluntad de poder.' },
  { id: 'fc-hfi-03', subject: 'historia-filosofia', topic: 'Existencialismo', front: '«El hombre está condenado a ser libre»', back: 'Frase de Sartre: la existencia precede a la esencia y somos responsables de nuestras elecciones.' },

  { id: 'fc-m2-01', subject: 'matematicas-ii', topic: 'Derivadas', front: 'Derivada de ln(x)', back: '1/x, para x > 0.' },
  { id: 'fc-m2-02', subject: 'matematicas-ii', topic: 'Límites', front: '¿Cuánto vale lim (1 + 1/n)ⁿ?', back: 'El número e ≈ 2,71828.' },
  { id: 'fc-m2-03', subject: 'matematicas-ii', topic: 'Integrales', front: '∫ 2x dx', back: 'x² + C.' },
  { id: 'fc-m2-04', subject: 'matematicas-ii', topic: 'Probabilidad', front: 'P(A ∩ B) si A y B son independientes', back: 'P(A) · P(B).' },

  { id: 'fc-mcc-01', subject: 'matematicas-ccss', topic: 'Estadística', front: '¿Qué mide la varianza?', back: 'La dispersión de los datos respecto a la media: es la media de las desviaciones al cuadrado.' },
  { id: 'fc-mcc-02', subject: 'matematicas-ccss', topic: 'Probabilidad', front: 'Probabilidad de sacar un 6 en un dado justo', back: '1/6: un caso favorable entre seis posibles.' },

  { id: 'fc-fis-01', subject: 'fisica', topic: 'Electricidad', front: 'Ley de Ohm', back: 'V = I · R. Tensión (V) = intensidad (A) × resistencia (Ω).' },
  { id: 'fc-fis-02', subject: 'fisica', topic: 'Energía', front: 'Unidad de potencia en el SI', back: 'El vatio (W). 1 W = 1 J/s.' },
  { id: 'fc-fis-03', subject: 'fisica', topic: 'Colisiones', front: '¿Qué se conserva en un choque elástico?', back: 'El momento lineal y la energía cinética.' },

  { id: 'fc-qui-01', subject: 'quimica', topic: 'Estequiometría', front: 'Cálculo de moles', back: 'n = m / M (masa entre masa molar). Ejemplo: 18 g de agua / 18 g/mol = 1 mol.' },
  { id: 'fc-qui-02', subject: 'quimica', topic: 'Ácido-base', front: 'pH de una disolución neutra a 25 °C', back: 'pH = 7. Menos de 7 es ácido; más de 7, básico.' },
  { id: 'fc-qui-03', subject: 'quimica', topic: 'Estructura atómica', front: '¿Qué es un isótopo?', back: 'Un átomo del mismo elemento (mismos protones) con distinto número de neutrones.' },

  { id: 'fc-bia-01', subject: 'biologia', topic: 'Biología celular', front: '¿Qué orgánulo sintetiza proteínas?', back: 'El ribosoma, mediante la traducción del ARN mensajero.' },
  { id: 'fc-bia-02', subject: 'biologia', topic: 'Genética', front: '¿Cuántas cromátidas tiene un cromosoma duplicado?', back: 'Dos cromátidas hermanas unidas por el centrómero.' },
  { id: 'fc-bia-03', subject: 'biologia', topic: 'Reproducción', front: '¿Qué produce la meiosis?', back: 'Cuatro células haploides genéticamente distintas: los gametos.' },

  { id: 'fc-dib-01', subject: 'dibujo-tecnico', topic: 'Normalización', front: '¿Qué significa la escala 1:100?', back: 'Una unidad del dibujo representa 100 unidades reales.' },
  { id: 'fc-dib-02', subject: 'dibujo-tecnico', topic: 'Sistema diédrico', front: 'Alzado y planta en el sistema diédrico', back: 'El alzado se proyecta sobre el plano vertical; la planta, sobre el plano horizontal.' }
];

export function cardsForSubject(subjectId) {
  return DEFAULT_CARDS.filter(card => card.subject === subjectId);
}
