import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { hydrateStore, readStore } from '@/lib/platform-store-server'
import { hasCourseAccess, courseIdOfModule } from '@/lib/access'

/**
 * Clave de respuestas de un simulacro. Se pide al entregar (simulacros de módulo) o al
 * iniciar la práctica del simulador. Solo para el equipo o para estudiantes matriculados.
 */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me) return NextResponse.json({ error: 'Inicie sesión.' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.ids) ? body.ids.filter((x: unknown) => typeof x === 'string').slice(0, 300) : []
  const exam: string | null = typeof body.exam === 'string' ? body.exam : null

  await hydrateStore()
  const state = readStore()
  const pool = (state.exam_questions || []).filter((q) => (exam ? (q as { exam?: string }).exam === exam : ids.includes(q.id)))
  const key: Record<string, { correct: number; explanation?: string }> = {}
  for (const q of pool) {
    const courseId = q.course_id || courseIdOfModule(state, (q as { module_id?: string }).module_id)
    if (!hasCourseAccess(state, me, courseId)) {
      return NextResponse.json({ error: 'Los simulacros son exclusivos para estudiantes matriculados.' }, { status: 403 })
    }
    key[q.id] = { correct: typeof q.correct === 'number' ? q.correct : 0, explanation: q.explanation }
  }
  return NextResponse.json({ key }, { headers: { 'Cache-Control': 'no-store' } })
}
