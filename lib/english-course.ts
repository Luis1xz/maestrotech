/**
 * English for My Classroom: ruta de inglés para docentes en ejercicio (12 semanas).
 * El contenido son páginas interactivas propias (content/efmc) que se entregan solo a matriculados.
 */

export const EFMC_COURSE_ID = '40a09d67-4bf8-43de-9b72-75be2f0da927'
export const EFMC_SLUG = 'english-for-my-classroom'
export const EFMC_ALIAS = 'ingles'
export const EFMC_TITLE = 'English for My Classroom'

export interface EfmcWeek {
  n: number
  /** Segmento de la URL: semana-01 … semana-12 (0 = presentación del curso). */
  slug: string
  file: string
  title: string
  goalEs: string
  lessonId: string
}

export interface EfmcUnit {
  n: number
  title: string
  titleEs: string
  weeks: number[]
}

const W: [string, string][] = [
  ['The English I already know', 'Puedo saludar a un grupo y presentarme como docente en inglés.'],
  ['My school and I', 'Puedo describir mi escuela y a mis estudiantes con cuatro oraciones sencillas.'],
  ['Asking for help without shame', 'Puedo continuar una conversación cuando no entiendo.'],
  ['Opening the class', 'Puedo abrir una clase en un minuto.'],
  ['Giving instructions', 'Puedo dar instrucciones claras con palabras y gestos.'],
  ['Encouraging and correcting', 'Puedo animar a mis estudiantes y responder con amabilidad a los errores.'],
  ['Words from my subject', 'Puedo nombrar y explicar palabras clave de mi asignatura.'],
  ['Asking questions in class', 'Puedo hacer preguntas y responder a respuestas cortas.'],
  ['Teaching from my community', 'Puedo crear un recurso bilingüe sobre un lugar, una práctica o un saber de mi comunidad.'],
  ['Planning my microclass', 'Puedo planear una microclase de cinco minutos con comienzo, desarrollo y cierre claros.'],
  ['Rehearsing with colleagues', 'Puedo ensayar, recibir retroalimentación y mejorar mi microclase.'],
  ['I teach in English', 'Puedo dirigir una microclase de cinco minutos y reconocer mi progreso.'],
]

const pad = (n: number) => String(n).padStart(2, '0')

export const EFMC_INTRO: EfmcWeek = {
  n: 0,
  slug: 'presentacion',
  file: 'index.html',
  title: 'Presentación del curso',
  goalEs: 'Contexto, metas, metodología y acuerdos del curso.',
  lessonId: 'les-efmc-s00',
}

export const EFMC_WEEKS: EfmcWeek[] = W.map(([title, goalEs], i) => ({
  n: i + 1,
  slug: `semana-${pad(i + 1)}`,
  file: `semana-${pad(i + 1)}/index.html`,
  title,
  goalEs,
  lessonId: `les-efmc-s${pad(i + 1)}`,
}))

export const EFMC_ALL = [EFMC_INTRO, ...EFMC_WEEKS]

export const EFMC_UNITS: EfmcUnit[] = [
  { n: 1, title: 'Finding my voice', titleEs: 'Encontrar mi voz', weeks: [1, 2, 3] },
  { n: 2, title: 'Running my class', titleEs: 'Dirigir mi clase', weeks: [4, 5, 6] },
  { n: 3, title: 'Teaching my subject and my community', titleEs: 'Enseñar mi área y mi comunidad', weeks: [7, 8, 9] },
  { n: 4, title: 'Teaching in English', titleEs: 'Enseñar en inglés', weeks: [10, 11, 12] },
]

/** Semana a partir del segmento de la URL o del archivo abierto dentro del visor. */
export function efmcWeekFromPath(p?: string | null): EfmcWeek | null {
  if (!p) return null
  const m = p.match(/semana-(\d{2})/)
  if (m) return EFMC_WEEKS[Number(m[1]) - 1] || null
  if (p === 'presentacion' || /(^|\/)index\.html$/.test(p)) return EFMC_INTRO
  return null
}
