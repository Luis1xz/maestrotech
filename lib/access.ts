import type { PlatformStateData } from '@/lib/platform-store'
import { isStaff, type RequestUser } from '@/lib/supabase/request-user'

/**
 * Reglas de acceso al contenido pagado (solo en el servidor).
 * Tiene acceso quien es del equipo (admin o docente) o quien tiene una matrícula activa en el curso.
 */

export function hasCourseAccess(state: PlatformStateData, me: RequestUser | null, courseId?: string | null): boolean {
  if (!me) return false
  if (isStaff(me)) return true
  if (!courseId) return false
  return (state.enrollments || []).some(
    (e) => e.user_id === me.id && e.course_id === courseId && (e.status === 'active' || e.status === 'completed')
  )
}

export function courseIdOfModule(state: PlatformStateData, moduleId?: string | null): string | null {
  return (state.modules || []).find((m) => m.id === moduleId)?.course_id || null
}

export function courseIdOfLesson(state: PlatformStateData, lessonId?: string | null): string | null {
  const l = (state.lessons || []).find((x) => x.id === lessonId)
  if (!l) return null
  return (l as { course_id?: string | null }).course_id || courseIdOfModule(state, l.module_id)
}

/** Curso dueño de un archivo del bucket course-materials, según su ruta. */
export function courseIdOfStoragePath(path: string): string | null {
  const parts = path.replace(/^\/+/, '').split('/')
  if (parts[0] === 'videos') return parts[1] || null
  return parts[0] || null
}

/** Ruta de Supabase Storage contenida en una URL firmada antigua (…/object/sign/course-materials/<ruta>?token=…). */
export function storagePathFromUrl(value: string): string | null {
  const m = value.match(/\/storage\/v1\/object\/(?:sign|public|authenticated)\/course-materials\/([^?#]+)/)
  return m ? decodeURIComponent(m[1]) : null
}
