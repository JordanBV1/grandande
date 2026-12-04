/* Organización académica orientativa: cursos, etapas y asignaturas.
   Las materias concretas dependen de la comunidad autónoma y del centro. */

export const COURSES = [
  { id: 'eso1', label: '1.º ESO', stage: 'ESO' },
  { id: 'eso2', label: '2.º ESO', stage: 'ESO' },
  { id: 'eso3', label: '3.º ESO', stage: 'ESO' },
  { id: 'eso4', label: '4.º ESO', stage: 'ESO' },
  { id: 'bach1', label: '1.º Bachillerato', stage: 'Bachillerato' },
  { id: 'bach2', label: '2.º Bachillerato', stage: 'Bachillerato' }
];

export const SUBJECTS = [
  {
    id: 'matematicas', name: 'Matemáticas', icon: '➗', mark: 'M', color: '#4f7cff',
    courses: ['eso1', 'eso2', 'eso3', 'eso4'],
    description: 'Aritmética, álgebra, funciones, geometría y estadística.'
  },
  {
    id: 'lengua', name: 'Lengua Castellana y Literatura', icon: '✍️', mark: 'L', color: '#e8564f',
    courses: ['eso1', 'eso2', 'eso3', 'eso4', 'bach1', 'bach2'],
    description: 'Gramática, comentario de texto y literatura española.'
  },
  {
    id: 'ingles', name: 'Inglés', icon: '🇬🇧', mark: 'EN', color: '#3fa9f5',
    courses: ['eso1', 'eso2', 'eso3', 'eso4', 'bach1', 'bach2'],
    description: 'Gramática, vocabulario, comprensión y redacción.'
  },
  {
    id: 'geografia-historia', name: 'Geografía e Historia', icon: '🗺️', mark: 'GH', color: '#2fa36b',
    courses: ['eso1', 'eso2', 'eso3', 'eso4'],
    description: 'Geografía física y humana, historia de España y del mundo.'
  },
  {
    id: 'fyq', name: 'Física y Química', icon: '⚗️', mark: 'FQ', color: '#9b59b6',
    courses: ['eso2', 'eso3', 'eso4'],
    description: 'Movimiento, fuerzas, energía, materia y reacciones.'
  },
  {
    id: 'biologia-geologia', name: 'Biología y Geología', icon: '🧬', mark: 'BG', color: '#27ae60',
    courses: ['eso1', 'eso3', 'eso4', 'bach1'],
    description: 'Célula, seres vivos, genética, ecosistemas y geología.'
  },
  {
    id: 'filosofia', name: 'Filosofía', icon: '🏺', mark: 'F', color: '#c9a227',
    courses: ['eso4', 'bach1'],
    description: 'Pensamiento, ética, conocimiento y grandes filósofos.'
  },
  {
    id: 'economia', name: 'Economía', icon: '📈', mark: 'E', color: '#16a085',
    courses: ['eso4', 'bach1', 'bach2'],
    courseNames: { bach2: 'Economía de la Empresa' },
    description: 'Mercado, empresa, macroeconomía y sector público.'
  },
  {
    id: 'matematicas-i', name: 'Matemáticas I', icon: '📐', mark: 'MI', color: '#4f7cff',
    courses: ['bach1'],
    description: 'Álgebra, análisis y geometría de 1.º de Bachillerato.'
  },
  {
    id: 'matematicas-ii', name: 'Matemáticas II', icon: '📐', mark: 'MII', color: '#3d6cf0',
    courses: ['bach2'],
    description: 'Límites, derivadas, integrales y probabilidad para la EBAU.'
  },
  {
    id: 'matematicas-ccss', name: 'Matemáticas Aplicadas a las CCSS', icon: '📊', mark: 'MCS', color: '#5b8def',
    courses: ['bach1', 'bach2'],
    courseNames: { bach1: 'Matemáticas Aplicadas a las CCSS I', bach2: 'Matemáticas Aplicadas a las CCSS II' },
    description: 'Estadística, probabilidad y funciones aplicadas a las ciencias sociales.'
  },
  {
    id: 'historia-espana', name: 'Historia de España', icon: '🏛️', mark: 'HE', color: '#c0392b',
    courses: ['bach2'],
    description: 'Del siglo XIX a la actualidad, con foco en la EBAU.'
  },
  {
    id: 'historia-filosofia', name: 'Historia de la Filosofía', icon: '🦉', mark: 'HF', color: '#b7952b',
    courses: ['bach2'],
    description: 'Recorrido por los autores y corrientes de la filosofía.'
  },
  {
    id: 'fisica', name: 'Física', icon: '🧲', mark: 'F', color: '#8e44ad',
    courses: ['bach2'],
    description: 'Mecánica, campos, electricidad y ondas.'
  },
  {
    id: 'quimica', name: 'Química', icon: '🧪', mark: 'Q', color: '#7f5af0',
    courses: ['bach2'],
    description: 'Estructura de la materia, reacciones, equilibrio y orgánica.'
  },
  {
    id: 'biologia', name: 'Biología', icon: '🔬', mark: 'B', color: '#1e8449',
    courses: ['bach2'],
    description: 'Bioquímica, genética, evolución y biología celular.'
  },
  {
    id: 'dibujo-tecnico', name: 'Dibujo Técnico', icon: '📏', mark: 'DT', color: '#d35400',
    courses: ['bach1', 'bach2'],
    courseNames: { bach1: 'Dibujo Técnico I', bach2: 'Dibujo Técnico II' },
    description: 'Trazados geométricos, diédrico, normalización y escala.'
  }
];

const courseMap = new Map(COURSES.map(c => [c.id, c]));
const subjectMap = new Map(SUBJECTS.map(s => [s.id, s]));

export function getCourse(courseId) {
  return courseMap.get(courseId) || null;
}

export function getSubject(subjectId) {
  return subjectMap.get(subjectId) || null;
}

export function subjectsForCourse(courseId) {
  return SUBJECTS.filter(subject => subject.courses.includes(courseId));
}

export function isBachillerato(courseId) {
  return getCourse(courseId)?.stage === 'Bachillerato';
}

export function subjectLabel(subjectId, courseId) {
  const subject = getSubject(subjectId);
  if (!subject) return 'Asignatura';
  return subject.courseNames?.[courseId] || subject.name;
}

export function courseLabel(courseId) {
  return getCourse(courseId)?.label || 'Curso';
}

export function defaultCourse() {
  return 'eso4';
}
