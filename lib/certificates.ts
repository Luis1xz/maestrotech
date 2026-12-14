import type { PlatformStateData } from '@/lib/platform-store'

/**
 * Un curso está terminado cuando TODOS sus módulos tienen contenido publicado y el
 * estudiante completó cada paso publicado. Mientras haya módulos sin contenido, nadie
 * puede recibir el certificado.
 */
export function courseCompletion(state: PlatformStateData, userId: string, courseId: string) {
  const modules = (state.modules || []).filter((m) => m.course_id === courseId)
  const moduleIds = new Set(modules.map((m) => m.id))
  const lessons = (state.lessons || []).filter((l) => moduleIds.has(l.module_id) && l.published !== false)
  const done = new Set(
    (state.lesson_progress || []).filter((p) => p.user_id === userId && p.completed).map((p) => p.lesson_id)
  )
  const completed = lessons.filter((l) => done.has(l.id)).length
  const emptyModules = modules.filter((m) => !lessons.some((l) => l.module_id === m.id)).length
  return {
    total: lessons.length,
    completed,
    emptyModules,
    complete: modules.length > 0 && emptyModules === 0 && lessons.length > 0 && completed === lessons.length,
  }
}

export function newCertificateCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const part = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
  return `LD-${new Date().getFullYear()}-${part}`
}
