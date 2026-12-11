/**
 * Rutas públicas de Legado Docente.
 *
 *   /                          Inicio
 *   /cursos                    Catálogo de cursos
 *   /cursos/pilcd              Curso (alias corto del slug)
 *   /cursos/pilcd/m0-v1        Curso abierto en una lección
 *   /simulador                 Simulador CNSC
 *   /pagos                     Planes y pagos
 *   /aulavirtual               Aula virtual del estudiante
 *   /aulavirtual/cursos        Mis cursos y módulos
 *   /aulavirtual/mentor        Mentor pedagógico IA
 *   /aulavirtual/certificados  Mis certificados
 *   /aulavirtual/analiticas    Analíticas
 *   /ingresar  /registro       Abren el formulario de acceso
 */

export type AppView = 'home' | 'dashboard' | 'exam' | 'learning' | 'courses' | 'pricing'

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
  return /^(m\d+-[a-z]\d+)$/.test(urlId) ? `les-${urlId}` : urlId
}

/** Primeros segmentos válidos (el resto de rutas devuelve 404). */
export const KNOWN_FIRST_SEGMENTS = ['cursos', 'simulador', 'pagos', 'planes', 'aulavirtual', 'ingresar', 'registro']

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
    case 'dashboard': {
      const seg = TAB_TO_SEGMENT[route.dashboardTab || 'dashboard'] ?? ''
      return seg ? `/aulavirtual/${seg}` : '/aulavirtual'
    }
  }
}

export const PAGE_TITLES: Record<AppView, string> = {
  home: 'Legado Docente — «Aprende, comparte, deja huella»',
  courses: 'Cursos · Legado Docente',
  learning: 'Curso · Legado Docente',
  exam: 'Simulador CNSC · Legado Docente',
  pricing: 'Planes y pagos · Legado Docente',
  dashboard: 'Aula virtual · Legado Docente',
}
