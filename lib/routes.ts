/**
 * Rutas públicas de Legado Docente.
 *
 *   /                          Inicio
 *   /cursos                    Catálogo de cursos
 *   /cursos/pilcd              Curso (alias corto del slug)
 *   /cursos/pilcd/m0-v1        Curso abierto en una lección
 *   /cursos/ingles             English for My Classroom (página del curso o su aula)
 *   /cursos/ingles/semana-01   Una semana del curso de inglés
 *   /cursos/periodo-de-prueba  Evaluación del período de prueba
 *   /cursos/evaluacion-anual   Evaluación anual de desempeño (Evidenciar el oficio)
 *   /cursos/ascenso-y-reubicacion  Evaluación para el ascenso y la reubicación (ECDF 1278)
 *   /cursos/directivos         Directivos: hacia el mejoramiento institucional
 *   /simulador                 Simulador CNSC
 *   /pagos                     Planes y pagos
 *   /quienes-somos             Quiénes somos
 *   /aulavirtual               Aula virtual del estudiante
 *   /aulavirtual/cursos        Mis cursos y módulos
 *   /aulavirtual/mentor        Mentor pedagógico IA
 *   /aulavirtual/certificados  Mis certificados
 *   /aulavirtual/analiticas    Analíticas
 *   /ingresar  /registro       Abren el formulario de acceso
 */

export type AppView = 'home' | 'dashboard' | 'exam' | 'learning' | 'courses' | 'pricing' | 'about'

export interface AppRoute {
  view: AppView
  courseSlug?: string
  lessonId?: string
  dashboardTab?: string
  auth?: 'signin' | 'signup'
}

/** Alias cortos para la URL → slug real del curso. */
export const COURSE_ALIASES: Record<string, string> = {
  pilcd: 'curso-preparacion-ingreso-carrera-docente-140h',
  ingles: 'english-for-my-classroom',
  'periodo-de-prueba': 'evaluacion-periodo-de-prueba',
  'evaluacion-anual': 'evaluacion-anual-desempeno',
  'ascenso-y-reubicacion': 'evaluacion-ascenso-reubicacion-1278',
  directivos: 'directivos-mejoramiento-institucional',
}

const SLUG_TO_ALIAS: Record<string, string> = Object.fromEntries(
  Object.entries(COURSE_ALIASES).map(([alias, slug]) => [slug, alias])
)

export const DEFAULT_COURSE_SLUG = COURSE_ALIASES.pilcd

/** Pestañas del aula virtual: id interno ↔ segmento de URL. */
const TAB_TO_SEGMENT: Record<string, string> = {
  dashboard: '',
  courses: 'cursos',
  ai: 'mentor',
  achievements: 'certificados',
  analytics: 'analiticas',
}
const SEGMENT_TO_TAB: Record<string, string> = Object.fromEntries(
  Object.entries(TAB_TO_SEGMENT)
    .filter(([, seg]) => seg)
    .map(([tab, seg]) => [seg, tab])
)

export function courseUrlSlug(slug: string): string {
  return SLUG_TO_ALIAS[slug] || slug
}

export function lessonUrlId(lessonId: string): string {
  return lessonId.replace(/^les-/, '')
}

export function resolveCourseSlug(urlSlug: string): string {
  return COURSE_ALIASES[urlSlug] || urlSlug
}

export function resolveLessonId(urlId: string): string {
  return /^(m\d+-[a-z]+\d*)$/.test(urlId) ? `les-${urlId}` : urlId
}

/** Primeros segmentos válidos (el resto de rutas devuelve 404). */
export const KNOWN_FIRST_SEGMENTS = ['cursos', 'simulador', 'pagos', 'planes', 'quienes-somos', 'aulavirtual', 'ingresar', 'registro']

export function parsePath(pathname: string): AppRoute | null {
  const parts = pathname
    .split('?')[0]
    .split('/')
    .filter(Boolean)
    .map((p) => decodeURIComponent(p))
  if (parts.length === 0) return { view: 'home' }
  const [first, second, third] = parts
  switch (first) {
    case 'cursos':
      if (!second) return { view: 'courses' }
      return { view: 'learning', courseSlug: resolveCourseSlug(second), lessonId: third ? resolveLessonId(third) : undefined }
    case 'simulador':
      return { view: 'exam' }
    case 'pagos':
    case 'planes':
      return { view: 'pricing' }
    case 'quienes-somos':
      return second ? null : { view: 'about' }
    case 'aulavirtual':
      if (!second) return { view: 'dashboard', dashboardTab: 'dashboard' }
      if (SEGMENT_TO_TAB[second]) return { view: 'dashboard', dashboardTab: SEGMENT_TO_TAB[second] }
      return null
    case 'ingresar':
      return { view: 'home', auth: 'signin' }
    case 'registro':
      return { view: 'home', auth: 'signup' }
    default:
      return null
  }
}

export function buildPath(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '/'
    case 'courses':
      return '/cursos'
    case 'learning': {
      const slug = courseUrlSlug(route.courseSlug || DEFAULT_COURSE_SLUG)
      return route.lessonId ? `/cursos/${slug}/${lessonUrlId(route.lessonId)}` : `/cursos/${slug}`
    }
    case 'exam':
      return '/simulador'
    case 'pricing':
      return '/pagos'
    case 'about':
      return '/quienes-somos'
    case 'dashboard': {
      const seg = TAB_TO_SEGMENT[route.dashboardTab || 'dashboard'] ?? ''
      return seg ? `/aulavirtual/${seg}` : '/aulavirtual'
    }
  }
}

export const PAGE_TITLES: Record<AppView, string> = {
  home: 'Legado Docente — «Aprende, comparte, deja huella»',
  courses: 'Rutas de formación · Legado Docente',
  learning: 'Ingreso a la carrera docente (140 h) · Legado Docente',
  exam: 'Simulador CNSC · Legado Docente',
  pricing: 'Planes y pagos · Legado Docente',
  dashboard: 'Aula virtual · Legado Docente',
  about: 'Quiénes somos · Legado Docente',
}

export const PAGE_DESCRIPTIONS: Record<AppView, string> = {
  home: 'Legado Docente es una plataforma de desarrollo profesional para educadores colombianos: acompaña la carrera docente del ingreso por mérito al liderazgo, con formación fiel a la norma y situada en los territorios.',
  courses: 'Rutas de formación de Legado Docente: preparación para el ingreso a la carrera docente (140 horas) e inglés para el aula (English for My Classroom), con más rutas en preparación.',
  learning: 'Curso de preparación para el ingreso a la carrera docente: 13 módulos, simulacros de entrada y salida, videos interactivos, lecturas oficiales y talleres en vivo.',
  exam: 'Simulador de preguntas tipo CNSC con explicación de cada respuesta para el concurso docente.',
  pricing: 'Planes y pagos de Legado Docente. Pago seguro en línea con Wompi.',
  dashboard: 'Aula virtual de Legado Docente.',
  about: 'Misión, visión, principios y política de calidad académica de Legado Docente, la plataforma de desarrollo profesional para educadores colombianos.',
}
